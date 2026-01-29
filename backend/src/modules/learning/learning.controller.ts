import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  Logger,
} from '@nestjs/common';
import { SOPLearningService } from './sop-learning.service';
import { MarketplaceService } from './marketplace.service';
import { AnalyticsService } from './analytics.service';
import {
  CalculateMetricsDto,
  GetInsightsQuery,
  AcknowledgeInsightDto,
  PublishTemplateDto,
  InstallTemplateDto,
  AddReviewDto,
  MarketplaceQuery,
  MarketplaceCategory,
  InsightType,
  InsightSeverity,
} from './learning.types';

@Controller('learning')
export class LearningController {
  private readonly logger = new Logger(LearningController.name);

  constructor(
    private readonly sopLearning: SOPLearningService,
    private readonly marketplace: MarketplaceService,
    private readonly analytics: AnalyticsService,
  ) {}

  // ============================================================================
  // Template Metrics & Insights
  // ============================================================================

  /**
   * POST /api/v1/learning/metrics/calculate
   * Calculate metrics for a template
   */
  @Post('metrics/calculate')
  async calculateMetrics(@Body() dto: CalculateMetricsDto) {
    this.logger.log(`Calculating metrics for template ${dto.templateId}`);
    const metrics = await this.sopLearning.calculateTemplateMetrics(dto);
    return { success: true, data: metrics };
  }

  /**
   * GET /api/v1/learning/metrics/:templateId
   * Get metrics for a template (default 30 days)
   */
  @Get('metrics/:templateId')
  async getMetrics(
    @Param('templateId', ParseUUIDPipe) templateId: string,
    @Query('tenantId') tenantId?: string,
    @Query('periodDays') periodDays?: string,
  ) {
    const dto: CalculateMetricsDto = {
      templateId,
      tenantId,
      periodDays: periodDays ? parseInt(periodDays, 10) : 30,
    };
    const metrics = await this.sopLearning.calculateTemplateMetrics(dto);
    return { success: true, data: metrics };
  }

  /**
   * GET /api/v1/learning/metrics/:templateId/steps
   * Get step-level metrics
   */
  @Get('metrics/:templateId/steps')
  async getStepMetrics(
    @Param('templateId', ParseUUIDPipe) templateId: string,
    @Query('periodDays') periodDays?: string,
  ) {
    const metrics = await this.sopLearning.calculateStepMetrics(
      templateId,
      periodDays ? parseInt(periodDays, 10) : 30,
    );
    return { success: true, data: metrics };
  }

  /**
   * GET /api/v1/learning/insights
   * Get learning insights
   */
  @Get('insights')
  async getInsights(
    @Query('tenantId') tenantId?: string,
    @Query('templateId') templateId?: string,
    @Query('insightType') insightType?: InsightType,
    @Query('severity') severity?: InsightSeverity,
    @Query('status') status?: 'new' | 'acknowledged' | 'applied' | 'dismissed',
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const query: GetInsightsQuery = {
      tenantId,
      templateId,
      insightType,
      severity,
      status,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    };
    const insights = await this.sopLearning.getInsights(query);
    return { success: true, data: insights, count: insights.length };
  }

  /**
   * POST /api/v1/learning/insights/:id/acknowledge
   * Acknowledge an insight
   */
  @Post('insights/:id/acknowledge')
  async acknowledgeInsight(
    @Param('id') id: string,
    @Body() dto: AcknowledgeInsightDto,
  ) {
    await this.sopLearning.acknowledgeInsight(id, dto);
    return { success: true, message: 'Insight acknowledged' };
  }

  /**
   * GET /api/v1/learning/leaderboard
   * Get template leaderboard
   */
  @Get('leaderboard')
  async getLeaderboard(
    @Query('tenantId') tenantId: string,
    @Query('limit') limit?: string,
  ) {
    const leaderboard = await this.sopLearning.getTemplateLeaderboard(
      tenantId,
      limit ? parseInt(limit, 10) : 10,
    );
    return { success: true, data: leaderboard };
  }

  // ============================================================================
  // Marketplace
  // ============================================================================

  /**
   * POST /api/v1/learning/marketplace/publish
   * Publish template to marketplace
   */
  @Post('marketplace/publish')
  async publishTemplate(@Body() dto: PublishTemplateDto) {
    this.logger.log(`Publishing template ${dto.templateId} to marketplace`);
    const template = await this.marketplace.publishTemplate(dto);
    return { success: true, data: template };
  }

  /**
   * GET /api/v1/learning/marketplace
   * Search marketplace
   */
  @Get('marketplace')
  async searchMarketplace(
    @Query('category') category?: MarketplaceCategory,
    @Query('search') search?: string,
    @Query('tags') tags?: string,
    @Query('minRating') minRating?: string,
    @Query('isFree') isFree?: string,
    @Query('sortBy') sortBy?: 'popularity' | 'rating' | 'newest' | 'name',
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const query: MarketplaceQuery = {
      category,
      search,
      tags: tags ? tags.split(',') : undefined,
      minRating: minRating ? parseFloat(minRating) : undefined,
      isFree: isFree !== undefined ? isFree === 'true' : undefined,
      sortBy,
      limit: limit ? parseInt(limit, 10) : 20,
      offset: offset ? parseInt(offset, 10) : 0,
    };
    const result = await this.marketplace.search(query);
    return { success: true, data: result.templates, total: result.total };
  }

  /**
   * GET /api/v1/learning/marketplace/:id
   * Get marketplace template by ID
   */
  @Get('marketplace/:id')
  async getMarketplaceTemplate(@Param('id') id: string) {
    const template = await this.marketplace.getById(id);
    if (!template) {
      return { success: false, error: 'Template not found' };
    }
    return { success: true, data: template };
  }

  /**
   * POST /api/v1/learning/marketplace/:id/install
   * Install marketplace template
   */
  @Post('marketplace/:id/install')
  async installTemplate(
    @Param('id') id: string,
    @Body() dto: Omit<InstallTemplateDto, 'marketplaceTemplateId'>,
  ) {
    const result = await this.marketplace.installTemplate({
      marketplaceTemplateId: id,
      ...dto,
    });
    return { success: true, data: result };
  }

  /**
   * POST /api/v1/learning/marketplace/:id/review
   * Add review to marketplace template
   */
  @Post('marketplace/:id/review')
  async addReview(
    @Param('id') id: string,
    @Body() dto: Omit<AddReviewDto, 'marketplaceTemplateId'>,
  ) {
    const review = await this.marketplace.addReview({
      marketplaceTemplateId: id,
      ...dto,
    });
    return { success: true, data: review };
  }

  /**
   * GET /api/v1/learning/marketplace/:id/reviews
   * Get reviews for a marketplace template
   */
  @Get('marketplace/:id/reviews')
  async getReviews(@Param('id') id: string) {
    const reviews = await this.marketplace.getReviews(id);
    return { success: true, data: reviews };
  }

  /**
   * GET /api/v1/learning/marketplace/stats/overview
   * Get marketplace stats
   */
  @Get('marketplace/stats/overview')
  async getMarketplaceStats() {
    const stats = await this.marketplace.getStats();
    return { success: true, data: stats };
  }

  // ============================================================================
  // Analytics Dashboard
  // ============================================================================

  /**
   * GET /api/v1/learning/dashboard
   * Get tenant dashboard
   */
  @Get('dashboard')
  async getDashboard(
    @Query('tenantId') tenantId: string,
    @Query('periodDays') periodDays?: string,
  ) {
    if (!tenantId) {
      return { success: false, error: 'tenantId is required' };
    }
    const dashboard = await this.analytics.getTenantDashboard({
      tenantId,
      periodDays: periodDays ? parseInt(periodDays, 10) : 30,
    });
    return { success: true, data: dashboard };
  }

  /**
   * GET /api/v1/learning/dashboard/comparison
   * Get period comparison
   */
  @Get('dashboard/comparison')
  async getPeriodComparison(
    @Query('tenantId') tenantId: string,
    @Query('periodDays') periodDays?: string,
  ) {
    if (!tenantId) {
      return { success: false, error: 'tenantId is required' };
    }
    const comparison = await this.analytics.getPeriodComparison(
      tenantId,
      periodDays ? parseInt(periodDays, 10) : 30,
    );
    return { success: true, data: comparison };
  }

  /**
   * GET /api/v1/learning/dashboard/events
   * Get event stats
   */
  @Get('dashboard/events')
  async getEventStats(
    @Query('tenantId') tenantId: string,
    @Query('periodDays') periodDays?: string,
  ) {
    if (!tenantId) {
      return { success: false, error: 'tenantId is required' };
    }
    const stats = await this.analytics.getEventStats(
      tenantId,
      periodDays ? parseInt(periodDays, 10) : 7,
    );
    return { success: true, data: stats };
  }
}
