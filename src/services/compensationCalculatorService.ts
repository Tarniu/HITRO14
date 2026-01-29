/**
 * COMPENSATION CALCULATOR SERVICE
 * 
 * Calculate PM & Talent compensation based on:
 * - Capacity Units (1-5) → Base Fee
 * - Rush Multiplier (1.0-1.6)
 * - Success Fees (4 types of bonuses)
 */

import { Order, PMCompensationComplete, SuccessFee, PMPerformanceMetrics } from '../types/core';
import { calculateLoadScore } from './pmLoadScoreService';

// ============================================================================
// CONFIGURATION (Admin-configurable in production)
// ============================================================================

export type CompensationRules = {
  baseFeeRanges: {
    [units: number]: {
      min: number;
      max: number;
      typical: number;
    };
  };
  successFeePercentages: {
    onTimeDelivery: { min: number; max: number };
    slaCommunication: { min: number; max: number };
    qualityLowChaos: { min: number; max: number };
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
export const DEFAULT_COMPENSATION_RULES: CompensationRules = {
  baseFeeRanges: {
    1: { min: 600, max: 900, typical: 750 },      // Small / Package
    2: { min: 1000, max: 1500, typical: 1250 },   // Standard
    3: { min: 1800, max: 2800, typical: 2300 },   // Complex
    4: { min: 3000, max: 4500, typical: 3750 },   // High Complexity
    5: { min: 5000, max: 7500, typical: 6250 }    // Enterprise
  },
  successFeePercentages: {
    onTimeDelivery: { min: 10, max: 15 },
    slaCommunication: { min: 5, max: 10 },
    qualityLowChaos: { min: 5, max: 15 },
    clientSatisfaction: { min: 0, max: 10 }
  },
  rushMultipliers: {
    ultraRush: 1.6,  // +60%
    highRush: 1.4,   // +40%
    rush: 1.2        // +20%
  },
  currency: 'PLN'
};

// ============================================================================
// BASE FEE CALCULATION
// ============================================================================

/**
 * Calculate base fee from capacity units
 */
export function calculateBaseFee(
  capacityUnits: number,
  rules: CompensationRules = DEFAULT_COMPENSATION_RULES
): number {
  const range = rules.baseFeeRanges[capacityUnits];
  
  if (!range) {
    console.warn(`No base fee range for ${capacityUnits} units, using 1 unit as fallback`);
    return rules.baseFeeRanges[1].typical;
  }
  
  return range.typical;
}

/**
 * Calculate rush multiplier based on deadline urgency
 */
export function calculateRushMultiplier(
  order: Order,
  rules: CompensationRules = DEFAULT_COMPENSATION_RULES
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
 * Calculate final base fee (with rush multiplier)
 */
export function calculateFinalBaseFee(
  order: Order,
  rules: CompensationRules = DEFAULT_COMPENSATION_RULES
): {
  amount: number;
  capacityUnits: number;
  calculation: string;
  rushMultiplier: number;
  baseBeforeRush: number;
} {
  const loadScore = calculateLoadScore(order);
  const capacityUnits = loadScore.capacityUnits;
  const baseBeforeRush = calculateBaseFee(capacityUnits, rules);
  const rushMultiplier = calculateRushMultiplier(order, rules);
  const amount = Math.round(baseBeforeRush * rushMultiplier);

  let calculation = `${capacityUnits} units × ${baseBeforeRush.toLocaleString()} ${rules.currency}`;
  if (rushMultiplier > 1.0) {
    calculation += ` × ${rushMultiplier}x (rush)`;
  }

  return {
    amount,
    capacityUnits,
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
export function generateSuccessFees(
  baseFeeAmount: number,
  order: Order,
  rules: CompensationRules = DEFAULT_COMPENSATION_RULES,
  language: 'pl' | 'en' = 'pl'
): SuccessFee[] {
  const fees: SuccessFee[] = [];

  // 1. On-Time Delivery (10-15%)
  const onTimePercentage = rules.successFeePercentages.onTimeDelivery.max;
  fees.push({
    type: 'ON_TIME_DELIVERY',
    basePercentage: onTimePercentage,
    maxAmount: Math.round(baseFeeAmount * (onTimePercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl' 
          ? 'Final delivery ≤ deadline'
          : 'Final delivery ≤ deadline'
      },
      {
        condition: language === 'pl'
          ? 'Brak "At Risk" flagi bez reakcji'
          : 'No "At Risk" flags without response'
      }
    ]
  });

  // 2. SLA Communication (5-10%)
  const slaPercentage = rules.successFeePercentages.slaCommunication.max;
  fees.push({
    type: 'SLA_COMMUNICATION',
    basePercentage: slaPercentage,
    maxAmount: Math.round(baseFeeAmount * (slaPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? 'Średni czas odpowiedzi <2h (dni robocze)'
          : 'Avg response time <2h (business days)'
      },
      {
        condition: language === 'pl'
          ? 'Wszystkie Next Actions zamknięte'
          : 'All Next Actions closed'
      }
    ]
  });

  // 3. Quality / Low Chaos (5-15%)
  const qualityPercentage = rules.successFeePercentages.qualityLowChaos.max;
  fees.push({
    type: 'QUALITY_LOW_CHAOS',
    basePercentage: qualityPercentage,
    maxAmount: Math.round(baseFeeAmount * (qualityPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? `Rundy rewizji ≤ ${order.maxRevisionRounds || 2}`
          : `Revision rounds ≤ ${order.maxRevisionRounds || 2}`
      },
      {
        condition: language === 'pl'
          ? 'Brak krytycznych defektów procesu'
          : 'No critical process defects'
      }
    ]
  });

  // 4. Client Satisfaction (0-10%)
  const satisfactionPercentage = rules.successFeePercentages.clientSatisfaction.max;
  fees.push({
    type: 'CLIENT_SATISFACTION',
    basePercentage: satisfactionPercentage,
    maxAmount: Math.round(baseFeeAmount * (satisfactionPercentage / 100)),
    status: 'PENDING',
    triggers: [
      {
        condition: language === 'pl'
          ? 'NPS ≥8 lub CSAT ≥4/5 (opcjonalnie)'
          : 'NPS ≥8 or CSAT ≥4/5 (optional)'
      }
    ]
  });

  return fees;
}

/**
 * Evaluate success fees based on performance metrics
 */
export function evaluateSuccessFees(
  successFees: SuccessFee[],
  performanceMetrics: PMPerformanceMetrics,
  language: 'pl' | 'en' = 'pl'
): SuccessFee[] {
  const evaluatedFees = successFees.map(fee => {
    const evaluated = { ...fee };
    evaluated.evaluatedAt = new Date().toISOString();

    switch (fee.type) {
      case 'ON_TIME_DELIVERY':
        return evaluateOnTimeFee(evaluated, performanceMetrics, language);
      
      case 'SLA_COMMUNICATION':
        return evaluateSLAFee(evaluated, performanceMetrics, language);
      
      case 'QUALITY_LOW_CHAOS':
        return evaluateQualityFee(evaluated, performanceMetrics, language);
      
      case 'CLIENT_SATISFACTION':
        return evaluateSatisfactionFee(evaluated, performanceMetrics, language);
      
      default:
        return evaluated;
    }
  });

  return evaluatedFees;
}

function evaluateOnTimeFee(
  fee: SuccessFee,
  metrics: PMPerformanceMetrics,
  language: 'pl' | 'en'
): SuccessFee {
  const onTime = metrics.deliveryStatus === 'ON_TIME';
  const noAtRiskIssues = (metrics.atRiskWarningsCount || 0) === 0;

  if (onTime && noAtRiskIssues) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl' 
      ? 'Projekt dostarczony na czas bez opóźnień'
      : 'Project delivered on time without delays';
    fee.triggers = fee.triggers.map(t => ({ ...t, met: true }));
  } else if (onTime && !noAtRiskIssues) {
    fee.status = 'PARTIAL';
    fee.earnedPercentage = Math.round(fee.basePercentage * 0.5);
    fee.earnedAmount = Math.round(fee.maxAmount * 0.5);
    fee.reason = language === 'pl'
      ? `Projekt na czas, ale były ${metrics.atRiskWarningsCount} ostrzeżenia "At Risk"`
      : `On time, but ${metrics.atRiskWarningsCount} "At Risk" warnings`;
    fee.triggers[0].met = true;
    fee.triggers[1].met = false;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Opóźnienie: ${metrics.daysDelayed || 0} dni`
      : `Delayed: ${metrics.daysDelayed || 0} days`;
    fee.triggers = fee.triggers.map(t => ({ ...t, met: false }));
  }

  return fee;
}

function evaluateSLAFee(
  fee: SuccessFee,
  metrics: PMPerformanceMetrics,
  language: 'pl' | 'en'
): SuccessFee {
  const avgResponseOK = (metrics.avgResponseTimeMinutes || 999) <= 120; // <2h
  const slaCompliance = metrics.slaComplianceRate || 0;
  const allActionsCompleted = metrics.nextActionsCompleted === metrics.nextActionsTotal;

  if (avgResponseOK && slaCompliance >= 95 && allActionsCompleted) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl'
      ? `SLA compliance: ${slaCompliance}%, avg: ${metrics.avgResponseTimeMinutes}min`
      : `SLA compliance: ${slaCompliance}%, avg: ${metrics.avgResponseTimeMinutes}min`;
    fee.triggers = fee.triggers.map(t => ({ ...t, met: true }));
  } else if (slaCompliance >= 80) {
    const earnedRatio = slaCompliance / 100;
    fee.status = 'PARTIAL';
    fee.earnedPercentage = Math.round(fee.basePercentage * earnedRatio);
    fee.earnedAmount = Math.round(fee.maxAmount * earnedRatio);
    fee.reason = language === 'pl'
      ? `Częściowe: SLA ${slaCompliance}%`
      : `Partial: SLA ${slaCompliance}%`;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Niski SLA compliance: ${slaCompliance}%`
      : `Low SLA compliance: ${slaCompliance}%`;
    fee.triggers = fee.triggers.map(t => ({ ...t, met: false }));
  }

  return fee;
}

function evaluateQualityFee(
  fee: SuccessFee,
  metrics: PMPerformanceMetrics,
  language: 'pl' | 'en'
): SuccessFee {
  const revisionsOK = metrics.revisionRounds <= metrics.revisionThreshold;
  const noDefects = metrics.criticalDefects.length === 0;

  if (revisionsOK && noDefects) {
    fee.status = 'EARNED';
    fee.earnedPercentage = fee.basePercentage;
    fee.earnedAmount = fee.maxAmount;
    fee.reason = language === 'pl'
      ? `${metrics.revisionRounds}/${metrics.revisionThreshold} rewizji, brak defektów`
      : `${metrics.revisionRounds}/${metrics.revisionThreshold} revisions, no defects`;
    fee.triggers = fee.triggers.map(t => ({ ...t, met: true }));
  } else if (revisionsOK || noDefects) {
    fee.status = 'PARTIAL';
    fee.earnedPercentage = Math.round(fee.basePercentage * 0.5);
    fee.earnedAmount = Math.round(fee.maxAmount * 0.5);
    fee.reason = language === 'pl'
      ? `Częściowe: ${!revisionsOK ? 'przekroczono rewizje' : ''} ${!noDefects ? `${metrics.criticalDefects.length} defekty` : ''}`
      : `Partial: ${!revisionsOK ? 'exceeded revisions' : ''} ${!noDefects ? `${metrics.criticalDefects.length} defects` : ''}`;
  } else {
    fee.status = 'MISSED';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? `Przekroczone: ${metrics.revisionRounds} rewizji, ${metrics.criticalDefects.length} defekty`
      : `Exceeded: ${metrics.revisionRounds} revisions, ${metrics.criticalDefects.length} defects`;
    fee.triggers = fee.triggers.map(t => ({ ...t, met: false }));
  }

  return fee;
}

function evaluateSatisfactionFee(
  fee: SuccessFee,
  metrics: PMPerformanceMetrics,
  language: 'pl' | 'en'
): SuccessFee {
  const nps = metrics.npsScore;
  const csat = metrics.csatScore;

  if (nps !== undefined || csat !== undefined) {
    const npsOK = nps !== undefined && nps >= 8;
    const csatOK = csat !== undefined && csat >= 4;

    if (npsOK || csatOK) {
      fee.status = 'EARNED';
      fee.earnedPercentage = fee.basePercentage;
      fee.earnedAmount = fee.maxAmount;
      fee.reason = language === 'pl'
        ? `Wysoka satysfakcja: ${nps ? `NPS ${nps}` : ''} ${csat ? `CSAT ${csat}/5` : ''}`
        : `High satisfaction: ${nps ? `NPS ${nps}` : ''} ${csat ? `CSAT ${csat}/5` : ''}`;
      fee.triggers[0].met = true;
    } else {
      fee.status = 'MISSED';
      fee.earnedPercentage = 0;
      fee.earnedAmount = 0;
      fee.reason = language === 'pl'
        ? `Niska satysfakcja: ${nps ? `NPS ${nps}` : ''} ${csat ? `CSAT ${csat}/5` : ''}`
        : `Low satisfaction: ${nps ? `NPS ${nps}` : ''} ${csat ? `CSAT ${csat}/5` : ''}`;
      fee.triggers[0].met = false;
    }
  } else {
    // No rating provided - neutral (no bonus, no penalty)
    fee.status = 'PENDING';
    fee.earnedPercentage = 0;
    fee.earnedAmount = 0;
    fee.reason = language === 'pl'
      ? 'Brak oceny klienta (opcjonalny bonus)'
      : 'No client rating (optional bonus)';
  }

  return fee;
}

// ============================================================================
// COMPLETE COMPENSATION CALCULATION
// ============================================================================

/**
 * Calculate complete PM compensation (base + success fees)
 */
export function calculatePMCompensation(
  order: Order,
  performanceMetrics?: PMPerformanceMetrics,
  rules: CompensationRules = DEFAULT_COMPENSATION_RULES,
  language: 'pl' | 'en' = 'pl'
): PMCompensationComplete {
  // 1. Calculate base fee
  const baseFee = calculateFinalBaseFee(order, rules);

  // 2. Generate success fees (pending or evaluated)
  let successFees = generateSuccessFees(baseFee.amount, order, rules, language);
  
  if (performanceMetrics) {
    successFees = evaluateSuccessFees(successFees, performanceMetrics, language);
  }

  // 3. Calculate totals
  const totalSuccessFees = successFees.reduce((sum, fee) => sum + (fee.earnedAmount || 0), 0);
  const totalPotentialSuccessFees = successFees.reduce((sum, fee) => sum + fee.maxAmount, 0);
  const totalCompensation = baseFee.amount + totalSuccessFees;
  const projectedMin = baseFee.amount;
  const projectedMax = baseFee.amount + totalPotentialSuccessFees;

  // 4. Generate breakdown
  const breakdown: string[] = [
    `${language === 'pl' ? 'Base Fee' : 'Base Fee'}: ${baseFee.amount.toLocaleString()} ${rules.currency}`
  ];
  
  successFees.forEach(fee => {
    if (fee.earnedAmount && fee.earnedAmount > 0) {
      const label = getSuccessFeeLabel(fee.type, language);
      breakdown.push(`${label}: +${fee.earnedAmount.toLocaleString()} ${rules.currency}`);
    }
  });

  // 5. Determine status
  let status: PMCompensationComplete['status'] = 'PENDING';
  if (performanceMetrics?.evaluatedAt) {
    status = 'EVALUATION';
  }
  if (order.status === 'completed') {
    status = performanceMetrics?.evaluatedAt ? 'APPROVED' : 'EVALUATION';
  }

  return {
    baseFee: {
      amount: baseFee.amount,
      capacityUnits: baseFee.capacityUnits,
      currency: rules.currency,
      calculation: baseFee.calculation,
      rushMultiplier: baseFee.rushMultiplier > 1 ? baseFee.rushMultiplier : undefined,
      baseBeforeRush: baseFee.rushMultiplier > 1 ? baseFee.baseBeforeRush : undefined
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

function getSuccessFeeLabel(type: SuccessFee['type'], language: 'pl' | 'en'): string {
  const labels = {
    pl: {
      ON_TIME_DELIVERY: 'On-Time Delivery',
      SLA_COMMUNICATION: 'SLA Communication',
      QUALITY_LOW_CHAOS: 'Quality Bonus',
      CLIENT_SATISFACTION: 'Client Satisfaction'
    },
    en: {
      ON_TIME_DELIVERY: 'On-Time Delivery',
      SLA_COMMUNICATION: 'SLA Communication',
      QUALITY_LOW_CHAOS: 'Quality Bonus',
      CLIENT_SATISFACTION: 'Client Satisfaction'
    }
  };

  return labels[language][type];
}

/**
 * Get compensation summary (for display)
 */
export function getCompensationSummary(
  compensation: PMCompensationComplete,
  language: 'pl' | 'en' = 'pl'
): {
  title: string;
  subtitle: string;
  baseFeeDisplay: string;
  successFeesDisplay: string;
  totalDisplay: string;
  potentialRange?: string;
} {
  const isPending = compensation.status === 'PENDING' || compensation.status === 'IN_PROGRESS';

  return {
    title: language === 'pl' ? 'Wynagrodzenie PM' : 'PM Compensation',
    subtitle: isPending 
      ? (language === 'pl' ? 'Prognoza zarobków' : 'Projected earnings')
      : (language === 'pl' ? 'Obliczone wynagrodzenie' : 'Calculated compensation'),
    baseFeeDisplay: `${compensation.baseFee.amount.toLocaleString()} ${compensation.baseFee.currency}`,
    successFeesDisplay: isPending
      ? `+${compensation.totalPotentialSuccessFees.toLocaleString()} ${compensation.baseFee.currency} ${language === 'pl' ? '(potencjalnie)' : '(potential)'}`
      : `+${compensation.totalSuccessFees.toLocaleString()} ${compensation.baseFee.currency}`,
    totalDisplay: `${compensation.totalCompensation.toLocaleString()} ${compensation.baseFee.currency}`,
    potentialRange: isPending 
      ? `${compensation.projectedMin.toLocaleString()} - ${compensation.projectedMax.toLocaleString()} ${compensation.baseFee.currency}`
      : undefined
  };
}
