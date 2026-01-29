import { useMemo, useCallback } from 'react';
import { OrderTask, RiskDriver, RecoveryOption } from '../App';
import {
  detectTaskRiskStatus,
  identifyRiskDrivers,
  generateRecoveryOptions,
  calculateRiskWindow,
} from '../services/riskManagementService';
import {
  calculateVelocity,
  estimateCompletionTime,
  hasRecentActivity,
  getNextCheckpoint,
} from '../services/progressTrackingService';

/**
 * Hook for task risk management
 * Provides risk status, drivers, and recovery options for a task
 */
export function useTaskRisk(task: OrderTask | null) {
  // Calculate risk status
  const riskStatus = useMemo(() => {
    if (!task) return null;
    return detectTaskRiskStatus(task);
  }, [task]);

  // Identify risk drivers
  const riskDrivers = useMemo(() => {
    if (!task) return [];
    return identifyRiskDrivers(task);
  }, [task]);

  // Generate recovery options
  const recoveryOptions = useMemo(() => {
    if (!task || riskStatus === 'ON_TRACK') return [];
    return generateRecoveryOptions(task);
  }, [task, riskStatus]);

  // Calculate risk window if estimates exist
  const riskWindow = useMemo(() => {
    if (!task || !task.estimatedMinHours || !task.estimatedLikelyHours || !task.estimatedMaxHours || !task.confidenceScore) {
      return null;
    }
    return calculateRiskWindow(
      task.estimatedMinHours,
      task.estimatedLikelyHours,
      task.estimatedMaxHours,
      task.confidenceScore
    );
  }, [task]);

  // Calculate velocity
  const velocity = useMemo(() => {
    if (!task) return null;
    return calculateVelocity(task);
  }, [task]);

  // Estimate completion
  const estimatedCompletion = useMemo(() => {
    if (!task) return null;
    return estimateCompletionTime(task);
  }, [task]);

  // Check recent activity
  const isActive = useMemo(() => {
    if (!task) return false;
    return hasRecentActivity(task, 24);
  }, [task]);

  // Get next checkpoint
  const nextCheckpoint = useMemo(() => {
    if (!task) return null;
    return getNextCheckpoint(task);
  }, [task]);

  // Helper: Is task at risk or worse?
  const needsAttention = useMemo(() => {
    return riskStatus === 'AT_RISK' || riskStatus === 'BLOCKED' || riskStatus === 'DELAYED';
  }, [riskStatus]);

  // Helper: Is task blocked?
  const isBlocked = useMemo(() => {
    return riskStatus === 'BLOCKED';
  }, [riskStatus]);

  // Helper: Get risk severity (for sorting/prioritization)
  const riskSeverity = useMemo(() => {
    if (!riskStatus) return 0;
    const severityMap = {
      'ON_TRACK': 0,
      'AT_RISK': 1,
      'DELAYED': 2,
      'BLOCKED': 3,
    };
    return severityMap[riskStatus] || 0;
  }, [riskStatus]);

  return {
    // Status
    riskStatus,
    isActive,
    needsAttention,
    isBlocked,
    riskSeverity,
    
    // Metrics
    riskWindow,
    velocity,
    estimatedCompletion,
    nextCheckpoint,
    
    // Analysis
    riskDrivers,
    recoveryOptions,
  };
}
