import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../core/database/database.module';
import { EventStoreModule } from '../../core/event-store/event-store.module';
import { SOPLearningService } from './sop-learning.service';
import { MarketplaceService } from './marketplace.service';
import { AnalyticsService } from './analytics.service';
import { LearningController } from './learning.controller';

/**
 * Learning Module
 * 
 * Handles:
 * - SOP template performance metrics and insights
 * - Template marketplace (publish, search, install)
 * - Analytics dashboard and KPIs
 * 
 * Endpoints:
 * 
 * Metrics & Insights:
 * - POST   /api/v1/learning/metrics/calculate     - Calculate template metrics
 * - GET    /api/v1/learning/metrics/:id           - Get template metrics
 * - GET    /api/v1/learning/metrics/:id/steps     - Get step-level metrics
 * - GET    /api/v1/learning/insights              - Get learning insights
 * - POST   /api/v1/learning/insights/:id/acknowledge - Acknowledge insight
 * - GET    /api/v1/learning/leaderboard           - Template leaderboard
 * 
 * Marketplace:
 * - POST   /api/v1/learning/marketplace/publish   - Publish template
 * - GET    /api/v1/learning/marketplace           - Search marketplace
 * - GET    /api/v1/learning/marketplace/:id       - Get marketplace template
 * - POST   /api/v1/learning/marketplace/:id/install - Install template
 * - POST   /api/v1/learning/marketplace/:id/review - Add review
 * - GET    /api/v1/learning/marketplace/:id/reviews - Get reviews
 * - GET    /api/v1/learning/marketplace/stats/overview - Marketplace stats
 * 
 * Dashboard:
 * - GET    /api/v1/learning/dashboard             - Tenant dashboard
 * - GET    /api/v1/learning/dashboard/comparison  - Period comparison
 * - GET    /api/v1/learning/dashboard/events      - Event stats
 */
@Module({
  imports: [
    DatabaseModule,
    EventStoreModule,
  ],
  controllers: [
    LearningController,
  ],
  providers: [
    SOPLearningService,
    MarketplaceService,
    AnalyticsService,
  ],
  exports: [
    SOPLearningService,
    MarketplaceService,
    AnalyticsService,
  ],
})
export class LearningModule {}
