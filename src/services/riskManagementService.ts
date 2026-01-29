import { OrderTask, TaskRiskStatus, RiskDriver, RecoveryOption, ForecastSummary, TimelinePhase } from '../App';

/**
 * RISK MANAGEMENT SERVICE
 * 
 * Handles uncertainty-aware scheduling, risk detection, and forecasting
 * for HITRO's project management system.
 * 
 * Key features:
 * - PERT-style estimation (min/likely/max)
 * - Automatic risk detection (AT_RISK, BLOCKED, DELAYED)
 * - Reforecasting based on progress
 * - Recovery options generation
 */

// ============================================
// ESTIMATION & FORECASTING
// ============================================

/**
 * Calculate expected duration using PERT formula
 * Expected = (Min + 4*Likely + Max) / 6
 */
export function calculateExpectedDuration(
  minHours: number,
  likelyHours: number,
  maxHours: number
): number {
  return (minHours + 4 * likelyHours + maxHours) / 6;
}

/**
 * Calculate P80 (80% confidence) duration
 * Simplified: use max hours weighted by confidence
 */
export function calculateP80Duration(
  minHours: number,
  likelyHours: number,
  maxHours: number,
  confidenceScore: number // 0-100
): number {
  const expected = calculateExpectedDuration(minHours, likelyHours, maxHours);
  const confidence = confidenceScore / 100;
  
  // Low confidence = closer to max
  // High confidence = closer to expected
  return expected + (maxHours - expected) * (1 - confidence);
}

/**
 * Calculate risk window (range between expected and P80)
 */
export function calculateRiskWindow(
  minHours: number,
  likelyHours: number,
  maxHours: number,
  confidenceScore: number
): { expected: number; p80: number; riskWindow: number } {
  const expected = calculateExpectedDuration(minHours, likelyHours, maxHours);
  const p80 = calculateP80Duration(minHours, likelyHours, maxHours, confidenceScore);
  
  return {
    expected,
    p80,
    riskWindow: p80 - expected,
  };
}

// ============================================
// RISK DETECTION
// ============================================

/**
 * Detect risk status for a task based on progress and timeline
 */
export function detectTaskRiskStatus(task: OrderTask): TaskRiskStatus {
  // 1. Check if blocked
  if (task.blockedReason) {
    return 'BLOCKED';
  }
  
  // 2. Check if delayed (past deadline)
  if (task.scheduledEnd && new Date(task.scheduledEnd) < new Date()) {
    if (task.status !== 'DONE') {
      return 'DELAYED';
    }
  }
  
  // 3. Check if at risk based on progress
  if (task.status === 'IN_PROGRESS' && task.startedAt) {
    const now = new Date();
    const startedAt = new Date(task.startedAt);
    const scheduledEnd = task.scheduledEnd ? new Date(task.scheduledEnd) : null;
    
    if (!scheduledEnd) {
      return 'ON_TRACK'; // Can't assess without deadline
    }
    
    // Calculate time elapsed and total duration
    const totalDuration = scheduledEnd.getTime() - startedAt.getTime();
    const elapsed = now.getTime() - startedAt.getTime();
    const percentTimeElapsed = (elapsed / totalDuration) * 100;
    
    const progressPercent = task.progressPercent || 0;
    
    // AT_RISK if: 60% time elapsed but < 30% progress
    if (percentTimeElapsed > 60 && progressPercent < 30) {
      return 'AT_RISK';
    }
    
    // AT_RISK if: 80% time elapsed but < 50% progress
    if (percentTimeElapsed > 80 && progressPercent < 50) {
      return 'AT_RISK';
    }
    
    // Check missed checkpoints
    if (task.checkpoints) {
      const now = new Date();
      for (const checkpoint of task.checkpoints) {
        if (checkpoint.dueAt && !checkpoint.reachedAt) {
          const dueAt = new Date(checkpoint.dueAt);
          if (dueAt < now) {
            return 'AT_RISK'; // Missed checkpoint
          }
        }
      }
    }
    
    // Check for lack of activity
    if (task.lastProgressAt) {
      const lastProgress = new Date(task.lastProgressAt);
      const hoursSinceLastProgress = (now.getTime() - lastProgress.getTime()) / (1000 * 60 * 60);
      
      // If no activity for 24 hours on weekdays
      const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
      if (isWeekday && hoursSinceLastProgress > 24) {
        return 'AT_RISK';
      }
    }
  }
  
  return 'ON_TRACK';
}

/**
 * Check if a task has any active blockers
 */
export function hasActiveBlockers(task: OrderTask): boolean {
  return !!task.blockedReason && !task.unblockedAt;
}

/**
 * Calculate hours since last activity
 */
export function hoursSinceLastActivity(task: OrderTask): number | null {
  if (!task.lastProgressAt) return null;
  
  const now = new Date();
  const lastProgress = new Date(task.lastProgressAt);
  return (now.getTime() - lastProgress.getTime()) / (1000 * 60 * 60);
}

// ============================================
// RISK DRIVERS IDENTIFICATION
// ============================================

/**
 * Identify risk drivers for a task
 */
export function identifyRiskDrivers(task: OrderTask): RiskDriver[] {
  const drivers: RiskDriver[] = [];
  
  // Client delay
  if (task.blockedReason === 'AWAITING_CLIENT_FEEDBACK' || 
      task.blockedReason === 'AWAITING_DECISION') {
    drivers.push({
      id: `driver_${task.id}_client`,
      type: 'CLIENT_DELAY',
      taskId: task.id,
      description: `Task blocked: ${task.blockedReason.replace('AWAITING_', '').replace('_', ' ').toLowerCase()}`,
      impact: 'HIGH',
      createdAt: task.blockedAt || new Date().toISOString(),
    });
  }
  
  // Asset missing
  if (task.blockedReason === 'AWAITING_ASSETS') {
    drivers.push({
      id: `driver_${task.id}_assets`,
      type: 'ASSET_MISSING',
      taskId: task.id,
      description: 'Waiting for required assets or materials',
      impact: 'HIGH',
      createdAt: task.blockedAt || new Date().toISOString(),
    });
  }
  
  // Low confidence / talent uncertainty
  if (task.confidenceScore && task.confidenceScore < 50) {
    drivers.push({
      id: `driver_${task.id}_uncertainty`,
      type: 'TALENT_UNCERTAINTY',
      taskId: task.id,
      description: `Low confidence in estimate (${task.confidenceScore}%)`,
      impact: 'MEDIUM',
      createdAt: new Date().toISOString(),
    });
  }
  
  // High complexity
  if (task.complexityTags && task.complexityTags.includes('high-creative')) {
    drivers.push({
      id: `driver_${task.id}_complexity`,
      type: 'TECHNICAL_CHALLENGE',
      taskId: task.id,
      description: 'High creative/technical complexity',
      impact: 'MEDIUM',
      createdAt: new Date().toISOString(),
    });
  }
  
  return drivers;
}

/**
 * Aggregate risk drivers for all tasks in an order
 */
export function aggregateRiskDrivers(tasks: OrderTask[]): RiskDriver[] {
  const allDrivers: RiskDriver[] = [];
  
  for (const task of tasks) {
    const taskDrivers = identifyRiskDrivers(task);
    allDrivers.push(...taskDrivers);
  }
  
  // Deduplicate by type and description
  const uniqueDrivers = allDrivers.filter((driver, index, self) =>
    index === self.findIndex((d) => 
      d.type === driver.type && d.description === driver.description
    )
  );
  
  return uniqueDrivers;
}

// ============================================
// REFORECASTING
// ============================================

/**
 * Reforecast task end date based on current progress
 */
export function reforecastTaskEnd(task: OrderTask): string | null {
  if (!task.startedAt || task.status === 'DONE') {
    return task.scheduledEnd;
  }
  
  const now = new Date();
  const startedAt = new Date(task.startedAt);
  const progressPercent = task.progressPercent || 0;
  
  if (progressPercent === 0) {
    return task.scheduledEnd; // Can't forecast without progress
  }
  
  // Calculate velocity
  const elapsedMs = now.getTime() - startedAt.getTime();
  const velocityPerPercent = elapsedMs / progressPercent;
  
  // Project remaining time
  const remainingPercent = 100 - progressPercent;
  const estimatedRemainingMs = velocityPerPercent * remainingPercent;
  
  const forecastedEnd = new Date(now.getTime() + estimatedRemainingMs);
  return forecastedEnd.toISOString();
}

/**
 * Reforecast entire order delivery based on task statuses
 */
export function reforecastOrderDelivery(tasks: OrderTask[]): {
  expectedDelivery: string;
  p80Delivery: string;
  confidenceLevel: number;
} {
  // Find the last task in the dependency chain
  const sortedTasks = [...tasks].sort((a, b) => {
    const aEnd = a.forecastedEndAt || a.scheduledEnd;
    const bEnd = b.forecastedEndAt || b.scheduledEnd;
    return new Date(bEnd).getTime() - new Date(aEnd).getTime();
  });
  
  const lastTask = sortedTasks[0];
  
  if (!lastTask) {
    return {
      expectedDelivery: new Date().toISOString(),
      p80Delivery: new Date().toISOString(),
      confidenceLevel: 0,
    };
  }
  
  // Calculate confidence based on task statuses
  const completedCount = tasks.filter(t => t.status === 'DONE').length;
  const totalCount = tasks.length;
  const atRiskCount = tasks.filter(t => t.riskStatus === 'AT_RISK').length;
  const blockedCount = tasks.filter(t => t.riskStatus === 'BLOCKED').length;
  
  let confidenceLevel = (completedCount / totalCount) * 100;
  confidenceLevel -= atRiskCount * 5; // -5% per at-risk task
  confidenceLevel -= blockedCount * 10; // -10% per blocked task
  confidenceLevel = Math.max(0, Math.min(100, confidenceLevel));
  
  const expectedDelivery = lastTask.forecastedEndAt || lastTask.scheduledEnd;
  
  // Add buffer for P80
  const expectedDate = new Date(expectedDelivery);
  const bufferDays = Math.ceil((100 - confidenceLevel) / 10); // 1 day per 10% uncertainty
  const p80Date = new Date(expectedDate);
  p80Date.setDate(p80Date.getDate() + bufferDays);
  
  return {
    expectedDelivery,
    p80Delivery: p80Date.toISOString(),
    confidenceLevel,
  };
}

// ============================================
// FORECAST SUMMARY GENERATION
// ============================================

/**
 * Generate complete forecast summary for an order
 */
export function generateForecastSummary(tasks: OrderTask[]): ForecastSummary {
  const forecast = reforecastOrderDelivery(tasks);
  const riskDrivers = aggregateRiskDrivers(tasks);
  
  const atRiskTaskCount = tasks.filter(t => t.riskStatus === 'AT_RISK').length;
  const blockedTaskCount = tasks.filter(t => t.riskStatus === 'BLOCKED').length;
  const delayedTaskCount = tasks.filter(t => t.riskStatus === 'DELAYED').length;
  
  return {
    expectedDelivery: forecast.expectedDelivery,
    p80Delivery: forecast.p80Delivery,
    confidenceLevel: forecast.confidenceLevel,
    riskDrivers,
    atRiskTaskCount,
    blockedTaskCount,
    delayedTaskCount,
    lastUpdatedAt: new Date().toISOString(),
  };
}

// ============================================
// TIMELINE PHASES
// ============================================

/**
 * Calculate timeline phases for order
 */
export function calculateTimelinePhases(tasks: OrderTask[]): TimelinePhase[] {
  const phases: TimelinePhase[] = [
    {
      name: 'PREPRODUCTION',
      status: 'NOT_STARTED',
      progress: 0,
    },
    {
      name: 'PRODUCTION',
      status: 'NOT_STARTED',
      progress: 0,
    },
    {
      name: 'POST',
      status: 'NOT_STARTED',
      progress: 0,
    },
    {
      name: 'DELIVERY',
      status: 'NOT_STARTED',
      progress: 0,
    },
  ];
  
  // Categorize tasks by phase
  const preproTasks = tasks.filter(t => t.type === 'preproduction' || t.type === 'review');
  const productionTasks = tasks.filter(t => t.type === 'shoot' || t.type === 'photo');
  const postTasks = tasks.filter(t => t.type === 'edit' || t.type === 'color' || t.type === 'sound' || t.type === 'motion');
  const deliveryTasks = tasks.filter(t => t.type === 'export');
  
  // Calculate phase status and progress
  const calculatePhaseStatus = (phaseTasks: OrderTask[]): TimelinePhase['status'] => {
    if (phaseTasks.length === 0) return 'NOT_STARTED';
    
    const hasBlocked = phaseTasks.some(t => t.riskStatus === 'BLOCKED');
    const hasAtRisk = phaseTasks.some(t => t.riskStatus === 'AT_RISK');
    const allDone = phaseTasks.every(t => t.status === 'DONE');
    const someDone = phaseTasks.some(t => t.status === 'DONE');
    const someInProgress = phaseTasks.some(t => t.status === 'IN_PROGRESS');
    
    if (hasBlocked) return 'BLOCKED';
    if (hasAtRisk) return 'AT_RISK';
    if (allDone) return 'COMPLETED';
    if (someInProgress || someDone) return 'IN_PROGRESS';
    return 'NOT_STARTED';
  };
  
  const calculatePhaseProgress = (phaseTasks: OrderTask[]): number => {
    if (phaseTasks.length === 0) return 0;
    
    const totalProgress = phaseTasks.reduce((sum, t) => {
      if (t.status === 'DONE') return sum + 100;
      return sum + (t.progressPercent || 0);
    }, 0);
    
    return Math.round(totalProgress / phaseTasks.length);
  };
  
  // Update phases
  phases[0].status = calculatePhaseStatus(preproTasks);
  phases[0].progress = calculatePhaseProgress(preproTasks);
  if (preproTasks.length > 0) {
    phases[0].startDate = preproTasks[0]?.scheduledStart;
    phases[0].endDate = preproTasks[preproTasks.length - 1]?.scheduledEnd;
  }
  
  phases[1].status = calculatePhaseStatus(productionTasks);
  phases[1].progress = calculatePhaseProgress(productionTasks);
  if (productionTasks.length > 0) {
    phases[1].startDate = productionTasks[0]?.scheduledStart;
    phases[1].endDate = productionTasks[productionTasks.length - 1]?.scheduledEnd;
  }
  
  phases[2].status = calculatePhaseStatus(postTasks);
  phases[2].progress = calculatePhaseProgress(postTasks);
  if (postTasks.length > 0) {
    phases[2].startDate = postTasks[0]?.scheduledStart;
    phases[2].endDate = postTasks[postTasks.length - 1]?.scheduledEnd;
  }
  
  phases[3].status = calculatePhaseStatus(deliveryTasks);
  phases[3].progress = calculatePhaseProgress(deliveryTasks);
  if (deliveryTasks.length > 0) {
    phases[3].startDate = deliveryTasks[0]?.scheduledStart;
    phases[3].endDate = deliveryTasks[deliveryTasks.length - 1]?.scheduledEnd;
  }
  
  return phases;
}

// ============================================
// RECOVERY OPTIONS
// ============================================

/**
 * Generate recovery options for at-risk tasks
 */
export function generateRecoveryOptions(task: OrderTask): RecoveryOption[] {
  const options: RecoveryOption[] = [];
  
  // Option 1: Reduce scope
  if (task.complexityTags?.includes('high-creative')) {
    options.push({
      id: `recovery_${task.id}_reduce_scope`,
      type: 'REDUCE_SCOPE',
      title: 'Reduce scope',
      description: 'Simplify requirements or reduce number of revision rounds',
      estimatedTimeReduction: 8,
      feasibility: 'HIGH',
    });
  }
  
  // Option 2: Add mentor/senior support
  if (task.skillRequirementLevel && task.skillRequirementLevel >= 4) {
    options.push({
      id: `recovery_${task.id}_add_mentor`,
      type: 'ADD_MENTOR',
      title: 'Add senior support',
      description: 'Pair with senior talent for mentoring and guidance',
      estimatedCost: 500,
      estimatedTimeReduction: 4,
      feasibility: 'MEDIUM',
    });
  }
  
  // Option 3: Add another talent
  if (task.type === 'edit' || task.type === 'color' || task.type === 'sound') {
    options.push({
      id: `recovery_${task.id}_add_talent`,
      type: 'ADD_TALENT',
      title: 'Add additional talent',
      description: 'Bring in another specialist to share the workload',
      estimatedCost: 1000,
      estimatedTimeReduction: 12,
      feasibility: 'LOW',
    });
  }
  
  // Option 4: Extend deadline
  options.push({
    id: `recovery_${task.id}_extend_deadline`,
    type: 'EXTEND_DEADLINE',
    title: 'Extend deadline',
    description: 'Push deadline by 2-3 days to allow proper completion',
    estimatedTimeReduction: 48,
    feasibility: 'HIGH',
  });
  
  return options;
}

/**
 * Generate client-facing recovery options (simplified)
 */
export function generateClientRecoveryOptions(task: OrderTask): RecoveryOption[] {
  const options: RecoveryOption[] = [];
  
  // Option 1: Wait (no cost)
  options.push({
    id: `client_recovery_${task.id}_wait`,
    type: 'EXTEND_DEADLINE',
    title: 'Wait for completion',
    description: 'No changes - delivery will be delayed by 2-3 days',
    estimatedCost: 0,
    feasibility: 'HIGH',
  });
  
  // Option 2: Rush mode (additional cost)
  options.push({
    id: `client_recovery_${task.id}_rush`,
    type: 'UPGRADE_RUSH',
    title: 'Rush mode',
    description: 'Add resources to meet original deadline (+30% cost)',
    estimatedCost: 500,
    feasibility: 'MEDIUM',
  });
  
  return options;
}

// ============================================
// ESTIMATE ACCURACY TRACKING
// ============================================

/**
 * Calculate estimate accuracy when task is completed
 */
export function calculateEstimateAccuracy(task: OrderTask): number | null {
  if (!task.actualDurationHours || !task.estimatedLikelyHours) {
    return null;
  }
  
  const actual = task.actualDurationHours;
  const estimated = task.estimatedLikelyHours;
  
  // Calculate percentage difference
  const difference = Math.abs(actual - estimated);
  const percentDiff = (difference / estimated) * 100;
  
  // Accuracy = 100% - percentDiff (capped at 0-100)
  const accuracy = Math.max(0, Math.min(100, 100 - percentDiff));
  
  return accuracy;
}

/**
 * Learn from completed tasks to improve future estimates
 * Returns suggested adjustment factor for similar tasks
 */
export function learnFromCompletedTasks(
  completedTasks: OrderTask[],
  taskType: string,
  complexityTags?: string[]
): {
  averageAccuracy: number;
  suggestedAdjustmentFactor: number;
  recommendedConfidence: number;
} {
  // Filter similar tasks
  const similarTasks = completedTasks.filter(t => 
    t.type === taskType &&
    t.estimateAccuracy !== undefined &&
    t.actualDurationHours !== undefined
  );
  
  if (similarTasks.length === 0) {
    return {
      averageAccuracy: 50,
      suggestedAdjustmentFactor: 1.0,
      recommendedConfidence: 50,
    };
  }
  
  // Calculate average accuracy
  const avgAccuracy = similarTasks.reduce((sum, t) => sum + (t.estimateAccuracy || 0), 0) / similarTasks.length;
  
  // Calculate average ratio of actual to estimated
  const ratios = similarTasks
    .filter(t => t.estimatedLikelyHours && t.actualDurationHours)
    .map(t => (t.actualDurationHours! / t.estimatedLikelyHours!));
  
  const avgRatio = ratios.reduce((sum, r) => sum + r, 0) / ratios.length;
  
  // Recommended confidence based on consistency
  const variance = ratios.reduce((sum, r) => sum + Math.pow(r - avgRatio, 2), 0) / ratios.length;
  const stdDev = Math.sqrt(variance);
  const confidenceScore = Math.max(0, Math.min(100, 100 - (stdDev * 100)));
  
  return {
    averageAccuracy: avgAccuracy,
    suggestedAdjustmentFactor: avgRatio,
    recommendedConfidence: confidenceScore,
  };
}
