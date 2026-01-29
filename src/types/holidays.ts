/**
 * HOLIDAYS TYPES
 * 
 * TypeScript types for holiday management system
 * Used for surcharge calculations and calendar display
 */

// ============================================================================
// ENUMS
// ============================================================================

export type HolidayType = 'STATUTORY' | 'MOVABLE' | 'CUSTOM';

// STATUTORY: Fixed dates every year (e.g., Jan 1, May 1)
// MOVABLE: Easter-dependent dates (e.g., Easter Monday, Corpus Christi)
// CUSTOM: Admin-created holidays (e.g., company holidays, special events)

// ============================================================================
// MAIN TYPES
// ============================================================================

/**
 * Holiday record from database
 */
export interface Holiday {
  id: string;
  
  // Date & Name
  date: string; // ISO date format YYYY-MM-DD
  name: string; // Polish name
  nameEn?: string; // English name (optional)
  
  // Classification
  type: HolidayType;
  country: string; // ISO 3166-1 alpha-2 (e.g., 'PL')
  
  // Surcharge
  premiumPercentage: number; // Default 100 (means +100%)
  
  // Status
  isActive: boolean;
  
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Form data for creating/editing holidays
 */
export interface HolidayFormData {
  date: string; // YYYY-MM-DD
  name: string;
  nameEn?: string;
  type: HolidayType;
  premiumPercentage?: number; // Optional, defaults to 100
  notes?: string;
}

/**
 * Validation errors for holiday form
 */
export interface HolidayValidationErrors {
  date?: string;
  name?: string;
  type?: string;
  premiumPercentage?: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Response when checking if date is holiday
 */
export interface IsHolidayResponse {
  isHoliday: boolean;
  holiday?: Holiday | null;
}

/**
 * Response for bulk import
 */
export interface BulkImportResponse {
  success: number;
  failed: number;
  errors: Array<{
    date: string;
    error: string;
  }>;
}

/**
 * Statistics about holidays
 */
export interface HolidayStats {
  total: number;
  byType: {
    statutory: number;
    movable: number;
    custom: number;
  };
  byYear: Array<{
    year: number;
    count: number;
  }>;
  upcoming: Holiday[]; // Next 5 holidays
}

// ============================================================================
// FILTER & QUERY TYPES
// ============================================================================

/**
 * Filters for querying holidays
 */
export interface HolidayFilters {
  year?: number; // Filter by year
  type?: HolidayType; // Filter by type
  country?: string; // Filter by country
  isActive?: boolean; // Filter by active status
  dateFrom?: string; // Filter from date (YYYY-MM-DD)
  dateTo?: string; // Filter to date (YYYY-MM-DD)
}

/**
 * Sort options for holidays list
 */
export type HolidaySortBy = 'date' | 'name' | 'type' | 'createdAt';
export type HolidaySortOrder = 'asc' | 'desc';

export interface HolidaySort {
  sortBy: HolidaySortBy;
  order: HolidaySortOrder;
}

// ============================================================================
// CALENDAR TYPES
// ============================================================================

/**
 * Holiday for calendar display
 */
export interface CalendarHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  type: HolidayType;
  icon: string; // Emoji or icon name
  color: string; // CSS color class
  premium: number; // Percentage
}

/**
 * Month view with holidays
 */
export interface MonthView {
  year: number;
  month: number; // 0-11 (JavaScript month index)
  holidays: CalendarHoliday[];
  daysWithHolidays: number[]; // Day numbers (1-31)
}

// ============================================================================
// IMPORT/EXPORT TYPES
// ============================================================================

/**
 * CSV row for bulk import
 */
export interface HolidayCSVRow {
  date: string; // YYYY-MM-DD
  name: string;
  nameEn?: string;
  type: 'STATUTORY' | 'MOVABLE' | 'CUSTOM';
  premium?: string; // Will be parsed to number
}

/**
 * JSON export format
 */
export interface HolidayExport {
  exportedAt: string;
  country: string;
  totalCount: number;
  holidays: Holiday[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Default premium percentages by type
 */
export const DEFAULT_PREMIUMS: Record<HolidayType, number> = {
  STATUTORY: 100, // +100% (double pay)
  MOVABLE: 100, // +100% (double pay)
  CUSTOM: 50, // +50% (custom holidays less strict)
};

/**
 * Color mapping for holiday types
 */
export const HOLIDAY_TYPE_COLORS: Record<HolidayType, string> = {
  STATUTORY: 'red',
  MOVABLE: 'orange',
  CUSTOM: 'blue',
};

/**
 * Icon mapping for holiday types
 */
export const HOLIDAY_TYPE_ICONS: Record<HolidayType, string> = {
  STATUTORY: '🔴',
  MOVABLE: '📅',
  CUSTOM: '⭐',
};

/**
 * Human-readable labels for holiday types
 */
export const HOLIDAY_TYPE_LABELS: Record<HolidayType, { pl: string; en: string }> = {
  STATUTORY: {
    pl: 'Ustawowe',
    en: 'Statutory',
  },
  MOVABLE: {
    pl: 'Ruchome',
    en: 'Movable',
  },
  CUSTOM: {
    pl: 'Niestandardowe',
    en: 'Custom',
  },
};

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if a string is a valid HolidayType
 */
export function isHolidayType(value: string): value is HolidayType {
  return ['STATUTORY', 'MOVABLE', 'CUSTOM'].includes(value);
}

/**
 * Check if a value is a valid Holiday
 */
export function isHoliday(value: any): value is Holiday {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.name === 'string' &&
    isHolidayType(value.type) &&
    typeof value.country === 'string' &&
    typeof value.premiumPercentage === 'number' &&
    typeof value.isActive === 'boolean'
  );
}

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Partial Holiday (for updates)
 */
export type HolidayUpdate = Partial<Omit<Holiday, 'id' | 'createdAt' | 'updatedAt'>>;

/**
 * Holiday creation data (without generated fields)
 */
export type HolidayCreate = Omit<Holiday, 'id' | 'createdAt' | 'updatedAt'>;
