/**
 * CALENDAR AVAILABILITY SERVICE
 * 
 * Real-time conflict detection for crew and studio scheduling.
 * Integrates with Google Calendar, internal crew schedules, and studio bookings.
 */

import { useState, useCallback, useEffect } from 'react';

// ============================================================================
// TYPES
// ============================================================================

export type ResourceType = 'crew' | 'studio' | 'equipment';
export type AvailabilityStatus = 'available' | 'busy' | 'tentative' | 'unknown';

export interface TimeSlot {
  start: Date;
  end: Date;
}

export interface Resource {
  id: string;
  type: ResourceType;
  name: string;
  role?: string; // For crew: 'operator', 'dp', 'sound', etc.
  calendarId?: string; // Google Calendar ID
}

export interface ResourceAvailability {
  resourceId: string;
  resourceName: string;
  resourceType: ResourceType;
  status: AvailabilityStatus;
  busySlots: TimeSlot[];
  tentativeSlots: TimeSlot[];
  nextAvailable?: Date;
}

export interface AvailabilityCheck {
  date: string;
  startTime: string;
  endTime: string;
  requiredResources: {
    type: ResourceType;
    role?: string;
    count: number;
  }[];
}

export interface AvailabilityResult {
  isAvailable: boolean;
  conflicts: ConflictInfo[];
  availableResources: Resource[];
  missingResources: { type: ResourceType; role?: string; count: number }[];
  suggestions: ScheduleSuggestion[];
}

export interface ConflictInfo {
  resourceId: string;
  resourceName: string;
  resourceType: ResourceType;
  conflictType: 'booking' | 'holiday' | 'maintenance' | 'external';
  conflictDescription: string;
  existingBooking?: {
    projectName: string;
    startTime: string;
    endTime: string;
  };
}

export interface ScheduleSuggestion {
  date: string;
  startTime: string;
  endTime: string;
  availabilityScore: number; // 0-100
  reason: string;
}

// ============================================================================
// CALENDAR AVAILABILITY SERVICE
// ============================================================================

class CalendarAvailabilityService {
  private baseUrl: string;
  
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  }
  
  /**
   * Check availability for a specific time slot
   */
  async checkAvailability(check: AvailabilityCheck): Promise<AvailabilityResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calendar/check-availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(check),
      });
      
      if (!response.ok) {
        throw new Error('Availability check failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Availability check error:', error);
      // Return mock data for offline/error scenario
      return this.getMockAvailability(check);
    }
  }
  
  /**
   * Get availability for multiple days (calendar view)
   */
  async getAvailabilityRange(
    startDate: string,
    endDate: string,
    resourceTypes: ResourceType[]
  ): Promise<Record<string, AvailabilityStatus>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/calendar/availability-range?` +
        `start=${startDate}&end=${endDate}&types=${resourceTypes.join(',')}`,
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );
      
      if (!response.ok) {
        throw new Error('Range check failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Range check error:', error);
      return {};
    }
  }
  
  /**
   * Get resource calendar for detailed view
   */
  async getResourceCalendar(
    resourceId: string,
    startDate: string,
    endDate: string
  ): Promise<ResourceAvailability | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/calendar/resource/${resourceId}?start=${startDate}&end=${endDate}`,
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );
      
      if (!response.ok) {
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Resource calendar error:', error);
      return null;
    }
  }
  
  /**
   * Get scheduling suggestions based on requirements
   */
  async getSuggestions(
    requirements: AvailabilityCheck,
    options: {
      maxSuggestions?: number;
      preferredTimeOfDay?: 'morning' | 'afternoon' | 'any';
      withinDays?: number;
    } = {}
  ): Promise<ScheduleSuggestion[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calendar/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({ requirements, options }),
      });
      
      if (!response.ok) {
        return [];
      }
      
      return await response.json();
    } catch (error) {
      console.error('Suggestions error:', error);
      return this.getMockSuggestions();
    }
  }
  
  /**
   * Create a soft hold on a time slot
   */
  async createHold(
    date: string,
    startTime: string,
    endTime: string,
    quoteId: string,
    durationMinutes: number = 30
  ): Promise<{ holdId: string; expiresAt: Date } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calendar/hold`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          quoteId,
          durationMinutes,
        }),
      });
      
      if (!response.ok) {
        return null;
      }
      
      const data = await response.json();
      return {
        holdId: data.holdId,
        expiresAt: new Date(data.expiresAt),
      };
    } catch (error) {
      console.error('Create hold error:', error);
      return null;
    }
  }
  
  /**
   * Release a hold
   */
  async releaseHold(holdId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calendar/hold/${holdId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
      });
      
      return response.ok;
    } catch (error) {
      console.error('Release hold error:', error);
      return false;
    }
  }
  
  /**
   * Confirm booking (converts hold to actual booking)
   */
  async confirmBooking(
    holdId: string,
    projectDetails: {
      projectId: string;
      title: string;
      clientName: string;
      resources: string[];
    }
  ): Promise<{ bookingId: string } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/calendar/hold/${holdId}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(projectDetails),
      });
      
      if (!response.ok) {
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Confirm booking error:', error);
      return null;
    }
  }
  
  // ============================================================================
  // MOCK DATA
  // ============================================================================
  
  private getMockAvailability(check: AvailabilityCheck): AvailabilityResult {
    // Simulate 80% availability
    const isAvailable = Math.random() > 0.2;
    
    return {
      isAvailable,
      conflicts: isAvailable ? [] : [
        {
          resourceId: 'studio-1',
          resourceName: 'Studio A',
          resourceType: 'studio',
          conflictType: 'booking',
          conflictDescription: 'Studio zajęte przez inny projekt',
          existingBooking: {
            projectName: 'Podcast XYZ',
            startTime: check.startTime,
            endTime: check.endTime,
          },
        },
      ],
      availableResources: [
        { id: 'crew-1', type: 'crew', name: 'Tomasz Kowalski', role: 'operator' },
        { id: 'crew-2', type: 'crew', name: 'Anna Nowak', role: 'sound' },
      ],
      missingResources: isAvailable ? [] : [
        { type: 'studio', count: 1 },
      ],
      suggestions: isAvailable ? [] : this.getMockSuggestions(),
    };
  }
  
  private getMockSuggestions(): ScheduleSuggestion[] {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    
    return [
      {
        date: tomorrow.toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '14:00',
        availabilityScore: 95,
        reason: 'Pełna dostępność ekipy i studia',
      },
      {
        date: tomorrow.toISOString().split('T')[0],
        startTime: '14:00',
        endTime: '18:00',
        availabilityScore: 85,
        reason: 'Dostępne, preferowany operator zajęty',
      },
      {
        date: dayAfter.toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '13:00',
        availabilityScore: 100,
        reason: 'Idealny termin - pełna dostępność',
      },
    ];
  }
  
  private getAuthToken(): string {
    return localStorage.getItem('authToken') || '';
  }
}

// ============================================================================
// REACT HOOK
// ============================================================================

interface UseCalendarAvailabilityOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function useCalendarAvailability(options: UseCalendarAvailabilityOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [holdInfo, setHoldInfo] = useState<{ holdId: string; expiresAt: Date } | null>(null);
  
  const service = new CalendarAvailabilityService();
  
  const checkAvailability = useCallback(async (check: AvailabilityCheck) => {
    setLoading(true);
    setError(null);
    
    try {
      const availabilityResult = await service.checkAvailability(check);
      setResult(availabilityResult);
      return availabilityResult;
    } catch (e) {
      setError('Nie udało się sprawdzić dostępności');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  const getSuggestions = useCallback(async (
    requirements: AvailabilityCheck,
    suggestionOptions?: Parameters<typeof service.getSuggestions>[1]
  ) => {
    setLoading(true);
    
    try {
      return await service.getSuggestions(requirements, suggestionOptions);
    } catch (e) {
      return [];
    } finally {
      setLoading(false);
    }
  }, []);
  
  const createHold = useCallback(async (
    date: string,
    startTime: string,
    endTime: string,
    quoteId: string,
    durationMinutes?: number
  ) => {
    const holdResult = await service.createHold(date, startTime, endTime, quoteId, durationMinutes);
    if (holdResult) {
      setHoldInfo(holdResult);
    }
    return holdResult;
  }, []);
  
  const releaseHold = useCallback(async () => {
    if (holdInfo) {
      const success = await service.releaseHold(holdInfo.holdId);
      if (success) {
        setHoldInfo(null);
      }
      return success;
    }
    return false;
  }, [holdInfo]);
  
  const confirmBooking = useCallback(async (
    projectDetails: Parameters<typeof service.confirmBooking>[1]
  ) => {
    if (!holdInfo) return null;
    return await service.confirmBooking(holdInfo.holdId, projectDetails);
  }, [holdInfo]);
  
  // Auto-refresh effect
  useEffect(() => {
    if (!options.autoRefresh || !result) return;
    
    const interval = setInterval(() => {
      // Re-check with same parameters
      // In real implementation, would store last check params
    }, options.refreshInterval || 30000);
    
    return () => clearInterval(interval);
  }, [options.autoRefresh, options.refreshInterval, result]);
  
  return {
    loading,
    error,
    result,
    holdInfo,
    checkAvailability,
    getSuggestions,
    createHold,
    releaseHold,
    confirmBooking,
  };
}

// ============================================================================
// EXPORT
// ============================================================================

export const calendarAvailabilityService = new CalendarAvailabilityService();
export default calendarAvailabilityService;
