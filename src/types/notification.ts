/**
 * NOTIFICATION TYPES
 * 
 * Complete notification system with email, SMS, push, and in-app
 */

// ============================================================================
// NOTIFICATION CHANNELS
// ============================================================================

export type NotificationChannel = 
  | 'EMAIL'
  | 'SMS'
  | 'PUSH'
  | 'IN_APP'
  | 'WEBHOOK';

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export type NotificationType =
  // Change Orders
  | 'CHANGE_ORDER_CREATED'
  | 'CHANGE_ORDER_APPROVED'
  | 'CHANGE_ORDER_REJECTED'
  | 'CHANGE_ORDER_PENDING_APPROVAL'
  | 'CHANGE_ORDER_ALTERNATIVE_SUGGESTED'
  
  // Expenses
  | 'EXPENSE_SUBMITTED'
  | 'EXPENSE_APPROVED'
  | 'EXPENSE_REJECTED'
  | 'EXPENSE_PAID'
  | 'EXPENSE_NEEDS_REVIEW'
  
  // Orders
  | 'ORDER_CREATED'
  | 'ORDER_CONFIRMED'
  | 'ORDER_IN_PROGRESS'
  | 'ORDER_COMPLETED'
  | 'ORDER_CANCELLED'
  | 'ORDER_DELAYED'
  
  // Surcharges
  | 'SURCHARGE_APPLIED'
  | 'ALTERNATIVE_DATE_AVAILABLE'
  | 'COST_SAVING_OPPORTUNITY'
  
  // Analytics Alerts
  | 'HIGH_REJECTION_RATE_ALERT'
  | 'CHURN_RISK_ALERT'
  | 'CAPACITY_WARNING'
  | 'PERFORMANCE_MILESTONE'
  
  // System
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_DUE'
  | 'PAYMENT_OVERDUE'
  | 'ACCOUNT_UPDATE'
  | 'SECURITY_ALERT'
  
  // Custom
  | 'CUSTOM';

// ============================================================================
// NOTIFICATION PRIORITY
// ============================================================================

export type NotificationPriority = 
  | 'LOW'       // Can wait, batched
  | 'NORMAL'    // Standard delivery
  | 'HIGH'      // Send soon
  | 'URGENT'    // Send immediately
  | 'CRITICAL'; // Wake up user if needed

// ============================================================================
// NOTIFICATION STATUS
// ============================================================================

export type NotificationStatus =
  | 'PENDING'      // Queued
  | 'SCHEDULED'    // Scheduled for later
  | 'SENDING'      // In progress
  | 'SENT'         // Delivered
  | 'DELIVERED'    // Confirmed receipt
  | 'READ'         // User opened/read
  | 'FAILED'       // Delivery failed
  | 'CANCELLED'    // Cancelled before send
  | 'BOUNCED';     // Email bounced

// ============================================================================
// NOTIFICATION
// ============================================================================

export interface Notification {
  id: string;
  
  // Recipient
  recipientId: string;
  recipientType: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  recipientEmail?: string;
  recipientPhone?: string;
  
  // Type & Content
  type: NotificationType;
  channel: NotificationChannel;
  priority: NotificationPriority;
  
  // Content
  subject: string;
  subjectEn: string;
  message: string;
  messageEn: string;
  
  // Rich content
  html?: string;           // For emails
  htmlEn?: string;
  
  // Actions
  actionUrl?: string;      // Deep link or web URL
  actionLabel?: string;
  actionLabelEn?: string;
  
  secondaryActions?: {
    label: string;
    labelEn: string;
    url: string;
  }[];
  
  // Metadata
  relatedEntityType?: 'ORDER' | 'CHANGE_ORDER' | 'EXPENSE' | 'PAYMENT';
  relatedEntityId?: string;
  
  // Scheduling
  scheduledFor?: string;   // ISO timestamp
  sendAfter?: string;      // Don't send before this time
  expiresAt?: string;      // Don't send after this time
  
  // Status
  status: NotificationStatus;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
  retryCount: number;
  maxRetries: number;
  
  // Tracking
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

// ============================================================================
// NOTIFICATION TEMPLATE
// ============================================================================

export interface NotificationTemplate {
  id: string;
  name: string;
  nameEn: string;
  
  type: NotificationType;
  channels: NotificationChannel[];
  defaultPriority: NotificationPriority;
  
  // Template content (supports variables like {{userName}})
  subjectTemplate: string;
  subjectTemplateEn: string;
  messageTemplate: string;
  messageTemplateEn: string;
  
  // Email-specific
  htmlTemplate?: string;
  htmlTemplateEn?: string;
  
  // SMS-specific (must be short)
  smsTemplate?: string;
  smsTemplateEn?: string;
  
  // Push-specific
  pushTitle?: string;
  pushTitleEn?: string;
  pushBody?: string;
  pushBodyEn?: string;
  
  // Variables
  requiredVariables: string[];  // e.g., ['userName', 'orderNumber']
  optionalVariables?: string[];
  
  // Actions
  actionUrl?: string;
  actionLabel?: string;
  actionLabelEn?: string;
  
  // Settings
  allowUnsubscribe: boolean;
  batchable: boolean;          // Can be batched with others
  throttleMinutes?: number;    // Min time between sends
  
  // Status
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// NOTIFICATION PREFERENCES (per user)
// ============================================================================

export interface NotificationPreferences {
  userId: string;
  userType: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  
  // Global settings
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  
  // Quiet hours
  quietHoursEnabled: boolean;
  quietHoursStart?: string;    // HH:mm
  quietHoursEnd?: string;      // HH:mm
  quietHoursTimezone?: string;
  
  // Frequency
  digestMode: boolean;          // Batch notifications into digest
  digestFrequency?: 'HOURLY' | 'DAILY' | 'WEEKLY';
  digestTime?: string;          // HH:mm for daily/weekly
  
  // Per-type preferences
  typePreferences: {
    [key in NotificationType]?: {
      enabled: boolean;
      channels: NotificationChannel[];
      priority?: NotificationPriority;
    };
  };
  
  // Contact info
  email?: string;
  phone?: string;
  pushTokens?: string[];        // Device tokens for push
  
  updatedAt: string;
}

// ============================================================================
// NOTIFICATION BATCH (digest)
// ============================================================================

export interface NotificationBatch {
  id: string;
  recipientId: string;
  recipientType: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  
  // Batch settings
  batchType: 'HOURLY' | 'DAILY' | 'WEEKLY';
  periodStart: string;
  periodEnd: string;
  
  // Notifications
  notificationIds: string[];
  notificationCount: number;
  
  // Summary
  summary: {
    type: NotificationType;
    count: number;
  }[];
  
  // Status
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt?: string;
  
  createdAt: string;
}

// ============================================================================
// NOTIFICATION DELIVERY RESULT
// ============================================================================

export interface NotificationDeliveryResult {
  notificationId: string;
  channel: NotificationChannel;
  
  success: boolean;
  status: NotificationStatus;
  
  // Provider response
  providerId?: string;          // External ID from provider
  providerResponse?: any;
  
  // Timing
  sentAt: string;
  deliveredAt?: string;
  
  // Error details
  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
}

// ============================================================================
// NOTIFICATION RULE (smart routing)
// ============================================================================

export interface NotificationRule {
  id: string;
  name: string;
  nameEn: string;
  
  // Conditions
  conditions: {
    notificationType?: NotificationType[];
    recipientType?: ('CLIENT' | 'TALENT' | 'PM' | 'ADMIN')[];
    priority?: NotificationPriority[];
    timeOfDay?: { start: string; end: string };
    dayOfWeek?: number[];        // 0 = Sunday
  };
  
  // Actions
  actions: {
    changeChannel?: NotificationChannel;
    changePriority?: NotificationPriority;
    delay?: number;              // Minutes
    escalate?: boolean;          // Send to manager
    throttle?: number;           // Max per hour
  };
  
  // Status
  isActive: boolean;
  priority: number;              // Rule execution order
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// NOTIFICATION ANALYTICS
// ============================================================================

export interface NotificationAnalytics {
  period: string;
  
  // Delivery metrics
  totalSent: number;
  totalDelivered: number;
  totalFailed: number;
  deliveryRate: number;         // %
  
  // Engagement metrics
  totalRead: number;
  readRate: number;             // %
  avgTimeToRead: number;        // Minutes
  
  // Click-through
  totalClicked: number;
  clickRate: number;            // %
  
  // By channel
  byChannel: {
    channel: NotificationChannel;
    sent: number;
    delivered: number;
    read: number;
    clicked: number;
    failed: number;
    deliveryRate: number;
    readRate: number;
  }[];
  
  // By type
  byType: {
    type: NotificationType;
    sent: number;
    delivered: number;
    read: number;
    avgTimeToRead: number;
  }[];
  
  // By priority
  byPriority: {
    priority: NotificationPriority;
    sent: number;
    avgDeliveryTime: number;    // Seconds
  }[];
  
  // Errors
  topErrors: {
    error: string;
    count: number;
  }[];
  
  // Unsubscribes
  unsubscribeRate: number;
  unsubscribeCount: number;
}

// ============================================================================
// SMART TIMING
// ============================================================================

export interface SmartTimingRecommendation {
  recipientId: string;
  
  // Optimal send times
  optimalHours: number[];       // Hours of day (0-23)
  optimalDays: number[];        // Days of week (0-6)
  
  // Engagement patterns
  avgResponseTime: number;      // Minutes
  mostEngagedChannel: NotificationChannel;
  
  // Recommendations
  recommendedSendTime: string;  // ISO timestamp
  confidence: number;           // 0-100
  reasoning: string;
  
  // Historical data
  basedOnNotifications: number;
  dataQuality: 'LOW' | 'MEDIUM' | 'HIGH';
}

// ============================================================================
// NOTIFICATION QUEUE
// ============================================================================

export interface NotificationQueue {
  id: string;
  priority: NotificationPriority;
  
  notificationIds: string[];
  totalCount: number;
  
  status: 'ACTIVE' | 'PAUSED' | 'DRAINING';
  
  // Processing
  processingRate: number;       // Per minute
  estimatedCompletion?: string;
  
  // Stats
  processed: number;
  failed: number;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// PROVIDER CONFIG (email/SMS services)
// ============================================================================

export interface NotificationProviderConfig {
  id: string;
  name: string;
  type: 'EMAIL' | 'SMS' | 'PUSH';
  provider: 'SENDGRID' | 'TWILIO' | 'FIREBASE' | 'CUSTOM';
  
  // Credentials (encrypted)
  apiKey?: string;
  apiSecret?: string;
  senderEmail?: string;
  senderPhone?: string;
  
  // Limits
  rateLimit: number;            // Per minute
  dailyLimit?: number;
  monthlyCost?: number;
  
  // Status
  isActive: boolean;
  isPrimary: boolean;           // Primary provider
  
  // Health
  lastHealthCheck?: string;
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  
  createdAt: string;
  updatedAt: string;
}
