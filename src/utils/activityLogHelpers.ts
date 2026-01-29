import { ActivityLogEntry } from '../types/core';

export function createActivityLogEntry(
  projectId: string,
  userId: string,
  userName: string,
  userType: 'CLIENT' | 'TALENT' | 'ADMIN' | 'PRODUCTION_MANAGER',
  action: string,
  description: string,
  metadata?: Record<string, any>
): ActivityLogEntry {
  return {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    projectId,
    userId,
    userName,
    userType,
    action,
    description,
    timestamp: new Date().toISOString(),
    metadata
  };
}

// Specific helpers for intro call actions
export function createIntroCallScheduledLog(
  projectId: string,
  userId: string,
  userName: string,
  callDate: string,
  timeSlot: string,
  callType: string
): ActivityLogEntry {
  return createActivityLogEntry(
    projectId,
    userId,
    userName,
    'CLIENT',
    'INTRO_CALL_SCHEDULED',
    `Intro call scheduled for ${new Date(callDate).toLocaleDateString()} (${timeSlot}) via ${callType}`,
    {
      callDate,
      timeSlot,
      callType
    }
  );
}

export function createIntroCallRescheduledLog(
  projectId: string,
  userId: string,
  userName: string,
  oldDate: string,
  newDate: string,
  timeSlot: string
): ActivityLogEntry {
  return createActivityLogEntry(
    projectId,
    userId,
    userName,
    'CLIENT',
    'INTRO_CALL_RESCHEDULED',
    `Intro call rescheduled from ${new Date(oldDate).toLocaleDateString()} to ${new Date(newDate).toLocaleDateString()}`,
    {
      oldDate,
      newDate,
      timeSlot
    }
  );
}

export function createIntroCallCanceledLog(
  projectId: string,
  userId: string,
  userName: string,
  callDate: string
): ActivityLogEntry {
  return createActivityLogEntry(
    projectId,
    userId,
    userName,
    'CLIENT',
    'INTRO_CALL_CANCELED',
    `Intro call canceled (was scheduled for ${new Date(callDate).toLocaleDateString()})`,
    {
      callDate
    }
  );
}
