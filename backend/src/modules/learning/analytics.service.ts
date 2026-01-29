import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import {
  TenantDashboard,
  TemplateRankItem,
  TrendData,
  AnalyticsQuery,
} from './learning.types';
import { SOPLearningService } from './sop-learning.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly sopLearning: SOPLearningService,
  ) {}

  /**
   * Get tenant dashboard data
   */
  async getTenantDashboard(query: AnalyticsQuery): Promise<TenantDashboard> {
    const periodDays = query.periodDays || 30;
    const periodStart = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
    const periodEnd = new Date();

    // Get runs for this tenant
    const { data: runs } = await this.supabase
      .from('process_runs')
      .select('*')
      .eq('tenant_id', query.tenantId)
      .gte('created_at', periodStart.toISOString());

    const allRuns = runs || [];
    const activeRuns = allRuns.filter(r => r.status === 'in_progress');
    const completedRuns = allRuns.filter(r => r.status === 'completed');

    // Calculate avg completion time
    const completionTimes = completedRuns
      .filter(r => r.started_at && r.completed_at)
      .map(r => {
        const start = new Date(r.started_at).getTime();
        const end = new Date(r.completed_at).getTime();
        return (end - start) / 60000;
      });

    const avgCompletionTime = completionTimes.length > 0
      ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length
      : 0;

    // Get blocker rate
    const runIds = allRuns.map(r => r.id);
    let blockedRunCount = 0;
    
    if (runIds.length > 0) {
      const { data: blockedSteps } = await this.supabase
        .from('step_executions')
        .select('run_id')
        .in('run_id', runIds)
        .eq('status', 'blocked');
      
      blockedRunCount = new Set((blockedSteps || []).map(s => s.run_id)).size;
    }

    const blockerRate = allRuns.length > 0 ? blockedRunCount / allRuns.length : 0;
    const onTimeRate = allRuns.length > 0 ? completedRuns.length / allRuns.length : 0;

    // Get top templates
    const topTemplates = await this.getTopTemplates(query.tenantId, 5);

    // Get run trend (daily)
    const runTrend = this.calculateDailyTrend(allRuns, periodDays);

    // Get insights count
    const insights = await this.sopLearning.getInsights({ tenantId: query.tenantId });
    const criticalInsights = insights.filter(i => i.severity === 'critical').length;

    const dashboard: TenantDashboard = {
      tenantId: query.tenantId,
      period: {
        start: periodStart,
        end: periodEnd,
      },
      
      activeRuns: activeRuns.length,
      completedRunsThisPeriod: completedRuns.length,
      avgCompletionTimeMinutes: Math.round(avgCompletionTime),
      
      onTimeRate: Math.round(onTimeRate * 100) / 100,
      blockerRate: Math.round(blockerRate * 100) / 100,
      
      topTemplates,
      runTrend,
      
      activeInsights: insights.length,
      criticalInsights,
    };

    this.logger.log(`📈 Dashboard generated for tenant ${query.tenantId}: ${completedRuns.length} completed runs`);
    return dashboard;
  }

  /**
   * Get top performing templates for a tenant
   */
  private async getTopTemplates(tenantId: string, limit: number): Promise<TemplateRankItem[]> {
    const { data: templates } = await this.supabase
      .from('process_templates')
      .select('id, name')
      .eq('tenant_id', tenantId)
      .eq('status', 'active')
      .limit(limit * 2); // Get extra to filter

    if (!templates || templates.length === 0) return [];

    const rankings: TemplateRankItem[] = [];

    for (const template of templates) {
      const { data: runs } = await this.supabase
        .from('process_runs')
        .select('*')
        .eq('template_id', template.id);

      const allRuns = runs || [];
      const completed = allRuns.filter(r => r.status === 'completed');
      
      if (allRuns.length === 0) continue;

      const durations = completed
        .filter(r => r.started_at && r.completed_at)
        .map(r => {
          const start = new Date(r.started_at).getTime();
          const end = new Date(r.completed_at).getTime();
          return (end - start) / 60000;
        });

      const avgDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;

      rankings.push({
        templateId: template.id,
        templateName: template.name,
        runsCompleted: completed.length,
        successRate: completed.length / allRuns.length,
        avgDurationMinutes: Math.round(avgDuration),
      });
    }

    return rankings
      .sort((a, b) => b.runsCompleted - a.runsCompleted)
      .slice(0, limit);
  }

  /**
   * Calculate daily trend data
   */
  private calculateDailyTrend(runs: any[], periodDays: number): TrendData[] {
    const trend: TrendData[] = [];
    const now = new Date();

    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayRuns = runs.filter(r => {
        const runDate = new Date(r.created_at).toISOString().split('T')[0];
        return runDate === dateStr;
      });

      trend.push({
        date: dateStr,
        value: dayRuns.length,
      });
    }

    return trend;
  }

  /**
   * Get comparison between two periods
   */
  async getPeriodComparison(tenantId: string, periodDays = 30): Promise<{
    current: { runs: number; completed: number; avgTime: number };
    previous: { runs: number; completed: number; avgTime: number };
    change: { runs: number; completed: number; avgTime: number };
  }> {
    const now = Date.now();
    const currentStart = new Date(now - periodDays * 24 * 60 * 60 * 1000);
    const previousStart = new Date(now - periodDays * 2 * 24 * 60 * 60 * 1000);
    const previousEnd = currentStart;

    // Current period
    const { data: currentRuns } = await this.supabase
      .from('process_runs')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('created_at', currentStart.toISOString());

    // Previous period
    const { data: previousRuns } = await this.supabase
      .from('process_runs')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('created_at', previousStart.toISOString())
      .lt('created_at', previousEnd.toISOString());

    const calcMetrics = (runs: any[]) => {
      const completed = runs.filter(r => r.status === 'completed');
      const times = completed
        .filter(r => r.started_at && r.completed_at)
        .map(r => {
          const start = new Date(r.started_at).getTime();
          const end = new Date(r.completed_at).getTime();
          return (end - start) / 60000;
        });
      
      return {
        runs: runs.length,
        completed: completed.length,
        avgTime: times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0,
      };
    };

    const current = calcMetrics(currentRuns || []);
    const previous = calcMetrics(previousRuns || []);

    const calcChange = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      current,
      previous,
      change: {
        runs: calcChange(current.runs, previous.runs),
        completed: calcChange(current.completed, previous.completed),
        avgTime: calcChange(current.avgTime, previous.avgTime),
      },
    };
  }

  /**
   * Get event stream stats
   */
  async getEventStats(tenantId: string, periodDays = 7): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsPerDay: TrendData[];
  }> {
    const periodStart = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);

    const { data: events } = await this.supabase
      .from('events')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('created_at', periodStart.toISOString())
      .order('created_at', { ascending: false });

    const allEvents = events || [];

    // Count by type
    const eventsByType: Record<string, number> = {};
    for (const event of allEvents) {
      eventsByType[event.event_type] = (eventsByType[event.event_type] || 0) + 1;
    }

    // Daily trend
    const eventsPerDay = this.calculateDailyTrend(
      allEvents.map(e => ({ created_at: e.created_at })),
      periodDays,
    );

    return {
      totalEvents: allEvents.length,
      eventsByType,
      eventsPerDay,
    };
  }
}
