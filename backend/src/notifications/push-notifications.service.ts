/**
 * Push Notifications Service
 * Backend service for sending push notifications
 */

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationType {
  // Work notifications
  TASK_ASSIGNED = 'task_assigned',
  STEP_READY = 'step_ready',
  BLOCKER_RESOLVED = 'blocker_resolved',
  DEADLINE_REMINDER = 'deadline_reminder',
  
  // Approval notifications
  APPROVAL_REQUESTED = 'approval_requested',
  APPROVAL_GRANTED = 'approval_granted',
  APPROVAL_REJECTED = 'approval_rejected',
  
  // AI notifications
  AI_SUGGESTION = 'ai_suggestion',
  AI_RISK_ALERT = 'ai_risk_alert',
  AI_INSIGHT = 'ai_insight',
  
  // System notifications
  SYSTEM_ALERT = 'system_alert',
  MAINTENANCE = 'maintenance',
}

export interface PushNotificationPayload {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  priority: NotificationPriority;
  data?: Record<string, any>;
  icon?: string;
  badge?: number;
  sound?: string;
  clickAction?: string;
  projectId?: string;
  runId?: string;
}

export interface NotificationResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface UserPushSubscription {
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  platform: 'web' | 'ios' | 'android';
  deviceId: string;
  createdAt: Date;
  lastUsedAt: Date;
}

@Injectable()
export class PushNotificationsService {
  private readonly logger = new Logger(PushNotificationsService.name);
  
  // In-memory storage for demo (use database in production)
  private subscriptions: Map<string, UserPushSubscription[]> = new Map();
  private notificationHistory: Map<string, PushNotificationPayload[]> = new Map();

  constructor(private configService: ConfigService) {
    this.logger.log('🔔 Push Notifications Service initialized');
  }

  /**
   * Register a push subscription for a user
   */
  async registerSubscription(subscription: UserPushSubscription): Promise<void> {
    const userSubs = this.subscriptions.get(subscription.userId) || [];
    
    // Check if subscription already exists
    const existingIndex = userSubs.findIndex(
      s => s.endpoint === subscription.endpoint
    );
    
    if (existingIndex >= 0) {
      userSubs[existingIndex] = { ...subscription, lastUsedAt: new Date() };
    } else {
      userSubs.push(subscription);
    }
    
    this.subscriptions.set(subscription.userId, userSubs);
    this.logger.log(`Registered push subscription for user ${subscription.userId}`);
  }

  /**
   * Unregister a push subscription
   */
  async unregisterSubscription(userId: string, endpoint: string): Promise<void> {
    const userSubs = this.subscriptions.get(userId) || [];
    const filtered = userSubs.filter(s => s.endpoint !== endpoint);
    this.subscriptions.set(userId, filtered);
    this.logger.log(`Unregistered push subscription for user ${userId}`);
  }

  /**
   * Send push notification to a user
   */
  async sendNotification(payload: PushNotificationPayload): Promise<NotificationResult> {
    try {
      const userSubs = this.subscriptions.get(payload.userId) || [];
      
      if (userSubs.length === 0) {
        this.logger.debug(`No subscriptions found for user ${payload.userId}`);
        // Store in history anyway for in-app display
        this.storeInHistory(payload);
        return { success: true, messageId: `mock-${Date.now()}` };
      }

      // In production, use web-push library or FCM/APNs
      // For demo, we just log and store
      this.logger.log(`📱 Sending push to user ${payload.userId}: ${payload.title}`);
      
      // Store in history
      this.storeInHistory(payload);

      // Simulate sending to all user's devices
      for (const sub of userSubs) {
        this.logger.debug(`  -> Sending to ${sub.platform} device ${sub.deviceId}`);
        // await webpush.sendNotification(sub, JSON.stringify(payload));
      }

      return { 
        success: true, 
        messageId: `push-${Date.now()}-${payload.userId}` 
      };
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error}`);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Send notification to multiple users
   */
  async sendToMultiple(
    userIds: string[], 
    notification: Omit<PushNotificationPayload, 'userId'>
  ): Promise<Map<string, NotificationResult>> {
    const results = new Map<string, NotificationResult>();
    
    await Promise.all(
      userIds.map(async (userId) => {
        const result = await this.sendNotification({ ...notification, userId });
        results.set(userId, result);
      })
    );
    
    return results;
  }

  /**
   * Store notification in history for in-app display
   */
  private storeInHistory(payload: PushNotificationPayload): void {
    const history = this.notificationHistory.get(payload.userId) || [];
    history.unshift(payload);
    
    // Keep last 100 notifications per user
    if (history.length > 100) {
      history.pop();
    }
    
    this.notificationHistory.set(payload.userId, history);
  }

  /**
   * Get notification history for a user
   */
  getNotificationHistory(userId: string, limit = 20): PushNotificationPayload[] {
    return (this.notificationHistory.get(userId) || []).slice(0, limit);
  }

  /**
   * Get all subscriptions for a user
   */
  getUserSubscriptions(userId: string): UserPushSubscription[] {
    return this.subscriptions.get(userId) || [];
  }

  // ============ Convenience Methods ============

  /**
   * Notify user about assigned task
   */
  async notifyTaskAssigned(
    userId: string, 
    taskName: string, 
    projectName: string,
    projectId: string,
    runId: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.TASK_ASSIGNED,
      title: 'Nowe zadanie',
      body: `Zostałeś przydzielony do: ${taskName} (${projectName})`,
      priority: NotificationPriority.HIGH,
      projectId,
      runId,
      clickAction: `/run/${runId}`,
      data: { taskName, projectName },
    });
  }

  /**
   * Notify user about step ready to start
   */
  async notifyStepReady(
    userId: string,
    stepName: string,
    projectName: string,
    runId: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.STEP_READY,
      title: 'Krok gotowy do rozpoczęcia',
      body: `${stepName} jest gotowy do rozpoczęcia w projekcie ${projectName}`,
      priority: NotificationPriority.NORMAL,
      runId,
      clickAction: `/run/${runId}`,
    });
  }

  /**
   * Notify about blocker resolution
   */
  async notifyBlockerResolved(
    userId: string,
    blockerTitle: string,
    projectName: string,
    runId: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.BLOCKER_RESOLVED,
      title: 'Blokada rozwiązana',
      body: `${blockerTitle} w projekcie ${projectName} została rozwiązana`,
      priority: NotificationPriority.HIGH,
      runId,
      clickAction: `/run/${runId}`,
    });
  }

  /**
   * Notify about deadline reminder
   */
  async notifyDeadlineReminder(
    userId: string,
    projectName: string,
    hoursLeft: number,
    projectId: string
  ): Promise<NotificationResult> {
    const priority = hoursLeft <= 2 
      ? NotificationPriority.URGENT 
      : hoursLeft <= 8 
        ? NotificationPriority.HIGH 
        : NotificationPriority.NORMAL;

    return this.sendNotification({
      userId,
      type: NotificationType.DEADLINE_REMINDER,
      title: '⏰ Przypomnienie o deadline',
      body: `Projekt "${projectName}" - pozostało ${hoursLeft}h do deadline`,
      priority,
      projectId,
      clickAction: `/project/${projectId}`,
    });
  }

  /**
   * Notify about approval request
   */
  async notifyApprovalRequested(
    userId: string,
    itemName: string,
    requestedBy: string,
    projectId: string,
    runId: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.APPROVAL_REQUESTED,
      title: 'Prośba o akceptację',
      body: `${requestedBy} prosi o akceptację: ${itemName}`,
      priority: NotificationPriority.HIGH,
      projectId,
      runId,
      clickAction: `/approvals`,
    });
  }

  /**
   * Notify about approval decision
   */
  async notifyApprovalDecision(
    userId: string,
    itemName: string,
    approved: boolean,
    decidedBy: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: approved ? NotificationType.APPROVAL_GRANTED : NotificationType.APPROVAL_REJECTED,
      title: approved ? '✅ Zaakceptowano' : '❌ Odrzucono',
      body: `${itemName} został${approved ? ' zaakceptowany' : 'o odrzucone'} przez ${decidedBy}`,
      priority: NotificationPriority.NORMAL,
    });
  }

  /**
   * Notify about AI suggestion
   */
  async notifyAISuggestion(
    userId: string,
    suggestionTitle: string,
    confidence: number,
    projectId?: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.AI_SUGGESTION,
      title: '🧠 Sugestia AI',
      body: suggestionTitle,
      priority: confidence > 85 ? NotificationPriority.HIGH : NotificationPriority.NORMAL,
      projectId,
      clickAction: `/ai-inbox`,
      data: { confidence },
    });
  }

  /**
   * Notify about AI risk alert
   */
  async notifyAIRiskAlert(
    userId: string,
    riskTitle: string,
    projectName: string,
    projectId: string
  ): Promise<NotificationResult> {
    return this.sendNotification({
      userId,
      type: NotificationType.AI_RISK_ALERT,
      title: '⚠️ Alert ryzyka',
      body: `${riskTitle} - ${projectName}`,
      priority: NotificationPriority.URGENT,
      projectId,
      clickAction: `/project/${projectId}`,
      sound: 'alert',
    });
  }
}
