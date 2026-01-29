import { Order, ScheduleProposal } from '../App';

/**
 * Calculates a feasible schedule by extending the deadline
 * This is the "safe" option that maintains normal workflow
 */
export function calculateExtendedDeadlineProposal(order: Order): ScheduleProposal | null {
  const tasks = order.tasks || [];
  
  // Calculate minimal feasible timeline based on task durations or package
  const totalDaysNeeded = calculateMinimalProjectDuration(order);
  const requestedDeadline = new Date(order.expectedDeliveryDate || order.date);
  const now = new Date();
  
  // Calculate when project should start to meet minimal requirements
  const minimalStartDate = new Date(requestedDeadline);
  minimalStartDate.setDate(minimalStartDate.getDate() - totalDaysNeeded);
  
  // If start is in the past, we need to extend the deadline
  const daysInPast = Math.ceil((now.getTime() - minimalStartDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysInPast <= 0) {
    return null; // Timeline is already feasible
  }
  
  const proposedDeadline = new Date(requestedDeadline);
  proposedDeadline.setDate(proposedDeadline.getDate() + daysInPast + 2); // +2 days buffer
  
  const proposedStartDate = new Date();
  proposedStartDate.setDate(proposedStartDate.getDate() + 1); // Start tomorrow
  
  // Calculate phase dates
  const preproductionDays = Math.ceil(totalDaysNeeded * 0.3); // 30% for preprod
  const shootingDays = Math.ceil(totalDaysNeeded * 0.2); // 20% for shooting
  const postproductionDays = Math.ceil(totalDaysNeeded * 0.5); // 50% for postprod
  
  const preproEnd = new Date(proposedStartDate);
  preproEnd.setDate(preproEnd.getDate() + preproductionDays);
  
  const shootEnd = new Date(preproEnd);
  shootEnd.setDate(shootEnd.getDate() + shootingDays);
  
  const postEnd = new Date(shootEnd);
  postEnd.setDate(postEnd.getDate() + postproductionDays);
  
  return {
    type: 'EXTEND_DEADLINE',
    title: 'Nowy termin dostarczenia',
    description: `Aby zrealizować projekt w normalnym trybie bez presji czasu, proponujemy przesunięcie terminu dostarczenia o ${daysInPast + 2} dni. To zapewni zespołowi wystarczający czas na jakościową realizację wszystkich etapów.`,
    originalDeadline: requestedDeadline.toISOString(),
    proposedDeadline: proposedDeadline.toISOString(),
    daysShift: daysInPast + 2,
    additionalCost: 0,
    timeline: {
      preproduction: {
        start: proposedStartDate.toISOString(),
        end: preproEnd.toISOString()
      },
      shooting: {
        start: preproEnd.toISOString(),
        end: shootEnd.toISOString()
      },
      postproduction: {
        start: shootEnd.toISOString(),
        end: postEnd.toISOString()
      },
      delivery: postEnd.toISOString()
    },
    conflicts: [],
    benefits: [
      'Brak dodatkowych kosztów',
      'Pełen czas na preprodukcję i planowanie',
      'Zespół pracuje w komfortowych warunkach',
      'Możliwość dokładnego review na każdym etapie',
      'Wyższa jakość końcowego produktu'
    ]
  };
}

/**
 * Reinterprets the selected date as shooting day instead of delivery date
 * Useful when client selected a specific day for filming but marked it as delivery
 */
export function calculateReinterpretAsShootingDayProposal(order: Order): ScheduleProposal | null {
  const selectedDate = new Date(order.date);
  const now = new Date();
  
  // Calculate preproduction time needed (typically 5-7 days)
  const preproductionDays = 7;
  const postproductionDays = 10; // typically 10-14 days
  
  const proposedStartDate = new Date(selectedDate);
  proposedStartDate.setDate(proposedStartDate.getDate() - preproductionDays);
  
  // If start is in the past, add buffer
  if (proposedStartDate < now) {
    const daysInPast = Math.ceil((now.getTime() - proposedStartDate.getTime()) / (1000 * 60 * 60 * 24));
    proposedStartDate.setTime(now.getTime());
    proposedStartDate.setDate(proposedStartDate.getDate() + 1);
    
    // Also shift shooting day
    selectedDate.setDate(selectedDate.getDate() + daysInPast + 1);
  }
  
  const proposedDeliveryDate = new Date(selectedDate);
  proposedDeliveryDate.setDate(proposedDeliveryDate.getDate() + postproductionDays);
  
  const preproEnd = new Date(selectedDate);
  preproEnd.setDate(preproEnd.getDate() - 1);
  
  const shootEnd = new Date(selectedDate);
  shootEnd.setDate(shootEnd.getDate() + 1); // Assume 1-2 day shoot
  
  return {
    type: 'REINTERPRET_AS_SHOOTING_DAY',
    title: 'Potraktuj datę jako dzień zdjęciowy',
    description: `Zamiast traktować wybraną datę jako termin dostawy, potraktujemy ją jako dzień zdjęciowy. Dodamy czas na preprodukcję (${preproductionDays} dni) oraz postprodukcję (${postproductionDays} dni).`,
    originalDeadline: selectedDate.toISOString(),
    proposedDeadline: proposedDeliveryDate.toISOString(),
    originalShootingDay: selectedDate.toISOString(),
    proposedShootingDay: selectedDate.toISOString(),
    proposedStartDate: proposedStartDate.toISOString(),
    daysShift: postproductionDays,
    additionalCost: 0,
    timeline: {
      preproduction: {
        start: proposedStartDate.toISOString(),
        end: preproEnd.toISOString()
      },
      shooting: {
        start: selectedDate.toISOString(),
        end: shootEnd.toISOString()
      },
      postproduction: {
        start: shootEnd.toISOString(),
        end: proposedDeliveryDate.toISOString()
      },
      delivery: proposedDeliveryDate.toISOString()
    },
    conflicts: [],
    benefits: [
      'Brak dodatkowych kosztów',
      'Zachowuje wybrany przez Ciebie dzień zdjęciowy',
      'Pełen czas na przygotowania',
      'Realistyczny czas na postprodukcję',
      'Wysoka jakość montażu i grading'
    ]
  };
}

/**
 * Calculates a RUSH schedule with additional costs
 * This tries to meet the original deadline with accelerated workflow
 */
export function calculateRushModeProposal(order: Order): ScheduleProposal | null {
  const requestedDeadline = new Date(order.expectedDeliveryDate || order.date);
  const now = new Date();
  const daysAvailable = Math.ceil((requestedDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysAvailable < 3) {
    return null; // Too tight even for rush
  }
  
  // Calculate base price from order
  const basePrice = order.finalPrice || order.totalPrice || 0;
  
  // Rush surcharge calculation
  let rushMultiplier = 1.0;
  if (daysAvailable <= 3) {
    rushMultiplier = 1.5; // +50% for 3 days or less
  } else if (daysAvailable <= 5) {
    rushMultiplier = 1.35; // +35% for 4-5 days
  } else if (daysAvailable <= 7) {
    rushMultiplier = 1.25; // +25% for 6-7 days
  } else {
    rushMultiplier = 1.15; // +15% for 8+ days
  }
  
  const additionalCost = Math.round(basePrice * (rushMultiplier - 1));
  
  // Calculate compressed timeline
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + 1);
  
  const preproductionDays = Math.max(1, Math.floor(daysAvailable * 0.25));
  const shootingDays = Math.max(1, Math.floor(daysAvailable * 0.25));
  const postproductionDays = daysAvailable - preproductionDays - shootingDays;
  
  const preproEnd = new Date(startDate);
  preproEnd.setDate(preproEnd.getDate() + preproductionDays);
  
  const shootEnd = new Date(preproEnd);
  shootEnd.setDate(shootEnd.getDate() + shootingDays);
  
  const postEnd = new Date(shootEnd);
  postEnd.setDate(postEnd.getDate() + postproductionDays);
  
  // Calculate rush details
  const overtimeHours = Math.ceil((8 - daysAvailable) * 2); // Estimate overtime needed
  const weekendWork = daysAvailable <= 5;
  const additionalTalents = daysAvailable <= 5 ? 1 : 0;
  const acceleratedPostProduction = true;
  
  const conflicts = [];
  if (weekendWork) {
    conflicts.push('Wymaga pracy w weekend');
  }
  if (overtimeHours > 0) {
    conflicts.push(`Wymaga nadgodzin (około ${overtimeHours}h)`);
  }
  if (additionalTalents > 0) {
    conflicts.push('Wymaga dodatkowych osób w zespole');
  }
  conflicts.push('Ograniczony czas na review i poprawki');
  conflicts.push('Wyższe ryzyko problemów technicznych');
  
  return {
    type: 'RUSH_MODE',
    title: 'Tryb ekspresowy (RUSH)',
    description: `Zrealizujemy projekt w trybie ekspresowym, aby zmieścić się w Twoim terminie. Wymaga to zintensyfikowania prac, pracy w nadgodzinach i prawdopodobnie weekendowej, oraz ograniczenia czasu na review. Dopłata: +${Math.round((rushMultiplier - 1) * 100)}%`,
    originalDeadline: requestedDeadline.toISOString(),
    proposedDeadline: requestedDeadline.toISOString(),
    daysShift: 0,
    additionalCost,
    additionalCostReason: `Dopłata za tryb ekspresowy (+${Math.round((rushMultiplier - 1) * 100)}%): nadgodziny, praca weekendowa, zwiększona presja czasowa`,
    timeline: {
      preproduction: {
        start: startDate.toISOString(),
        end: preproEnd.toISOString()
      },
      shooting: {
        start: preproEnd.toISOString(),
        end: shootEnd.toISOString()
      },
      postproduction: {
        start: shootEnd.toISOString(),
        end: postEnd.toISOString()
      },
      delivery: postEnd.toISOString()
    },
    rushDetails: {
      overtimeHours,
      weekendWork,
      additionalTalents,
      acceleratedPostProduction
    },
    conflicts,
    benefits: [
      'Zachowuje Twój oryginalny termin',
      'Realizacja w trybie priorytetowym',
      'Dedykowany zespół',
      'Najszybsza możliwa dostawa'
    ]
  };
}

/**
 * Analyzes the order and returns all available schedule proposals
 */
export function calculateAllScheduleProposals(order: Order): ScheduleProposal[] {
  const proposals: ScheduleProposal[] = [];
  
  // Try all three approaches
  const extendedDeadline = calculateExtendedDeadlineProposal(order);
  if (extendedDeadline) {
    proposals.push(extendedDeadline);
  }
  
  const reinterpretedDate = calculateReinterpretAsShootingDayProposal(order);
  if (reinterpretedDate) {
    proposals.push(reinterpretedDate);
  }
  
  const rushMode = calculateRushModeProposal(order);
  if (rushMode) {
    proposals.push(rushMode);
  }
  
  return proposals;
}

/**
 * Helper: Calculate minimal project duration based on complexity
 */
function calculateMinimalProjectDuration(order: Order): number {
  const tasks = order.tasks || [];
  
  // If we have tasks, sum their durations
  if (tasks.length > 0) {
    const firstTask = tasks[0];
    const lastTask = tasks[tasks.length - 1];
    const days = Math.ceil(
      (new Date(lastTask.scheduledEnd).getTime() - new Date(firstTask.scheduledStart).getTime()) 
      / (1000 * 60 * 60 * 24)
    );
    return Math.max(days, 7); // Minimum 7 days
  }
  
  // Fallback: estimate based on package
  const packageType = order.selectedPackage;
  if (packageType?.includes('basic')) return 10;
  if (packageType?.includes('standard')) return 14;
  if (packageType?.includes('premium')) return 21;
  
  return 14; // Default 2 weeks
}

/**
 * Checks if schedule is feasible
 */
export function isScheduleFeasible(order: Order): {
  feasible: boolean;
  daysShort: number;
  reason?: string;
} {
  const now = new Date();
  const deadline = new Date(order.expectedDeliveryDate || order.date);
  const minimalDays = calculateMinimalProjectDuration(order);
  const availableDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (availableDays >= minimalDays) {
    return { feasible: true, daysShort: 0 };
  }
  
  return {
    feasible: false,
    daysShort: minimalDays - availableDays,
    reason: `Projekt wymaga minimalnie ${minimalDays} dni, a do terminu pozostało tylko ${availableDays} dni.`
  };
}