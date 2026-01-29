import { useMemo } from 'react';
import { Order, OrderTask, ForecastSummary, TimelinePhase } from '../App';
import {
  generateForecastSummary,
  calculateTimelinePhases,
  detectTaskRiskStatus,
} from '../services/riskManagementService';

/**
 * Hook for order-level forecasting
 * Provides delivery forecasts, timeline phases, and risk analysis
 */
export function useOrderForecast(order: Order | null, tasks: OrderTask[]) {
  // Generate forecast summary
  const forecastSummary = useMemo(() => {
    if (!tasks || tasks.length === 0) return null;
    return generateForecastSummary(tasks);
  }, [tasks]);

  // Calculate timeline phases
  const timelinePhases = useMemo(() => {
    if (!tasks || tasks.length === 0) return [];
    return calculateTimelinePhases(tasks);
  }, [tasks]);

  // Count tasks by risk status
  const taskCounts = useMemo(() => {
    const counts = {
      total: tasks.length,
      onTrack: 0,
      atRisk: 0,
      blocked: 0,
      delayed: 0,
      done: 0,
    };

    tasks.forEach(task => {
      if (task.status === 'DONE') {
        counts.done++;
        return;
      }

      const riskStatus = detectTaskRiskStatus(task);
      switch (riskStatus) {
        case 'ON_TRACK':
          counts.onTrack++;
          break;
        case 'AT_RISK':
          counts.atRisk++;
          break;
        case 'BLOCKED':
          counts.blocked++;
          break;
        case 'DELAYED':
          counts.delayed++;
          break;
      }
    });

    return counts;
  }, [tasks]);

  // Overall health status
  const healthStatus = useMemo(() => {
    if (taskCounts.blocked > 0) return 'BLOCKED';
    if (taskCounts.delayed > 0) return 'DELAYED';
    if (taskCounts.atRisk > 0) return 'AT_RISK';
    if (taskCounts.done === taskCounts.total) return 'COMPLETED';
    return 'ON_TRACK';
  }, [taskCounts]);

  // Check if client action is needed
  const needsClientAction = useMemo(() => {
    return tasks.some(t => 
      t.ownerType === 'CLIENT' && 
      t.status !== 'DONE' &&
      (t.status === 'IN_PROGRESS' || t.status === 'BLOCKED')
    );
  }, [tasks]);

  // Get all client tasks that need attention
  const clientActionTasks = useMemo(() => {
    return tasks.filter(t => 
      t.ownerType === 'CLIENT' && 
      t.status !== 'DONE'
    );
  }, [tasks]);

  // Calculate progress percentage
  const overallProgress = useMemo(() => {
    if (tasks.length === 0) return 0;
    
    const totalProgress = tasks.reduce((sum, task) => {
      if (task.status === 'DONE') return sum + 100;
      return sum + (task.progressPercent || 0);
    }, 0);
    
    return Math.round(totalProgress / tasks.length);
  }, [tasks]);

  // Days until expected delivery
  const daysUntilDelivery = useMemo(() => {
    if (!forecastSummary) return null;
    
    const now = new Date();
    const deliveryDate = new Date(forecastSummary.expectedDelivery);
    const diffMs = deliveryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }, [forecastSummary]);

  // Risk buffer days (P80 - Expected)
  const riskBufferDays = useMemo(() => {
    if (!forecastSummary) return 0;
    
    const expectedDate = new Date(forecastSummary.expectedDelivery);
    const p80Date = new Date(forecastSummary.p80Delivery);
    const diffMs = p80Date.getTime() - expectedDate.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }, [forecastSummary]);

  // Is delivery at risk?
  const isDeliveryAtRisk = useMemo(() => {
    if (!forecastSummary) return false;
    return forecastSummary.confidenceLevel < 70;
  }, [forecastSummary]);

  return {
    // Forecast
    forecastSummary,
    timelinePhases,
    
    // Counts
    taskCounts,
    overallProgress,
    
    // Status
    healthStatus,
    needsClientAction,
    clientActionTasks,
    isDeliveryAtRisk,
    
    // Dates
    daysUntilDelivery,
    riskBufferDays,
  };
}
