/**
 * PM Offer SLA Calculator
 * 
 * Logika:
 * - Daytime (09:00-21:00 lokalnego czasu PM): 2 godziny na decyzję
 * - Overnight: deadline ustawiany na 09:00 następnego dnia roboczego
 */

import { PMAssignmentEvent, PMDeclineReason } from '../types/core';

// Business hours (local time)
const BUSINESS_HOURS_START = 9; // 09:00
const BUSINESS_HOURS_END = 21; // 21:00
const DAYTIME_SLA_HOURS = 2; // 2 hours during business hours

/**
 * Calculate PM offer deadline based on when offer was sent
 * 
 * @param sentAt - ISO timestamp when offer was sent
 * @param timezone - PM's timezone (e.g., "Europe/Warsaw")
 * @returns ISO timestamp of deadline
 */
export function calculatePMOfferDeadline(
  sentAt: string | Date,
  timezone: string = 'Europe/Warsaw'
): string {
  const sentDate = typeof sentAt === 'string' ? new Date(sentAt) : sentAt;
  
  // Create date in PM's timezone
  const localTime = new Date(sentDate.toLocaleString('en-US', { timeZone: timezone }));
  const hour = localTime.getHours();
  
  // Check if it's business hours
  const isDaytime = hour >= BUSINESS_HOURS_START && hour < BUSINESS_HOURS_END;
  
  if (isDaytime) {
    // Daytime: add 2 hours
    const deadline = new Date(sentDate);
    deadline.setHours(deadline.getHours() + DAYTIME_SLA_HOURS);
    
    // If deadline falls after 21:00, move to next day 09:00
    const deadlineHour = new Date(deadline.toLocaleString('en-US', { timeZone: timezone })).getHours();
    if (deadlineHour >= BUSINESS_HOURS_END) {
      deadline.setDate(deadline.getDate() + 1);
      deadline.setHours(BUSINESS_HOURS_START, 0, 0, 0);
    }
    
    return deadline.toISOString();
  } else {
    // Overnight: set to 09:00 next morning
    const deadline = new Date(sentDate);
    
    // If after midnight (00:00-09:00), deadline is today at 09:00
    if (hour < BUSINESS_HOURS_START) {
      deadline.setHours(BUSINESS_HOURS_START, 0, 0, 0);
    } else {
      // If after 21:00, deadline is tomorrow at 09:00
      deadline.setDate(deadline.getDate() + 1);
      deadline.setHours(BUSINESS_HOURS_START, 0, 0, 0);
    }
    
    return deadline.toISOString();
  }
}

/**
 * Calculate remaining time until deadline
 * 
 * @param deadline - ISO timestamp of deadline
 * @returns Object with hours, minutes, seconds remaining (or null if expired)
 */
export function getTimeUntilDeadline(deadline: string): {
  hours: number;
  minutes: number;
  seconds: number;
  totalMinutes: number;
  isExpired: boolean;
  isUrgent: boolean; // <30 min
} | null {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffMs = deadlineDate.getTime() - now.getTime();
  
  if (diffMs <= 0) {
    return {
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMinutes: 0,
      isExpired: true,
      isUrgent: false
    };
  }
  
  const totalMinutes = Math.floor(diffMs / 1000 / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const seconds = Math.floor((diffMs / 1000) % 60);
  
  return {
    hours,
    minutes,
    seconds,
    totalMinutes,
    isExpired: false,
    isUrgent: totalMinutes < 30
  };
}

/**
 * Format time remaining for UI display
 */
export function formatTimeRemaining(timeRemaining: ReturnType<typeof getTimeUntilDeadline>): string {
  if (!timeRemaining || timeRemaining.isExpired) {
    return 'Wygasło';
  }
  
  const { hours, minutes, seconds } = timeRemaining;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  } else {
    return `${seconds}s`;
  }
}

/**
 * Get decline reason label (Polish)
 */
export function getDeclineReasonLabel(reason: PMDeclineReason, language: 'pl' | 'en' = 'pl'): string {
  const labels: Record<PMDeclineReason, { pl: string; en: string }> = {
    UNAVAILABLE: {
      pl: 'Brak dostępności czasowej',
      en: 'Time unavailability'
    },
    CONFLICT: {
      pl: 'Konflikt z innym projektem',
      en: 'Conflict with another project'
    },
    SKILL_MISMATCH: {
      pl: 'Brak kompetencji do typu projektu',
      en: 'Skill mismatch for project type'
    },
    DEADLINE_TOO_SHORT: {
      pl: 'Za krótki deadline / rush',
      en: 'Deadline too short / rush'
    },
    CLIENT_ISSUE: {
      pl: 'Problem formalny (brief/assets/legal)',
      en: 'Formal issue (brief/assets/legal)'
    },
    OTHER: {
      pl: 'Inny powód',
      en: 'Other reason'
    }
  };
  
  return labels[reason][language];
}

/**
 * Create PM assignment history event
 */
export function createPMAssignmentEvent(
  talentId: string,
  talentName: string,
  offeredAt: string,
  slaDeadline: string,
  decision?: 'ACCEPTED' | 'REJECTED' | 'EXPIRED',
  declineReason?: PMDeclineReason,
  declineReasonText?: string,
  declineSuggestion?: string
): PMAssignmentEvent {
  return {
    talentId,
    talentName,
    offeredAt,
    decidedAt: decision ? new Date().toISOString() : undefined,
    decision: decision || 'ACCEPTED', // default if not provided
    declineReason,
    declineReasonText,
    declineSuggestion,
    slaDeadline
  };
}

/**
 * Check if PM offer has expired
 */
export function isPMOfferExpired(deadline: string): boolean {
  return new Date(deadline) < new Date();
}

/**
 * Get SLA status badge color
 */
export function getSLAStatusColor(timeRemaining: ReturnType<typeof getTimeUntilDeadline>): string {
  if (!timeRemaining || timeRemaining.isExpired) {
    return 'bg-red-100 text-red-800 border-red-300';
  }
  
  if (timeRemaining.isUrgent) {
    return 'bg-orange-100 text-orange-800 border-orange-300';
  }
  
  return 'bg-green-100 text-green-800 border-green-300';
}
