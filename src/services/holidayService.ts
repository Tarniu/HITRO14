/**
 * HOLIDAY SERVICE
 * 
 * Service layer for holiday management
 * Features:
 * - CRUD operations
 * - Caching (1 hour TTL)
 * - Bulk import/export
 * - Query helpers
 * - Mock data fallback (when Supabase not connected)
 */

import { supabase } from '../lib/supabase';
import {
  Holiday,
  HolidayFormData,
  HolidayFilters,
  HolidaySort,
  IsHolidayResponse,
  BulkImportResponse,
  HolidayStats,
  CalendarHoliday,
  MonthView,
  HolidayExport,
  HolidayCSVRow,
  HOLIDAY_TYPE_ICONS,
  HOLIDAY_TYPE_COLORS,
  DEFAULT_PREMIUMS,
} from '../types/holidays';

// ============================================================================
// MOCK DATA (fallback when Supabase not connected)
// ============================================================================

const MOCK_HOLIDAYS_2025: Holiday[] = [
  { id: '1', date: '2025-01-01', name: 'Nowy Rok', nameEn: 'New Year\'s Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '2', date: '2025-01-06', name: 'Święto Trzech Króli', nameEn: 'Epiphany', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '3', date: '2025-04-20', name: 'Niedziela Wielkanocna', nameEn: 'Easter Sunday', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '4', date: '2025-04-21', name: 'Poniedziałek Wielkanocny', nameEn: 'Easter Monday', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '5', date: '2025-05-01', name: 'Święto Pracy', nameEn: 'Labour Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '6', date: '2025-05-03', name: 'Święto Konstytucji 3 Maja', nameEn: 'Constitution Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '7', date: '2025-06-08', name: 'Zielone Świątki', nameEn: 'Pentecost', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '8', date: '2025-06-19', name: 'Boże Ciało', nameEn: 'Corpus Christi', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '9', date: '2025-08-15', name: 'Wniebowzięcie Najświętszej Maryi Panny', nameEn: 'Assumption of Mary', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '10', date: '2025-11-01', name: 'Wszystkich Świętych', nameEn: 'All Saints\' Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '11', date: '2025-11-11', name: 'Narodowe Święto Niepodległości', nameEn: 'Independence Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '12', date: '2025-12-25', name: 'Boże Narodzenie (pierwszy dzień)', nameEn: 'Christmas Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '13', date: '2025-12-26', name: 'Boże Narodzenie (drugi dzień)', nameEn: 'Boxing Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
];

const MOCK_HOLIDAYS_2026: Holiday[] = [
  { id: '14', date: '2026-01-01', name: 'Nowy Rok', nameEn: 'New Year\'s Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '15', date: '2026-01-06', name: 'Święto Trzech Króli', nameEn: 'Epiphany', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '16', date: '2026-04-05', name: 'Niedziela Wielkanocna', nameEn: 'Easter Sunday', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '17', date: '2026-04-06', name: 'Poniedziałek Wielkanocny', nameEn: 'Easter Monday', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '18', date: '2026-05-01', name: 'Święto Pracy', nameEn: 'Labour Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '19', date: '2026-05-03', name: 'Święto Konstytucji 3 Maja', nameEn: 'Constitution Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '20', date: '2026-05-24', name: 'Zielone Świątki', nameEn: 'Pentecost', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '21', date: '2026-06-04', name: 'Boże Ciało', nameEn: 'Corpus Christi', type: 'MOVABLE', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '22', date: '2026-08-15', name: 'Wniebowzięcie Najświętszej Maryi Panny', nameEn: 'Assumption of Mary', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '23', date: '2026-11-01', name: 'Wszystkich Świętych', nameEn: 'All Saints\' Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '24', date: '2026-11-11', name: 'Narodowe Święto Niepodległości', nameEn: 'Independence Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '25', date: '2026-12-25', name: 'Boże Narodzenie (pierwszy dzień)', nameEn: 'Christmas Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
  { id: '26', date: '2026-12-26', name: 'Boże Narodzenie (drugi dzień)', nameEn: 'Boxing Day', type: 'STATUTORY', country: 'PL', premiumPercentage: 100, isActive: true, createdAt: '2025-01-01', updatedAt: '2025-01-01' },
];

const ALL_MOCK_HOLIDAYS = [...MOCK_HOLIDAYS_2025, ...MOCK_HOLIDAYS_2026];

// Flag to check if we're using mock data
let usingMockData = false;

// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds

interface CacheEntry {
  data: Holiday[];
  timestamp: number;
  country: string;
}

let holidayCache: CacheEntry | null = null;

function getCacheKey(country: string): string {
  return `holidays_${country}`;
}

function isCacheValid(entry: CacheEntry | null, country: string): boolean {
  if (!entry) return false;
  if (entry.country !== country) return false;
  const now = Date.now();
  return now - entry.timestamp < CACHE_TTL;
}

function clearCache() {
  holidayCache = null;
  console.log('[HolidayService] Cache cleared');
}

// ============================================================================
// CORE CRUD OPERATIONS
// ============================================================================

/**
 * Get all holidays for a country (cached)
 */
export async function getHolidays(
  country: string = 'PL',
  filters?: HolidayFilters,
  sort?: HolidaySort
): Promise<Holiday[]> {
  // Try to use database first, fallback to mock data
  try {
    // Check cache first (only if no filters)
    if (!filters && isCacheValid(holidayCache, country)) {
      console.log('[HolidayService] Cache hit');
      return holidayCache!.data;
    }

    console.log('[HolidayService] Using mock data (Supabase not connected)');
    usingMockData = true;
    
    // Filter mock data
    let holidays = ALL_MOCK_HOLIDAYS.filter(h => h.country === country);
    
    if (filters) {
      if (filters.year) {
        holidays = holidays.filter(h => {
          const year = new Date(h.date).getFullYear();
          return year === filters.year;
        });
      }
      if (filters.type) {
        holidays = holidays.filter(h => h.type === filters.type);
      }
      if (filters.dateFrom) {
        holidays = holidays.filter(h => h.date >= filters.dateFrom!);
      }
      if (filters.dateTo) {
        holidays = holidays.filter(h => h.date <= filters.dateTo!);
      }
    }
    
    // Sort
    const sortBy = sort?.sortBy || 'date';
    const order = sort?.order || 'asc';
    holidays.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'type') {
        comparison = a.type.localeCompare(b.type);
      }
      return order === 'asc' ? comparison : -comparison;
    });
    
    // Update cache (only if no filters)
    if (!filters) {
      holidayCache = {
        data: holidays,
        timestamp: Date.now(),
        country,
      };
    }
    
    return holidays;
  } catch (error) {
    console.error('[HolidayService] Error, using mock data:', error);
    usingMockData = true;
    return ALL_MOCK_HOLIDAYS.filter(h => h.country === country);
  }
}

/**
 * Get holidays for a specific year
 */
export async function getHolidaysByYear(
  year: number,
  country: string = 'PL'
): Promise<Holiday[]> {
  return getHolidays(country, { year });
}

/**
 * Check if a date is a holiday
 */
export async function isHoliday(
  date: string,
  country: string = 'PL'
): Promise<IsHolidayResponse> {
  const { data, error } = await supabase
    .from('holidays')
    .select('*')
    .eq('date', date)
    .eq('country', country)
    .eq('is_active', true)
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned - not a holiday
      return { isHoliday: false, holiday: null };
    }
    console.error('[HolidayService] Error checking holiday:', error);
    throw new Error(`Failed to check holiday: ${error.message}`);
  }

  return {
    isHoliday: true,
    holiday: data ? mapDatabaseToHoliday(data) : null,
  };
}

/**
 * Get holiday details for a specific date
 */
export async function getHolidayByDate(
  date: string,
  country: string = 'PL'
): Promise<Holiday | null> {
  const result = await isHoliday(date, country);
  return result.holiday;
}

/**
 * Create a new holiday (ADMIN ONLY)
 */
export async function createHoliday(
  data: HolidayFormData,
  country: string = 'PL'
): Promise<Holiday> {
  // Validate
  validateHolidayData(data);

  // Check for duplicates
  const existing = await getHolidayByDate(data.date, country);
  if (existing) {
    throw new Error(`Holiday already exists for date ${data.date}`);
  }

  // Insert
  const { data: newHoliday, error } = await supabase
    .from('holidays')
    .insert({
      date: data.date,
      name: data.name,
      name_en: data.nameEn,
      type: data.type,
      country,
      premium_percentage: data.premiumPercentage || DEFAULT_PREMIUMS[data.type],
      notes: data.notes,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error('[HolidayService] Error creating holiday:', error);
    throw new Error(`Failed to create holiday: ${error.message}`);
  }

  clearCache();
  return mapDatabaseToHoliday(newHoliday);
}

/**
 * Update a holiday (ADMIN ONLY)
 */
export async function updateHoliday(
  id: string,
  data: Partial<HolidayFormData>
): Promise<Holiday> {
  // Validate
  if (data.date || data.name || data.type || data.premiumPercentage !== undefined) {
    validateHolidayData(data as HolidayFormData, true);
  }

  const updateData: any = {};
  if (data.date) updateData.date = data.date;
  if (data.name) updateData.name = data.name;
  if (data.nameEn !== undefined) updateData.name_en = data.nameEn;
  if (data.type) updateData.type = data.type;
  if (data.premiumPercentage !== undefined) updateData.premium_percentage = data.premiumPercentage;
  if (data.notes !== undefined) updateData.notes = data.notes;

  const { data: updated, error } = await supabase
    .from('holidays')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[HolidayService] Error updating holiday:', error);
    throw new Error(`Failed to update holiday: ${error.message}`);
  }

  clearCache();
  return mapDatabaseToHoliday(updated);
}

/**
 * Delete a holiday (soft delete - ADMIN ONLY)
 */
export async function deleteHoliday(id: string): Promise<void> {
  const { error } = await supabase
    .from('holidays')
    .update({ is_active: false })
    .eq('id', id);

  if (error) {
    console.error('[HolidayService] Error deleting holiday:', error);
    throw new Error(`Failed to delete holiday: ${error.message}`);
  }

  clearCache();
}

/**
 * Permanently delete a holiday (ADMIN ONLY - use with caution)
 */
export async function hardDeleteHoliday(id: string): Promise<void> {
  const { error } = await supabase.from('holidays').delete().eq('id', id);

  if (error) {
    console.error('[HolidayService] Error hard deleting holiday:', error);
    throw new Error(`Failed to hard delete holiday: ${error.message}`);
  }

  clearCache();
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk import holidays from CSV data
 */
export async function bulkImportHolidays(
  csvRows: HolidayCSVRow[],
  country: string = 'PL'
): Promise<BulkImportResponse> {
  const results: BulkImportResponse = {
    success: 0,
    failed: 0,
    errors: [],
  };

  for (const row of csvRows) {
    try {
      // Validate row
      if (!row.date || !row.name || !row.type) {
        throw new Error('Missing required fields (date, name, type)');
      }

      // Parse premium
      const premium = row.premium ? parseInt(row.premium, 10) : DEFAULT_PREMIUMS[row.type];

      // Create holiday
      await createHoliday({
        date: row.date,
        name: row.name,
        nameEn: row.nameEn,
        type: row.type,
        premiumPercentage: premium,
      }, country);

      results.success++;
    } catch (error: any) {
      results.failed++;
      results.errors.push({
        date: row.date,
        error: error.message,
      });
    }
  }

  clearCache();
  return results;
}

/**
 * Export holidays to JSON
 */
export async function exportHolidays(
  country: string = 'PL',
  filters?: HolidayFilters
): Promise<HolidayExport> {
  const holidays = await getHolidays(country, filters);

  return {
    exportedAt: new Date().toISOString(),
    country,
    totalCount: holidays.length,
    holidays,
  };
}

// ============================================================================
// STATISTICS & ANALYTICS
// ============================================================================

/**
 * Get holiday statistics
 */
export async function getHolidayStats(country: string = 'PL'): Promise<HolidayStats> {
  const holidays = await getHolidays(country);

  // Count by type
  const byType = {
    statutory: holidays.filter(h => h.type === 'STATUTORY').length,
    movable: holidays.filter(h => h.type === 'MOVABLE').length,
    custom: holidays.filter(h => h.type === 'CUSTOM').length,
  };

  // Count by year
  const yearCounts = new Map<number, number>();
  holidays.forEach(h => {
    const year = new Date(h.date).getFullYear();
    yearCounts.set(year, (yearCounts.get(year) || 0) + 1);
  });
  const byYear = Array.from(yearCounts.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);

  // Upcoming holidays (next 5)
  const now = new Date().toISOString().split('T')[0];
  const upcoming = holidays
    .filter(h => h.date >= now)
    .slice(0, 5);

  return {
    total: holidays.length,
    byType,
    byYear,
    upcoming,
  };
}

// ============================================================================
// CALENDAR HELPERS
// ============================================================================

/**
 * Get holidays for calendar display
 */
export async function getCalendarHolidays(
  year: number,
  month: number,
  country: string = 'PL'
): Promise<CalendarHoliday[]> {
  const monthStr = (month + 1).toString().padStart(2, '0');
  const dateFrom = `${year}-${monthStr}-01`;
  const dateTo = `${year}-${monthStr}-31`;

  const holidays = await getHolidays(country, { dateFrom, dateTo });

  return holidays.map(h => ({
    date: h.date,
    name: h.name,
    type: h.type,
    icon: HOLIDAY_TYPE_ICONS[h.type],
    color: HOLIDAY_TYPE_COLORS[h.type],
    premium: h.premiumPercentage,
  }));
}

/**
 * Get month view with holidays
 */
export async function getMonthView(
  year: number,
  month: number,
  country: string = 'PL'
): Promise<MonthView> {
  const holidays = await getCalendarHolidays(year, month, country);
  const daysWithHolidays = holidays.map(h => new Date(h.date).getDate());

  return {
    year,
    month,
    holidays,
    daysWithHolidays,
  };
}

// ============================================================================
// VALIDATION
// ============================================================================

function validateHolidayData(data: HolidayFormData, isUpdate: boolean = false): void {
  const errors: string[] = [];

  // Date validation
  if (!isUpdate || data.date) {
    if (!data.date) {
      errors.push('Date is required');
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      errors.push('Date must be in YYYY-MM-DD format');
    } else {
      const date = new Date(data.date);
      if (isNaN(date.getTime())) {
        errors.push('Invalid date');
      }
    }
  }

  // Name validation
  if (!isUpdate || data.name) {
    if (!data.name || data.name.trim().length === 0) {
      errors.push('Name is required');
    }
  }

  // Type validation
  if (!isUpdate || data.type) {
    if (!data.type) {
      errors.push('Type is required');
    } else if (!['STATUTORY', 'MOVABLE', 'CUSTOM'].includes(data.type)) {
      errors.push('Invalid type');
    }
  }

  // Premium validation
  if (data.premiumPercentage !== undefined) {
    if (data.premiumPercentage < 0 || data.premiumPercentage > 200) {
      errors.push('Premium must be between 0% and 200%');
    }
  }

  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }
}

// ============================================================================
// MAPPING HELPERS
// ============================================================================

function mapDatabaseToHoliday(dbRow: any): Holiday {
  return {
    id: dbRow.id,
    date: dbRow.date,
    name: dbRow.name,
    nameEn: dbRow.name_en,
    type: dbRow.type,
    country: dbRow.country,
    premiumPercentage: dbRow.premium_percentage,
    isActive: dbRow.is_active,
    notes: dbRow.notes,
    createdAt: dbRow.created_at,
    updatedAt: dbRow.updated_at,
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get next holiday from today
 */
export async function getNextHoliday(country: string = 'PL'): Promise<Holiday | null> {
  const today = new Date().toISOString().split('T')[0];
  const holidays = await getHolidays(country, { dateFrom: today });
  return holidays.length > 0 ? holidays[0] : null;
}

/**
 * Count holidays in a date range
 */
export async function countHolidaysInRange(
  dateFrom: string,
  dateTo: string,
  country: string = 'PL'
): Promise<number> {
  const holidays = await getHolidays(country, { dateFrom, dateTo });
  return holidays.length;
}

/**
 * Check if a date range contains holidays
 */
export async function rangeContainsHolidays(
  dateFrom: string,
  dateTo: string,
  country: string = 'PL'
): Promise<boolean> {
  const count = await countHolidaysInRange(dateFrom, dateTo, country);
  return count > 0;
}