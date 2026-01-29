/**
 * Availability Data Converter
 * 
 * Konwertuje dane dostępności między formatami:
 * - Onboarding format: availableDays[], daySchedules, hoursPerWeek
 * - Profile format: weeklySlots[], exceptions[]
 */

import { WeeklyAvailabilitySlot, AvailabilityException } from '../types/userProfile';
import { OnboardingData } from '../components/onboarding/TalentOnboardingWizard';

type OnboardingAvailabilityData = Pick<
  OnboardingData,
  'availableDays' | 'daySchedules' | 'hoursPerWeek' | 'timezone' | 'blackoutDates' | 'defaultStartTime' | 'defaultEndTime'
>;

type ProfileAvailabilityData = {
  weeklySlots: WeeklyAvailabilitySlot[];
  exceptions: AvailabilityException[];
  timezone?: string;
};

/**
 * Convert onboarding availability data to profile format
 */
export function convertOnboardingToProfile(
  onboardingData: OnboardingAvailabilityData
): ProfileAvailabilityData {
  const weeklySlots: WeeklyAvailabilitySlot[] = [];
  const exceptions: AvailabilityException[] = [];

  // Map day names to dayOfWeek numbers
  const dayNameToNumber: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
    'Sunday': 0,
    'Monday': 1,
    'Tuesday': 2,
    'Wednesday': 3,
    'Thursday': 4,
    'Friday': 5,
    'Saturday': 6,
    // Polish names
    'Niedziela': 0,
    'Poniedziałek': 1,
    'Wtorek': 2,
    'Środa': 3,
    'Czwartek': 4,
    'Piątek': 5,
    'Sobota': 6,
  };

  // Convert availableDays to weeklySlots
  if (onboardingData.availableDays && onboardingData.availableDays.length > 0) {
    onboardingData.availableDays.forEach((dayName) => {
      const dayOfWeek = dayNameToNumber[dayName];
      
      if (dayOfWeek !== undefined) {
        // Check if there's custom schedule for this day
        const daySchedule = onboardingData.daySchedules?.[dayName];
        
        if (daySchedule && daySchedule.enabled) {
          // Use custom hours for this day
          weeklySlots.push({
            dayOfWeek,
            from: daySchedule.startTime || onboardingData.defaultStartTime || '09:00',
            to: daySchedule.endTime || onboardingData.defaultEndTime || '17:00',
          });
        } else {
          // Use default hours
          weeklySlots.push({
            dayOfWeek,
            from: onboardingData.defaultStartTime || '09:00',
            to: onboardingData.defaultEndTime || '17:00',
          });
        }
      }
    });
  }

  // Convert blackoutDates to exceptions
  if (onboardingData.blackoutDates && onboardingData.blackoutDates.length > 0) {
    onboardingData.blackoutDates.forEach((date, index) => {
      exceptions.push({
        id: `blackout-${index}-${Date.now()}`,
        date,
        isAvailable: false,
        note: 'Blackout date from onboarding',
      });
    });
  }

  return {
    weeklySlots,
    exceptions,
    timezone: onboardingData.timezone,
  };
}

/**
 * Convert profile availability data to onboarding format
 */
export function convertProfileToOnboarding(
  profileData: ProfileAvailabilityData
): OnboardingAvailabilityData {
  const availableDays: string[] = [];
  const daySchedules: Record<string, { enabled: boolean; startTime: string; endTime: string }> = {};
  const blackoutDates: string[] = [];

  // Map dayOfWeek numbers to day names
  const dayNumberToName: Record<number, string> = {
    0: 'Sunday',
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
  };

  // Group slots by day
  const slotsByDay: Record<number, WeeklyAvailabilitySlot[]> = {};
  profileData.weeklySlots.forEach((slot) => {
    if (!slotsByDay[slot.dayOfWeek]) {
      slotsByDay[slot.dayOfWeek] = [];
    }
    slotsByDay[slot.dayOfWeek].push(slot);
  });

  // Convert to availableDays and daySchedules
  Object.entries(slotsByDay).forEach(([dayNum, slots]) => {
    const dayOfWeek = parseInt(dayNum);
    const dayName = dayNumberToName[dayOfWeek];
    
    if (dayName && slots.length > 0) {
      availableDays.push(dayName);
      
      // For simplicity, use first slot (most apps only have one slot per day)
      const firstSlot = slots[0];
      daySchedules[dayName] = {
        enabled: true,
        startTime: firstSlot.from,
        endTime: firstSlot.to,
      };
    }
  });

  // Calculate hours per week
  const hoursPerWeek = profileData.weeklySlots.reduce((total, slot) => {
    const from = parseTime(slot.from);
    const to = parseTime(slot.to);
    const hours = (to - from) / 60; // Convert minutes to hours
    return total + hours;
  }, 0);

  // Convert exceptions to blackoutDates
  profileData.exceptions.forEach((exception) => {
    if (!exception.isAvailable) {
      blackoutDates.push(exception.date);
    }
  });

  // Get default start/end time from first slot
  const firstSlot = profileData.weeklySlots[0];
  const defaultStartTime = firstSlot?.from || '09:00';
  const defaultEndTime = firstSlot?.to || '17:00';

  return {
    availableDays,
    daySchedules,
    hoursPerWeek: Math.round(hoursPerWeek),
    timezone: profileData.timezone || 'Europe/Warsaw',
    blackoutDates,
    defaultStartTime,
    defaultEndTime,
  };
}

/**
 * Parse time string (HH:mm) to minutes since midnight
 */
function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Check if data is in onboarding format
 */
export function isOnboardingFormat(data: any): boolean {
  return !!(data.availableDays && Array.isArray(data.availableDays));
}

/**
 * Check if data is in profile format
 */
export function isProfileFormat(data: any): boolean {
  return !!(data.weeklySlots && Array.isArray(data.weeklySlots));
}

/**
 * Normalize availability data to profile format
 * (handles both formats automatically)
 */
export function normalizeToProfileFormat(data: any): ProfileAvailabilityData {
  if (isProfileFormat(data)) {
    return data as ProfileAvailabilityData;
  }
  
  if (isOnboardingFormat(data)) {
    return convertOnboardingToProfile(data as OnboardingAvailabilityData);
  }
  
  // NEW: Handle DayAvailability[] format (from mockTalents)
  if (Array.isArray(data) && data.length > 0 && 'date' in data[0] && 'blocks' in data[0]) {
    return convertDayAvailabilityToProfile(data);
  }
  
  // Default empty structure
  return {
    weeklySlots: [],
    exceptions: [],
  };
}

/**
 * Convert DayAvailability[] format to profile format
 * (used for mockTalents migration)
 */
export function convertDayAvailabilityToProfile(dayAvailability: any[]): ProfileAvailabilityData {
  const weeklySlots: WeeklyAvailabilitySlot[] = [];
  const exceptions: AvailabilityException[] = [];
  const slotsByDay: Record<number, Array<{from: string; to: string}>> = {};

  // Process all day availabilities
  dayAvailability.forEach((day) => {
    if (day.isDayOff || !day.blocks || day.blocks.length === 0) {
      // This is an exception (unavailable day)
      if (day.notes || day.isDayOff) {
        exceptions.push({
          date: day.date,
          type: 'unavailable',
          reason: day.notes || 'Dzień wolny'
        });
      }
      return;
    }

    // Get day of week from date
    const date = new Date(day.date);
    const dayOfWeek = date.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;

    // Add time blocks to the day
    day.blocks.forEach((block: {start: string; end: string}) => {
      if (!slotsByDay[dayOfWeek]) {
        slotsByDay[dayOfWeek] = [];
      }
      
      // Check if this slot already exists
      const exists = slotsByDay[dayOfWeek].some(
        s => s.from === block.start && s.to === block.end
      );
      
      if (!exists) {
        slotsByDay[dayOfWeek].push({
          from: block.start,
          to: block.end
        });
      }
    });
  });

  // Convert slotsByDay to weeklySlots array
  Object.entries(slotsByDay).forEach(([dayNum, slots]) => {
    const dayOfWeek = parseInt(dayNum) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    slots.forEach(slot => {
      weeklySlots.push({
        dayOfWeek,
        from: slot.from,
        to: slot.to
      });
    });
  });

  return {
    weeklySlots,
    exceptions,
  };
}