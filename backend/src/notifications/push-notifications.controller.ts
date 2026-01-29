/**
 * Push Notifications Controller
 * REST endpoints for push notification management
 */

import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { 
  PushNotificationsService, 
  NotificationType, 
  NotificationPriority,
  UserPushSubscription 
} from './push-notifications.service';

class RegisterSubscriptionDto {
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  platform: 'web' | 'ios' | 'android';
  deviceId: string;
}

class SendNotificationDto {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  priority?: NotificationPriority;
  data?: Record<string, any>;
  projectId?: string;
  runId?: string;
}

class SendBulkNotificationDto {
  userIds: string[];
  type: NotificationType;
  title: string;
  body: string;
  priority?: NotificationPriority;
  data?: Record<string, any>;
}

@Controller('notifications/push')
export class PushNotificationsController {
  constructor(private readonly pushService: PushNotificationsService) {}

  @Post('subscribe')
  async registerSubscription(@Body() dto: RegisterSubscriptionDto) {
    const subscription: UserPushSubscription = {
      ...dto,
      createdAt: new Date(),
      lastUsedAt: new Date(),
    };
    
    await this.pushService.registerSubscription(subscription);
    
    return { 
      success: true, 
      message: 'Push subscription registered' 
    };
  }

  @Delete('unsubscribe')
  async unregisterSubscription(
    @Body() dto: { userId: string; endpoint: string }
  ) {
    await this.pushService.unregisterSubscription(dto.userId, dto.endpoint);
    
    return { 
      success: true, 
      message: 'Push subscription removed' 
    };
  }

  @Get('subscriptions/:userId')
  getUserSubscriptions(@Param('userId') userId: string) {
    const subscriptions = this.pushService.getUserSubscriptions(userId);
    
    return {
      userId,
      subscriptions: subscriptions.map(s => ({
        platform: s.platform,
        deviceId: s.deviceId,
        createdAt: s.createdAt,
        lastUsedAt: s.lastUsedAt,
      })),
      count: subscriptions.length,
    };
  }

  @Post('send')
  async sendNotification(@Body() dto: SendNotificationDto) {
    const result = await this.pushService.sendNotification({
      ...dto,
      priority: dto.priority || NotificationPriority.NORMAL,
    });
    
    return result;
  }

  @Post('send/bulk')
  async sendBulkNotification(@Body() dto: SendBulkNotificationDto) {
    const results = await this.pushService.sendToMultiple(
      dto.userIds,
      {
        type: dto.type,
        title: dto.title,
        body: dto.body,
        priority: dto.priority || NotificationPriority.NORMAL,
        data: dto.data,
      }
    );
    
    const successful = Array.from(results.values()).filter(r => r.success).length;
    const failed = results.size - successful;
    
    return {
      sent: results.size,
      successful,
      failed,
    };
  }

  @Get('history/:userId')
  getNotificationHistory(
    @Param('userId') userId: string,
    @Query('limit') limit?: number
  ) {
    const history = this.pushService.getNotificationHistory(userId, limit || 20);
    
    return {
      userId,
      notifications: history,
      count: history.length,
    };
  }

  // ============ Convenience Endpoints ============

  @Post('notify/task-assigned')
  async notifyTaskAssigned(
    @Body() dto: { 
      userId: string; 
      taskName: string; 
      projectName: string;
      projectId: string;
      runId: string;
    }
  ) {
    return this.pushService.notifyTaskAssigned(
      dto.userId,
      dto.taskName,
      dto.projectName,
      dto.projectId,
      dto.runId
    );
  }

  @Post('notify/approval-requested')
  async notifyApprovalRequested(
    @Body() dto: {
      userId: string;
      itemName: string;
      requestedBy: string;
      projectId: string;
      runId: string;
    }
  ) {
    return this.pushService.notifyApprovalRequested(
      dto.userId,
      dto.itemName,
      dto.requestedBy,
      dto.projectId,
      dto.runId
    );
  }

  @Post('notify/ai-suggestion')
  async notifyAISuggestion(
    @Body() dto: {
      userId: string;
      suggestionTitle: string;
      confidence: number;
      projectId?: string;
    }
  ) {
    return this.pushService.notifyAISuggestion(
      dto.userId,
      dto.suggestionTitle,
      dto.confidence,
      dto.projectId
    );
  }

  @Post('notify/risk-alert')
  async notifyRiskAlert(
    @Body() dto: {
      userId: string;
      riskTitle: string;
      projectName: string;
      projectId: string;
    }
  ) {
    return this.pushService.notifyAIRiskAlert(
      dto.userId,
      dto.riskTitle,
      dto.projectName,
      dto.projectId
    );
  }
}
