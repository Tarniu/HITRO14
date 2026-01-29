/**
 * CALENDAR MODULE TYPES
 * 
 * Types for calendar availability and scheduling.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export type ResourceType = 'studio' | 'crew' | 'equipment' | 'talent';
export type BookingStatus = 'available' | 'tentative' | 'confirmed' | 'blocked';
export type HoldStatus = 'active' | 'expired' | 'converted' | 'released';

export interface Resource {
  id: string;
  type: ResourceType;
  name: string;
  email?: string;
  calendarId?: string; // Google Calendar ID
  timezone: string;
  
  workingHours?: WorkingHours;
  metadata?: Record<string, unknown>;
  
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkingHours {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

export interface DaySchedule {
  isAvailable: boolean;
  slots?: Array<{ start: string; end: string }>; // HH:mm format
}

export interface Booking {
  id: string;
  resourceId: string;
  resourceType: ResourceType;
  
  title: string;
  description?: string;
  
  startTime: string;
  endTime: string;
  duration: number; // minutes
  
  status: BookingStatus;
  
  quoteId?: string;
  orderId?: string;
  projectName?: string;
  
  externalCalendarEventId?: string;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Hold {
  id: string;
  resourceIds: string[];
  
  startTime: string;
  endTime: string;
  duration: number;
  
  quoteId: string;
  sessionId?: string;
  
  status: HoldStatus;
  expiresAt: string;
  
  createdBy: string;
  createdAt: string;
  releasedAt?: string;
  convertedAt?: string;
}

export interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  
  isAvailable: boolean;
  conflictingResources?: string[];
  
  score?: number; // 0-1, higher = better
}

export interface Conflict {
  resourceId: string;
  resourceName: string;
  resourceType: ResourceType;
  
  existingBooking: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
  };
  
  severity: 'hard' | 'soft'; // hard = can't override, soft = can negotiate
}

// ============================================================================
// DTOs
// ============================================================================

export interface CheckAvailabilityDto {
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm, optional
  duration: number; // minutes
  resourceIds: string[];
  timezone?: string;
}

export interface GetSuggestionsDto {
  resourceIds: string[];
  duration: number;
  dateRange: {
    start: string;
    end: string;
  };
  preferredTimes?: string[]; // HH:mm
  maxSuggestions?: number;
}

export interface CreateHoldDto {
  quoteId: string;
  sessionId?: string;
  
  resourceIds: string[];
  
  startTime: string;
  endTime: string;
  
  holdDuration?: number; // minutes, default: 30
}

export interface ConvertHoldDto {
  holdId: string;
  orderId: string;
  projectName: string;
}

export interface CreateBookingDto {
  resourceIds: string[];
  
  title: string;
  description?: string;
  
  startTime: string;
  endTime: string;
  
  quoteId?: string;
  orderId?: string;
  projectName?: string;
}

export interface CreateResourceDto {
  type: ResourceType;
  name: string;
  email?: string;
  calendarId?: string;
  timezone?: string;
  workingHours?: WorkingHours;
}

// ============================================================================
// RESPONSES
// ============================================================================

export interface AvailabilityResponse {
  date: string;
  isFullyAvailable: boolean;
  
  resources: Array<{
    id: string;
    name: string;
    type: ResourceType;
    isAvailable: boolean;
    conflicts?: Conflict[];
  }>;
  
  conflicts: Conflict[];
  canProceed: boolean;
}

export interface SuggestionsResponse {
  suggestions: TimeSlot[];
  totalOptions: number;
  
  bestSlot?: TimeSlot;
  
  resourceSummary: Array<{
    id: string;
    name: string;
    availableSlotsCount: number;
  }>;
}

export interface HoldResponse {
  hold: Hold;
  expiresIn: number; // seconds
  countdown: string; // "29:45" format
}

export interface BookingResponse {
  bookings: Booking[];
  calendarLinks?: string[];
}

export interface CalendarSyncStatus {
  resourceId: string;
  lastSynced: string;
  nextSync: string;
  status: 'synced' | 'syncing' | 'error';
  error?: string;
}
