import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { AuthMiddleware } from './common/middleware/auth.middleware';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

// Core modules
import { DatabaseModule } from './core/database/database.module';
import { EventStoreModule } from './core/event-store/event-store.module';
import { ProcessEngineModule } from './core/process-engine/process-engine.module';

// Feature modules
import { IngestionModule } from './modules/ingestion/ingestion.module';
import { LearningModule } from './modules/learning/learning.module';
import { PlansModule } from './modules/plans/plans.module';
import { EstimationModule } from './modules/estimation/estimation.module';
import { AutoQuoteModule } from './modules/auto-quote/auto-quote.module';
import { ConstraintsModule } from './modules/constraints/constraints.module';
import { PaymentModule } from './modules/payment/payment.module';
import { CalendarModule } from './modules/calendar/calendar.module';
import { ChangeOrdersModule } from './modules/change-orders/change-orders.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { OrdersModule } from './modules/orders/orders.module';
import { DayPlanModule } from './modules/dayplan/dayplan.module';
import { WizardModule } from './modules/wizard/wizard.module';

// Real-time & Notifications
import { RealtimeModule } from './realtime/realtime.module';
import { NotificationsModule } from './notifications/notifications.module';

// Shared
import { HealthController } from './shared/health/health.controller';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Scheduling (for cron jobs, retries)
    ScheduleModule.forRoot(),

    // Core
    DatabaseModule,
    EventStoreModule,
    ProcessEngineModule, // Week 2: Process Engine

    // Feature modules
    IngestionModule, // Week 3: Voice Ingestion + AI Suggestions
    LearningModule, // Week 4: SOP Learning + Marketplace + Analytics
    PlansModule, // Session Planning & Scheduling
    EstimationModule, // Time estimation engine
    AutoQuoteModule, // Auto-quote generation A/B/C
    ConstraintsModule, // Participant availability constraints
    PaymentModule, // Stripe/PayU/Invoice payments
    CalendarModule, // Real-time availability & bookings
    ChangeOrdersModule, // Scope change management
    TasksModule, // Task events & integrity report
    OrdersModule, // Transactional order creation
    DayPlanModule, // Auto Day Plan Generator - przestawki, coverage, crew
    // Wizard module (compile snapshots)
    WizardModule,

    // Real-time & Notifications
    RealtimeModule, // WebSocket gateway for live updates
    NotificationsModule, // Push notifications service
  ],
  controllers: [HealthController],
  providers: [],
})


export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
