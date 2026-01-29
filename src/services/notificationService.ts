/**
 * NOTIFICATION SERVICE
 * 
 * Smart notification delivery with intelligent routing, batching, and timing
 */

import {
  Notification,
  NotificationTemplate,
  NotificationPreferences,
  NotificationChannel,
  NotificationType,
  NotificationPriority,
  NotificationStatus,
  NotificationDeliveryResult,
  SmartTimingRecommendation,
} from '../types/notification';

// ============================================================================
// SEND NOTIFICATION (main entry point)
// ============================================================================

export async function sendNotification(params: {
  recipientId: string;
  recipientType: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  type: NotificationType;
  variables?: Record<string, string>;
  priority?: NotificationPriority;
  relatedEntityType?: string;
  relatedEntityId?: string;
}): Promise<Notification> {
  const {
    recipientId,
    recipientType,
    type,
    variables = {},
    priority,
    relatedEntityType,
    relatedEntityId,
  } = params;

  // 1. Load user preferences
  const preferences = await getUserPreferences(recipientId);
  
  // 2. Check if user wants this notification
  const typePreference = preferences.typePreferences[type];
  if (typePreference && !typePreference.enabled) {
    console.log(`Notification ${type} disabled for user ${recipientId}`);
    return createSkippedNotification(params);
  }

  // 3. Load template
  const template = await getTemplate(type);
  if (!template || !template.isActive) {
    throw new Error(`Template not found or inactive for type: ${type}`);
  }

  // 4. Determine channels
  const channels = determineChannels(template, preferences, typePreference);
  if (channels.length === 0) {
    console.log(`No enabled channels for user ${recipientId}`);
    return createSkippedNotification(params);
  }

  // 5. Render content
  const locale = await getUserLocale(recipientId);
  const content = renderTemplate(template, variables, locale);

  // 6. Determine priority
  const finalPriority = priority || typePreference?.priority || template.defaultPriority;

  // 7. Smart timing
  const sendTime = await calculateOptimalSendTime({
    recipientId,
    preferences,
    priority: finalPriority,
  });

  // 8. Create notification
  const notification: Notification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    recipientId,
    recipientType,
    recipientEmail: preferences.email,
    recipientPhone: preferences.phone,
    type,
    channel: channels[0], // Primary channel
    priority: finalPriority,
    subject: content.subject,
    subjectEn: content.subjectEn,
    message: content.message,
    messageEn: content.messageEn,
    html: content.html,
    htmlEn: content.htmlEn,
    actionUrl: template.actionUrl,
    actionLabel: template.actionLabel,
    actionLabelEn: template.actionLabelEn,
    relatedEntityType,
    relatedEntityId,
    scheduledFor: sendTime,
    status: sendTime > new Date().toISOString() ? 'SCHEDULED' : 'PENDING',
    retryCount: 0,
    maxRetries: 3,
    createdAt: new Date().toISOString(),
    createdBy: 'SYSTEM',
    updatedAt: new Date().toISOString(),
  };

  // 9. Save to database
  await saveNotification(notification);

  // 10. Queue for delivery
  if (notification.status === 'PENDING') {
    await queueNotification(notification);
  }

  return notification;
}

// ============================================================================
// BATCH NOTIFICATIONS (digest mode)
// ============================================================================

export async function batchNotifications(
  recipientId: string,
  notificationIds: string[]
): Promise<void> {
  const preferences = await getUserPreferences(recipientId);
  
  if (!preferences.digestMode) {
    // Send individually
    for (const id of notificationIds) {
      await deliverNotification(id);
    }
    return;
  }

  // Create digest
  const notifications = await getNotificationsByIds(notificationIds);
  const locale = await getUserLocale(recipientId);
  
  const digest = createDigest(notifications, locale);
  
  // Send digest email
  await sendDigestEmail({
    recipientEmail: preferences.email!,
    subject: digest.subject,
    html: digest.html,
  });

  // Mark all as sent
  for (const id of notificationIds) {
    await updateNotificationStatus(id, 'SENT');
  }
}

// ============================================================================
// DELIVER NOTIFICATION (actual sending)
// ============================================================================

export async function deliverNotification(
  notificationId: string
): Promise<NotificationDeliveryResult> {
  const notification = await getNotificationById(notificationId);
  
  if (!notification) {
    throw new Error(`Notification ${notificationId} not found`);
  }

  // Update status
  await updateNotificationStatus(notificationId, 'SENDING');

  try {
    let result: NotificationDeliveryResult;

    switch (notification.channel) {
      case 'EMAIL':
        result = await sendEmail(notification);
        break;
      case 'SMS':
        result = await sendSMS(notification);
        break;
      case 'PUSH':
        result = await sendPush(notification);
        break;
      case 'IN_APP':
        result = await saveInApp(notification);
        break;
      default:
        throw new Error(`Unsupported channel: ${notification.channel}`);
    }

    // Update notification status
    await updateNotificationStatus(
      notificationId,
      result.success ? 'SENT' : 'FAILED',
      result
    );

    return result;
  } catch (error) {
    console.error('Failed to deliver notification:', error);

    // Retry logic
    if (notification.retryCount < notification.maxRetries) {
      await scheduleRetry(notificationId, notification.retryCount + 1);
      
      return {
        notificationId,
        channel: notification.channel,
        success: false,
        status: 'PENDING',
        sentAt: new Date().toISOString(),
        error: {
          code: 'DELIVERY_FAILED',
          message: (error as Error).message,
          retryable: true,
        },
      };
    } else {
      await updateNotificationStatus(notificationId, 'FAILED');
      
      return {
        notificationId,
        channel: notification.channel,
        success: false,
        status: 'FAILED',
        sentAt: new Date().toISOString(),
        error: {
          code: 'MAX_RETRIES_EXCEEDED',
          message: 'Failed after maximum retries',
          retryable: false,
        },
      };
    }
  }
}

// ============================================================================
// EMAIL SENDING
// ============================================================================

async function sendEmail(notification: Notification): Promise<NotificationDeliveryResult> {
  // In production, this would use SendGrid, Mailgun, etc.
  console.log('📧 Sending email to:', notification.recipientEmail);
  console.log('Subject:', notification.subject);
  console.log('Message:', notification.message);

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 100));

  // Mock success
  return {
    notificationId: notification.id,
    channel: 'EMAIL',
    success: true,
    status: 'SENT',
    providerId: `email-${Date.now()}`,
    sentAt: new Date().toISOString(),
  };
}

// ============================================================================
// SMS SENDING
// ============================================================================

async function sendSMS(notification: Notification): Promise<NotificationDeliveryResult> {
  // In production, this would use Twilio, etc.
  console.log('📱 Sending SMS to:', notification.recipientPhone);
  console.log('Message:', notification.message);

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 100));

  return {
    notificationId: notification.id,
    channel: 'SMS',
    success: true,
    status: 'SENT',
    providerId: `sms-${Date.now()}`,
    sentAt: new Date().toISOString(),
  };
}

// ============================================================================
// PUSH NOTIFICATION
// ============================================================================

async function sendPush(notification: Notification): Promise<NotificationDeliveryResult> {
  // In production, this would use Firebase Cloud Messaging, etc.
  console.log('🔔 Sending push notification');
  console.log('Title:', notification.subject);
  console.log('Body:', notification.message);

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 100));

  return {
    notificationId: notification.id,
    channel: 'PUSH',
    success: true,
    status: 'SENT',
    providerId: `push-${Date.now()}`,
    sentAt: new Date().toISOString(),
  };
}

// ============================================================================
// IN-APP NOTIFICATION
// ============================================================================

async function saveInApp(notification: Notification): Promise<NotificationDeliveryResult> {
  // Save to database for in-app display
  console.log('💬 Saving in-app notification');

  // In production, save to Supabase
  // await supabase.from('in_app_notifications').insert(...)

  return {
    notificationId: notification.id,
    channel: 'IN_APP',
    success: true,
    status: 'DELIVERED',
    sentAt: new Date().toISOString(),
  };
}

// ============================================================================
// SMART TIMING
// ============================================================================

async function calculateOptimalSendTime(params: {
  recipientId: string;
  preferences: NotificationPreferences;
  priority: NotificationPriority;
}): Promise<string> {
  const { recipientId, preferences, priority } = params;
  const now = new Date();

  // Urgent/Critical = send immediately
  if (priority === 'URGENT' || priority === 'CRITICAL') {
    return now.toISOString();
  }

  // Check quiet hours
  if (preferences.quietHoursEnabled && preferences.quietHoursStart && preferences.quietHoursEnd) {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinute;

    const [startHour, startMinute] = preferences.quietHoursStart.split(':').map(Number);
    const [endHour, endMinute] = preferences.quietHoursEnd.split(':').map(Number);
    const quietStart = startHour * 60 + startMinute;
    const quietEnd = endHour * 60 + endMinute;

    // If in quiet hours, schedule for after
    if (currentTime >= quietStart && currentTime < quietEnd) {
      const sendDate = new Date(now);
      sendDate.setHours(endHour, endMinute, 0, 0);
      return sendDate.toISOString();
    }
  }

  // Get smart timing recommendation
  const recommendation = await getSmartTiming(recipientId);
  
  if (recommendation && recommendation.confidence > 70) {
    // Use ML-based optimal time
    return recommendation.recommendedSendTime;
  }

  // Default: send now
  return now.toISOString();
}

// ============================================================================
// SMART TIMING RECOMMENDATION (ML-based)
// ============================================================================

async function getSmartTiming(
  recipientId: string
): Promise<SmartTimingRecommendation | null> {
  // In production, this would use ML model analyzing:
  // - Historical open rates by hour/day
  // - User timezone
  // - User behavior patterns
  // - Industry benchmarks

  // Mock recommendation
  const now = new Date();
  const optimalHour = 10; // 10 AM is generally good

  const sendTime = new Date(now);
  sendTime.setHours(optimalHour, 0, 0, 0);
  
  // If optimal time already passed today, schedule for tomorrow
  if (sendTime < now) {
    sendTime.setDate(sendTime.getDate() + 1);
  }

  return {
    recipientId,
    optimalHours: [9, 10, 11, 14, 15], // Business hours
    optimalDays: [1, 2, 3, 4, 5],      // Weekdays
    avgResponseTime: 45,               // 45 minutes avg
    mostEngagedChannel: 'EMAIL',
    recommendedSendTime: sendTime.toISOString(),
    confidence: 85,
    reasoning: 'Based on user opening notifications most frequently at 10 AM on weekdays',
    basedOnNotifications: 156,
    dataQuality: 'HIGH',
  };
}

// ============================================================================
// TEMPLATE RENDERING
// ============================================================================

function renderTemplate(
  template: NotificationTemplate,
  variables: Record<string, string>,
  locale: string
): {
  subject: string;
  subjectEn: string;
  message: string;
  messageEn: string;
  html?: string;
  htmlEn?: string;
} {
  // Replace variables like {{userName}} with actual values
  const replacer = (text: string) => {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return variables[key] || match;
    });
  };

  return {
    subject: replacer(template.subjectTemplate),
    subjectEn: replacer(template.subjectTemplateEn),
    message: replacer(template.messageTemplate),
    messageEn: replacer(template.messageTemplateEn),
    html: template.htmlTemplate ? replacer(template.htmlTemplate) : undefined,
    htmlEn: template.htmlTemplateEn ? replacer(template.htmlTemplateEn) : undefined,
  };
}

// ============================================================================
// CHANNEL DETERMINATION
// ============================================================================

function determineChannels(
  template: NotificationTemplate,
  preferences: NotificationPreferences,
  typePreference?: { enabled: boolean; channels: NotificationChannel[] }
): NotificationChannel[] {
  // Start with template's channels
  let channels = [...template.channels];

  // Filter by user preferences
  if (typePreference?.channels) {
    channels = channels.filter(ch => typePreference.channels.includes(ch));
  }

  // Filter by global preferences
  channels = channels.filter(ch => {
    switch (ch) {
      case 'EMAIL': return preferences.emailEnabled && !!preferences.email;
      case 'SMS': return preferences.smsEnabled && !!preferences.phone;
      case 'PUSH': return preferences.pushEnabled && (preferences.pushTokens?.length || 0) > 0;
      case 'IN_APP': return preferences.inAppEnabled;
      default: return false;
    }
  });

  return channels;
}

// ============================================================================
// DIGEST CREATION
// ============================================================================

function createDigest(
  notifications: Notification[],
  locale: string
): { subject: string; html: string } {
  const count = notifications.length;
  
  const subject = locale === 'pl'
    ? `Masz ${count} nowych powiadomień`
    : `You have ${count} new notifications`;

  let html = `
    <html>
      <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #4f46e5;">${subject}</h1>
        <div style="margin-top: 20px;">
  `;

  notifications.forEach((notif, idx) => {
    html += `
      <div style="background: #f9fafb; border-left: 4px solid #4f46e5; padding: 15px; margin-bottom: 15px;">
        <h3 style="margin: 0 0 10px 0; color: #1f2937;">
          ${locale === 'pl' ? notif.subject : notif.subjectEn}
        </h3>
        <p style="margin: 0; color: #4b5563;">
          ${locale === 'pl' ? notif.message : notif.messageEn}
        </p>
        ${notif.actionUrl ? `
          <a href="${notif.actionUrl}" style="display: inline-block; margin-top: 10px; padding: 8px 16px; background: #4f46e5; color: white; text-decoration: none; border-radius: 4px;">
            ${locale === 'pl' ? (notif.actionLabel || 'Zobacz') : (notif.actionLabelEn || 'View')}
          </a>
        ` : ''}
      </div>
    `;
  });

  html += `
        </div>
        <p style="margin-top: 30px; color: #6b7280; font-size: 12px;">
          ${locale === 'pl' 
            ? 'To jest automatyczne powiadomienie z platformy Hitro.'
            : 'This is an automated notification from Hitro platform.'}
        </p>
      </body>
    </html>
  `;

  return { subject, html };
}

// ============================================================================
// HELPER FUNCTIONS (mock implementations)
// ============================================================================

async function getUserPreferences(userId: string): Promise<NotificationPreferences> {
  // Mock preferences
  return {
    userId,
    userType: 'CLIENT',
    emailEnabled: true,
    smsEnabled: true,
    pushEnabled: true,
    inAppEnabled: true,
    quietHoursEnabled: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
    quietHoursTimezone: 'Europe/Warsaw',
    digestMode: false,
    typePreferences: {},
    email: `user-${userId}@example.com`,
    phone: '+48123456789',
    updatedAt: new Date().toISOString(),
  };
}

async function getTemplate(type: NotificationType): Promise<NotificationTemplate | null> {
  // Mock template - in production, fetch from database
  return {
    id: `template-${type}`,
    name: `Template for ${type}`,
    nameEn: `Template for ${type}`,
    type,
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    subjectTemplate: 'Powiadomienie: {{title}}',
    subjectTemplateEn: 'Notification: {{title}}',
    messageTemplate: 'Witaj {{userName}}, {{message}}',
    messageTemplateEn: 'Hello {{userName}}, {{message}}',
    requiredVariables: ['userName'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

async function getUserLocale(userId: string): Promise<string> {
  // Mock - in production, fetch from user profile
  return 'pl';
}

async function saveNotification(notification: Notification): Promise<void> {
  // In production: save to Supabase
  console.log('💾 Saved notification:', notification.id);
}

async function queueNotification(notification: Notification): Promise<void> {
  // In production: add to queue (Redis, RabbitMQ, etc.)
  console.log('📥 Queued notification:', notification.id);
}

async function getNotificationById(id: string): Promise<Notification | null> {
  // Mock
  return null;
}

async function getNotificationsByIds(ids: string[]): Promise<Notification[]> {
  // Mock
  return [];
}

async function updateNotificationStatus(
  id: string,
  status: NotificationStatus,
  result?: NotificationDeliveryResult
): Promise<void> {
  console.log(`📝 Updated notification ${id} to status: ${status}`);
}

async function scheduleRetry(id: string, retryCount: number): Promise<void> {
  const delay = Math.pow(2, retryCount) * 60 * 1000; // Exponential backoff
  console.log(`🔄 Scheduled retry #${retryCount} for ${id} in ${delay}ms`);
}

function createSkippedNotification(params: any): Notification {
  return {
    id: `skipped-${Date.now()}`,
    recipientId: params.recipientId,
    recipientType: params.recipientType,
    type: params.type,
    channel: 'IN_APP',
    priority: 'LOW',
    subject: 'Skipped',
    subjectEn: 'Skipped',
    message: 'User preferences disabled this notification',
    messageEn: 'User preferences disabled this notification',
    status: 'CANCELLED',
    retryCount: 0,
    maxRetries: 0,
    createdAt: new Date().toISOString(),
    createdBy: 'SYSTEM',
    updatedAt: new Date().toISOString(),
  };
}

async function sendDigestEmail(params: {
  recipientEmail: string;
  subject: string;
  html: string;
}): Promise<void> {
  console.log('📧 Sending digest email to:', params.recipientEmail);
}
