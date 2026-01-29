/**
 * SMART NOTIFICATIONS ENGINE
 * 
 * System inteligentnych notyfikacji z:
 * - Nudge → Escalate → Rescue sequences
 * - Anti-spam rules
 * - Quiet hours enforcement
 * - Role-based routing
 * - Deep linking
 * 
 * Premium concierge tone, no dark patterns
 */

import {
  Notification,
  NotificationType,
  NotificationPriority,
  NotificationChannel,
  NotificationState,
  EscalationLevel,
  QuietHoursConfig,
  AntiSpamConfig,
  NOTIFICATION_CONFIGS,
  ESCALATION_TIMERS,
} from '../types/notifications';

// ============================================================================
// DEFAULT CONFIGS
// ============================================================================

export const DEFAULT_QUIET_HOURS: QuietHoursConfig = {
  enabled: true,
  weekdayStart: '20:30',
  weekdayEnd: '08:00',
  weekendMode: 'QUIET_ALL_DAY',
  allowP0Always: true,
  digestMode: true,
  digestTime: '17:30',
};

export const DEFAULT_ANTI_SPAM: AntiSpamConfig = {
  maxNotificationsPerDay: 3,
  cooldownMinutes: 120,
  bundlingThreshold: 3,
  bundlingWindowMinutes: 30,
  stopEscalationOnAction: true,
  stopEscalationOnSnooze: true,
};

// ============================================================================
// QUIET HOURS CHECKER
// ============================================================================

export function isQuietHours(
  config: QuietHoursConfig,
  timezone: string = 'Europe/Warsaw'
): boolean {
  if (!config.enabled) return false;

  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekday = parts.find(p => p.type === 'weekday')?.value || '';
  const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
  const minute = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
  const currentTime = hour * 60 + minute;

  const isWeekend = ['Sat', 'Sun'].includes(weekday);

  // Weekend handling
  if (isWeekend) {
    if (config.weekendMode === 'QUIET_ALL_DAY') return true;
    if (config.weekendMode === 'DISABLED') return false;
    // 'SAME_AS_WEEKDAY' falls through
  }

  // Parse quiet hours
  const [startHour, startMin] = config.weekdayStart.split(':').map(Number);
  const [endHour, endMin] = config.weekdayEnd.split(':').map(Number);
  const startTime = startHour * 60 + startMin;
  const endTime = endHour * 60 + endMin;

  // Handle overnight quiet hours (e.g., 20:30 - 08:00)
  if (startTime > endTime) {
    return currentTime >= startTime || currentTime < endTime;
  } else {
    return currentTime >= startTime && currentTime < endTime;
  }
}

export function canSendNotification(
  notification: Notification,
  quietHoursConfig: QuietHoursConfig
): boolean {
  // P0 can always bypass quiet hours
  if (notification.priority === 'P0' && quietHoursConfig.allowP0Always) {
    return true;
  }

  // Check if it's quiet hours
  if (isQuietHours(quietHoursConfig)) {
    // P1 cannot be sent during quiet hours
    if (notification.priority === 'P1') return false;
    // P2 should be bundled in digest
    if (notification.priority === 'P2' && quietHoursConfig.digestMode) return false;
  }

  return true;
}

// ============================================================================
// ANTI-SPAM ENFORCEMENT
// ============================================================================

export function checkAntiSpam(
  notification: Notification,
  recentNotifications: Notification[],
  config: AntiSpamConfig
): { canSend: boolean; reason?: string } {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Filter to same user, same project, last 24h
  const relevantNotifications = recentNotifications.filter(
    n =>
      n.recipientUserId === notification.recipientUserId &&
      n.relatedProjectId === notification.relatedProjectId &&
      new Date(n.createdAt) > oneDayAgo &&
      n.state !== 'SUPPRESSED'
  );

  // Rule 1: Max 3 notifications/day/user/project (excluding P0)
  if (notification.priority !== 'P0') {
    const nonP0Count = relevantNotifications.filter(n => n.priority !== 'P0').length;
    if (nonP0Count >= config.maxNotificationsPerDay) {
      return {
        canSend: false,
        reason: 'MAX_DAILY_LIMIT_REACHED',
      };
    }
  }

  // Rule 2: Cooldown for same event type
  const cooldownMs = config.cooldownMinutes * 60 * 1000;
  const cooldownTime = new Date(now.getTime() - cooldownMs);

  const sameTypeRecent = relevantNotifications.find(
    n =>
      n.type === notification.type &&
      new Date(n.createdAt) > cooldownTime
  );

  if (sameTypeRecent && notification.priority !== 'P0') {
    return {
      canSend: false,
      reason: 'COOLDOWN_ACTIVE',
    };
  }

  // Rule 3: Check if escalation should stop
  if (notification.escalationSequenceId) {
    const sequence = recentNotifications.filter(
      n => n.escalationSequenceId === notification.escalationSequenceId
    );

    const hasAction = sequence.some(n => n.state === 'ACTED');
    const hasSnoozed = sequence.some(n => n.state === 'SNOOZED');

    if (config.stopEscalationOnAction && hasAction) {
      return {
        canSend: false,
        reason: 'ESCALATION_STOPPED_ACTION',
      };
    }

    if (config.stopEscalationOnSnooze && hasSnoozed) {
      return {
        canSend: false,
        reason: 'ESCALATION_STOPPED_SNOOZE',
      };
    }
  }

  return { canSend: true };
}

// ============================================================================
// BUNDLING LOGIC
// ============================================================================

export function shouldBundleNotifications(
  notifications: Notification[],
  config: AntiSpamConfig
): boolean {
  const now = new Date();
  const windowMs = config.bundlingWindowMinutes * 60 * 1000;
  const windowStart = new Date(now.getTime() - windowMs);

  // Count P2 notifications in window
  const p2InWindow = notifications.filter(
    n =>
      n.priority === 'P2' &&
      new Date(n.createdAt) > windowStart &&
      n.state === 'PENDING'
  );

  return p2InWindow.length >= config.bundlingThreshold;
}

export function bundleNotifications(
  notifications: Notification[],
  language: 'pl' | 'en' = 'pl'
): Notification {
  const firstNotif = notifications[0];

  const summary =
    language === 'pl'
      ? `${notifications.length} nowych aktualizacji`
      : `${notifications.length} new updates`;

  const details =
    language === 'pl'
      ? notifications.map(n => `• ${n.title}`).join('\n')
      : notifications.map(n => `• ${n.title}`).join('\n');

  return {
    ...firstNotif,
    id: `bundle-${Date.now()}`,
    type: 'PROJECT_EVENT',
    title: summary,
    message: details,
    state: 'PENDING',
    channels: ['IN_APP', 'EMAIL'],
    metadata: {
      ...firstNotif.metadata,
      bundledNotificationIds: notifications.map(n => n.id),
    },
  };
}

// ============================================================================
// ESCALATION SEQUENCE BUILDER
// ============================================================================

export function buildEscalationSequence(
  baseNotification: Notification,
  language: 'pl' | 'en' = 'pl'
): Notification[] {
  const config = NOTIFICATION_CONFIGS[baseNotification.type];
  if (!config.enableEscalation) {
    return [baseNotification];
  }

  const timer = ESCALATION_TIMERS[baseNotification.priority];
  const now = new Date();
  const sequenceId = `seq-${baseNotification.id}`;

  const sequence: Notification[] = [];

  // NUDGE
  const nudgeTime = new Date(now.getTime() + timer.nudgeDelayHours * 60 * 60 * 1000);
  const nudge: Notification = {
    ...baseNotification,
    id: `${baseNotification.id}-nudge`,
    escalationLevel: 'NUDGE',
    escalationSequenceId: sequenceId,
    createdAt: nudgeTime.toISOString(),
    state: 'PENDING',
    channels: config.defaultChannels,
  };
  sequence.push(nudge);

  // ESCALATE
  if (timer.escalateDelayHours > 0) {
    const escalateTime = new Date(now.getTime() + timer.escalateDelayHours * 60 * 60 * 1000);
    const escalateMessage = language === 'pl'
      ? `${baseNotification.message}\n\nTo pilne – ${baseNotification.whyItMatters || 'projekt czeka na Twoją akcję'}.`
      : `${baseNotification.message}\n\nThis is urgent – ${baseNotification.whyItMatters || 'project is waiting for your action'}.`;

    const escalate: Notification = {
      ...baseNotification,
      id: `${baseNotification.id}-escalate`,
      message: escalateMessage,
      escalationLevel: 'ESCALATE',
      escalationSequenceId: sequenceId,
      createdAt: escalateTime.toISOString(),
      state: 'PENDING',
      channels: [...config.defaultChannels, 'PUSH'],
    };
    sequence.push(escalate);
  }

  // RESCUE
  if (timer.rescueDelayHours > 0) {
    const rescueTime = new Date(now.getTime() + timer.rescueDelayHours * 60 * 60 * 1000);
    const rescueMessage = buildRescueMessage(baseNotification, language);

    const rescue: Notification = {
      ...baseNotification,
      id: `${baseNotification.id}-rescue`,
      message: rescueMessage,
      escalationLevel: 'RESCUE',
      escalationSequenceId: sequenceId,
      createdAt: rescueTime.toISOString(),
      state: 'PENDING',
      channels: timer.enableSMS
        ? [...config.defaultChannels, 'PUSH', 'SMS']
        : [...config.defaultChannels, 'PUSH'],
    };
    sequence.push(rescue);
  }

  return sequence;
}

function buildRescueMessage(
  notification: Notification,
  language: 'pl' | 'en'
): string {
  const rescueOptions = {
    pl: {
      PAYMENT_REQUIRED: 'Możemy pomóc: zmień termin realizacji, zmniejsz zakres projektu lub skontaktuj się z opiekunem.',
      BRIEF_REQUIRED: 'Pomożemy Ci: umów 15-min konsultację (gratis) lub wypełnimy brief razem w 1 kliknięcie.',
      RUSH_DETECTED: 'Sugerujemy: przełóż termin o 3 dni robocze lub zatwierdź tryb ekspresowy (+30%).',
      TASK_APPROVAL_REQUIRED: 'Możemy działać dalej bez tego feedbacku – potwierdź jednym kliknięciem.',
      ADDITIONAL_COST_PROPOSED: 'Jeśli nie zdecydujesz w 24h, projekt będzie wstrzymany. Potrzebujesz pomocy?',
    },
    en: {
      PAYMENT_REQUIRED: 'We can help: reschedule delivery, reduce project scope, or contact your PM.',
      BRIEF_REQUIRED: 'We can help: book 15-min consultation (free) or fill the brief together in 1 click.',
      RUSH_DETECTED: 'We suggest: postpone deadline by 3 business days or approve rush mode (+30%).',
      TASK_APPROVAL_REQUIRED: 'We can proceed without this feedback – confirm with one click.',
      ADDITIONAL_COST_PROPOSED: 'If no decision in 24h, project will be paused. Need help?',
    },
  };

  const typeKey = notification.type as keyof typeof rescueOptions.pl;
  const defaultMessage =
    language === 'pl'
      ? 'Potrzebujesz pomocy? Skontaktuj się z opiekunem produkcji.'
      : 'Need help? Contact your production manager.';

  return rescueOptions[language][typeKey] || defaultMessage;
}

// ============================================================================
// DEEP LINK BUILDER
// ============================================================================

export function buildDeepLink(notification: Notification): string {
  const base = '';
  const projectId = notification.relatedProjectId;

  switch (notification.type) {
    case 'PAYMENT_REQUIRED':
      return `${base}/project/${projectId}/payments?payNow=true`;

    case 'RUSH_DETECTED':
      return `${base}/wizard/step/9?resolve=rush`;

    case 'BRIEF_REQUIRED':
      return `${base}/project/${projectId}/brief?focus=missing`;

    case 'TASK_APPROVAL_REQUIRED':
      return `${base}/project/${projectId}/review?taskId=${notification.relatedTaskId}`;

    case 'ADDITIONAL_COST_PROPOSED':
      return `${base}/project/${projectId}/finances?tab=additional-costs`;

    case 'CONSULTATION_NO_SHOW':
      return `${base}/project/${projectId}/consultation?reschedule=true&prepaid=60`;

    case 'ASSET_MISSING_BLOCKER':
      return `${base}/project/${projectId}/brief?section=assets`;

    case 'CREW_PROPOSED':
      return `${base}/project/${projectId}/team`;

    case 'RIGHTS_LICENSE_PAYMENT_REQUIRED':
      return `${base}/project/${projectId}/licensing?payNow=true`;

    default:
      return `${base}/project/${projectId}`;
  }
}

// ============================================================================
// NOTIFICATION CREATOR
// ============================================================================

export function createNotification(
  type: NotificationType,
  recipientUserId: string,
  relatedProjectId: string,
  language: 'pl' | 'en' = 'pl',
  metadata?: Record<string, any>
): Notification {
  const config = NOTIFICATION_CONFIGS[type];
  const template = config.copyTemplate?.[language];

  const notification: Notification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    priority: config.defaultPriority,
    recipientUserId,
    relatedProjectId,
    title: template?.title || config.label[language],
    message: template?.body || '',
    whyItMatters: template?.whyItMatters,
    actionLabel: template?.cta,
    createdAt: new Date().toISOString(),
    state: 'PENDING',
    channels: config.defaultChannels,
    snoozeCount: 0,
    metadata,
  };

  // Build deep link
  notification.actionUrl = buildDeepLink(notification);

  // Replace template variables
  if (metadata) {
    notification.message = replacePlaceholders(notification.message, metadata);
    notification.title = replacePlaceholders(notification.title, metadata);
    if (notification.whyItMatters) {
      notification.whyItMatters = replacePlaceholders(notification.whyItMatters, metadata);
    }
  }

  // Add estimated duration for action-required notifications
  if (['PAYMENT_REQUIRED', 'BRIEF_REQUIRED', 'TASK_APPROVAL_REQUIRED'].includes(type)) {
    notification.estimatedDuration = '~30 sek';
  }

  return notification;
}

function replacePlaceholders(text: string, metadata: Record<string, any>): string {
  let result = text;
  Object.keys(metadata).forEach(key => {
    const placeholder = `{${key}}`;
    if (result.includes(placeholder) && metadata[key] !== undefined) {
      result = result.replace(new RegExp(placeholder, 'g'), String(metadata[key]));
    }
  });
  return result;
}

// ============================================================================
// ROUTING: WHO GETS WHAT
// ============================================================================

export function getNotificationRecipients(
  type: NotificationType,
  projectMembers: Array<{ userId: string; role: 'client' | 'talent' | 'pm' | 'admin' }>
): string[] {
  const config = NOTIFICATION_CONFIGS[type];
  const recipients: string[] = [];

  projectMembers.forEach(member => {
    if (config.defaultRecipientRoles.includes(member.role)) {
      recipients.push(member.userId);
    }
  });

  return recipients;
}

// ============================================================================
// SNOOZE HANDLER
// ============================================================================

export function snoozeNotification(
  notification: Notification,
  durationMinutes: number = 60
): Notification {
  const snoozedUntil = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();

  return {
    ...notification,
    state: 'SNOOZED',
    snoozedUntil,
    snoozeCount: notification.snoozeCount + 1,
  };
}

// ============================================================================
// DIGEST BUILDER (for P2 bundling)
// ============================================================================

export function buildDailyDigest(
  notifications: Notification[],
  userId: string,
  language: 'pl' | 'en' = 'pl'
): Notification | null {
  const p2Notifications = notifications.filter(
    n =>
      n.recipientUserId === userId &&
      n.priority === 'P2' &&
      n.state === 'PENDING'
  );

  if (p2Notifications.length === 0) return null;

  const title = language === 'pl' ? 'Dzienny przegląd projektów' : 'Daily project digest';
  const intro = language === 'pl'
    ? `Masz ${p2Notifications.length} aktualizacji:`
    : `You have ${p2Notifications.length} updates:`;

  const items = p2Notifications.map(n => `• ${n.title}`).join('\n');

  return {
    id: `digest-${Date.now()}`,
    type: 'PROJECT_EVENT',
    priority: 'P2',
    recipientUserId: userId,
    relatedProjectId: p2Notifications[0].relatedProjectId,
    title,
    message: `${intro}\n\n${items}`,
    createdAt: new Date().toISOString(),
    state: 'PENDING',
    channels: ['EMAIL'],
    snoozeCount: 0,
    metadata: {
      digestNotificationIds: p2Notifications.map(n => n.id),
    },
  };
}

// ============================================================================
// MAIN ENGINE ORCHESTRATOR
// ============================================================================

export class SmartNotificationsEngine {
  private quietHoursConfig: QuietHoursConfig;
  private antiSpamConfig: AntiSpamConfig;
  private notifications: Notification[] = [];

  constructor(
    quietHoursConfig: QuietHoursConfig = DEFAULT_QUIET_HOURS,
    antiSpamConfig: AntiSpamConfig = DEFAULT_ANTI_SPAM
  ) {
    this.quietHoursConfig = quietHoursConfig;
    this.antiSpamConfig = antiSpamConfig;
  }

  /**
   * Schedule a notification (or sequence)
   */
  scheduleNotification(
    type: NotificationType,
    recipientUserId: string,
    relatedProjectId: string,
    language: 'pl' | 'en' = 'pl',
    metadata?: Record<string, any>
  ): Notification[] {
    const notification = createNotification(
      type,
      recipientUserId,
      relatedProjectId,
      language,
      metadata
    );

    // Build escalation sequence if enabled
    const sequence = buildEscalationSequence(notification, language);

    // Check anti-spam for first notification
    const antiSpamCheck = checkAntiSpam(sequence[0], this.notifications, this.antiSpamConfig);

    if (!antiSpamCheck.canSend) {
      sequence[0].state = 'SUPPRESSED';
      sequence[0].metadata = {
        ...sequence[0].metadata,
        suppressionReason: antiSpamCheck.reason,
      };
    }

    // Check quiet hours
    if (!canSendNotification(sequence[0], this.quietHoursConfig)) {
      if (this.quietHoursConfig.digestMode && sequence[0].priority === 'P2') {
        // Will be bundled into digest
        sequence[0].state = 'PENDING';
      } else {
        // Delay until quiet hours end
        sequence[0].state = 'PENDING';
      }
    }

    // Store notifications
    this.notifications.push(...sequence);

    return sequence;
  }

  /**
   * Mark notification as acted upon (stops escalation)
   */
  markAsActed(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (!notification) return;

    notification.state = 'ACTED';

    // Stop escalation sequence
    if (notification.escalationSequenceId) {
      this.notifications
        .filter(n => n.escalationSequenceId === notification.escalationSequenceId)
        .forEach(n => {
          if (n.state === 'PENDING') {
            n.state = 'SUPPRESSED';
            n.metadata = {
              ...n.metadata,
              suppressionReason: 'ESCALATION_STOPPED_ACTION',
            };
          }
        });
    }
  }

  /**
   * Get pending notifications for a user
   */
  getPendingNotifications(userId: string): Notification[] {
    return this.notifications.filter(
      n => n.recipientUserId === userId && n.state === 'PENDING'
    );
  }

  /**
   * Get notifications by priority
   */
  getNotificationsByPriority(userId: string, priority: NotificationPriority): Notification[] {
    return this.notifications.filter(
      n => n.recipientUserId === userId && n.priority === priority && !n.readAt
    );
  }

  /**
   * Update quiet hours config
   */
  updateQuietHours(config: QuietHoursConfig): void {
    this.quietHoursConfig = config;
  }

  /**
   * Update anti-spam config
   */
  updateAntiSpam(config: AntiSpamConfig): void {
    this.antiSpamConfig = config;
  }
}
