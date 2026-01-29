import {
  RateCardRole,
  TalentLevel,
  ComplexityTier,
  PricingPolicy,
  RushLevel,
  OrderFinancials,
  TaskTemplate,
  DEFAULT_RATE_CARDS,
  DEFAULT_PRICING_POLICY,
} from '../types/pricing';

// ============================================
// LABOR COST CALCULATION
// ============================================

export type LaborCostInput = {
  roleKey: string;
  talentLevel: TalentLevel;
  durationMinutes: number;
  complexityTier: ComplexityTier;
  isNight?: boolean;      // 22:00-06:00
  isWeekend?: boolean;    // Sat-Sun
  isHoliday?: boolean;
  rushLevel?: RushLevel;
  rateCard?: RateCardRole;
  policy?: PricingPolicy;
};

export type LaborCostResult = {
  baseCost: number;
  levelMultiplier: number;
  complexityMultiplier: number;
  timeMultiplier: number;
  rushMultiplier: number;
  finalCost: number;
  billableHours: number;
};

/**
 * Calculate labor cost for a task
 * Formula: (hours) × baseRate × levelMultiplier × complexityMultiplier × timeMultiplier × rushMultiplier
 */
export function calculateLaborCost(input: LaborCostInput): LaborCostResult {
  const policy = input.policy || DEFAULT_PRICING_POLICY;
  const rateCard = input.rateCard || DEFAULT_RATE_CARDS.find(rc => rc.roleKey === input.roleKey);
  
  if (!rateCard) {
    throw new Error(`No rate card found for role: ${input.roleKey}`);
  }

  // Round up to minimum billable minutes
  const billableMinutes = Math.max(input.durationMinutes, rateCard.minBillableMinutes);
  const billableHours = billableMinutes / 60;

  // Base rate
  const baseHourlyRate = rateCard.baseHourlyCostPLN;

  // Level multiplier
  const levelMultiplier = rateCard.levelMultiplier[input.talentLevel];

  // Complexity multiplier
  const complexityMultiplier = policy.complexityMultipliers[input.complexityTier];

  // Time multiplier (take highest if multiple apply)
  let timeMultiplier = 1.0;
  if (input.isHoliday) {
    timeMultiplier = policy.timeMultipliers.holiday;
  } else if (input.isWeekend) {
    timeMultiplier = Math.max(timeMultiplier, policy.timeMultipliers.weekend);
  } else if (input.isNight) {
    timeMultiplier = Math.max(timeMultiplier, policy.timeMultipliers.night);
  }

  // Rush multiplier
  const rushLevel = input.rushLevel ?? 0;
  const rushMultiplier = policy.rushMultipliers[`level${rushLevel}` as keyof typeof policy.rushMultipliers];

  // Final calculation
  const baseCost = baseHourlyRate * billableHours;
  const finalCost = baseCost * levelMultiplier * complexityMultiplier * timeMultiplier * rushMultiplier;

  return {
    baseCost,
    levelMultiplier,
    complexityMultiplier,
    timeMultiplier,
    rushMultiplier,
    finalCost,
    billableHours,
  };
}

// ============================================
// RUSH LEVEL CALCULATION
// ============================================

export type RushLevelInput = {
  requestedDeliveryDate: string; // ISO date
  requiredStartDate: string; // ISO date (calculated from task dependencies)
};

export function calculateRushLevel(input: RushLevelInput): RushLevel {
  const now = new Date();
  const required = new Date(input.requiredStartDate);
  
  const daysDiff = Math.floor((required.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff >= 0) {
    return 0; // No rush
  } else if (daysDiff >= -2) {
    return 1; // Slight rush (today-1 to today-2)
  } else if (daysDiff >= -7) {
    return 2; // Moderate rush (today-3 to today-7)
  } else {
    return 3; // Critical rush (<= today-8)
  }
}

// ============================================
// TRAVEL COST CALCULATION
// ============================================

export type TravelCostInput = {
  distanceKm: number;
  travelTimeMinutes: number;
  roleKey: string;
  talentLevel: TalentLevel;
  isOvernight?: boolean;
  policy?: PricingPolicy;
  rateCard?: RateCardRole;
};

export type TravelCostResult = {
  kmCost: number;
  timeCost: number;
  perDiem: number;
  totalCost: number;
};

export function calculateTravelCost(input: TravelCostInput): TravelCostResult {
  const policy = input.policy || DEFAULT_PRICING_POLICY;
  const rateCard = input.rateCard || DEFAULT_RATE_CARDS.find(rc => rc.roleKey === input.roleKey);

  if (!rateCard) {
    throw new Error(`No rate card found for role: ${input.roleKey}`);
  }

  // KM cost
  const kmCost = input.distanceKm * policy.travelCostPerKmPLN;

  // Time cost (50% of role rate)
  const travelHours = input.travelTimeMinutes / 60;
  const baseRate = rateCard.baseHourlyCostPLN * rateCard.levelMultiplier[input.talentLevel];
  const timeCost = travelHours * baseRate * (policy.travelTimeRatePct / 100);

  // Per diem (if overnight or long distance)
  let perDiem = 0;
  if (input.isOvernight || input.distanceKm > policy.longDistanceThresholdKm) {
    perDiem = policy.perDiemPLN;
  }

  return {
    kmCost,
    timeCost,
    perDiem,
    totalCost: kmCost + timeCost + perDiem,
  };
}

// ============================================
// PACKAGE PRICING CALCULATION
// ============================================

export type PackagePricingInput = {
  tasks: TaskTemplate[];
  talentLevels: Map<string, TalentLevel>; // taskId -> talent level
  rushLevel?: RushLevel;
  travelCost?: number;
  gearCost?: number;
  licensesCost?: number;
  targetMarginPct?: number;
  minimumMarginPct?: number;
  policy?: PricingPolicy;
};

export type PackagePricingResult = {
  // Costs
  directCosts: {
    laborCost: number;
    travelCost: number;
    gearCost: number;
    licensesCost: number;
    total: number;
  };
  overheadAmount: number;
  contingencyAmount: number;
  learningBudgetAmount: number;
  totalInternalCost: number;
  
  // Pricing
  targetMarginPct: number;
  minimumMarginPct: number;
  clientPrice: number;
  clientPriceRounded: number; // Rounded to 50 PLN
  
  // Margin
  marginAmount: number;
  marginPct: number;
  
  // Warnings
  warnings: string[];
  isBelowMinimumMargin: boolean;
};

export function calculatePackagePricing(input: PackagePricingInput): PackagePricingResult {
  const policy = input.policy || DEFAULT_PRICING_POLICY;
  const targetMarginPct = input.targetMarginPct ?? policy.targetGrossMarginPct;
  const minimumMarginPct = input.minimumMarginPct ?? policy.minimumGrossMarginPct;

  const warnings: string[] = [];

  // Calculate labor cost for all tasks
  let laborCost = 0;
  for (const task of input.tasks) {
    const talentLevel = input.talentLevels.get(task.id) || 'Mid';
    
    const laborResult = calculateLaborCost({
      roleKey: task.roleKeyRequired,
      talentLevel,
      durationMinutes: task.defaultDurationMinutes,
      complexityTier: task.complexityTier,
      rushLevel: input.rushLevel,
      policy,
    });
    
    laborCost += laborResult.finalCost;
  }

  // Direct costs
  const directCosts = {
    laborCost,
    travelCost: input.travelCost || 0,
    gearCost: input.gearCost || 0,
    licensesCost: input.licensesCost || 0,
    total: 0,
  };
  directCosts.total = directCosts.laborCost + directCosts.travelCost + directCosts.gearCost + directCosts.licensesCost;

  // Overhead (on labor + travel + gear)
  const overheadBase = directCosts.laborCost + directCosts.travelCost + directCosts.gearCost;
  const overheadAmount = overheadBase * (policy.overheadPct / 100);

  // Contingency (on labor + travel + gear)
  const contingencyAmount = overheadBase * (policy.contingencyPct / 100);

  // Learning budget (on labor only)
  const learningBudgetAmount = directCosts.laborCost * (policy.learningBudgetPct / 100);

  // Total internal cost
  const totalInternalCost = directCosts.total + overheadAmount + contingencyAmount + learningBudgetAmount;

  // Client price (before rounding)
  const clientPrice = totalInternalCost / (1 - targetMarginPct / 100);

  // Round to nearest 50 PLN
  const clientPriceRounded = Math.round(clientPrice / 50) * 50;

  // Actual margin after rounding
  const marginAmount = clientPriceRounded - totalInternalCost;
  const marginPct = (marginAmount / clientPriceRounded) * 100;

  // Check if below minimum margin
  const isBelowMinimumMargin = marginPct < minimumMarginPct;
  if (isBelowMinimumMargin) {
    warnings.push(`Margin ${marginPct.toFixed(1)}% is below minimum ${minimumMarginPct}%`);
  }

  // Rush warnings
  if (input.rushLevel && input.rushLevel >= 2) {
    warnings.push(`Rush Level ${input.rushLevel} applied - requires PM verification`);
  }

  return {
    directCosts,
    overheadAmount,
    contingencyAmount,
    learningBudgetAmount,
    totalInternalCost,
    targetMarginPct,
    minimumMarginPct,
    clientPrice,
    clientPriceRounded,
    marginAmount,
    marginPct,
    warnings,
    isBelowMinimumMargin,
  };
}

// ============================================
// BONUS CALCULATION
// ============================================

export type BonusCalculationInput = {
  taskLaborCost: number;
  completedAt: string;
  dueDate: string;
  revisionCount: number;
};

export type BonusCalculationResult = {
  onTimeBonus: number;
  qualityBonus: number;
  totalBonus: number;
  earnedBadges: string[];
};

/**
 * Calculate on-time and quality bonuses
 */
export function calculateTaskBonus(input: BonusCalculationInput): BonusCalculationResult {
  const completed = new Date(input.completedAt);
  const due = new Date(input.dueDate);
  
  const hoursEarly = (due.getTime() - completed.getTime()) / (1000 * 60 * 60);
  
  let onTimeBonus = 0;
  const earnedBadges: string[] = [];

  // On-time bonus
  if (hoursEarly >= 24) {
    // 24h+ early: 8% bonus (cap 220 PLN)
    onTimeBonus = Math.min(input.taskLaborCost * 0.08, 220);
    earnedBadges.push('Early Delivery');
  } else if (hoursEarly >= 0) {
    // On time: 5% bonus (cap 150 PLN)
    onTimeBonus = Math.min(input.taskLaborCost * 0.05, 150);
  }
  // Late: no bonus

  // Quality bonus
  let qualityBonus = 0;
  if (input.revisionCount <= 1) {
    // 1 or fewer revisions: 5% bonus (cap 200 PLN)
    qualityBonus = Math.min(input.taskLaborCost * 0.05, 200);
    if (input.revisionCount === 0) {
      earnedBadges.push('First Time Right');
    }
  }

  return {
    onTimeBonus,
    qualityBonus,
    totalBonus: onTimeBonus + qualityBonus,
    earnedBadges,
  };
}

// ============================================
// MENTORING COST CALCULATION
// ============================================

export type MentoringCostInput = {
  durationMinutes: number;
  policy?: PricingPolicy;
};

export function calculateMentoringCost(input: MentoringCostInput): number {
  const policy = input.policy || DEFAULT_PRICING_POLICY;
  
  // Round up to minimum billable minutes
  const billableMinutes = Math.max(input.durationMinutes, policy.mentorMinBillableMinutes);
  const billableHours = billableMinutes / 60;
  
  return billableHours * policy.mentorHourlyRatePLN;
}

// ============================================
// PASS-THROUGH FEES
// ============================================

export function calculateLicensingFee(baseCost: number, policy?: PricingPolicy): number {
  const p = policy || DEFAULT_PRICING_POLICY;
  return baseCost * (p.licensingHandlingFeePct / 100);
}

export function calculateRentalFee(baseCost: number, policy?: PricingPolicy): number {
  const p = policy || DEFAULT_PRICING_POLICY;
  return baseCost * (p.rentalHandlingFeePct / 100);
}

// ============================================
// REPUTATION SCORING
// ============================================

export type ReputationUpdate = {
  action: 'ON_TIME' | 'EARLY' | 'LATE_24H' | 'LATE_72H' | 'QUALITY_BONUS' | 'REWORK';
  currentScore: number;
};

export function updateReputationScore(update: ReputationUpdate): number {
  let delta = 0;
  
  switch (update.action) {
    case 'ON_TIME':
      delta = 2;
      break;
    case 'EARLY':
      delta = 2;
      break;
    case 'LATE_24H':
      delta = -3;
      break;
    case 'LATE_72H':
      delta = -6;
      break;
    case 'QUALITY_BONUS':
      delta = 2;
      break;
    case 'REWORK':
      delta = -1;
      break;
  }
  
  // Cap score between 0-100
  const newScore = Math.max(0, Math.min(100, update.currentScore + delta));
  
  return newScore;
}

// ============================================
// SKILL FIT CHECKING
// ============================================

export type SkillFitInput = {
  talentSkillLevel: number; // 1-5
  requiredSkillLevel: number; // 1-5
};

export type SkillFitResult = {
  fit: 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE' | 'REQUIRES_MENTOR' | 'SWAP_REQUIRED';
  confidence: number; // 0-100
  recommendation: string;
};

export function checkSkillFit(input: SkillFitInput): SkillFitResult {
  const diff = input.requiredSkillLevel - input.talentSkillLevel;
  
  if (diff <= 0) {
    // Talent skill >= required
    return {
      fit: 'EXCELLENT',
      confidence: 100,
      recommendation: 'Perfect match or overqualified',
    };
  } else if (diff === 1) {
    // 1 level below
    return {
      fit: 'ACCEPTABLE',
      confidence: 50,
      recommendation: 'Acceptable, but consider mentoring for better outcome',
    };
  } else {
    // 2+ levels below
    return {
      fit: 'SWAP_REQUIRED',
      confidence: 20,
      recommendation: 'Skill gap too large - swap required or mentor mandatory',
    };
  }
}
