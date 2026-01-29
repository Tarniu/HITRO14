/**
 * SURCHARGE POLICY TYPES
 * 
 * Policy Templates for Employment (Polish Labor Code baseline) vs B2B (market rates)
 * Integrated with Hour-Based Cost Engine for transparent surcharge calculations
 */

// ============================================================================
// POLICY TEMPLATE TYPES
// ============================================================================

export type PolicyTemplate = 'EMPLOYMENT' | 'B2B_FILM' | 'CUSTOM';

/**
 * Base Policy Configuration
 */
export interface SurchargePolicy {
  id: string;
  name: string;
  template: PolicyTemplate;
  country: 'PL' | 'US' | 'EU';
  
  // Employment: Requires compliance with Polish Labor Code (Kodeks Pracy)
  // B2B_FILM: Market-based rates for film production (HITRO default)
  // CUSTOM: Admin-defined rules per project
  
  // Surcharge rates
  weekendRate: SurchargRate;
  holidayRate: SurchargRate;
  nightRate: SurchargRate;
  overtimeRate: OvertimeRate;
  travelRate: TravelRate;
  
  // Anti-double-100% rule (Employment specific)
  antiDouble100Enabled: boolean; // If true, max 1x 100% per hour (but night can be added)
  
  // Day-off requirements (Employment specific)
  requiresDayOffForSundayWork: boolean;
  requiresDayOffForHolidayWork: boolean;
  dayOffDeadlineDays: number; // e.g., 30 days to provide compensatory day off
  
  // Recovery day recommendation (B2B best practice)
  recommendRecoveryDay: boolean;
  
  // Notes
  description?: string;
  legalBasis?: string; // e.g., "Art. 151⁷ KP" for Employment
  
  // Metadata
  effectiveFrom: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

/**
 * Surcharge Rate Configuration
 */
export interface SurchargRate {
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'MINIMUM_PERCENTAGE';
  value: number; // e.g., 50 (means 50% or 50 PLN depending on type)
  
  // For MINIMUM_PERCENTAGE: minimum amount based on statutory wage
  // e.g., night work = min. 20% of (minimum wage / 160h)
  minimumBase?: 'MINIMUM_WAGE_HOURLY' | 'BASE_RATE';
  
  currency?: 'PLN' | 'EUR' | 'USD';
  description?: string;
}

/**
 * Overtime Rate (can vary by circumstance)
 */
export interface OvertimeRate {
  // Base overtime: 50% or 100% depending on context
  weekdayRate: number; // e.g., 50 (means +50%)
  weekendRate: number; // e.g., 100 (means +100%)
  holidayRate: number; // e.g., 100 (means +100%)
  nightRate: number; // e.g., 100 (means +100%)
  
  // Max hours before overtime kicks in
  dailyMaxHours: number; // e.g., 8h (Employment) or flexible (B2B)
  weeklyMaxHours: number; // e.g., 40h (Employment)
  
  description?: string;
}

/**
 * Travel Rate Configuration
 */
export interface TravelRate {
  type: 'PERCENTAGE' | 'FIXED_FEE' | 'PER_DIEM';
  value: number; // e.g., 50 (means +50% or 50 PLN)
  
  // Travel allowances (Employment/delegacja)
  includesPerDiem: boolean;
  includesAccommodation: boolean;
  includesMileage: boolean;
  
  currency?: 'PLN' | 'EUR' | 'USD';
  description?: string;
}

// ============================================================================
// PRE-DEFINED POLICY TEMPLATES
// ============================================================================

/**
 * EMPLOYMENT BASELINE (Polish Labor Code)
 * 
 * Based on:
 * - Art. 151⁷ KP: Night work allowance (min. 20% of minimum wage hourly)
 * - Art. 151⁸ KP: Sunday/holiday work (100% + compensatory day off)
 * - Art. 151¹⁰ KP: Overtime (50% or 100% depending on circumstances)
 */
export const EMPLOYMENT_POLICY_PL: SurchargePolicy = {
  id: 'policy-employment-pl-2026',
  name: 'Employment (Polish Labor Code Baseline)',
  template: 'EMPLOYMENT',
  country: 'PL',
  
  weekendRate: {
    type: 'PERCENTAGE',
    value: 0, // No automatic weekend premium unless it's Sunday/holiday
    description: 'Saturday = regular rate. Sunday = holiday rules apply.',
  },
  
  holidayRate: {
    type: 'PERCENTAGE',
    value: 100, // +100% (Art. 151⁸ KP)
    description: 'Sundays and statutory holidays: +100% OR compensatory day off within 30 days',
  },
  
  nightRate: {
    type: 'MINIMUM_PERCENTAGE',
    value: 20, // min. 20% of minimum wage hourly rate
    minimumBase: 'MINIMUM_WAGE_HOURLY',
    description: 'Night work (22:00-06:00): minimum 20% of minimum wage per hour (Art. 151⁷ KP)',
  },
  
  overtimeRate: {
    weekdayRate: 50, // +50% (Art. 151¹⁰ § 1)
    weekendRate: 100, // +100% if on Sunday/holiday
    holidayRate: 100, // +100%
    nightRate: 100, // +100% if night overtime
    dailyMaxHours: 8,
    weeklyMaxHours: 40,
    description: 'Overtime: +50% weekday, +100% Sunday/holiday/night (Art. 151¹⁰ KP)',
  },
  
  travelRate: {
    type: 'PER_DIEM',
    value: 0, // Delegacja handled separately via ExpensePolicy
    includesPerDiem: true,
    includesAccommodation: true,
    includesMileage: true,
    description: 'Travel = delegacja (business trip). Per diem, accommodation, mileage per ExpensePolicy.',
  },
  
  antiDouble100Enabled: true,
  requiresDayOffForSundayWork: true,
  requiresDayOffForHolidayWork: true,
  dayOffDeadlineDays: 30,
  recommendRecoveryDay: false,
  
  legalBasis: 'Ustawa z dnia 26 czerwca 1974 r. Kodeks pracy (Dz.U. 2023 poz. 1465)',
  description: 'Baseline compliance with Polish Labor Code. Minimum surcharges for employment contracts.',
  
  effectiveFrom: '2026-01-01',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isActive: true,
};

/**
 * B2B FILM MARKET TEMPLATE (HITRO Default)
 * 
 * Market-based rates for freelance film production.
 * Higher rates than Employment but no legal day-off requirements.
 */
export const B2B_FILM_POLICY: SurchargePolicy = {
  id: 'policy-b2b-film-2026',
  name: 'B2B Film Market (HITRO Default)',
  template: 'B2B_FILM',
  country: 'PL',
  
  weekendRate: {
    type: 'PERCENTAGE',
    value: 50, // +50% for Saturday/Sunday work
    description: 'Weekend work (Sat/Sun): +50% premium',
  },
  
  holidayRate: {
    type: 'PERCENTAGE',
    value: 100, // +100% for statutory holidays
    description: 'Statutory holidays: +100% premium (no day-off requirement for B2B)',
  },
  
  nightRate: {
    type: 'PERCENTAGE',
    value: 50, // +50% for night work (22:00-06:00)
    description: 'Night shoots (22:00-06:00): +50% premium',
  },
  
  overtimeRate: {
    weekdayRate: 0, // B2B: flexible hours, no strict overtime
    weekendRate: 0, // Covered by weekendRate
    holidayRate: 0, // Covered by holidayRate
    nightRate: 0, // Covered by nightRate
    dailyMaxHours: 0, // Flexible
    weeklyMaxHours: 0, // Flexible
    description: 'B2B: No overtime concept. Premiums apply for weekend/holiday/night.',
  },
  
  travelRate: {
    type: 'PERCENTAGE',
    value: 50, // +50% travel fee (out of town)
    includesPerDiem: true,
    includesAccommodation: true,
    includesMileage: true,
    currency: 'PLN',
    description: 'Travel (out of town): +50% premium + per diem + accommodation + mileage',
  },
  
  antiDouble100Enabled: false, // B2B can stack premiums
  requiresDayOffForSundayWork: false,
  requiresDayOffForHolidayWork: false,
  dayOffDeadlineDays: 0,
  recommendRecoveryDay: true, // Best practice suggestion
  
  description: 'Market-based rates for B2B freelance talent in film production. No legal day-off requirements.',
  legalBasis: 'N/A (market practice)',
  
  effectiveFrom: '2026-01-01',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isActive: true,
};

// ============================================================================
// POLICY ASSIGNMENT
// ============================================================================

/**
 * Policy assigned to Talent or Project
 */
export interface PolicyAssignment {
  id: string;
  
  // Assignment target
  talentId?: string; // If assigned to talent
  projectId?: string; // If assigned to project
  orderId?: string; // If assigned to specific order
  
  // Policy
  policyId: string;
  policy: SurchargePolicy;
  
  // Overrides (optional custom rules)
  customOverrides?: Partial<SurchargePolicy>;
  
  // Metadata
  assignedBy: string; // Admin/PM ID
  assignedAt: string;
  effectiveFrom: string;
  effectiveTo?: string;
  notes?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Night work hours (Polish Labor Code standard)
 */
export const NIGHT_HOURS = {
  start: '22:00',
  end: '06:00',
} as const;

/**
 * Max premium cap (B2B only)
 */
export const MAX_PREMIUM_CAP_B2B = 200; // +200% max

/**
 * Polish minimum wage 2026 (example - update annually)
 */
export const MINIMUM_WAGE_PL_2026 = {
  monthly: 4666, // PLN (example)
  hourly: 29.16, // PLN (4666 / 160h)
};

// ============================================================================
// TYPE GUARDS
// ============================================================================

export function isPolicyTemplate(value: string): value is PolicyTemplate {
  return ['EMPLOYMENT', 'B2B_FILM', 'CUSTOM'].includes(value);
}

export function isEmploymentPolicy(policy: SurchargePolicy): boolean {
  return policy.template === 'EMPLOYMENT';
}

export function isB2BPolicy(policy: SurchargePolicy): boolean {
  return policy.template === 'B2B_FILM';
}

// ============================================================================
// HELPER TYPES
// ============================================================================

export type PolicyCreate = Omit<SurchargePolicy, 'id' | 'createdAt' | 'updatedAt'>;
export type PolicyUpdate = Partial<Omit<SurchargePolicy, 'id' | 'template' | 'createdAt'>>;
