/**
 * COST ENGINE - Hour-Based Surcharge Calculator
 * 
 * Transparent, explainable cost calculation engine for Polish film production.
 * Handles Employment (Kodeks Pracy) and B2B market rates with anti-double-100% logic.
 */

import {
  CostCalculationInput,
  CostCalculationResult,
  CostValidation,
  HourBreakdown,
  TalentPayoutSummary,
  ClientChargeSummary,
  BlockingGate,
  ExplanationLine,
  CostImpactPreview,
  CostImpactChip,
  CostAlternative,
  ReconciliationResult,
  ChangeOrderItem,
} from '../types/cost-engine';
import {
  SurchargePolicy,
  NIGHT_HOURS,
  MINIMUM_WAGE_PL_2026,
  isEmploymentPolicy,
} from '../types/surcharge-policy';
import { Holiday } from '../types/holidays';
import { WorkPolicyTemplate } from '../types/talent';

// ============================================================================
// POLICY TEMPLATE RESOLUTION (Priority Logic)
// ============================================================================

/**
 * Resolve which policy template to use based on priority:
 * 1. Project-level template (if set)
 * 2. Talent-level template (if set)
 * 3. Default B2B template
 */
export function resolvePolicyTemplate(params: {
  projectPolicyTemplate?: WorkPolicyTemplate;
  talentPolicyTemplate?: WorkPolicyTemplate;
}): WorkPolicyTemplate {
  // Priority 1: Project template wins
  if (params.projectPolicyTemplate) {
    return params.projectPolicyTemplate;
  }
  
  // Priority 2: Talent template
  if (params.talentPolicyTemplate) {
    return params.talentPolicyTemplate;
  }
  
  // Priority 3: Default to B2B
  return 'b2b';
}

// ============================================================================
// TIME UTILITIES
// ============================================================================

/**
 * Check if a time string (HH:mm) falls within night hours (22:00-06:00)
 */
export function isNightHour(time: string): boolean {
  const [hours] = time.split(':').map(Number);
  // Night hours: 22:00-23:59 OR 00:00-05:59
  return hours >= 22 || hours < 6;
}

/**
 * Parse time string to minutes from midnight
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert minutes to HH:mm format
 */
function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Calculate hours between two time strings
 */
function calculateHours(startTime: string, endTime: string): number {
  let start = timeToMinutes(startTime);
  let end = timeToMinutes(endTime);
  
  // Handle overnight work (end < start)
  if (end <= start) {
    end += 24 * 60; // Add 24 hours
  }
  
  return (end - start) / 60;
}

/**
 * Generate hour slots for a work period
 */
function generateHourSlots(startTime: string, endTime: string): { start: string; end: string }[] {
  const slots: { start: string; end: string }[] = [];
  let currentMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  
  // Handle overnight work
  let targetEnd = endMinutes;
  if (endMinutes <= currentMinutes) {
    targetEnd += 24 * 60;
  }
  
  while (currentMinutes < targetEnd) {
    const slotStart = minutesToTime(currentMinutes);
    const slotEnd = minutesToTime(currentMinutes + 60);
    slots.push({ start: slotStart, end: slotEnd });
    currentMinutes += 60;
  }
  
  return slots;
}

// ============================================================================
// DATE UTILITIES
// ============================================================================

/**
 * Check if date is weekend (Saturday or Sunday)
 */
export function isWeekend(date: string): boolean {
  const d = new Date(date);
  const day = d.getDay();
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
}

/**
 * Check if date is Sunday (Polish Labor Code requirement)
 */
export function isSunday(date: string): boolean {
  const d = new Date(date);
  return d.getDay() === 0;
}

/**
 * Mock holiday checker (in production, integrate with /services/holidayService.ts)
 */
export async function checkHoliday(date: string, country: string = 'PL'): Promise<{ isHoliday: boolean; holiday?: Holiday }> {
  // TODO: Integrate with holidayService.getHolidays() in production
  const knownHolidays = [
    '2026-01-01', // New Year's Day
    '2026-01-06', // Epiphany
    '2026-04-05', // Easter Sunday (example)
    '2026-04-06', // Easter Monday
    '2026-05-01', // Labour Day
    '2026-05-03', // Constitution Day
    '2026-06-04', // Corpus Christi (example)
    '2026-08-15', // Assumption of Mary
    '2026-11-01', // All Saints' Day
    '2026-11-11', // Independence Day
    '2026-12-25', // Christmas Day
    '2026-12-26', // Second Day of Christmas
  ];
  
  const isHoliday = knownHolidays.includes(date);
  
  if (isHoliday) {
    return {
      isHoliday: true,
      holiday: {
        id: `holiday-${date}`,
        name: 'Statutory Holiday',
        date,
        country,
        type: 'STATUTORY',
        isRecurring: true,
        createdBy: 'SYSTEM',
        createdAt: new Date().toISOString(),
      },
    };
  }
  
  return { isHoliday: false };
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate cost calculation input
 */
export function validateCostInput(input: CostCalculationInput): CostValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Date validation
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(input.date);
  if (!dateValid) {
    errors.push('Invalid date format. Expected YYYY-MM-DD.');
  }
  
  // Time validation
  const timeRegex = /^\d{2}:\d{2}$/;
  const timeValid = timeRegex.test(input.startTime) && timeRegex.test(input.endTime);
  if (!timeValid) {
    errors.push('Invalid time format. Expected HH:mm.');
  }
  
  // Start < End check (or overnight)
  const hours = calculateHours(input.startTime, input.endTime);
  if (hours <= 0 || hours > 24) {
    errors.push('Invalid time range. Work duration must be between 0 and 24 hours.');
  }
  
  // Rate validation
  const rateValid = input.talentBaseRateHourly > 0;
  if (!rateValid) {
    errors.push('Talent base rate must be greater than 0.');
  }
  
  // Policy validation
  const policyValid = input.policy && input.policy.id;
  if (!policyValid) {
    errors.push('Missing surcharge policy configuration.');
  }
  
  // Holiday check
  const holidayChecked = input.isHoliday !== undefined;
  if (!holidayChecked) {
    warnings.push('Holiday status not checked. Surcharges may be inaccurate.');
  }
  
  // Employment warnings
  if (isEmploymentPolicy(input.policy)) {
    if (input.isWeekend || input.isHoliday) {
      if (!input.compensatoryDayOffProvided) {
        warnings.push('Employment policy requires compensatory day off for Sunday/holiday work (Art. 151⁸ KP).');
      }
    }
    
    if (hours > 8 && !input.totalHoursInPeriod) {
      warnings.push('Overtime calculation requires settlement period data for Employment contracts.');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    checks: {
      dateValid,
      timeValid,
      policyValid,
      rateValid,
      holidayChecked,
    },
  };
}

// ============================================================================
// CORE COST CALCULATION
// ============================================================================

/**
 * Calculate costs hour-by-hour with transparent breakdown
 */
export async function calculateCost(input: CostCalculationInput): Promise<CostCalculationResult> {
  // Validate input
  const validation = validateCostInput(input);
  if (!validation.isValid) {
    throw new Error(`Invalid input: ${validation.errors.join(', ')}`);
  }
  
  // Resolve which policy template to use (Priority Logic)
  const resolvedTemplate = resolvePolicyTemplate({
    projectPolicyTemplate: input.projectPolicyTemplate,
    talentPolicyTemplate: input.talentPolicyTemplate,
  });
  
  // Get the policy based on resolved template
  // In production, this would fetch from PolicyTemplatesManager
  // For now, we use the existing input.policy (backward compatible)
  const policy = input.policy;
  const isEmployment = isEmploymentPolicy(policy);
  
  // Generate hour slots
  const slots = generateHourSlots(
    input.worklogActual?.actualStartTime || input.startTime,
    input.worklogActual?.actualEndTime || input.endTime
  );
  
  // Calculate each hour
  const hourlyBreakdown: HourBreakdown[] = [];
  const explanation: ExplanationLine[] = [];
  let orderCounter = 1;
  
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const hour = await calculateHourCost(slot.start, slot.end, i, input, policy, isEmployment);
    hourlyBreakdown.push(hour);
    
    // Add explanation
    explanation.push({
      order: orderCounter++,
      condition: `Hour ${i + 1} (${slot.start}-${slot.end})`,
      rule: 'Base pay',
      amount: hour.basePay,
      cumulative: hourlyBreakdown.reduce((sum, h) => sum + h.basePay, 0),
    });
    
    hour.appliedRules.slice(1).forEach((rule) => {
      const amount = hour.nightAllowance + hour.weekendPremium + hour.holidayPremium + hour.overtimePremium;
      explanation.push({
        order: orderCounter++,
        condition: `Hour ${i + 1}`,
        rule,
        amount,
        cumulative: hourlyBreakdown.reduce((sum, h) => sum + h.totalPay, 0),
      });
    });
  }
  
  // Calculate totals
  const totalHours = slots.length;
  const talentPayout = calculateTalentPayout(hourlyBreakdown);
  const clientCharge = calculateClientCharge(hourlyBreakdown, input, policy);
  
  // Check for blocking gates
  const blockingGates = await detectBlockingGates(input, hourlyBreakdown, policy);
  
  return {
    input,
    hourlyBreakdown,
    totalHours,
    talentPayout,
    clientCharge,
    blockingGates,
    explanation,
    calculatedAt: new Date().toISOString(),
    calculatedBy: 'SYSTEM',
  };
}

/**
 * Calculate cost for a single hour
 */
async function calculateHourCost(
  startTime: string,
  endTime: string,
  hourIndex: number,
  input: CostCalculationInput,
  policy: SurchargePolicy,
  isEmployment: boolean
): Promise<HourBreakdown> {
  const basePay = input.talentBaseRateHourly;
  const appliedRules: string[] = ['Base pay'];
  
  // Detect conditions
  const isNightHourFlag = isNightHour(startTime);
  const isWeekendHour = input.isWeekend;
  const isHolidayHour = input.isHoliday;
  const isOvertimeHour = isEmployment && hourIndex >= 8; // Simplified: 8h+ = overtime
  
  // Calculate surcharges
  let nightAllowance = 0;
  let weekendPremium = 0;
  let holidayPremium = 0;
  let overtimePremium = 0;
  
  // Night allowance
  if (isNightHourFlag) {
    if (policy.nightRate.type === 'MINIMUM_PERCENTAGE') {
      // Employment: min. 20% of minimum wage hourly
      const minimumAllowance = MINIMUM_WAGE_PL_2026.hourly * (policy.nightRate.value / 100);
      nightAllowance = Math.max(minimumAllowance, basePay * (policy.nightRate.value / 100));
      appliedRules.push(`Night allowance (min. ${policy.nightRate.value}% of minimum wage)`);
    } else if (policy.nightRate.type === 'PERCENTAGE') {
      nightAllowance = basePay * (policy.nightRate.value / 100);
      appliedRules.push(`Night premium +${policy.nightRate.value}%`);
    }
  }
  
  // Weekend premium
  if (isWeekendHour && policy.weekendRate.value > 0) {
    weekendPremium = basePay * (policy.weekendRate.value / 100);
    appliedRules.push(`Weekend premium +${policy.weekendRate.value}%`);
  }
  
  // Holiday premium
  if (isHolidayHour && policy.holidayRate.value > 0) {
    holidayPremium = basePay * (policy.holidayRate.value / 100);
    appliedRules.push(`Holiday premium +${policy.holidayRate.value}%`);
  }
  
  // Overtime premium
  if (isOvertimeHour && isEmployment) {
    const overtimeRate = isHolidayHour || isSunday(input.date)
      ? policy.overtimeRate.holidayRate
      : isNightHourFlag
      ? policy.overtimeRate.nightRate
      : policy.overtimeRate.weekdayRate;
    
    if (overtimeRate > 0) {
      overtimePremium = basePay * (overtimeRate / 100);
      appliedRules.push(`Overtime +${overtimeRate}%`);
    }
  }
  
  // Apply anti-double-100% rule (Employment only)
  let antiDouble100Applied = false;
  let adjustedPremium = nightAllowance + weekendPremium + holidayPremium + overtimePremium;
  
  if (isEmployment && policy.antiDouble100Enabled) {
    // Check if multiple 100% premiums are applied (excluding night allowance)
    const premiums = [
      { name: 'weekend', value: weekendPremium, rate: policy.weekendRate.value },
      { name: 'holiday', value: holidayPremium, rate: policy.holidayRate.value },
      { name: 'overtime', value: overtimePremium, rate: policy.overtimeRate.weekdayRate },
    ];
    
    const hundred100Premiums = premiums.filter((p) => p.rate === 100 && p.value > 0);
    
    if (hundred100Premiums.length > 1) {
      // Apply only the highest 100% premium + night allowance
      const maxPremium = Math.max(...hundred100Premiums.map((p) => p.value));
      adjustedPremium = maxPremium + nightAllowance;
      antiDouble100Applied = true;
      appliedRules.push('Anti-double-100% rule applied');
    }
  }
  
  const totalPay = basePay + adjustedPremium;
  
  return {
    hourIndex,
    startTime,
    endTime,
    isNightHour: isNightHourFlag,
    isWeekendHour,
    isHolidayHour,
    isOvertimeHour,
    basePay,
    nightAllowance,
    weekendPremium,
    holidayPremium,
    overtimePremium,
    antiDouble100Applied,
    adjustedPremium,
    totalPay,
    appliedRules,
  };
}

/**
 * Calculate talent payout summary
 */
function calculateTalentPayout(hours: HourBreakdown[]): TalentPayoutSummary {
  return {
    basePay: hours.reduce((sum, h) => sum + h.basePay, 0),
    nightAllowanceTotal: hours.reduce((sum, h) => sum + h.nightAllowance, 0),
    weekendPremiumTotal: hours.reduce((sum, h) => sum + h.weekendPremium, 0),
    holidayPremiumTotal: hours.reduce((sum, h) => sum + h.holidayPremium, 0),
    overtimePremiumTotal: hours.reduce((sum, h) => sum + h.overtimePremium, 0),
    travelPremiumTotal: 0, // TODO: Calculate travel separately
    totalSurcharges: hours.reduce((sum, h) => sum + h.adjustedPremium, 0),
    grandTotal: hours.reduce((sum, h) => sum + h.totalPay, 0),
    currency: 'PLN',
  };
}

/**
 * Calculate client charge summary (with Change Orders)
 */
function calculateClientCharge(
  hours: HourBreakdown[],
  input: CostCalculationInput,
  policy: SurchargePolicy
): ClientChargeSummary {
  const basePay = hours.reduce((sum, h) => sum + h.basePay, 0);
  
  const surcharges = {
    night: hours.reduce((sum, h) => sum + h.nightAllowance, 0),
    weekend: hours.reduce((sum, h) => sum + h.weekendPremium, 0),
    holiday: hours.reduce((sum, h) => sum + h.holidayPremium, 0),
    overtime: hours.reduce((sum, h) => sum + h.overtimePremium, 0),
    travel: 0, // TODO: Calculate travel separately
  };
  
  const totalSurcharges = Object.values(surcharges).reduce((sum, v) => sum + v, 0);
  const grandTotal = basePay + totalSurcharges;
  
  // Generate Change Order items (if surcharges exist)
  const changeOrderItems: ChangeOrderItem[] = [];
  
  if (surcharges.night > 0) {
    changeOrderItems.push({
      id: `co-night-${Date.now()}`,
      type: 'NIGHT',
      description: `Night work premium (${hours.filter((h) => h.isNightHour).length}h at +${policy.nightRate.value}%)`,
      amount: surcharges.night,
      reason: `Shoot scheduled during night hours (22:00-06:00)`,
      status: 'PENDING',
      initiatedBy: 'SYSTEM',
    });
  }
  
  if (surcharges.weekend > 0) {
    changeOrderItems.push({
      id: `co-weekend-${Date.now()}`,
      type: 'WEEKEND',
      description: `Weekend work premium (${hours.filter((h) => h.isWeekendHour).length}h at +${policy.weekendRate.value}%)`,
      amount: surcharges.weekend,
      reason: `Shoot scheduled on weekend`,
      status: 'PENDING',
      initiatedBy: 'SYSTEM',
    });
  }
  
  if (surcharges.holiday > 0) {
    changeOrderItems.push({
      id: `co-holiday-${Date.now()}`,
      type: 'HOLIDAY',
      description: `Holiday work premium (${hours.filter((h) => h.isHolidayHour).length}h at +${policy.holidayRate.value}%)`,
      amount: surcharges.holiday,
      reason: `Shoot scheduled on statutory holiday: ${input.holiday?.name || 'Unknown'}`,
      status: 'PENDING',
      initiatedBy: 'SYSTEM',
    });
  }
  
  if (surcharges.overtime > 0) {
    changeOrderItems.push({
      id: `co-overtime-${Date.now()}`,
      type: 'OVERTIME',
      description: `Overtime premium (${hours.filter((h) => h.isOvertimeHour).length}h)`,
      amount: surcharges.overtime,
      reason: `Work duration exceeded 8 hours per day`,
      status: 'PENDING',
      initiatedBy: 'SYSTEM',
    });
  }
  
  return {
    baseCharge: basePay,
    surcharges,
    totalSurcharges,
    grandTotal,
    currency: 'PLN',
    changeOrderItems,
  };
}

/**
 * Detect blocking gates (production blockers)
 */
async function detectBlockingGates(
  input: CostCalculationInput,
  hours: HourBreakdown[],
  policy: SurchargePolicy
): Promise<BlockingGate[]> {
  const gates: BlockingGate[] = [];
  const isEmployment = isEmploymentPolicy(policy);
  
  // Gate 1: Day-off requirement (Employment)
  if (isEmployment && (isSunday(input.date) || input.isHoliday)) {
    if (!input.compensatoryDayOffProvided) {
      gates.push({
        id: 'gate-dayoff-required',
        type: 'DAY_OFF_REQUIRED',
        severity: 'CRITICAL',
        message: `Employment contract requires compensatory day off within ${policy.dayOffDeadlineDays} days for Sunday/holiday work (Art. 151⁸ KP).`,
        blocksCriticalTasks: true,
        requiredActions: [
          {
            label: 'Schedule compensatory day off',
            action: 'PROVIDE_DAY_OFF',
          },
          {
            label: 'Replan shoot to weekday',
            action: 'REPLAN_SCHEDULE',
          },
        ],
      });
    }
  }
  
  // Gate 2: Change Orders pending approval
  const hasPendingChangeOrders = input.isWeekend || input.isHoliday || hours.some((h) => h.isNightHour);
  if (hasPendingChangeOrders) {
    gates.push({
      id: 'gate-change-order-pending',
      type: 'CHANGE_ORDER_PENDING',
      severity: 'WARNING',
      message: 'Additional costs detected. Client approval required before production start.',
      blocksCriticalTasks: false,
      requiredActions: [
        {
          label: 'Review and approve Change Orders',
          action: 'ACCEPT_CHANGE_ORDER',
        },
      ],
    });
  }
  
  // Gate 3: Overtime limit exceeded (Employment)
  if (isEmployment && hours.length > 12) {
    gates.push({
      id: 'gate-overtime-limit',
      type: 'OVERTIME_LIMIT_EXCEEDED',
      severity: 'CRITICAL',
      message: 'Work duration exceeds 12 hours per day. Illegal under Polish Labor Code (Art. 131 KP).',
      blocksCriticalTasks: true,
      requiredActions: [
        {
          label: 'Split work across multiple days',
          action: 'REPLAN_SCHEDULE',
        },
        {
          label: 'Pause production',
          action: 'PAUSE_PRODUCTION',
        },
      ],
    });
  }
  
  return gates;
}

// ============================================================================
// COST IMPACT PREVIEW (for Order Wizard)
// ============================================================================

/**
 * Quick cost impact preview (before full calculation)
 */
export async function calculateCostImpactPreview(input: CostCalculationInput): Promise<CostImpactPreview> {
  const policy = input.policy;
  const hours = calculateHours(input.startTime, input.endTime);
  const baseCost = input.talentBaseRateHourly * hours;
  
  const chips: CostImpactChip[] = [];
  let estimatedSurcharges = 0;
  
  // Night work
  const nightHours = countNightHours(input.startTime, input.endTime);
  if (nightHours > 0) {
    const nightSurcharge = baseCost * (policy.nightRate.value / 100) * (nightHours / hours);
    estimatedSurcharges += nightSurcharge;
    chips.push({
      type: 'NIGHT',
      label: `Night work (${nightHours}h)`,
      amount: nightSurcharge,
      color: 'purple',
    });
  }
  
  // Weekend work
  if (input.isWeekend && policy.weekendRate.value > 0) {
    const weekendSurcharge = baseCost * (policy.weekendRate.value / 100);
    estimatedSurcharges += weekendSurcharge;
    chips.push({
      type: 'WEEKEND',
      label: 'Weekend shoot',
      amount: weekendSurcharge,
      color: 'amber',
    });
  }
  
  // Holiday work
  if (input.isHoliday && policy.holidayRate.value > 0) {
    const holidaySurcharge = baseCost * (policy.holidayRate.value / 100);
    estimatedSurcharges += holidaySurcharge;
    chips.push({
      type: 'HOLIDAY',
      label: `Holiday: ${input.holiday?.name || 'Statutory'}`,
      amount: holidaySurcharge,
      color: 'red',
    });
  }
  
  // Travel
  if (input.requiresTravel && policy.travelRate.value > 0) {
    const travelSurcharge = baseCost * (policy.travelRate.value / 100);
    estimatedSurcharges += travelSurcharge;
    chips.push({
      type: 'TRAVEL',
      label: 'Out-of-town location',
      amount: travelSurcharge,
      color: 'blue',
    });
  }
  
  // Determine severity
  const surchargePercentage = (estimatedSurcharges / baseCost) * 100;
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  
  if (surchargePercentage > 100) {
    severity = 'CRITICAL';
  } else if (surchargePercentage > 50) {
    severity = 'HIGH';
  } else if (surchargePercentage > 25) {
    severity = 'MEDIUM';
  }
  
  // Generate message
  let message = '';
  if (chips.length === 0) {
    message = 'No additional surcharges detected. Standard pricing applies.';
  } else {
    const chipLabels = chips.map((c) => c.label).join(' + ');
    message = `${chipLabels} detected. Estimated +${estimatedSurcharges.toFixed(0)} PLN in surcharges (+${surchargePercentage.toFixed(0)}%).`;
  }
  
  // Generate alternatives
  const alternatives = await generateCostAlternatives(input, estimatedSurcharges);
  
  return {
    estimatedSurcharges,
    chips,
    severity,
    message,
    alternatives,
  };
}

/**
 * Count night hours in a time range
 */
function countNightHours(startTime: string, endTime: string): number {
  const slots = generateHourSlots(startTime, endTime);
  return slots.filter((slot) => isNightHour(slot.start)).length;
}

/**
 * Generate cost-saving alternatives
 */
async function generateCostAlternatives(
  input: CostCalculationInput,
  currentSurcharges: number
): Promise<CostAlternative[]> {
  const alternatives: CostAlternative[] = [];
  
  // Alternative 1: Move to weekday (if weekend/holiday)
  if (input.isWeekend || input.isHoliday) {
    const nextWeekday = getNextWeekday(input.date);
    const savings = currentSurcharges * 0.5; // Assume 50% savings
    
    alternatives.push({
      id: 'alt-weekday',
      title: 'Reschedule to weekday',
      description: `Move shoot to ${nextWeekday} to avoid weekend/holiday premiums`,
      proposedDate: nextWeekday,
      estimatedSavings: savings,
      savingsPercentage: 50,
      tradeoffs: ['Delivery delayed by 1-3 days', 'May require talent rescheduling'],
    });
  }
  
  // Alternative 2: Avoid night hours
  if (countNightHours(input.startTime, input.endTime) > 0) {
    const savings = currentSurcharges * 0.3; // Assume 30% savings
    
    alternatives.push({
      id: 'alt-daytime',
      title: 'Shift to daytime hours',
      description: 'Schedule shoot between 08:00-18:00 to avoid night premiums',
      proposedStartTime: '08:00',
      proposedEndTime: '18:00',
      estimatedSavings: savings,
      savingsPercentage: 30,
      tradeoffs: ['May affect creative vision (lighting)', 'Requires location availability'],
    });
  }
  
  return alternatives;
}

/**
 * Get next weekday (Monday-Friday)
 */
function getNextWeekday(date: string): string {
  const d = new Date(date);
  let daysToAdd = 1;
  
  // Keep adding days until we hit a weekday
  while (true) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day >= 1 && day <= 5) {
      break; // Monday-Friday
    }
  }
  
  return d.toISOString().split('T')[0];
}

// ============================================================================
// RECONCILIATION (Plan vs Actual)
// ============================================================================

/**
 * Reconcile planned vs actual costs
 */
export async function reconcileCosts(
  orderId: string,
  plannedInput: CostCalculationInput,
  actualInput: CostCalculationInput,
  taskId?: string
): Promise<ReconciliationResult> {
  // Calculate both
  const plannedCost = await calculateCost(plannedInput);
  const actualCost = await calculateCost(actualInput);
  
  // Calculate difference
  const hoursDiff = actualCost.totalHours - plannedCost.totalHours;
  const amountDiff = actualCost.talentPayout.grandTotal - plannedCost.talentPayout.grandTotal;
  const percentage = ((actualCost.talentPayout.grandTotal / plannedCost.talentPayout.grandTotal) - 1) * 100;
  
  // Determine resolution
  let resolution: ReconciliationResult['resolution'] = 'NO_CHANGE';
  let refundAmount: number | undefined;
  let additionalChargeAmount: number | undefined;
  let postShootChangeOrder: ChangeOrderItem | undefined;
  
  if (amountDiff < -100) {
    // Client overpaid by more than 100 PLN
    resolution = 'REFUND_CLIENT';
    refundAmount = Math.abs(amountDiff);
  } else if (amountDiff > 100) {
    // Client underpaid by more than 100 PLN
    resolution = 'CHARGE_CLIENT';
    additionalChargeAmount = amountDiff;
    
    // Create Change Order
    postShootChangeOrder = {
      id: `co-reconciliation-${Date.now()}`,
      type: 'OVERTIME',
      description: `Post-shoot reconciliation: actual time exceeded plan by ${hoursDiff.toFixed(1)}h`,
      amount: amountDiff,
      reason: `Actual shoot time: ${actualInput.startTime}-${actualInput.endTime} vs planned: ${plannedInput.startTime}-${plannedInput.endTime}`,
      status: 'PENDING',
      initiatedBy: 'SYSTEM',
    };
  } else if (Math.abs(amountDiff) > 10) {
    // Small difference (10-100 PLN) - requires approval
    resolution = 'PENDING_APPROVAL';
  }
  
  return {
    orderId,
    taskId,
    plannedCost,
    actualCost,
    difference: {
      hours: hoursDiff,
      amount: amountDiff,
      percentage,
    },
    resolution,
    refundAmount,
    additionalChargeAmount,
    postShootChangeOrder,
  };
}

// ============================================================================
// HELPER EXPORTS
// ============================================================================

export {
  calculateHours,
  // isWeekend and isSunday are already exported inline above
};