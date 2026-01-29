/**
 * CONSTRAINTS MODULE TYPES
 * 
 * Types for participant availability constraints portal.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export interface ConstraintSession {
  id: string;
  quoteSessionId: string;
  token: string; // Public access token
  expiresAt: string;
  deadline: string;
  
  projectName: string;
  projectDescription?: string;
  proposedDates: ProposedDate[];
  
  participants: ParticipantConstraint[];
  
  createdAt: string;
  updatedAt: string;
}

export interface ProposedDate {
  date: string; // YYYY-MM-DD
  timeSlots: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  startTime: string; // HH:mm
  endTime: string;
  duration: number; // minutes
}

export interface ParticipantConstraint {
  id: string;
  email: string;
  name: string;
  role?: string;
  
  status: 'pending' | 'submitted' | 'expired';
  submittedAt?: string;
  
  availability: AvailabilitySlot[];
  notes?: string;
  
  accessToken: string; // Individual token
}

export interface AvailabilitySlot {
  date: string;
  slotId: string;
  status: 'available' | 'unavailable' | 'preferred';
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreateConstraintSessionDto {
  quoteSessionId: string;
  projectName: string;
  projectDescription?: string;
  proposedDates: ProposedDate[];
  participants: Array<{
    email: string;
    name: string;
    role?: string;
  }>;
  deadline: string;
}

export interface SubmitConstraintsDto {
  participantToken: string;
  availability: AvailabilitySlot[];
  notes?: string;
}

export interface GetSessionByTokenDto {
  token: string;
}

// ============================================================================
// RESPONSES
// ============================================================================

export interface ConstraintSessionResponse {
  id: string;
  projectName: string;
  projectDescription?: string;
  proposedDates: ProposedDate[];
  deadline: string;
  expiresAt: string;
  
  participant?: {
    name: string;
    email: string;
    role?: string;
    status: string;
  };
  
  submissionStatus: 'pending' | 'submitted' | 'expired';
}

export interface ConstraintsSummaryResponse {
  sessionId: string;
  totalParticipants: number;
  submittedCount: number;
  pendingCount: number;
  
  bestSlots: Array<{
    date: string;
    slotId: string;
    availableCount: number;
    participants: string[];
  }>;
  
  conflicts: Array<{
    date: string;
    unavailableParticipants: string[];
  }>;
}

export interface SendReminderDto {
  participantId: string;
}

export interface ReminderResponse {
  sent: boolean;
  participantEmail: string;
  sentAt: string;
}
