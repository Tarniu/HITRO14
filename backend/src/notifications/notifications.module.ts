/**
 * Notifications Module
 * Push notifications and in-app notifications
 */

import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PushNotificationsService } from './push-notifications.service';
import { PushNotificationsController } from './push-notifications.controller';
import { AdminContactsController } from './admin-contacts.controller';
import { EmailService } from './email.service';

@Global()
@Module({
  imports: [ConfigModule],
  controllers: [PushNotificationsController, AdminContactsController],
  providers: [PushNotificationsService, EmailService],
  exports: [PushNotificationsService, EmailService],
})
export class NotificationsModule {}
