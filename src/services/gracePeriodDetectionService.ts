import { ConsultationStatus } from '../types/userProfile';

/**
 * HITRO Grace Period Detection Service
 * 
 * Automatically monitors scheduled consultations and detects no-show scenarios
 * based on attendance tracking (join timestamps) and grace period rules.
 * 
 * Grace Period Rules:
 * - Standard grace period: 10 minutes after scheduled start
 * - Extended grace period: 15 minutes (if "running late" notification sent)
 * - Auto-detection runs every 5 minutes
 * - Status automatically updated when grace period expires without attendance
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const GRACE_PERIOD_CONFIG = {
  STANDARD_GRACE_MINUTES: 10,
  EXTENDED_GRACE_MINUTES: 15,
  DETECTION_INTERVAL_MINUTES: 5,
  PRE_CALL_REMINDER_MINUTES: 15, // Send reminder 15 min before
};

// ============================================================================
// TYPES
// ============================================================================

export type DetectionResult = {
  consultationId: string;
  detectedStatus: ConsultationStatus['status'];
  reason: string;
  timestamp: string;
  shouldNotify: boolean;
  notificationTargets: Array<'CLIENT' | 'CONSULTANT' | 'ADMIN'>;
};

export type GracePeriodStatus = {
  isWithinGracePeriod: boolean;
  minutesRemaining: number;
  isExtended: boolean;
  expiresAt: string; // ISO timestamp
};

// ============================================================================
// GRACE PERIOD DETECTION SERVICE
// ============================================================================

export class GracePeriodDetectionService {
  
  /**
   * Check if consultation is within grace period
   */
  static getGracePeriodStatus(consultation: ConsultationStatus): GracePeriodStatus | null {
    if (!consultation.scheduledDateTime) {
      return null;
    }

    const now = new Date();
    const scheduledTime = new Date(consultation.scheduledDateTime);
    const diffMs = now.getTime() - scheduledTime.getTime();
    const diffMinutes = Math.floor(diffMs / 1000 / 60);

    // If call hasn't started yet
    if (diffMinutes < 0) {
      return {
        isWithinGracePeriod: false,
        minutesRemaining: Math.abs(diffMinutes),
        isExtended: false,
        expiresAt: new Date(scheduledTime.getTime() + GRACE_PERIOD_CONFIG.STANDARD_GRACE_MINUTES * 60 * 1000).toISOString()
      };
    }

    // Determine grace period duration
    const isExtended = consultation.attendance?.gracePeriodExtended || false;
    const gracePeriodMinutes = isExtended 
      ? GRACE_PERIOD_CONFIG.EXTENDED_GRACE_MINUTES 
      : GRACE_PERIOD_CONFIG.STANDARD_GRACE_MINUTES;

    const isWithinGracePeriod = diffMinutes <= gracePeriodMinutes;
    const minutesRemaining = Math.max(0, gracePeriodMinutes - diffMinutes);
    const expiresAt = new Date(
      scheduledTime.getTime() + gracePeriodMinutes * 60 * 1000
    ).toISOString();

    return {
      isWithinGracePeriod,
      minutesRemaining,
      isExtended,
      expiresAt
    };
  }

  /**
   * Auto-detect no-show scenario based on attendance
   */
  static detectNoShow(consultation: ConsultationStatus): DetectionResult | null {
    // Only process scheduled/confirmed consultations
    if (
      consultation.status !== 'CONFIRMED' &&
      consultation.status !== 'SCHEDULED_AWAITING_CONFIRMATION'
    ) {
      return null;
    }

    const gracePeriod = this.getGracePeriodStatus(consultation);
    if (!gracePeriod) {
      return null;
    }

    // Only auto-detect if grace period has expired
    if (gracePeriod.isWithinGracePeriod) {
      return null;
    }

    const attendance = consultation.attendance;
    const clientJoined = !!attendance?.clientJoinedAt;
    const consultantJoined = !!attendance?.consultantJoinedAt;

    let detectedStatus: ConsultationStatus['status'];
    let reason: string;
    let notificationTargets: Array<'CLIENT' | 'CONSULTANT' | 'ADMIN'> = [];

    // Scenario 1: Both absent
    if (!clientJoined && !consultantJoined) {
      detectedStatus = 'MISSED_BOTH_ABSENT';
      reason = `Neither party joined within ${gracePeriod.isExtended ? 'extended ' : ''}grace period (${
        gracePeriod.isExtended 
          ? GRACE_PERIOD_CONFIG.EXTENDED_GRACE_MINUTES 
          : GRACE_PERIOD_CONFIG.STANDARD_GRACE_MINUTES
      } min)`;
      notificationTargets = ['CLIENT', 'CONSULTANT', 'ADMIN'];
    }
    // Scenario 2: Client no-show
    else if (!clientJoined && consultantJoined) {
      detectedStatus = 'MISSED_CLIENT_NO_SHOW';
      reason = 'Client did not join while consultant was present';
      notificationTargets = ['CLIENT', 'CONSULTANT', 'ADMIN'];
    }
    // Scenario 3: Consultant no-show
    else if (clientJoined && !consultantJoined) {
      detectedStatus = 'MISSED_CONSULTANT_NO_SHOW';
      reason = 'Consultant did not join while client was waiting';
      notificationTargets = ['CLIENT', 'CONSULTANT', 'ADMIN'];
    }
    // Scenario 4: Both joined (call happened)
    else {
      // No no-show detected - both attended
      return null;
    }

    return {
      consultationId: consultation.bookingId || '',
      detectedStatus,
      reason,
      timestamp: new Date().toISOString(),
      shouldNotify: true,
      notificationTargets
    };
  }

  /**
   * Check if consultation needs pre-call reminder
   */
  static shouldSendReminder(consultation: ConsultationStatus): boolean {
    if (!consultation.scheduledDateTime) {
      return false;
    }

    const now = new Date();
    const scheduledTime = new Date(consultation.scheduledDateTime);
    const diffMs = scheduledTime.getTime() - now.getTime();
    const diffMinutes = Math.floor(diffMs / 1000 / 60);

    // Send reminder 15 minutes before
    return diffMinutes <= GRACE_PERIOD_CONFIG.PRE_CALL_REMINDER_MINUTES && diffMinutes > 0;
  }

  /**
   * Batch process consultations for auto-detection
   * 
   * This should be called every 5 minutes by a cron job/scheduler
   */
  static async batchDetectNoShows(
    consultations: ConsultationStatus[]
  ): Promise<DetectionResult[]> {
    const results: DetectionResult[] = [];

    for (const consultation of consultations) {
      const detection = this.detectNoShow(consultation);
      if (detection) {
        results.push(detection);

        // TODO: In real implementation, this would:
        // 1. Update consultation status in database
        // 2. Send notifications to targets
        // 3. Log event for audit trail
        // 4. Trigger resolution workflow
        
        console.log('🚨 No-show detected:', {
          consultationId: detection.consultationId,
          status: detection.detectedStatus,
          reason: detection.reason
        });
      }
    }

    return results;
  }

  /**
   * Handle "running late" notification
   * Extends grace period and notifies other party
   */
  static handleRunningLate(
    consultation: ConsultationStatus,
    party: 'CLIENT' | 'CONSULTANT'
  ): {
    updatedAttendance: ConsultationStatus['attendance'];
    notification: {
      target: 'CLIENT' | 'CONSULTANT';
      message: string;
    };
  } {
    const updatedAttendance: ConsultationStatus['attendance'] = {
      ...consultation.attendance,
      gracePeriodExtended: true,
      runningLateNotifiedAt: new Date().toISOString(),
      clientRunningLate: party === 'CLIENT' ? true : consultation.attendance?.clientRunningLate,
      consultantRunningLate: party === 'CONSULTANT' ? true : consultation.attendance?.consultantRunningLate
    };

    const otherParty = party === 'CLIENT' ? 'CONSULTANT' : 'CLIENT';
    const partyName = party === 'CLIENT' ? 'Client' : 'Consultant';

    return {
      updatedAttendance,
      notification: {
        target: otherParty,
        message: `${partyName} will be 10-15 minutes late. Grace period extended.`
      }
    };
  }

  /**
   * Record join event
   */
  static recordJoin(
    consultation: ConsultationStatus,
    party: 'CLIENT' | 'CONSULTANT',
    joinedVia: 'web' | 'mobile' = 'web'
  ): ConsultationStatus['attendance'] {
    const now = new Date().toISOString();
    
    return {
      ...consultation.attendance,
      clientJoinedAt: party === 'CLIENT' ? now : consultation.attendance?.clientJoinedAt,
      consultantJoinedAt: party === 'CONSULTANT' ? now : consultation.attendance?.consultantJoinedAt,
      joinedVia,
    };
  }

  /**
   * Record leave event
   */
  static recordLeave(
    consultation: ConsultationStatus,
    party: 'CLIENT' | 'CONSULTANT'
  ): ConsultationStatus['attendance'] {
    const now = new Date().toISOString();
    
    // Calculate duration if both have joined and left
    const attendance = {
      ...consultation.attendance,
      clientLeftAt: party === 'CLIENT' ? now : consultation.attendance?.clientLeftAt,
      consultantLeftAt: party === 'CONSULTANT' ? now : consultation.attendance?.consultantLeftAt,
    };

    // Calculate actual duration
    if (attendance.clientJoinedAt && attendance.consultantJoinedAt && 
        attendance.clientLeftAt && attendance.consultantLeftAt) {
      const startTime = Math.max(
        new Date(attendance.clientJoinedAt).getTime(),
        new Date(attendance.consultantJoinedAt).getTime()
      );
      const endTime = Math.min(
        new Date(attendance.clientLeftAt).getTime(),
        new Date(attendance.consultantLeftAt).getTime()
      );
      const durationMs = endTime - startTime;
      attendance.actualDurationMinutes = Math.max(0, Math.floor(durationMs / 1000 / 60));
    }

    return attendance;
  }

  /**
   * Get human-readable grace period message
   */
  static getGracePeriodMessage(
    gracePeriod: GracePeriodStatus,
    language: 'pl' | 'en'
  ): string {
    if (language === 'pl') {
      if (gracePeriod.isWithinGracePeriod) {
        return `Pozostało ${gracePeriod.minutesRemaining} min do automatycznego oznaczenia jako nieodbyte${
          gracePeriod.isExtended ? ' (przedłużony okres)' : ''
        }`;
      } else {
        return 'Czas oczekiwania minął';
      }
    } else {
      if (gracePeriod.isWithinGracePeriod) {
        return `${gracePeriod.minutesRemaining} min remaining until auto-marked as missed${
          gracePeriod.isExtended ? ' (extended period)' : ''
        }`;
      } else {
        return 'Grace period expired';
      }
    }
  }

  /**
   * Check if call is starting soon (for pre-call UI)
   */
  static isStartingSoon(consultation: ConsultationStatus, minutesThreshold: number = 30): boolean {
    if (!consultation.scheduledDateTime) {
      return false;
    }

    const now = new Date();
    const scheduledTime = new Date(consultation.scheduledDateTime);
    const diffMs = scheduledTime.getTime() - now.getTime();
    const diffMinutes = Math.floor(diffMs / 1000 / 60);

    // Starting soon if within threshold and not yet started
    return diffMinutes >= 0 && diffMinutes <= minutesThreshold;
  }

  /**
   * Check if call is in progress (both parties joined)
   */
  static isInProgress(consultation: ConsultationStatus): boolean {
    return !!(
      consultation.attendance?.clientJoinedAt &&
      consultation.attendance?.consultantJoinedAt &&
      !consultation.attendance?.clientLeftAt &&
      !consultation.attendance?.consultantLeftAt
    );
  }
}
