/**
 * HOUR-BASED COST ENGINE TYPES
 * 
 * Transparent, explainable surcharge calculation engine
 * Works hour-by-hour to detect and calculate all applicable premiums
 */

import { SurchargePolicy, PolicyTemplate } from './surcharge-policy';
import { Holiday } from './holidays';

// ============================================================================
// COST CALCULATION INPUT
// ============================================================================

/**
 * Input data for cost calculation (per shoot day or task)
 */
export interface CostCalculationInput {
  // Date & Time
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (e.g., "09:00")
  endTime: string; // HH:mm (e.g., "17:00")
  timezone: string; // e.g., "Europe/Warsaw"
  
  // Location & Travel
  location?: {
    city: string;
    address?: string;
    distanceFromTalentKm?: number;
  };
  requiresTravel: boolean;
  requiresOvernight: boolean;
  
  // Talent & Rates
  talentId: string;
  talentBaseRateHourly: number; // PLN/hour
  talentRole: string;
  
  // Policy Templates (Priority: Project > Talent > Default)
  projectPolicyTemplate?: 'employment' | 'b2b' | 'custom'; // Project-level override
  talentPolicyTemplate?: 'employment' | 'b2b' | 'custom'; // Talent's preferred template
  policyTemplate: PolicyTemplate; // DEPRECATED: Use resolvePolicyTemplate() instead
  policy: SurchargePolicy;
  
  // Context
  isWeekend: boolean;
  isHoliday: boolean;
  holiday?: Holiday | null;
  
  // Worklog (if calculating actual vs plan)
  worklogActual?: WorklogActual;
  
  // Settlement period (for Employment overtime calculation)
  settlementPeriodStart?: string; // YYYY-MM-DD
  settlementPeriodEnd?: string; // YYYY-MM-DD
  totalHoursInPeriod?: number;
  
  // Day-off tracking (Employment)
  compensatoryDayOffProvided?: boolean;
  compensatoryDayOffDate?: string;
}

/**
 * Actual worklog (post-production)
 */
export interface WorklogActual {
  actualStartTime: string; // HH:mm
  actualEndTime: string; // HH:mm
  actualBreakMinutes: number;
  notes?: string;
  confirmedByTalent: boolean;
  confirmedByPM: boolean;
}

// ============================================================================
// COST CALCULATION OUTPUT
// ============================================================================

/**
 * Complete cost breakdown result
 */
export interface CostCalculationResult {
  // Input summary
  input: CostCalculationInput;
  
  // Hourly breakdown
  hourlyBreakdown: HourBreakdown[];
  totalHours: number;
  
  // Financial summary
  talentPayout: TalentPayoutSummary;
  clientCharge: ClientChargeSummary;
  
  // Blocking gates
  blockingGates: BlockingGate[];
  
  // Explanation
  explanation: ExplanationLine[];
  
  // Metadata
  calculatedAt: string;
  calculatedBy: 'SYSTEM' | 'MANUAL';
}

/**
 * Breakdown per hour worked
 */
export interface HourBreakdown {
  hourIndex: number; // 0, 1, 2, ...
  startTime: string; // HH:mm
  endTime: string; // HH:mm (start + 1h)
  
  // Conditions
  isNightHour: boolean; // 22:00-06:00
  isWeekendHour: boolean;
  isHolidayHour: boolean;
  isOvertimeHour: boolean;
  
  // Base pay
  basePay: number; // PLN
  
  // Surcharges applied (can stack)
  nightAllowance: number; // PLN (if night)
  weekendPremium: number; // PLN (if weekend)
  holidayPremium: number; // PLN (if holiday)
  overtimePremium: number; // PLN (if overtime)
  
  // Anti-double-100% adjustment (Employment only)
  antiDouble100Applied: boolean;
  adjustedPremium: number; // Final premium after anti-double rule
  
  // Total for this hour
  totalPay: number; // basePay + all applicable surcharges
  
  // Explanation
  appliedRules: string[]; // e.g., ["Base pay", "Night allowance +20%", "Holiday +100%"]
}

/**
 * Talent payout summary
 */
export interface TalentPayoutSummary {
  basePay: number; // Total base pay (hours × hourly rate)
  
  nightAllowanceTotal: number;
  weekendPremiumTotal: number;
  holidayPremiumTotal: number;
  overtimePremiumTotal: number;
  travelPremiumTotal: number;
  
  totalSurcharges: number;
  grandTotal: number; // basePay + totalSurcharges
  
  currency: 'PLN' | 'EUR' | 'USD';
}

/**
 * Client charge summary (may differ from talent payout)
 */
export interface ClientChargeSummary {
  baseCharge: number; // Client pays for base hours
  
  surcharges: {
    night: number;
    weekend: number;
    holiday: number;
    overtime: number;
    travel: number;
  };
  
  totalSurcharges: number;
  grandTotal: number;
  
  currency: 'PLN' | 'EUR' | 'USD';
  
  // Change Order items
  changeOrderItems: ChangeOrderItem[];
}

/**
 * Change Order item for client approval
 */
export interface ChangeOrderItem {
  id: string;
  type: 'NIGHT' | 'WEEKEND' | 'HOLIDAY' | 'OVERTIME' | 'TRAVEL';
  description: string; // e.g., "Night work premium (4 hours at +50%)"
  amount: number;
  reason: string; // e.g., "Shoot scheduled 22:00-02:00"
  status: 'DRAFT' | 'PENDING' | 'ACCEPTED' | 'REJECTED';
  initiatedBy: 'CLIENT' | 'PM' | 'SYSTEM';
}

/**
 * Blocking gate (prevents production start)
 */
export interface BlockingGate {
  id: string;
  type: 'CHANGE_ORDER_PENDING' | 'DAY_OFF_REQUIRED' | 'OVERTIME_LIMIT_EXCEEDED';
  severity: 'CRITICAL' | 'WARNING';
  message: string;
  blocksCriticalTasks: boolean;
  
  // Actions
  requiredActions: {
    label: string;
    action: 'ACCEPT_CHANGE_ORDER' | 'PROVIDE_DAY_OFF' | 'REPLAN_SCHEDULE' | 'PAUSE_PRODUCTION';
  }[];
}

/**
 * Explanation line (transparent breakdown)
 */
export interface ExplanationLine {
  order: number; // 1, 2, 3, ...
  condition: string; // e.g., "Hour 3 (11:00-12:00) is a weekday hour"
  rule: string; // e.g., "Base pay: 100 PLN/hour"
  amount: number; // PLN
  cumulative: number; // Running total
}

// ============================================================================
// RECONCILIATION (Plan vs Actual)
// ============================================================================

/**
 * Reconciliation result after production
 */
export interface ReconciliationResult {
  orderId: string;
  taskId?: string;
  
  // Plan vs Actual
  plannedCost: CostCalculationResult;
  actualCost: CostCalculationResult;
  
  // Difference
  difference: {
    hours: number; // actual - planned
    amount: number; // actual - planned (PLN)
    percentage: number; // (actual / planned - 1) × 100
  };
  
  // Resolution
  resolution: 'REFUND_CLIENT' | 'CHARGE_CLIENT' | 'NO_CHANGE' | 'PENDING_APPROVAL';
  refundAmount?: number; // If resolution = REFUND_CLIENT
  additionalChargeAmount?: number; // If resolution = CHARGE_CLIENT
  
  // Change Order (if additional charge)
  postShootChangeOrder?: ChangeOrderItem;
  
  // Notes
  notes?: string;
  reconciledBy?: string;
  reconciledAt?: string;
}

// ============================================================================
// COST IMPACT PREVIEW (for Order Wizard / PM planning)
// ============================================================================

/**
 * Quick cost impact preview (before full calculation)
 */
export interface CostImpactPreview {
  // Estimated surcharges
  estimatedSurcharges: number; // Total PLN
  
  // Breakdown chips
  chips: CostImpactChip[];
  
  // Severity
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  
  // Message
  message: string; // e.g., "Weekend + night work detected. Estimated +3,200 PLN in surcharges."
  
  // Alternatives
  alternatives?: CostAlternative[];
}

/**
 * Cost impact chip (visual badge)
 */
export interface CostImpactChip {
  type: 'NIGHT' | 'WEEKEND' | 'HOLIDAY' | 'OVERTIME' | 'TRAVEL' | 'RUSH';
  label: string; // e.g., "Night work"
  amount?: number; // Estimated PLN
  icon?: string;
  color: 'amber' | 'orange' | 'red' | 'blue' | 'purple';
}

/**
 * Cost alternative suggestion
 */
export interface CostAlternative {
  id: string;
  title: string; // e.g., "Move to weekday"
  description: string;
  
  // Changes
  proposedDate?: string;
  proposedStartTime?: string;
  proposedEndTime?: string;
  
  // Savings
  estimatedSavings: number; // PLN
  savingsPercentage: number;
  
  // Trade-offs
  tradeoffs: string[]; // e.g., ["Delivery delayed by 2 days"]
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validation result for cost calculation
 */
export interface CostValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  
  checks: {
    dateValid: boolean;
    timeValid: boolean;
    policyValid: boolean;
    rateValid: boolean;
    holidayChecked: boolean;
  };
}

// ============================================================================
// AUDIT LOG
// ============================================================================

/**
 * Audit log entry for cost calculations
 */
export interface CostCalculationAuditLog {
  id: string;
  
  // Context
  orderId: string;
  talentId: string;
  calculationType: 'PLAN' | 'ACTUAL' | 'RECONCILIATION';
  
  // Input/Output
  input: CostCalculationInput;
  result: CostCalculationResult;
  
  // User
  calculatedBy: string; // User ID
  calculatedByRole: 'CLIENT' | 'PM' | 'ADMIN' | 'SYSTEM';
  
  // Metadata
  timestamp: string;
  version: string; // Engine version (for future changes)
}

// ============================================================================
// HELPER FUNCTIONS (type signatures)
// ============================================================================

/**
 * Check if hour is night hour (22:00-06:00)
 */
export type IsNightHourFn = (time: string) => boolean;

/**
 * Calculate night allowance minimum (Employment)
 */
export type CalculateNightAllowanceMinimumFn = (minimumWageHourly: number) => number;

/**
 * Check if date is holiday
 */
export type IsHolidayFn = (date: string, country: string) => Promise<{ isHoliday: boolean; holiday?: Holiday }>;

/**
 * Apply anti-double-100% rule
 */
export type ApplyAntiDouble100Fn = (
  hour: HourBreakdown,
  policy: SurchargePolicy
) => HourBreakdown;