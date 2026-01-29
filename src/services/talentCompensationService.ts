/**
 * TALENT COMPENSATION SERVICE
 * 
 * Calculate talent compensation based on:
 * - Role-based rates (hourly/daily/project)
 * - Rush multiplier (1.0-1.5)
 * - Success Fees (4 types of bonuses)
 */

import { Order, TalentCompensationComplete, TalentSuccessFee, TalentPerformanceMetrics, TalentRole } from '../types/core';

// ============================================================================
// CONFIGURATION (Admin-configurable in production)
// ============================================================================

export type TalentCompensationRules = {
  baseRates: {
    [role in TalentRole]: {
      hourlyMin: number;
      hourlyMax: number;
      hourlyTypical: number;
      dailyMin: number;
      dailyMax: number;
      dailyTypical: number;
      projectMin?: number;
      projectMax?: number;
      projectTypical?: number;
    };
  };
  successFeePercentages: {
    firstPassApproval: { min: number; max: number };
    lowRework: { min: number; max: number };
    onTimeDelivery: { min: number; max: number };
    clientSatisfaction: { min: number; max: number };
  };
  rushMultipliers: {
    ultraRush: number;  // ≤1 day
    highRush: number;   // ≤3 days
    rush: number;       // ≤7 days
  };
  currency: string;
};

// Default rules (can be overridden by admin)
export const DEFAULT_TALENT_COMPENSATION_RULES: TalentCompensationRules = {
  baseRates: {
    CAMERA_OPERATOR: {
      hourlyMin: 200, hourlyMax: 400, hourlyTypical: 300,
      dailyMin: 1500, dailyMax: 3000, dailyTypical: 2200,
      projectMin: 3000, projectMax: 8000, projectTypical: 5000
    },
    EDITOR: {
      hourlyMin: 150, hourlyMax: 350, hourlyTypical: 250,
      dailyMin: 1200, dailyMax: 2800, dailyTypical: 2000,
      projectMin: 2500, projectMax: 7000, projectTypical: 4500
    },
    MOTION_DESIGNER: {
      hourlyMin: 180, hourlyMax: 400, hourlyTypical: 280,
      dailyMin: 1400, dailyMax: 3200, dailyTypical: 2300,
      projectMin: 3000, projectMax: 10000, projectTypical: 6000
    },
    COLORIST: {
      hourlyMin: 150, hourlyMax: 350, hourlyTypical: 250,
      dailyMin: 1200, dailyMax: 2800, dailyTypical: 2000,
      projectMin: 2000, projectMax: 6000, projectTypical: 4000
    },
    SOUND_DESIGNER: {
      hourlyMin: 120, hourlyMax: 300, hourlyTypical: 200,
      dailyMin: 1000, dailyMax: 2400, dailyTypical: 1700,
      projectMin: 2000, projectMax: 5000, projectTypical: 3500
    },
    DOP: {
      hourlyMin: 300, hourlyMax: 600, hourlyTypical: 450,
      dailyMin: 2400, dailyMax: 4800, dailyTypical: 3600,
      projectMin: 5000, projectMax: 15000, projectTypical: 10000
    },
    GAFFER: {
      hourlyMin: 150, hourlyMax: 300, hourlyTypical: 220,
      dailyMin: 1200, dailyMax: 2400, dailyTypical: 1800,
      projectMin: 2500, projectMax: 6000, projectTypical: 4000
    },
    PHOTOGRAPHER: {
      hourlyMin: 200, hourlyMax: 500, hourlyTypical: 350,
      dailyMin: 1600, dailyMax: 4000, dailyTypical: 2800,
      projectMin: 3000, projectMax: 10000, projectTypical: 6500
    },
    ASSISTANT: {
      hourlyMin: 80, hourlyMax: 150, hourlyTypical: 100,
      dailyMin: 600, dailyMax: 1200, dailyTypical: 800,
      projectMin: 1000, projectMax: 2500, projectTypical: 1500
    }
  },
  successFeePercentages: {
    firstPassApproval: { min: 10, max: 20 },
    lowRework: { min: 5, max: 15 },
    onTimeDelivery: { min: 5, max: 10 },
    clientSatisfaction: { min: 0, max: 10 }
  },
  rushMultipliers: {
    ultraRush: 1.5,  // +50%
    highRush: 1.3,   // +30%
    rush: 1.15       // +15%
  },
  currency: 'PLN'
};

// ============================================================================
// BASE RATE CALCULATION
// ============================================================================

/**
 * Calculate base rate from role and rate type
 */
export function calculateBaseRate(
  role: TalentRole,
  rateType: 'HOURLY' | 'DAILY' | 'PROJECT',
  quantity: number = 1,
  rules: TalentCompensationRules = DEFAULT_TALENT_COMPENSATION_RULES
): number {
  const rates = rules.baseRates[role];
  
  if (!rates) {
    console.warn(`No base rates for role ${role}, using ASSISTANT as fallback`);
    return rules.baseRates.ASSISTANT.hourlyTypical * 8; // 8h fallback
  }

  switch (rateType) {
    case 'HOURLY':
      return rates.hourlyTypical * quantity;
    case 'DAILY':
      return rates.dailyTypical * quantity;
    case 'PROJECT':
      return rates.projectTypical || rates.dailyTypical * 2;
    default:
      return rates.dailyTypical;
  }
}

/**
 * Calculate rush multiplier based on deadline urgency
 */
export function calculateTalentRushMultiplier(
  order: Order,
  rules: TalentCompensationRules = DEFAULT_TALENT_COMPENSATION_RULES
): number {
  // If no rush flag, no multiplier
  if (!order.rushDelivery) {
    return 1.0;
  }

  // If no shoot date, assume moderate rush
  if (!order.shootDate) {
    return rules.rushMultipliers.rush;
  }

  const now = new Date();
  const shootDate = new Date(order.shootDate);
  const daysToDeadline = Math.ceil((shootDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysToDeadline <= 1) {
    return rules.rushMultipliers.ultraRush;
  } else if (daysToDeadline <= 3) {
    return rules.rushMultipliers.highRush;
  } else if (daysToDeadline <= 7) {
    return rules.rushMultipliers.rush;
  }

  return 1.0;
}

/**
 * Calculate final base rate (with rush multiplier)
 */
export function calculateFinalBaseRate(
  role: TalentRole,
  rateType: 'HOURLY' | 'DAILY' | 'PROJECT',
  quantity: number,
  order: Order,
  rules: TalentCompensationRules = DEFAULT_TALENT_COMPENSATION_RULES
): {
  amount: number;
  role: TalentRole;
  rateType: 'HOURLY' | 'DAILY' | 'PROJECT';
  hours?: number;
  days?: number;
  calculation: string;
  rushMultiplier: number;
  baseBeforeRush: number;
} {
  const baseBeforeRush = calculateBaseRate(role, rateType, quantity, rules);
  const rushMultiplier = calculateTalentRushMultiplier(order, rules);
  const amount = Math.round(baseBeforeRush * rushMultiplier);

  let calculation = '';
  let hours: number | undefined;
  let days: number | undefined;

  switch (rateType) {
    case 'HOURLY':
      hours = quantity;
      const hourlyRate = rules.baseRates[role].hourlyTypical;
      calculation = `${quantity}h × ${hourlyRate.toLocaleString()} ${rules.currency}/h`;
      break;
    case 'DAILY':
      days = quantity;
      const dailyRate = rules.baseRates[role].dailyTypical;
      calculation = `${quantity}d × ${dailyRate.toLocaleString()} ${rules.currency}/d`;
      break;
    case 'PROJECT':
      calculation = `Project rate (${role})`;
      break;
  }

  if (rushMultiplier > 1.0) {
    calculation += ` × ${rushMultiplier}x (rush)`;
  }

  return {
    amount,
    role,
    rateType,
    hours,
    days,
    calculation,
    rushMultiplier,
    baseBeforeRush
  };
}

// ============================================================================
// SUCCESS FEES CALCULATION
// ============================================================================

/**
 * Generate success fee structures (pending, before evaluation)
 */
export function generateTalentSuccessFees(
  baseRateAmount: number,
  role: TalentRole,
  rules: TalentCompensationRules = DEFAULT_TALENT_COMPENSATION_RULES,
  language: 'pl' | 'en' = 'pl'
): TalentSuccessFee[] {
  const fees: TalentSuccessFee[] = [];

  // 1. First-Pass Approval (10-20%)
  const firstPassPercentage = rules.successFeePercentages.firstPassApproval.max;
  fees.push({
    type: 'FIRST_PASS_APPROVAL',
    basePercentage: firstPassPercentage,
    maxAmount: Math.round(baseRateAmount * (firstPassPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl' 
          ? 'Pierwsza dostawa zaakceptowana (zero rewizji)'
          : 'First delivery approved (zero revisions)'
      }
    ]
  });

  // 2. Low Rework (5-15%)
  const lowReworkPercentage = rules.successFeePercentages.lowRework.max;
  fees.push({
    type: 'LOW_REWORK',
    basePercentage: lowReworkPercentage,
    maxAmount: Math.round(baseRateAmount * (lowReworkPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? 'Minimalne rework (≤ threshold)'
          : 'Minimal rework (≤ threshold)'
      },
      {
        condition: language === 'pl'
          ? 'Brak krytycznych problemów technicznych'
          : 'No critical technical issues'
      }
    ]
  });

  // 3. On-Time Delivery (5-10%)
  const onTimePercentage = rules.successFeePercentages.onTimeDelivery.max;
  fees.push({
    type: 'ON_TIME_DELIVERY',
    basePercentage: onTimePercentage,
    maxAmount: Math.round(baseRateAmount * (onTimePercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? 'Dostawa ≤ deadline'
          : 'Delivery ≤ deadline'
      }
    ]
  });

  // 4. Client Satisfaction (0-10%)
  const satisfactionPercentage = rules.successFeePercentages.clientSatisfaction.max;
  fees.push({
    type: 'CLIENT_SATISFACTION',
    basePercentage: satisfactionPercentage,
    maxAmount: Math.round(baseRateAmount * (satisfactionPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? 'Rating ≥4/5 lub quality score ≥85% (opcjonalnie)'
          : 'Rating ≥4/5 or quality score ≥85% (optional)'
      }
    ]
  });

  return fees;
}

/**
 * Evaluate success fees based on performance metrics
 */
export function evaluateTalentSuccessFees(
  successFees: TalentSuccessFee[],
  performanceMetrics: TalentPerformanceMetrics,
  language: 'pl' | 'en' = 'pl'
): TalentSuccessFee[] {
  const evaluatedFees = successFees.map(fee => {
    const evaluated = { ...fee };
    evaluated.evaluatedAt = new Date().toISOString();

    switch (fee.type) {
      case 'FIRST_PASS_APPROVAL':
        return evaluateFirstPassFee(evaluated, performanceMetrics, language);
      
      case 'LOW_REWORK':
        return evaluateLowReworkFee(evaluated, performanceMetrics, language);
      
      case 'ON_TIME_DELIVERY':
        return evaluateOnTimeTalentFee(evaluated, performanceMetrics, language);
      
      case 'CLIENT_SATISFACTION':
        return evaluateSatisfactionTalentFee(evaluated, performanceMetrics, language);
      
      default:
        return evaluated;
    }
  });

  return evaluatedFees;
}

function evaluateFirstPassFee(
  fee: TalentSuccessFee,
  metrics: TalentPerformanceMetrics,
  language: 'pl' | 'en'
): TalentSuccessFee {
  if (metrics.firstPassApproved && metrics.revisionRounds === 0) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl'
      ? 'Pierwsza dostawa zaakceptowana - zero rewizji!'
      : 'First delivery approved - zero revisions!';
    fee.triggers[0].met = true;
  } else if (metrics.revisionRounds <= 1) {
    fee.status = 'PARTIAL';
    fee.earnedPercentage = Math.round(fee.basePercentage * 0.5);
    fee.earnedAmount = Math.round(fee.maxAmount * 0.5);
    fee.reason = language === 'pl'
      ? `Jedna runda rewizji (${metrics.revisionRounds})`
      : `One revision round (${metrics.revisionRounds})`;
    fee.triggers[0].met = false;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Wiele rewizji: ${metrics.revisionRounds}`
      : `Multiple revisions: ${metrics.revisionRounds}`;
    fee.triggers[0].met = false;
  }

  return fee;
}

function evaluateLowReworkFee(
  fee: TalentSuccessFee,
  metrics: TalentPerformanceMetrics,
  language: 'pl' | 'en'
): TalentSuccessFee {
  const reworkOK = metrics.reworkHours !== undefined 
    ? metrics.reworkHours <= (metrics.reworkThreshold || 2)
    : true;
  const noIssues = metrics.criticalIssues.length === 0;

  if (reworkOK && noIssues) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl'
      ? `Minimalny rework: ${metrics.reworkHours || 0}h, zero problemów`
      : `Minimal rework: ${metrics.reworkHours || 0}h, zero issues`;
    fee.triggers[0].met = true;
    fee.triggers[1].met = true;
  } else if (reworkOK || noIssues) {
    fee.status = 'PARTIAL';
    fee.earnedPercentage = Math.round(fee.basePercentage * 0.6);
    fee.earnedAmount = Math.round(fee.maxAmount * 0.6);
    fee.reason = language === 'pl'
      ? `Częściowe: ${!reworkOK ? `rework ${metrics.reworkHours}h` : ''} ${!noIssues ? `${metrics.criticalIssues.length} problemy` : ''}`
      : `Partial: ${!reworkOK ? `rework ${metrics.reworkHours}h` : ''} ${!noIssues ? `${metrics.criticalIssues.length} issues` : ''}`;
    fee.triggers[0].met = reworkOK;
    fee.triggers[1].met = noIssues;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Dużo rework: ${metrics.reworkHours}h, ${metrics.criticalIssues.length} problemów`
      : `High rework: ${metrics.reworkHours}h, ${metrics.criticalIssues.length} issues`;
    fee.triggers[0].met = false;
    fee.triggers[1].met = false;
  }

  return fee;
}

function evaluateOnTimeTalentFee(
  fee: TalentSuccessFee,
  metrics: TalentPerformanceMetrics,
  language: 'pl' | 'en'
): TalentSuccessFee {
  const onTime = metrics.deliveryStatus === 'ON_TIME' || metrics.deliveryStatus === 'EARLY';

  if (onTime) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl'
      ? `Dostawa ${metrics.deliveryStatus === 'EARLY' ? 'przed czasem' : 'na czas'}`
      : `Delivery ${metrics.deliveryStatus === 'EARLY' ? 'early' : 'on time'}`;
    fee.triggers[0].met = true;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Opóźnienie: ${metrics.hoursDelayed || 0}h`
      : `Delayed: ${metrics.hoursDelayed || 0}h`;
    fee.triggers[0].met = false;
  }

  return fee;
}

function evaluateSatisfactionTalentFee(
  fee: TalentSuccessFee,
  metrics: TalentPerformanceMetrics,
  language: 'pl' | 'en'
): TalentSuccessFee {
  const rating = metrics.clientRating;
  const qualityScore = metrics.qualityScore;

  if (rating !== undefined || qualityScore !== undefined) {
    const ratingOK = rating !== undefined && rating >= 4;
    const qualityOK = qualityScore !== undefined && qualityScore >= 85;

    if (ratingOK || qualityOK) {
      fee.status = 'EARNED';
      fee.earnedPercentage = fee.basePercentage;
      fee.earnedAmount = fee.maxAmount;
      fee.reason = language === 'pl'
        ? `Wysoka jakość: ${rating ? `${rating}/5` : ''} ${qualityScore ? `${qualityScore}%` : ''}`
        : `High quality: ${rating ? `${rating}/5` : ''} ${qualityScore ? `${qualityScore}%` : ''}`;
      fee.triggers[0].met = true;
    } else {
      fee.status = 'MISSED';
      fee.earnedPercentage = 0;
      fee.earnedAmount = 0;
      fee.reason = language === 'pl'
        ? `Niska ocena: ${rating ? `${rating}/5` : ''} ${qualityScore ? `${qualityScore}%` : ''}`
        : `Low rating: ${rating ? `${rating}/5` : ''} ${qualityScore ? `${qualityScore}%` : ''}`;
      fee.triggers[0].met = false;
    }
  } else {
    // No rating provided - neutral (no bonus, no penalty)
    fee.status = 'PENDING';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? 'Brak oceny (opcjonalny bonus)'
      : 'No rating (optional bonus)';
  }

  return fee;
}

// ============================================================================
// COMPLETE COMPENSATION CALCULATION
// ============================================================================

/**
 * Calculate complete talent compensation (base + success fees)
 */
export function calculateTalentCompensation(
  role: TalentRole,
  rateType: 'HOURLY' | 'DAILY' | 'PROJECT',
  quantity: number,
  order: Order,
  performanceMetrics?: TalentPerformanceMetrics,
  rules: TalentCompensationRules = DEFAULT_TALENT_COMPENSATION_RULES,
  language: 'pl' | 'en' = 'pl'
): TalentCompensationComplete {
  // 1. Calculate base rate
  const baseRate = calculateFinalBaseRate(role, rateType, quantity, order, rules);

  // 2. Generate success fees (pending or evaluated)
  let successFees = generateTalentSuccessFees(baseRate.amount, role, rules, language);
  
  if (performanceMetrics) {
    successFees = evaluateTalentSuccessFees(successFees, performanceMetrics, language);
  }

  // 3. Calculate totals
  const totalSuccessFees = successFees.reduce((sum, fee) => sum + (fee.earnedAmount || 0), 0);
  const totalPotentialSuccessFees = successFees.reduce((sum, fee) => sum + fee.maxAmount, 0);
  const totalCompensation = baseRate.amount + totalSuccessFees;
  const projectedMin = baseRate.amount;
  const projectedMax = baseRate.amount + totalPotentialSuccessFees;

  // 4. Generate breakdown
  const breakdown: string[] = [
    `${language === 'pl' ? 'Stawka bazowa' : 'Base rate'}: ${baseRate.amount.toLocaleString()} ${rules.currency}`
  ];
  
  successFees.forEach(fee => {
    if (fee.earnedAmount && fee.earnedAmount > 0) {
      const label = getTalentSuccessFeeLabel(fee.type, language);
      breakdown.push(`${label}: +${fee.earnedAmount.toLocaleString()} ${rules.currency}`);
    }
  });

  // 5. Determine status
  let status: TalentCompensationComplete['status'] = 'PENDING';
  if (performanceMetrics?.evaluatedAt) {
    status = 'EVALUATION';
  }

  return {
    baseRate: {
      amount: baseRate.amount,
      role: baseRate.role,
      rateType: baseRate.rateType,
      hours: baseRate.hours,
      days: baseRate.days,
      currency: rules.currency,
      calculation: baseRate.calculation,
      rushMultiplier: baseRate.rushMultiplier > 1 ? baseRate.rushMultiplier : undefined,
      baseBeforeRush: baseRate.rushMultiplier > 1 ? baseRate.baseBeforeRush : undefined
    },
    successFees,
    totalSuccessFees,
    totalPotentialSuccessFees,
    totalCompensation,
    projectedMin,
    projectedMax,
    status,
    breakdown
  };
}

function getTalentSuccessFeeLabel(type: TalentSuccessFee['type'], language: 'pl' | 'en'): string {
  const labels = {
    pl: {
      FIRST_PASS_APPROVAL: 'First-Pass Approval',
      LOW_REWORK: 'Low Rework',
      ON_TIME_DELIVERY: 'On-Time Delivery',
      CLIENT_SATISFACTION: 'Client Satisfaction'
    },
    en: {
      FIRST_PASS_APPROVAL: 'First-Pass Approval',
      LOW_REWORK: 'Low Rework',
      ON_TIME_DELIVERY: 'On-Time Delivery',
      CLIENT_SATISFACTION: 'Client Satisfaction'
    }
  };

  return labels[language][type];
}

/**
 * Get compensation summary (for display)
 */
export function getTalentCompensationSummary(
  compensation: TalentCompensationComplete,
  language: 'pl' | 'en' = 'pl'
): {
  title: string;
  subtitle: string;
  baseRateDisplay: string;
  successFeesDisplay: string;
  totalDisplay: string;
  potentialRange?: string;
} {
  const isPending = compensation.status === 'PENDING' || compensation.status === 'IN_PROGRESS';

  return {
    title: language === 'pl' ? 'Wynagrodzenie Talent' : 'Talent Compensation',
    subtitle: isPending 
      ? (language === 'pl' ? 'Prognoza zarobków' : 'Projected earnings')
      : (language === 'pl' ? 'Obliczone wynagrodzenie' : 'Calculated compensation'),
    baseRateDisplay: `${compensation.baseRate.amount.toLocaleString()} ${compensation.baseRate.currency}`,
    successFeesDisplay: isPending
      ? `+${compensation.totalPotentialSuccessFees.toLocaleString()} ${compensation.baseRate.currency} ${language === 'pl' ? '(potencjalnie)' : '(potential)'}`
      : `+${compensation.totalSuccessFees.toLocaleString()} ${compensation.baseRate.currency}`,
    totalDisplay: `${compensation.totalCompensation.toLocaleString()} ${compensation.baseRate.currency}`,
    potentialRange: isPending 
      ? `${compensation.projectedMin.toLocaleString()} - ${compensation.projectedMax.toLocaleString()} ${compensation.baseRate.currency}`
      : undefined
  };
}
