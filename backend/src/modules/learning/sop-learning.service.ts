import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { EventStoreService } from '../../core/event-store/event-store.service';
import {
  TemplateMetrics,
  StepMetrics,
  LearningInsight,
  InsightType,
  InsightSeverity,
  CalculateMetricsDto,
  GetInsightsQuery,
  AcknowledgeInsightDto,
  TemplateChangeRecommendation,
} from './learning.types';
import { randomUUID } from 'crypto';

@Injectable()
export class SOPLearningService {
  private readonly logger = new Logger(SOPLearningService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Calculate performance metrics for a template
   */
  async calculateTemplateMetrics(dto: CalculateMetricsDto): Promise<TemplateMetrics> {
    const periodDays = dto.periodDays || 30;
    const periodStart = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
    const periodEnd = new Date();

    // Get template
    const { data: template } = await this.supabase
      .from('process_templates')
      .select('*')
      .eq('id', dto.templateId)
      .single();

    if (!template) {
      throw new Error(`Template ${dto.templateId} not found`);
    }

    // Get runs for this template in period
    let runsQuery = this.supabase
      .from('process_runs')
      .select('*')
      .eq('template_id', dto.templateId)
      .gte('created_at', periodStart.toISOString());

    if (dto.tenantId) {
      runsQuery = runsQuery.eq('tenant_id', dto.tenantId);
    }

    const { data: runs } = await runsQuery;
    const allRuns = runs || [];

    const completedRuns = allRuns.filter(r => r.status === 'completed');
    const failedRuns = allRuns.filter(r => r.status === 'failed');
    const inProgressRuns = allRuns.filter(r => r.status === 'in_progress');

    // Calculate time metrics from completed runs
    const completionTimes = completedRuns
      .filter(r => r.completed_at && r.started_at)
      .map(r => {
        const start = new Date(r.started_at).getTime();
        const end = new Date(r.completed_at).getTime();
        return (end - start) / 60000; // minutes
      })
      .sort((a, b) => a - b);

    const avgTime = completionTimes.length > 0
      ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length
      : 0;
    
    const medianTime = completionTimes.length > 0
      ? completionTimes[Math.floor(completionTimes.length / 2)]
      : 0;

    // Get blockers for these runs
    const runIds = allRuns.map(r => r.id);
    let blockerCount = 0;
    
    if (runIds.length > 0) {
      const { data: steps } = await this.supabase
        .from('step_executions')
        .select('*')
        .in('run_id', runIds)
        .eq('status', 'blocked');
      
      blockerCount = new Set((steps || []).map(s => s.run_id)).size;
    }

    const metrics: TemplateMetrics = {
      templateId: dto.templateId,
      templateName: template.name,
      tenantId: dto.tenantId || template.tenant_id,
      
      totalRuns: allRuns.length,
      completedRuns: completedRuns.length,
      failedRuns: failedRuns.length,
      inProgressRuns: inProgressRuns.length,
      
      avgCompletionTimeMinutes: Math.round(avgTime),
      medianCompletionTimeMinutes: Math.round(medianTime),
      minCompletionTimeMinutes: completionTimes.length > 0 ? Math.round(completionTimes[0]) : 0,
      maxCompletionTimeMinutes: completionTimes.length > 0 ? Math.round(completionTimes[completionTimes.length - 1]) : 0,
      
      onTimeCompletionRate: completedRuns.length > 0 ? completedRuns.length / allRuns.length : 0,
      blockerRate: allRuns.length > 0 ? blockerCount / allRuns.length : 0,
      reworkRate: 0, // Would need to track step repeats
      
      periodStart,
      periodEnd,
      calculatedAt: new Date(),
    };

    this.logger.log(`📊 Metrics calculated for template ${template.name}: ${allRuns.length} runs, ${Math.round(avgTime)}min avg`);
    return metrics;
  }

  /**
   * Calculate metrics for individual steps
   */
  async calculateStepMetrics(templateId: string, periodDays = 30): Promise<StepMetrics[]> {
    const periodStart = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);

    // Get template steps
    const { data: template } = await this.supabase
      .from('process_templates')
      .select('*')
      .eq('id', templateId)
      .single();

    if (!template || !template.steps) {
      return [];
    }

    // Get all step executions for runs of this template
    const { data: runs } = await this.supabase
      .from('process_runs')
      .select('id')
      .eq('template_id', templateId)
      .gte('created_at', periodStart.toISOString());

    const runIds = (runs || []).map(r => r.id);
    if (runIds.length === 0) return [];

    const { data: executions } = await this.supabase
      .from('step_executions')
      .select('*')
      .in('run_id', runIds);

    const allExecutions = executions || [];

    // Group by step template
    const stepMetrics: StepMetrics[] = (template.steps as any[]).map((step, index) => {
      const stepExecs = allExecutions.filter(e => e.step_template_id === step.id);
      
      const completed = stepExecs.filter(e => e.status === 'completed');
      const blocked = stepExecs.filter(e => e.status === 'blocked');
      const skipped = stepExecs.filter(e => e.status === 'skipped');

      // Calculate durations
      const durations = completed
        .filter(e => e.started_at && e.completed_at)
        .map(e => {
          const start = new Date(e.started_at).getTime();
          const end = new Date(e.completed_at).getTime();
          return (end - start) / 60000;
        });

      const avgDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;

      const estimatedDuration = step.estimatedDurationMinutes || 0;
      const variance = estimatedDuration > 0
        ? ((avgDuration - estimatedDuration) / estimatedDuration) * 100
        : 0;

      return {
        stepTemplateId: step.id,
        stepName: step.name,
        templateId,
        stepOrder: index + 1,
        
        totalExecutions: stepExecs.length,
        completedOnTime: completed.length, // Simplified
        completedLate: 0,
        skipped: skipped.length,
        blocked: blocked.length,
        
        avgDurationMinutes: Math.round(avgDuration),
        estimatedDurationMinutes: estimatedDuration,
        durationVariancePercent: Math.round(variance),
        
        commonBlockerTypes: [], // Would need blocker_type tracking
        
        calculatedAt: new Date(),
      };
    });

    return stepMetrics;
  }

  /**
   * Generate learning insights from metrics
   */
  async generateInsights(templateId: string, tenantId: string): Promise<LearningInsight[]> {
    const insights: LearningInsight[] = [];
    
    // Get template metrics
    const metrics = await this.calculateTemplateMetrics({ templateId, tenantId });
    const stepMetrics = await this.calculateStepMetrics(templateId);

    // Check for duration mismatches
    for (const step of stepMetrics) {
      if (Math.abs(step.durationVariancePercent) > 50 && step.totalExecutions >= 3) {
        insights.push({
          id: randomUUID(),
          tenantId,
          templateId,
          stepTemplateId: step.stepTemplateId,
          
          insightType: 'step_duration_mismatch',
          severity: Math.abs(step.durationVariancePercent) > 100 ? 'warning' : 'info',
          
          title: `Duration mismatch: ${step.stepName}`,
          description: `Step "${step.stepName}" takes ${step.avgDurationMinutes}min on average but is estimated at ${step.estimatedDurationMinutes}min (${step.durationVariancePercent}% variance).`,
          
          evidence: {
            metricName: 'durationVariancePercent',
            currentValue: step.durationVariancePercent,
            expectedValue: 0,
            threshold: 50,
            sampleSize: step.totalExecutions,
          },
          
          suggestedAction: `Update estimated duration to ${step.avgDurationMinutes} minutes`,
          suggestedTemplateChanges: [{
            changeType: 'update_duration',
            targetStepId: step.stepTemplateId,
            suggestedValue: step.avgDurationMinutes,
            reasoning: `Based on ${step.totalExecutions} executions`,
            confidenceScore: Math.min(0.95, 0.5 + (step.totalExecutions * 0.05)),
          }],
          
          status: 'new',
          createdAt: new Date(),
        });
      }
    }

    // Check for high skip rate
    for (const step of stepMetrics) {
      const skipRate = step.totalExecutions > 0 ? step.skipped / step.totalExecutions : 0;
      if (skipRate > 0.3 && step.totalExecutions >= 5) {
        insights.push({
          id: randomUUID(),
          tenantId,
          templateId,
          stepTemplateId: step.stepTemplateId,
          
          insightType: 'high_skip_rate',
          severity: skipRate > 0.5 ? 'warning' : 'info',
          
          title: `Often skipped: ${step.stepName}`,
          description: `Step "${step.stepName}" is skipped ${Math.round(skipRate * 100)}% of the time. Consider making it optional or removing it.`,
          
          evidence: {
            metricName: 'skipRate',
            currentValue: skipRate,
            expectedValue: 0.1,
            threshold: 0.3,
            sampleSize: step.totalExecutions,
          },
          
          suggestedAction: 'Review if this step is necessary or should be conditional',
          
          status: 'new',
          createdAt: new Date(),
        });
      }
    }

    // Check for high blocker rate
    if (metrics.blockerRate > 0.3 && metrics.totalRuns >= 5) {
      insights.push({
        id: randomUUID(),
        tenantId,
        templateId,
        
        insightType: 'frequent_blocker',
        severity: metrics.blockerRate > 0.5 ? 'critical' : 'warning',
        
        title: 'High blocker frequency',
        description: `${Math.round(metrics.blockerRate * 100)}% of runs encounter blockers. This indicates systematic issues.`,
        
        evidence: {
          metricName: 'blockerRate',
          currentValue: metrics.blockerRate,
          expectedValue: 0.1,
          threshold: 0.3,
          sampleSize: metrics.totalRuns,
        },
        
        suggestedAction: 'Review common blocker types and add preventive steps or checklists',
        
        status: 'new',
        createdAt: new Date(),
      });
    }

    this.logger.log(`💡 Generated ${insights.length} insights for template ${templateId}`);
    return insights;
  }

  /**
   * Get insights with filtering
   */
  async getInsights(query: GetInsightsQuery): Promise<LearningInsight[]> {
    // For now, generate on-the-fly (in production, would store in DB)
    if (!query.templateId) {
      return [];
    }

    const insights = await this.generateInsights(
      query.templateId,
      query.tenantId || '00000000-0000-0000-0000-000000000001',
    );

    let filtered = insights;
    
    if (query.insightType) {
      filtered = filtered.filter(i => i.insightType === query.insightType);
    }
    if (query.severity) {
      filtered = filtered.filter(i => i.severity === query.severity);
    }
    if (query.status) {
      filtered = filtered.filter(i => i.status === query.status);
    }

    const limit = query.limit || 50;
    const offset = query.offset || 0;
    
    return filtered.slice(offset, offset + limit);
  }

  /**
   * Acknowledge an insight
   */
  async acknowledgeInsight(insightId: string, dto: AcknowledgeInsightDto): Promise<void> {
    // In production, would update stored insight
    this.logger.log(`✅ Insight ${insightId} acknowledged by ${dto.acknowledgedBy}`);
    
    if (dto.applyChanges) {
      this.logger.log(`🔧 Applying suggested changes from insight ${insightId}`);
      // Would apply the template changes here
    }
  }

  /**
   * Get template leaderboard (best performing templates)
   */
  async getTemplateLeaderboard(tenantId: string, limit = 10): Promise<TemplateMetrics[]> {
    const { data: templates } = await this.supabase
      .from('process_templates')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('status', 'active');

    if (!templates || templates.length === 0) return [];

    const metricsPromises = templates.slice(0, limit).map(t => 
      this.calculateTemplateMetrics({ templateId: t.id, tenantId })
    );

    const allMetrics = await Promise.all(metricsPromises);
    
    // Sort by success rate
    return allMetrics
      .filter(m => m.totalRuns > 0)
      .sort((a, b) => b.onTimeCompletionRate - a.onTimeCompletionRate);
  }
}
