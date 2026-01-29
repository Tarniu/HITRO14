/**
 * RATE RULES TYPES
 * 
 * TypeScript types for rate/surcharge rules management
 * Defines premium multipliers for weekend, night, rush, and custom scenarios
 */

// ============================================================================
// ENUMS
// ============================================================================

export type RateRuleType = 
  | 'WEEKEND'      // Saturday/Sunday premium
  | 'NIGHT'        // Night shift premium (e.g., 22:00-06:00)
  | 'RUSH'         // Rush order premium
  | 'EARLY_BIRD'   // Early booking discount
  | 'OVERTIME'     // Overtime hours premium
  | 'CUSTOM';      // Custom admin-defined rules

export type RateRuleStatus = 'ACTIVE' | 'INACTIVE' | 'SCHEDULED';

export type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';

// ============================================================================
// MAIN TYPES
// ============================================================================

/**
 * Rate Rule record from database
 */
export interface RateRule {
  id: string;
  
  // Identity
  name: string; // Polish name
  nameEn?: string; // English name
  description?: string;
  descriptionEn?: string;
  
  // Classification
  type: RateRuleType;
  
  // Multiplier
  multiplierPercentage: number; // e.g., 50 means +50%, 100 means +100%
  
  // Time-based conditions (optional)
  timeConditions?: {
    startTime?: string; // HH:mm format (e.g., "22:00")
    endTime?: string;   // HH:mm format (e.g., "06:00")
    daysOfWeek?: DayOfWeek[]; // Which days this applies to
    allDay?: boolean; // If true, applies all day
  };
  
  // Date-based conditions (optional)
  dateConditions?: {
    validFrom?: string; // ISO date (YYYY-MM-DD)
    validTo?: string;   // ISO date (YYYY-MM-DD)
  };
  
  // Behavior
  priority: number; // Higher = applied first (1-100)
  isStackable: boolean; // Can combine with other rules?
  maxStackableMultiplier?: number; // Cap when stacking (e.g., max 200%)
  
  // Status
  status: RateRuleStatus;
  isActive: boolean;
  
  // Metadata
  country: string; // ISO 3166-1 alpha-2 (e.g., 'PL')
  createdBy?: string; // User ID
  createdAt: string;
  updatedAt: string;
  
  // Statistics (optional, populated by service)
  usageCount?: number; // How many times applied
  lastUsedAt?: string; // Last application date
}

/**
 * Form data for creating/editing rate rules
 */
export interface RateRuleFormData {
  name: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  type: RateRuleType;
  multiplierPercentage: number;
  
  // Time conditions
  hasTimeConditions?: boolean;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: DayOfWeek[];
  allDay?: boolean;
  
  // Date conditions
  hasDateConditions?: boolean;
  validFrom?: string;
  validTo?: string;
  
  // Behavior
  priority?: number;
  isStackable?: boolean;
  maxStackableMultiplier?: number;
  
  status?: RateRuleStatus;
}

/**
 * Validation errors for rate rule form
 */
export interface RateRuleValidationErrors {
  name?: string;
  type?: string;
  multiplierPercentage?: string;
  startTime?: string;
  endTime?: string;
  validFrom?: string;
  validTo?: string;
  priority?: string;
}

// ============================================================================
// CALCULATION TYPES
// ============================================================================

/**
 * Context for calculating applicable rates
 */
export interface RateCalculationContext {
  date: string; // ISO date
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  duration?: number; // hours
  isRush?: boolean;
  country?: string;
}

/**
 * Result of rate calculation
 */
export interface RateCalculationResult {
  baseRate: number;
  appliedRules: AppliedRateRule[];
  totalMultiplier: number; // Combined multiplier (e.g., 1.5 for +50%)
  finalRate: number;
  breakdown: RateBreakdownItem[];
  warnings?: string[]; // E.g., "Stacking cap applied"
}

/**
 * Rate rule that was applied in calculation
 */
export interface AppliedRateRule {
  ruleId: string;
  ruleName: string;
  ruleType: RateRuleType;
  multiplierPercentage: number;
  reason: string; // Why it was applied
}

/**
 * Breakdown item for displaying calculation
 */
export interface RateBreakdownItem {
  label: string;
  amount: number;
  type: 'base' | 'multiplier' | 'total';
  ruleId?: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Response when getting applicable rules
 */
export interface ApplicableRulesResponse {
  rules: RateRule[];
  totalMultiplier: number;
  stackingApplied: boolean;
  warnings?: string[];
}

/**
 * Statistics about rate rules
 */
export interface RateRuleStats {
  total: number;
  byType: Record<RateRuleType, number>;
  byStatus: Record<RateRuleStatus, number>;
  mostUsed: RateRule[]; // Top 5
  averageMultiplier: number;
}

// ============================================================================
// FILTER & QUERY TYPES
// ============================================================================

/**
 * Filters for querying rate rules
 */
export interface RateRuleFilters {
  type?: RateRuleType;
  status?: RateRuleStatus;
  isActive?: boolean;
  country?: string;
  search?: string; // Search in name/description
}

/**
 * Sort options for rate rules list
 */
export type RateRuleSortBy = 'name' | 'type' | 'multiplier' | 'priority' | 'createdAt';
export type RateRuleSortOrder = 'asc' | 'desc';

export interface RateRuleSort {
  sortBy: RateRuleSortBy;
  order: RateRuleSortOrder;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Default multipliers by rule type (suggestions for UI)
 */
export const DEFAULT_MULTIPLIERS: Record<RateRuleType, number> = {
  WEEKEND: 50,      // +50%
  NIGHT: 50,        // +50%
  RUSH: 50,         // +50% (can go higher)
  EARLY_BIRD: -10,  // -10% (discount)
  OVERTIME: 50,     // +50%
  CUSTOM: 25,       // +25%
};

/**
 * Color mapping for rule types
 */
export const RATE_RULE_TYPE_COLORS: Record<RateRuleType, string> = {
  WEEKEND: 'blue',
  NIGHT: 'purple',
  RUSH: 'red',
  EARLY_BIRD: 'green',
  OVERTIME: 'orange',
  CUSTOM: 'gray',
};

/**
 * Icon mapping for rule types
 */
export const RATE_RULE_TYPE_ICONS: Record<RateRuleType, string> = {
  WEEKEND: 'Calendar',      // Lucide icon name
  NIGHT: 'Moon',
  RUSH: 'Zap',
  EARLY_BIRD: 'TrendingDown',
  OVERTIME: 'Clock',
  CUSTOM: 'Star',
};

/**
 * Human-readable labels for rule types
 */
export const RATE_RULE_TYPE_LABELS: Record<RateRuleType, { pl: string; en: string }> = {
  WEEKEND: {
    pl: 'Weekend',
    en: 'Weekend',
  },
  NIGHT: {
    pl: 'Nocna',
    en: 'Night Shift',
  },
  RUSH: {
    pl: 'Pilne',
    en: 'Rush Order',
  },
  EARLY_BIRD: {
    pl: 'Wcześniejsze zamówienie',
    en: 'Early Bird',
  },
  OVERTIME: {
    pl: 'Nadgodziny',
    en: 'Overtime',
  },
  CUSTOM: {
    pl: 'Niestandardowa',
    en: 'Custom',
  },
};

/**
 * Status labels
 */
export const RATE_RULE_STATUS_LABELS: Record<RateRuleStatus, { pl: string; en: string }> = {
  ACTIVE: {
    pl: 'Aktywna',
    en: 'Active',
  },
  INACTIVE: {
    pl: 'Nieaktywna',
    en: 'Inactive',
  },
  SCHEDULED: {
    pl: 'Zaplanowana',
    en: 'Scheduled',
  },
};

/**
 * Days of week labels
 */
export const DAY_OF_WEEK_LABELS: Record<DayOfWeek, { pl: string; en: string; short: string }> = {
  MON: { pl: 'Poniedziałek', en: 'Monday', short: 'Mon' },
  TUE: { pl: 'Wtorek', en: 'Tuesday', short: 'Tue' },
  WED: { pl: 'Środa', en: 'Wednesday', short: 'Wed' },
  THU: { pl: 'Czwartek', en: 'Thursday', short: 'Thu' },
  FRI: { pl: 'Piątek', en: 'Friday', short: 'Fri' },
  SAT: { pl: 'Sobota', en: 'Saturday', short: 'Sat' },
  SUN: { pl: 'Niedziela', en: 'Sunday', short: 'Sun' },
};

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if a string is a valid RateRuleType
 */
export function isRateRuleType(value: string): value is RateRuleType {
  return ['WEEKEND', 'NIGHT', 'RUSH', 'EARLY_BIRD', 'OVERTIME', 'CUSTOM'].includes(value);
}

/**
 * Check if a value is a valid RateRule
 */
export function isRateRule(value: any): value is RateRule {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isRateRuleType(value.type) &&
    typeof value.multiplierPercentage === 'number' &&
    typeof value.priority === 'number' &&
    typeof value.isStackable === 'boolean'
  );
}

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Partial RateRule (for updates)
 */
export type RateRuleUpdate = Partial<Omit<RateRule, 'id' | 'createdAt' | 'updatedAt'>>;

/**
 * RateRule creation data (without generated fields)
 */
export type RateRuleCreate = Omit<RateRule, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'lastUsedAt'>;
