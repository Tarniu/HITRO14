/**
 * SOP Learning Types
 * 
 * Types for tracking template effectiveness and learning from outcomes.
 */

// ============================================================================
// Template Performance Metrics
// ============================================================================

export interface TemplateMetrics {
  templateId: string;
  templateName: string;
  tenantId: string;
  
  // Usage stats
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  inProgressRuns: number;
  
  // Time metrics
  avgCompletionTimeMinutes: number;
  medianCompletionTimeMinutes: number;
  minCompletionTimeMinutes: number;
  maxCompletionTimeMinutes: number;
  
  // Quality metrics
  onTimeCompletionRate: number; // 0-1
  blockerRate: number; // runs with blockers / total
  reworkRate: number; // steps repeated / total steps
  
  // Financial (if available)
  avgRevenuePerRun?: number;
  avgProfitMarginPercent?: number;
  
  // Period
  periodStart: Date;
  periodEnd: Date;
  calculatedAt: Date;
}

export interface StepMetrics {
  stepTemplateId: string;
  stepName: string;
  templateId: string;
  stepOrder: number;
  
  // Execution stats
  totalExecutions: number;
  completedOnTime: number;
  completedLate: number;
  skipped: number;
  blocked: number;
  
  // Time
  avgDurationMinutes: number;
  estimatedDurationMinutes: number;
  durationVariancePercent: number; // (actual - estimated) / estimated
  
  // Blockers
  commonBlockerTypes: BlockerTypeFrequency[];
  
  calculatedAt: Date;
}

export interface BlockerTypeFrequency {
  blockerType: string;
  count: number;
  avgResolutionTimeMinutes: number;
}

// ============================================================================
// Learning Insights
// ============================================================================

export type InsightType = 
  | 'step_duration_mismatch'    // Estimated vs actual differs significantly
  | 'frequent_blocker'          // Same blocker type recurring
  | 'bottleneck_step'           // Step causing delays
  | 'high_skip_rate'            // Step often skipped - maybe remove?
  | 'success_pattern'           // Pattern in successful runs
  | 'failure_pattern'           // Pattern in failed runs
  | 'optimization_opportunity'; // AI-detected improvement

export type InsightSeverity = 'info' | 'warning' | 'critical';

export interface LearningInsight {
  id: string;
  tenantId: string;
  templateId: string;
  stepTemplateId?: string;
  
  insightType: InsightType;
  severity: InsightSeverity;
  
  title: string;
  description: string;
  
  // Data backing the insight
  evidence: InsightEvidence;
  
  // Suggested action
  suggestedAction?: string;
  suggestedTemplateChanges?: TemplateChangeRecommendation[];
  
  // Status
  status: 'new' | 'acknowledged' | 'applied' | 'dismissed';
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  
  createdAt: Date;
}

export interface InsightEvidence {
  metricName: string;
  currentValue: number;
  expectedValue?: number;
  threshold?: number;
  sampleSize: number;
  dataPoints?: any[];
}

export interface TemplateChangeRecommendation {
  changeType: 'update_duration' | 'add_step' | 'remove_step' | 'reorder_steps' | 'add_checkpoint';
  targetStepId?: string;
  suggestedValue?: any;
  reasoning: string;
  confidenceScore: number;
}

// ============================================================================
// Template Comparison
// ============================================================================

export interface TemplateComparison {
  templateA: {
    id: string;
    name: string;
    metrics: TemplateMetrics;
  };
  templateB: {
    id: string;
    name: string;
    metrics: TemplateMetrics;
  };
  
  // Comparison results
  betterPerformer: 'A' | 'B' | 'tie';
  differencePercent: {
    completionTime: number;
    successRate: number;
    blockerRate: number;
  };
  
  recommendation: string;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CalculateMetricsDto {
  templateId: string;
  tenantId?: string;
  periodDays?: number; // Default 30
}

export interface GetInsightsQuery {
  tenantId?: string;
  templateId?: string;
  insightType?: InsightType;
  severity?: InsightSeverity;
  status?: 'new' | 'acknowledged' | 'applied' | 'dismissed';
  limit?: number;
  offset?: number;
}

export interface AcknowledgeInsightDto {
  acknowledgedBy: string;
  applyChanges?: boolean;
}

// ============================================================================
// Marketplace Types
// ============================================================================

export type MarketplaceCategory = 
  | 'photography'
  | 'videography'
  | 'event_planning'
  | 'consulting'
  | 'creative_services'
  | 'other';

export interface MarketplaceTemplate {
  id: string;
  originalTemplateId: string;
  publishedByTenantId: string;
  publishedByName: string;
  
  // Listing info
  name: string;
  description: string;
  category: MarketplaceCategory;
  tags: string[];
  previewImageUrl?: string;
  
  // Template structure (sanitized - no tenant-specific data)
  stepCount: number;
  estimatedTotalDurationMinutes: number;
  stepPreviews: StepPreview[];
  
  // Performance proof
  usageCount: number; // How many times installed
  avgRating: number; // 1-5
  reviewCount: number;
  publisherMetrics?: {
    successRate: number;
    avgCompletionTimeMinutes: number;
    totalRunsCompleted: number;
  };
  
  // Pricing
  isFree: boolean;
  priceCredits?: number; // Internal credit system
  
  // Status
  status: 'pending_review' | 'published' | 'suspended' | 'archived';
  publishedAt?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface StepPreview {
  name: string;
  type: string;
  estimatedDurationMinutes: number;
  description?: string;
}

export interface MarketplaceReview {
  id: string;
  marketplaceTemplateId: string;
  reviewerTenantId: string;
  reviewerName: string;
  
  rating: number; // 1-5
  title?: string;
  comment?: string;
  
  // Usage context
  runsCompleted: number;
  wouldRecommend: boolean;
  
  createdAt: Date;
}

// ============================================================================
// Marketplace DTOs
// ============================================================================

export interface PublishTemplateDto {
  templateId: string;
  name: string;
  description: string;
  category: MarketplaceCategory;
  tags?: string[];
  isFree?: boolean;
  priceCredits?: number;
}

export interface InstallTemplateDto {
  marketplaceTemplateId: string;
  installerTenantId: string;
  customName?: string;
}

export interface AddReviewDto {
  marketplaceTemplateId: string;
  reviewerTenantId: string;
  reviewerName: string;
  rating: number;
  title?: string;
  comment?: string;
  runsCompleted: number;
  wouldRecommend: boolean;
}

export interface MarketplaceQuery {
  category?: MarketplaceCategory;
  tags?: string[];
  search?: string;
  minRating?: number;
  isFree?: boolean;
  sortBy?: 'popularity' | 'rating' | 'newest' | 'name';
  limit?: number;
  offset?: number;
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface TenantDashboard {
  tenantId: string;
  period: {
    start: Date;
    end: Date;
  };
  
  // Overview
  activeRuns: number;
  completedRunsThisPeriod: number;
  avgCompletionTimeMinutes: number;
  
  // Performance
  onTimeRate: number;
  blockerRate: number;
  
  // Top templates
  topTemplates: TemplateRankItem[];
  
  // Trends
  runTrend: TrendData[];
  
  // Alerts
  activeInsights: number;
  criticalInsights: number;
}

export interface TemplateRankItem {
  templateId: string;
  templateName: string;
  runsCompleted: number;
  successRate: number;
  avgDurationMinutes: number;
}

export interface TrendData {
  date: string; // ISO date
  value: number;
  label?: string;
}

export interface AnalyticsQuery {
  tenantId: string;
  periodDays?: number;
  templateId?: string;
}
