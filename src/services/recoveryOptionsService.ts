/**
 * RECOVERY OPTIONS SERVICE
 * 
 * Generuje konkretne propozycje ratowania terminu projektu
 */

import { Order, RecoveryOption, RecoveryOptionType, ProjectHealth } from '../types/core';

export function generateRecoveryOptions(
  order: Order,
  projectHealth: ProjectHealth
): RecoveryOption[] {
  const options: RecoveryOption[] = [];
  const now = new Date();
  
  // OPTION 1: Extend Deadline (zawsze dostępne)
  options.push(generateExtendDeadlineOption(order, projectHealth, now));
  
  // OPTION 2: Reduce Scope (jeśli projekt ma >2 deliverables lub >2 rundy)
  const reduceScope = generateReduceScopeOption(order, projectHealth, now);
  if (reduceScope) {
    options.push(reduceScope);
  }
  
  // OPTION 3: Add Senior Consulting (zawsze dostępne)
  options.push(generateSeniorConsultingOption(order, projectHealth, now));
  
  // OPTION 4: Add Additional Person (jeśli projekt ma <3 osoby w zespole)
  const addPerson = generateAdditionalPersonOption(order, projectHealth, now);
  if (addPerson) {
    options.push(addPerson);
  }
  
  // OPTION 5: Mark as Rush (jeśli deadline < 7 dni)
  const markRush = generateMarkAsRushOption(order, projectHealth, now);
  if (markRush) {
    options.push(markRush);
  }
  
  return options;
}

function generateExtendDeadlineOption(
  order: Order,
  projectHealth: ProjectHealth,
  now: Date
): RecoveryOption {
  // Kalkuluj nowy deadline bazując na aktualnym opóźnieniu
  const currentDeadline = order.expectedEndDate ? new Date(order.expectedEndDate) : new Date();
  const delayDays = projectHealth.delayDays || 7; // Default 7 dni jeśli nie ma delay
  
  // Nowy deadline = current + delay + buffer (3 dni)
  const extensionDays = delayDays + 3;
  const newDeadline = new Date(currentDeadline);
  newDeadline.setDate(newDeadline.getDate() + extensionDays);
  
  return {
    id: `recovery_extend_${order.id}`,
    orderId: order.id,
    type: 'EXTEND_DEADLINE',
    title: 'Przesuń termin dostawy',
    description: `Dajemy sobie więcej czasu (${extensionDays} dni) na dokończenie projektu bez pośpiechu.`,
    recommendation: 'Najczęściej wybierana opcja. Zachowujemy wysoką jakość, bez dodatkowych kosztów.',
    impactOnDeadline: extensionDays,
    newDeadline: newDeadline.toISOString(),
    impactOnCost: 0, // Brak dodatkowych kosztów
    newTotalCost: order.totalPrice,
    status: 'PROPOSED',
    proposedAt: now.toISOString(),
    requiresClientApproval: true,
    requiresPMApproval: false,
    requiresAdminApproval: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
}

function generateReduceScopeOption(
  order: Order,
  projectHealth: ProjectHealth,
  now: Date
): RecoveryOption | null {
  // Przykładowa logika - w prawdziwej apce bazowałoby na order.deliverables
  const hasMultipleDeliverables = true; // Mock
  
  if (!hasMultipleDeliverables) {
    return null;
  }
  
  // Redukcja zakresu = oszczędność ~5 dni
  const savedDays = -5; // Negative = wcześniej
  const currentDeadline = order.expectedEndDate ? new Date(order.expectedEndDate) : new Date();
  const newDeadline = new Date(currentDeadline);
  newDeadline.setDate(newDeadline.getDate() + savedDays);
  
  // Redukcja kosztów proporcjonalna do redukcji zakresu
  const costReduction = Math.round(order.totalPrice * 0.20); // -20% za mniej deliverables
  
  return {
    id: `recovery_reduce_scope_${order.id}`,
    orderId: order.id,
    type: 'REDUCE_SCOPE',
    title: 'Zmniejsz zakres projektu',
    description: 'Dostarczymy mniej wersji lub rund feedbacku, co przyspieszy realizację.',
    recommendation: 'Dobra opcja jeśli nie wszystkie deliverables są krytyczne.',
    impactOnDeadline: savedDays,
    newDeadline: newDeadline.toISOString(),
    impactOnCost: -costReduction,
    newTotalCost: order.totalPrice - costReduction,
    details: {
      removedDeliverables: ['Wersja 9:16 (Instagram)', 'Dodatkowe cutdowns'],
      reducedRounds: { from: 3, to: 2 },
      scopeChangeDescription: 'Zmniejszamy liczbę rund feedbacku z 3 do 2, oraz usuwamy wersje formatowe.'
    },
    status: 'PROPOSED',
    proposedAt: now.toISOString(),
    requiresClientApproval: true,
    requiresPMApproval: true,
    requiresAdminApproval: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
}

function generateSeniorConsultingOption(
  order: Order,
  projectHealth: ProjectHealth,
  now: Date
): RecoveryOption {
  const consultingHours = 4;
  const consultingRate = 500; // PLN/h (ukryte przed klientem)
  const consultingFee = 1500; // Finalna kwota
  
  // Consulting pomaga w decyzjach = oszczędność czasu na poprawkach
  const savedDays = -2; // Może przyspieszyć o 2 dni
  const currentDeadline = order.expectedEndDate ? new Date(order.expectedEndDate) : new Date();
  const newDeadline = new Date(currentDeadline);
  newDeadline.setDate(newDeadline.getDate() + savedDays);
  
  return {
    id: `recovery_consulting_${order.id}`,
    orderId: order.id,
    type: 'ADD_SENIOR_CONSULTING',
    title: 'Dodaj Senior Consulting',
    description: 'Doświadczony producent pomoże w kluczowych decyzjach, co przyspieszy proces.',
    recommendation: 'Świetna opcja jeśli potrzebujesz wsparcia w kreatywnych decyzjach lub masz wątpliwości.',
    impactOnDeadline: savedDays,
    newDeadline: newDeadline.toISOString(),
    impactOnCost: consultingFee,
    newTotalCost: order.totalPrice + consultingFee,
    details: {
      consultingHours,
      consultantName: 'Doświadczony producent HITRO',
      consultingScope: 'Wsparcie w kluczowych decyzjach kreatywnych, review materiałów, doradztwo'
    },
    status: 'PROPOSED',
    proposedAt: now.toISOString(),
    requiresClientApproval: true,
    requiresPMApproval: false,
    requiresAdminApproval: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
}

function generateAdditionalPersonOption(
  order: Order,
  projectHealth: ProjectHealth,
  now: Date
): RecoveryOption | null {
  const teamSize = order.talents?.length || 0;
  
  // Tylko jeśli mamy <3 osoby w zespole
  if (teamSize >= 3) {
    return null;
  }
  
  const additionalPersonFee = 2500; // PLN
  const savedDays = -3; // Może przyspieszyć o 3 dni
  const currentDeadline = order.expectedEndDate ? new Date(order.expectedEndDate) : new Date();
  const newDeadline = new Date(currentDeadline);
  newDeadline.setDate(newDeadline.getDate() + savedDays);
  
  return {
    id: `recovery_add_person_${order.id}`,
    orderId: order.id,
    type: 'ADD_ADDITIONAL_PERSON',
    title: 'Dodaj dodatkową osobę do zespołu',
    description: 'Zwiększamy zespół o dodatkowego specjalistę, co przyspieszy realizację.',
    recommendation: 'Opcja dla projektów z dużym zakresem pracy.',
    impactOnDeadline: savedDays,
    newDeadline: newDeadline.toISOString(),
    impactOnCost: additionalPersonFee,
    newTotalCost: order.totalPrice + additionalPersonFee,
    details: {
      personRole: 'Editor/Assistant',
      personName: 'Dostępny specialist z HITRO',
      additionalCapacity: 'Wsparcie w montażu, koloryzacji lub grafice'
    },
    status: 'PROPOSED',
    proposedAt: now.toISOString(),
    requiresClientApproval: true,
    requiresPMApproval: true,
    requiresAdminApproval: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
}

function generateMarkAsRushOption(
  order: Order,
  projectHealth: ProjectHealth,
  now: Date
): RecoveryOption | null {
  const daysToDeadline = projectHealth.daysToDeadline || 10;
  
  // Rush tylko jeśli deadline < 7 dni
  if (daysToDeadline > 7) {
    return null;
  }
  
  const rushFee = 3000; // PLN
  const savedDays = -4; // Rush może przyspieszyć o 4 dni
  const currentDeadline = order.expectedEndDate ? new Date(order.expectedEndDate) : new Date();
  const newDeadline = new Date(currentDeadline);
  newDeadline.setDate(newDeadline.getDate() + savedDays);
  
  return {
    id: `recovery_rush_${order.id}`,
    orderId: order.id,
    type: 'MARK_AS_RUSH',
    title: 'Zgłoś jako Rush Priority',
    description: 'Projekt dostaje najwyższy priorytet - zespół pracuje z maksymalnym zaangażowaniem.',
    recommendation: 'Najlepsza opcja gdy termin jest krytyczny i musisz dostarczyć szybko.',
    impactOnDeadline: savedDays,
    newDeadline: newDeadline.toISOString(),
    impactOnCost: rushFee,
    newTotalCost: order.totalPrice + rushFee,
    details: {
      rushFee,
      rushSLA: '48-72h od zatwierdzenia',
      rushRequirements: [
        'Szybkie odpowiedzi na pytania zespołu (max 2h)',
        'Feedback w ciągu 24h od otrzymania materiałów',
        'Dostępność do pilnych konsultacji'
      ]
    },
    status: 'PROPOSED',
    proposedAt: now.toISOString(),
    requiresClientApproval: true,
    requiresPMApproval: true,
    requiresAdminApproval: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
}

// Apply recovery option to order
export function applyRecoveryOption(
  order: Order,
  option: RecoveryOption
): Order {
  const updatedOrder = { ...order };
  
  switch (option.type) {
    case 'EXTEND_DEADLINE':
      if (option.newDeadline) {
        updatedOrder.expectedEndDate = option.newDeadline;
      }
      break;
      
    case 'REDUCE_SCOPE':
      // Update deliverables, rounds, etc.
      if (option.details?.scopeChangeDescription) {
        updatedOrder.internalNotes = `${updatedOrder.internalNotes || ''}\n\nScope reduced: ${option.details.scopeChangeDescription}`;
      }
      if (option.newDeadline) {
        updatedOrder.expectedEndDate = option.newDeadline;
      }
      updatedOrder.totalPrice = option.newTotalCost || updatedOrder.totalPrice;
      break;
      
    case 'ADD_SENIOR_CONSULTING':
      // Add consulting fee
      updatedOrder.totalPrice = option.newTotalCost || updatedOrder.totalPrice;
      if (option.newDeadline) {
        updatedOrder.expectedEndDate = option.newDeadline;
      }
      updatedOrder.internalNotes = `${updatedOrder.internalNotes || ''}\n\nSenior consulting added: ${option.details?.consultingHours}h`;
      break;
      
    case 'ADD_ADDITIONAL_PERSON':
      // Add person fee
      updatedOrder.totalPrice = option.newTotalCost || updatedOrder.totalPrice;
      if (option.newDeadline) {
        updatedOrder.expectedEndDate = option.newDeadline;
      }
      updatedOrder.internalNotes = `${updatedOrder.internalNotes || ''}\n\nAdditional person added: ${option.details?.personRole}`;
      break;
      
    case 'MARK_AS_RUSH':
      // Add rush fee
      updatedOrder.totalPrice = option.newTotalCost || updatedOrder.totalPrice;
      if (option.newDeadline) {
        updatedOrder.expectedEndDate = option.newDeadline;
      }
      updatedOrder.priority = 'urgent';
      updatedOrder.internalNotes = `${updatedOrder.internalNotes || ''}\n\nMarked as RUSH - ${option.details?.rushSLA}`;
      break;
  }
  
  updatedOrder.updatedAt = new Date().toISOString();
  return updatedOrder;
}

// Format cost change for display
export function formatCostChange(amount: number, currencySymbol: string = 'zł'): string {
  if (amount === 0) {
    return 'Bez zmian';
  }
  
  if (amount > 0) {
    return `+${amount.toLocaleString()} ${currencySymbol}`;
  }
  
  return `${amount.toLocaleString()} ${currencySymbol}`;
}

// Format deadline change for display
export function formatDeadlineChange(days: number): string {
  if (days === 0) {
    return 'Bez zmian';
  }
  
  if (days > 0) {
    return `+${days} ${days === 1 ? 'dzień' : 'dni'} później`;
  }
  
  return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'dzień' : 'dni'} wcześniej`;
}
