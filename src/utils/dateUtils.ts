/**
 * Date utility functions to handle date-only values without timezone issues
 * 
 * PROBLEM: new Date('2025-12-16') creates UTC midnight, which displays as previous day in local timezone
 * SOLUTION: Always work with YYYY-MM-DD strings and local dates for date-only fields
 */

/**
 * Format a Date object to YYYY-MM-DD string in LOCAL timezone
 * This ensures the date you see is the date you get
 */
export function formatDateToLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse YYYY-MM-DD string to Date object in LOCAL timezone at noon
 * Using noon (12:00) prevents timezone conversion issues
 */
export function parseDateFromLocal(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * Get today's date as YYYY-MM-DD string in LOCAL timezone
 */
export function getTodayLocal(): string {
  return formatDateToLocal(new Date());
}

/**
 * Add days to a YYYY-MM-DD date string, returns new YYYY-MM-DD string
 */
export function addDays(dateString: string, days: number): string {
  const date = parseDateFromLocal(dateString);
  date.setDate(date.getDate() + days);
  return formatDateToLocal(date);
}

/**
 * Calculate difference in days between two YYYY-MM-DD dates
 */
export function daysBetween(date1String: string, date2String: string): number {
  const date1 = parseDateFromLocal(date1String);
  const date2 = parseDateFromLocal(date2String);
  const diffTime = date2.getTime() - date1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Format YYYY-MM-DD string for display in various formats
 */
export function formatDateForDisplay(dateString: string, format: 'full' | 'short' | 'medium' = 'medium'): string {
  const date = parseDateFromLocal(dateString);
  
  switch (format) {
    case 'full':
      return date.toLocaleDateString('pl-PL', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    case 'short':
      return date.toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: '2-digit'
      });
    case 'medium':
    default:
      return date.toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
  }
}

/**
 * Get an array of next N days as YYYY-MM-DD strings
 */
export function getNextDays(count: number, startOffset: number = 1): string[] {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = startOffset; i < startOffset + count; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(formatDateToLocal(date));
  }
  
  return dates;
}

/**
 * Get days in a specific month (for calendar view)
 * Returns all days of a given month/year as YYYY-MM-DD strings
 */
export function getDaysInMonth(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day, 12, 0, 0, 0);
    dates.push(formatDateToLocal(date));
  }
  
  return dates;
}

/**
 * Get first day of week (0 = Sunday, 1 = Monday, etc.) for a given month
 */
export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/**
 * Add months to a date
 */
export function addMonths(dateString: string, months: number): string {
  const date = parseDateFromLocal(dateString);
  date.setMonth(date.getMonth() + months);
  return formatDateToLocal(date);
}

/**
 * Get month and year from YYYY-MM-DD string
 */
export function getMonthYear(dateString: string): { month: number; year: number } {
  const date = parseDateFromLocal(dateString);
  return {
    month: date.getMonth(),
    year: date.getFullYear()
  };
}

/**
 * Format month/year for display (e.g., "December 2024")
 */
export function formatMonthYear(year: number, month: number): string {
  const date = new Date(year, month, 1);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Check if date1 is before date2
 */
export function isDateBefore(date1String: string, date2String: string): boolean {
  return parseDateFromLocal(date1String) < parseDateFromLocal(date2String);
}

/**
 * Check if date1 is after date2
 */
export function isDateAfter(date1String: string, date2String: string): boolean {
  return parseDateFromLocal(date1String) > parseDateFromLocal(date2String);
}

/**
 * Get the day name from YYYY-MM-DD string
 */
export function getDayName(dateString: string, format: 'short' | 'long' = 'short'): string {
  const date = parseDateFromLocal(dateString);
  return date.toLocaleDateString('en-US', { 
    weekday: format === 'short' ? 'short' : 'long' 
  });
}

/**
 * Get the month name from YYYY-MM-DD string
 */
export function getMonthName(dateString: string, format: 'short' | 'long' = 'short'): string {
  const date = parseDateFromLocal(dateString);
  return date.toLocaleDateString('en-US', { 
    month: format === 'short' ? 'short' : 'long' 
  });
}

/**
 * Get the day number from YYYY-MM-DD string
 */
export function getDayNumber(dateString: string): number {
  const date = parseDateFromLocal(dateString);
  return date.getDate();
}

/**
 * Format date string or Date object for HTML input type="date" (YYYY-MM-DD format)
 * Handles both ISO strings and YYYY-MM-DD strings
 */
export function formatDateForInput(dateValue: string | Date): string {
  if (typeof dateValue === 'string') {
    // If already in YYYY-MM-DD format, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      return dateValue;
    }
    // If ISO string, extract date part
    if (dateValue.includes('T')) {
      return dateValue.split('T')[0];
    }
    // Try to parse and format
    const date = new Date(dateValue);
    return formatDateToLocal(date);
  }
  
  // If Date object, format to local
  return formatDateToLocal(dateValue);
}

/**
 * =======================
 * TIMESTAMP UTILITIES
 * For handling ISO timestamps (e.g., createdAt, updatedAt) with timezone awareness
 * =======================
 */

/**
 * Format ISO timestamp to local date string
 * Converts UTC timestamp to user's local timezone (Europe/Warsaw by default)
 * 
 * @param timestamp - ISO timestamp string (e.g., "2024-12-13T22:30:00Z")
 * @param locale - Locale for formatting (default: 'pl-PL')
 * @param timezone - Timezone to use (default: 'Europe/Warsaw')
 * @returns Formatted date string
 * 
 * @example
 * formatTimestampToLocal("2024-12-13T22:30:00Z") // "13.12.2024"
 */
export function formatTimestampToLocal(
  timestamp: string,
  locale: string = 'pl-PL',
  timezone: string = 'Europe/Warsaw'
): string {
  const date = new Date(timestamp);
  
  return date.toLocaleDateString(locale, {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

/**
 * Format ISO timestamp to local date and time string
 * 
 * @param timestamp - ISO timestamp string
 * @param locale - Locale for formatting (default: 'pl-PL')
 * @param timezone - Timezone to use (default: 'Europe/Warsaw')
 * @param includeSeconds - Whether to include seconds (default: false)
 * @returns Formatted date and time string
 * 
 * @example
 * formatTimestampToDateTime("2024-12-13T22:30:00Z") // "13.12.2024, 23:30"
 */
export function formatTimestampToDateTime(
  timestamp: string,
  locale: string = 'pl-PL',
  timezone: string = 'Europe/Warsaw',
  includeSeconds: boolean = false
): string {
  const date = new Date(timestamp);
  
  return date.toLocaleString(locale, {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds && { second: '2-digit' })
  });
}

/**
 * Format ISO timestamp to long date format
 * 
 * @example
 * formatTimestampToLongDate("2024-12-13T22:30:00Z", 'pl-PL') // "13 grudnia 2024"
 * formatTimestampToLongDate("2024-12-13T22:30:00Z", 'en-US') // "December 13, 2024"
 */
export function formatTimestampToLongDate(
  timestamp: string,
  locale: string = 'pl-PL',
  timezone: string = 'Europe/Warsaw'
): string {
  const date = new Date(timestamp);
  
  return date.toLocaleDateString(locale, {
    timeZone: timezone,
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Get relative date string (Today, Yesterday, or full date)
 * This is the PRIMARY function to use for displaying createdAt dates
 * 
 * @param timestamp - ISO timestamp string
 * @param locale - Locale for formatting (default: 'pl-PL')
 * @param timezone - Timezone to use (default: 'Europe/Warsaw')
 * @param includeTime - Whether to include time (default: false)
 * @returns Relative date string
 * 
 * @example
 * // If today is Dec 14, 2024:
 * getRelativeDateString("2024-12-14T10:00:00Z") // "Dzisiaj, 11:00" (UTC+1)
 * getRelativeDateString("2024-12-13T22:30:00Z") // "Wczoraj, 23:30"
 * getRelativeDateString("2024-12-12T10:00:00Z") // "12.12.2024"
 */
export function getRelativeDateString(
  timestamp: string,
  locale: string = 'pl-PL',
  timezone: string = 'Europe/Warsaw',
  includeTime: boolean = false
): string {
  const date = new Date(timestamp);
  
  // Get today's date at midnight in the specified timezone
  const now = new Date();
  const todayInTimezone = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
  todayInTimezone.setHours(0, 0, 0, 0);
  
  // Get the timestamp date at midnight in the specified timezone
  const timestampInTimezone = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  const timestampDateOnly = new Date(timestampInTimezone);
  timestampDateOnly.setHours(0, 0, 0, 0);
  
  // Calculate difference in days
  const diffTime = todayInTimezone.getTime() - timestampDateOnly.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const timeString = includeTime
    ? date.toLocaleTimeString(locale, {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';
  
  const todayLabel = locale === 'pl-PL' ? 'Dzisiaj' : 'Today';
  const yesterdayLabel = locale === 'pl-PL' ? 'Wczoraj' : 'Yesterday';
  
  if (diffDays === 0) {
    // Today
    return includeTime ? `${todayLabel}, ${timeString}` : todayLabel;
  } else if (diffDays === 1) {
    // Yesterday
    return includeTime ? `${yesterdayLabel}, ${timeString}` : yesterdayLabel;
  } else {
    // Full date for older dates
    return formatTimestampToLocal(timestamp, locale, timezone);
  }
}

/**
 * Format timestamp for "Created at" display
 * Returns a user-friendly string like "Utworzono: 13 grudnia 2024, 22:30"
 * 
 * @param timestamp - ISO timestamp string
 * @param locale - Locale for formatting (default: 'pl-PL')
 * @param timezone - Timezone to use (default: 'Europe/Warsaw')
 * @param format - 'short' (date only) | 'medium' (date + time) | 'long' (full format)
 * @returns Formatted creation date string
 */
export function formatCreatedAt(
  timestamp: string,
  locale: string = 'pl-PL',
  timezone: string = 'Europe/Warsaw',
  format: 'short' | 'medium' | 'long' = 'short'
): string {
  const date = new Date(timestamp);
  
  switch (format) {
    case 'short':
      // Just the date: "13.12.2024"
      return formatTimestampToLocal(timestamp, locale, timezone);
      
    case 'medium':
      // Date with time: "13.12.2024, 22:30"
      return formatTimestampToDateTime(timestamp, locale, timezone);
      
    case 'long':
      // Full format: "13 grudnia 2024, 22:30"
      const longDate = formatTimestampToLongDate(timestamp, locale, timezone);
      const time = date.toLocaleTimeString(locale, {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit'
      });
      return `${longDate}, ${time}`;
      
    default:
      return formatTimestampToLocal(timestamp, locale, timezone);
  }
}

/**
 * Check if a timestamp is from today (in the specified timezone)
 */
export function isToday(timestamp: string, timezone: string = 'Europe/Warsaw'): boolean {
  const date = new Date(timestamp);
  const now = new Date();
  
  const dateInTimezone = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  const nowInTimezone = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
  
  return (
    dateInTimezone.getDate() === nowInTimezone.getDate() &&
    dateInTimezone.getMonth() === nowInTimezone.getMonth() &&
    dateInTimezone.getFullYear() === nowInTimezone.getFullYear()
  );
}

/**
 * Check if a timestamp is from yesterday (in the specified timezone)
 */
export function isYesterday(timestamp: string, timezone: string = 'Europe/Warsaw'): boolean {
  const date = new Date(timestamp);
  const now = new Date();
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const dateInTimezone = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  const yesterdayInTimezone = new Date(yesterday.toLocaleString('en-US', { timeZone: timezone }));
  
  return (
    dateInTimezone.getDate() === yesterdayInTimezone.getDate() &&
    dateInTimezone.getMonth() === yesterdayInTimezone.getMonth() &&
    dateInTimezone.getFullYear() === yesterdayInTimezone.getFullYear()
  );
}
