import { TimeBlock, DayAvailability } from '../App';

/**
 * Calculate total hours from time blocks
 */
export function calculateTotalHours(blocks: TimeBlock[]): number {
  let total = 0;
  for (const block of blocks) {
    const [startHour, startMin] = block.start.split(':').map(Number);
    const [endHour, endMin] = block.end.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    const durationMinutes = endMinutes - startMinutes;
    total += durationMinutes / 60;
  }
  return total;
}

/**
 * Validate time block - must be at least 1h and end after start
 */
export function isValidTimeBlock(block: TimeBlock): { valid: boolean; error?: string } {
  const [startHour, startMin] = block.start.split(':').map(Number);
  const [endHour, endMin] = block.end.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  if (endMinutes <= startMinutes) {
    return { valid: false, error: 'Czas zakończenia musi być późniejszy niż czas rozpoczęcia' };
  }
  
  const durationMinutes = endMinutes - startMinutes;
  if (durationMinutes < 60) {
    return { valid: false, error: 'Blok czasowy musi trwać minimum 1 godzinę' };
  }
  
  return { valid: true };
}

/**
 * Validate day availability - max 16h per day
 */
export function isValidDayAvailability(blocks: TimeBlock[]): { valid: boolean; error?: string } {
  // Check each block individually
  for (const block of blocks) {
    const blockValidation = isValidTimeBlock(block);
    if (!blockValidation.valid) {
      return blockValidation;
    }
  }
  
  // Check total hours
  const totalHours = calculateTotalHours(blocks);
  if (totalHours > 16) {
    return { 
      valid: false, 
      error: `Maksymalnie 16h pracy dziennie (aktualnie: ${totalHours.toFixed(1)}h)` 
    };
  }
  
  // Check for overlapping blocks
  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      if (blocksOverlap(blocks[i], blocks[j])) {
        return { 
          valid: false, 
          error: 'Bloki czasowe nie mogą się nakładać' 
        };
      }
    }
  }
  
  return { valid: true };
}

/**
 * Check if two time blocks overlap
 */
function blocksOverlap(block1: TimeBlock, block2: TimeBlock): boolean {
  const [start1Hour, start1Min] = block1.start.split(':').map(Number);
  const [end1Hour, end1Min] = block1.end.split(':').map(Number);
  const [start2Hour, start2Min] = block2.start.split(':').map(Number);
  const [end2Hour, end2Min] = block2.end.split(':').map(Number);
  
  const start1 = start1Hour * 60 + start1Min;
  const end1 = end1Hour * 60 + end1Min;
  const start2 = start2Hour * 60 + start2Min;
  const end2 = end2Hour * 60 + end2Min;
  
  return (start1 < end2 && end1 > start2);
}

/**
 * Generate default availability for next 9 months (max booking horizon)
 * Default: 8h/day (09:00-17:00), Monday-Friday
 */
export function generateDefaultAvailability(
  startDate: Date = new Date(),
  defaultHoursPerDay: number = 8,
  workingDays: number[] = [1, 2, 3, 4, 5] // Monday-Friday (0=Sunday, 1=Monday, ...)
): DayAvailability[] {
  const availability: DayAvailability[] = [];
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 9); // 9 months ahead
  
  const currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);
  
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    const dateString = currentDate.toISOString().split('T')[0];
    
    if (workingDays.includes(dayOfWeek)) {
      // Working day - add default block
      availability.push({
        date: dateString,
        blocks: [
          { start: '09:00', end: '17:00' } // Default 8h
        ],
        isDayOff: false,
        totalHours: defaultHoursPerDay
      });
    } else {
      // Weekend - day off
      availability.push({
        date: dateString,
        blocks: [],
        isDayOff: true,
        totalHours: 0,
        notes: 'Dzień wolny'
      });
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return availability;
}

/**
 * Check if talent is available on specific date and time
 * Returns available hours if available
 */
export function checkAvailability(
  availability: DayAvailability[],
  date: string,
  requiredHours?: number
): { available: boolean; availableHours: number; blocks: TimeBlock[] } {
  const dayAvail = availability.find(a => a.date === date);
  
  if (!dayAvail || dayAvail.isDayOff) {
    return { available: false, availableHours: 0, blocks: [] };
  }
  
  const totalHours = dayAvail.totalHours || calculateTotalHours(dayAvail.blocks);
  
  if (requiredHours && totalHours < requiredHours) {
    return { available: false, availableHours: totalHours, blocks: dayAvail.blocks };
  }
  
  return { available: true, availableHours: totalHours, blocks: dayAvail.blocks };
}

/**
 * Check if talent has required rest days per week (Polish labor law)
 * Requires at least 1 day off per week (Sunday preferred)
 */
export function validateWeeklyRestDays(availability: DayAvailability[]): {
  valid: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  
  // Group by week
  const weekMap = new Map<string, DayAvailability[]>();
  
  for (const day of availability) {
    const date = new Date(day.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weekMap.has(weekKey)) {
      weekMap.set(weekKey, []);
    }
    weekMap.get(weekKey)!.push(day);
  }
  
  // Check each week
  for (const [weekKey, days] of weekMap.entries()) {
    const daysOff = days.filter(d => d.isDayOff || d.blocks.length === 0);
    
    if (daysOff.length === 0) {
      warnings.push(`Tydzień ${weekKey}: Brak dni wolnych (naruszenie kodeksu pracy)`);
    }
    
    // Check for Sunday rest (recommended but not required)
    const sunday = days.find(d => new Date(d.date).getDay() === 0);
    if (sunday && !sunday.isDayOff && sunday.blocks.length > 0) {
      warnings.push(`Tydzień ${weekKey}: Praca w niedzielę (zalecany dzień wolny)`);
    }
  }
  
  return {
    valid: warnings.filter(w => w.includes('Brak dni wolnych')).length === 0,
    warnings
  };
}

/**
 * Convert old availability format to new format (migration helper)
 */
export function migrateOldAvailability(
  oldAvailability: { date: string; slots: ('morning' | 'afternoon' | 'evening')[] }[]
): DayAvailability[] {
  return oldAvailability.map(old => {
    const blocks: TimeBlock[] = [];
    
    if (old.slots.includes('morning')) {
      blocks.push({ start: '09:00', end: '12:00' });
    }
    if (old.slots.includes('afternoon')) {
      blocks.push({ start: '14:00', end: '18:00' });
    }
    if (old.slots.includes('evening')) {
      blocks.push({ start: '18:00', end: '22:00' });
    }
    
    return {
      date: old.date,
      blocks,
      isDayOff: blocks.length === 0,
      totalHours: calculateTotalHours(blocks)
    };
  });
}
