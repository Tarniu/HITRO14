/**
 * Task Accountability Utilities
 * Functions for calculating SLA, deadlines, lateness, and talent reliability scores
 */

import { OrderTask, TalentProfile, TaskAccountabilityStatus, TaskPerformanceRecord } from '../App';

// ============================================
// SLA AND DEADLINE CALCULATIONS
// ============================================

/**
 * Calculate SLA deadline based on task start time and SLA hours
 */
export function calculateSLADeadline(taskStartTime: string, slaHours: number): Date {
  const startDate = new Date(taskStartTime);
  const deadlineDate = new Date(startDate.getTime() + slaHours * 60 * 60 * 1000);
  return deadlineDate;
}

/**
 * Get the effective deadline for a task (min of SLA deadline and hard deadline)
 */
export function getEffectiveDeadline(task: OrderTask): Date | null {
  const deadlines: Date[] = [];
  
  // Check if task has been started
  const taskStartTime = task.actualStart || task.scheduledStart;
  
  // Calculate SLA deadline if SLA hours are set
  if (task.slaHours && taskStartTime) {
    deadlines.push(calculateSLADeadline(taskStartTime, task.slaHours));
  }
  
  // Add hard deadline if set
  if (task.hardDeadline) {
    deadlines.push(new Date(task.hardDeadline));
  }
  
  // Return the earliest deadline (most restrictive)
  return deadlines.length > 0 ? new Date(Math.min(...deadlines.map(d => d.getTime()))) : null;
}

/**
 * Calculate hours until deadline (negative if overdue)
 */
export function getHoursUntilDeadline(task: OrderTask): number | null {
  const deadline = getEffectiveDeadline(task);
  if (!deadline) return null;
  
  const now = new Date();
  const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  return Math.round(hoursRemaining * 10) / 10; // Round to 1 decimal place
}

/**
 * Calculate how many hours late a task was completed
 */
export function calculateLateByHours(task: OrderTask): number {
  if (!task.firstAcceptedAt) return 0;
  
  const deadline = getEffectiveDeadline(task);
  if (!deadline) return 0;
  
  const acceptedAt = new Date(task.firstAcceptedAt);
  const lateBy = (acceptedAt.getTime() - deadline.getTime()) / (1000 * 60 * 60);
  
  return lateBy > 0 ? Math.round(lateBy * 10) / 10 : 0;
}

/**
 * Check if task is currently overdue
 */
export function isTaskOverdue(task: OrderTask): boolean {
  const hoursUntil = getHoursUntilDeadline(task);
  if (hoursUntil === null) return false;
  
  // Task is overdue if deadline has passed and task is not done
  return hoursUntil < 0 && !['DONE_ON_TIME', 'DONE_LATE'].includes(task.accountabilityStatus || task.status);
}

/**
 * Get urgency level based on hours until deadline
 */
export function getTaskUrgency(task: OrderTask): 'critical' | 'urgent' | 'warning' | 'normal' | null {
  const hoursUntil = getHoursUntilDeadline(task);
  if (hoursUntil === null) return null;
  
  if (hoursUntil < 0) return 'critical'; // Overdue
  if (hoursUntil < 2) return 'critical'; // Less than 2 hours
  if (hoursUntil < 8) return 'urgent'; // Less than 8 hours
  if (hoursUntil < 24) return 'warning'; // Less than 24 hours
  return 'normal';
}

// ============================================
// STATUS TRANSITIONS AND VALIDATION
// ============================================

/**
 * Check if task can transition to a new status
 */
export function canTransitionStatus(
  currentStatus: TaskAccountabilityStatus | string,
  newStatus: TaskAccountabilityStatus
): { allowed: boolean; reason?: string } {
  const validTransitions: Record<string, TaskAccountabilityStatus[]> = {
    'NOT_STARTED': ['READY_TO_START', 'BLOCKED'],
    'READY_TO_START': ['IN_PROGRESS', 'BLOCKED'],
    'IN_PROGRESS': ['READY_FOR_REVIEW', 'BLOCKED'],
    'READY_FOR_REVIEW': ['NEEDS_CHANGES', 'DONE_ON_TIME', 'DONE_LATE'],
    'NEEDS_CHANGES': ['IN_PROGRESS', 'BLOCKED'],
    'BLOCKED': ['READY_TO_START', 'IN_PROGRESS'],
    'DONE_ON_TIME': [], // Final state
    'DONE_LATE': [], // Final state
    
    // Legacy status support
    'PLANNED': ['READY_TO_START', 'IN_PROGRESS', 'BLOCKED'],
    'DELAYED': ['IN_PROGRESS', 'BLOCKED'],
    'DONE': [], // Already done
  };
  
  const allowed = validTransitions[currentStatus]?.includes(newStatus) || false;
  
  return {
    allowed,
    reason: allowed ? undefined : `Cannot transition from ${currentStatus} to ${newStatus}`,
  };
}

/**
 * Determine if task should be marked as DONE_ON_TIME or DONE_LATE
 */
export function getDoneStatus(task: OrderTask): 'DONE_ON_TIME' | 'DONE_LATE' {
  const lateByHours = calculateLateByHours(task);
  return lateByHours > 0 ? 'DONE_LATE' : 'DONE_ON_TIME';
}

// ============================================
// RELIABILITY SCORE CALCULATIONS
// ============================================

/**
 * Calculate reliability score for a talent (0-100)
 * 70% weight on timeliness, 30% weight on ratings
 */
export function calculateReliabilityScore(talent: TalentProfile): number {
  const tasksTotal = talent.tasksTotal || 0;
  if (tasksTotal === 0) return 75; // Default score for new talents
  
  const tasksDoneOnTime = talent.tasksDoneOnTime || 0;
  const avgClientRating = talent.avgClientRating || 3;
  const avgAdminRating = talent.avgAdminRating || 3;
  
  // Timeliness score (0-100)
  const timelinessScore = (tasksDoneOnTime / tasksTotal) * 100;
  
  // Rating score (0-100) - average of client and admin ratings, scaled to 100
  const ratingScore = ((avgClientRating + avgAdminRating) / 2 / 5) * 100;
  
  // Weighted average: 70% timeliness, 30% ratings
  const reliabilityScore = timelinessScore * 0.7 + ratingScore * 0.3;
  
  return Math.round(reliabilityScore * 10) / 10;
}

/**
 * Get reliability badge based on score
 */
export function getReliabilityBadge(score: number): {
  label: string;
  color: string;
  bgColor: string;
} {
  if (score >= 90) {
    return { label: 'Excellent', color: 'text-green-700', bgColor: 'bg-green-100' };
  } else if (score >= 80) {
    return { label: 'Reliable', color: 'text-blue-700', bgColor: 'bg-blue-100' };
  } else if (score >= 70) {
    return { label: 'Good', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
  } else if (score >= 60) {
    return { label: 'Fair', color: 'text-orange-700', bgColor: 'bg-orange-100' };
  } else {
    return { label: 'At Risk', color: 'text-red-700', bgColor: 'bg-red-100' };
  }
}

/**
 * Calculate performance metrics from performance history
 */
export function calculatePerformanceMetrics(performanceHistory: TaskPerformanceRecord[]): {
  tasksTotal: number;
  tasksDoneOnTime: number;
  tasksDoneLate: number;
  avgLatenessHours: number;
  avgClientRating: number;
  avgAdminRating: number;
} {
  const tasksTotal = performanceHistory.length;
  const tasksDoneOnTime = performanceHistory.filter(r => r.wasOnTime).length;
  const tasksDoneLate = tasksTotal - tasksDoneOnTime;
  
  const lateRecords = performanceHistory.filter(r => !r.wasOnTime && r.lateByHours);
  const avgLatenessHours = lateRecords.length > 0
    ? lateRecords.reduce((sum, r) => sum + (r.lateByHours || 0), 0) / lateRecords.length
    : 0;
  
  const clientRatings = performanceHistory.filter(r => r.clientRating).map(r => r.clientRating!);
  const avgClientRating = clientRatings.length > 0
    ? clientRatings.reduce((sum, r) => sum + r, 0) / clientRatings.length
    : 0;
  
  const adminRatings = performanceHistory.filter(r => r.adminRating).map(r => r.adminRating!);
  const avgAdminRating = adminRatings.length > 0
    ? adminRatings.reduce((sum, r) => sum + r, 0) / adminRatings.length
    : 0;
  
  return {
    tasksTotal,
    tasksDoneOnTime,
    tasksDoneLate,
    avgLatenessHours: Math.round(avgLatenessHours * 10) / 10,
    avgClientRating: Math.round(avgClientRating * 10) / 10,
    avgAdminRating: Math.round(avgAdminRating * 10) / 10,
  };
}

// ============================================
// RISK ASSESSMENT
// ============================================

/**
 * Assess talent risk level based on recent performance
 */
export function assessTalentRisk(talent: TalentProfile): {
  riskLevel: 'low' | 'medium' | 'high';
  flags: string[];
} {
  const flags: string[] = [];
  const reliabilityScore = talent.reliabilityScore || calculateReliabilityScore(talent);
  
  // Check reliability score
  if (reliabilityScore < 60) {
    flags.push('Low reliability score');
  }
  
  // Check recent lateness
  const tasksTotal = talent.tasksTotal || 0;
  const tasksDoneLate = talent.tasksDoneLate || 0;
  if (tasksTotal >= 5 && tasksDoneLate / tasksTotal > 0.3) {
    flags.push('Often late (>30% of tasks)');
  }
  
  // Check average lateness
  if ((talent.avgLatenessHours || 0) > 24) {
    flags.push('High average lateness (>24h)');
  }
  
  // Check ratings
  const avgRating = ((talent.avgClientRating || 3) + (talent.avgAdminRating || 3)) / 2;
  if (avgRating < 3) {
    flags.push('Low ratings (<3/5)');
  }
  
  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (flags.length >= 3) {
    riskLevel = 'high';
  } else if (flags.length >= 1) {
    riskLevel = 'medium';
  }
  
  return { riskLevel, flags };
}

/**
 * Check if task should be escalated
 */
export function shouldEscalateTask(task: OrderTask): {
  shouldEscalate: boolean;
  reason?: string;
} {
  // Already escalated
  if (task.isEscalated) {
    return { shouldEscalate: false };
  }
  
  // Task is overdue
  if (isTaskOverdue(task)) {
    const hoursOverdue = Math.abs(getHoursUntilDeadline(task) || 0);
    if (hoursOverdue > 4) {
      return { shouldEscalate: true, reason: `Task is ${hoursOverdue.toFixed(1)}h overdue` };
    }
  }
  
  // Task blocked for too long
  if (task.accountabilityStatus === 'BLOCKED' && task.lastStatusChangeAt) {
    const hoursBlocked = (new Date().getTime() - new Date(task.lastStatusChangeAt).getTime()) / (1000 * 60 * 60);
    if (hoursBlocked > 24) {
      return { shouldEscalate: true, reason: `Task blocked for ${hoursBlocked.toFixed(1)}h` };
    }
  }
  
  // Too many review cycles
  if ((task.currentReviewCycle || 0) > 3) {
    return { shouldEscalate: true, reason: `Multiple revision cycles (${task.currentReviewCycle})` };
  }
  
  return { shouldEscalate: false };
}

// ============================================
// FORMATTING HELPERS
// ============================================

/**
 * Format deadline display text
 */
export function formatDeadlineDisplay(task: OrderTask): string {
  const hoursUntil = getHoursUntilDeadline(task);
  if (hoursUntil === null) return 'No deadline set';
  
  if (hoursUntil < 0) {
    const hoursOverdue = Math.abs(hoursUntil);
    if (hoursOverdue < 24) {
      return `${hoursOverdue.toFixed(1)}h overdue`;
    } else {
      const daysOverdue = Math.floor(hoursOverdue / 24);
      return `${daysOverdue}d overdue`;
    }
  }
  
  if (hoursUntil < 24) {
    return `${hoursUntil.toFixed(1)}h remaining`;
  } else {
    const daysRemaining = Math.floor(hoursUntil / 24);
    const hoursRemaining = Math.floor(hoursUntil % 24);
    return `${daysRemaining}d ${hoursRemaining}h remaining`;
  }
}

/**
 * Get status display info
 */
export function getStatusDisplayInfo(status: TaskAccountabilityStatus | string): {
  label: string;
  color: string;
  bgColor: string;
} {
  const statusMap: Record<string, { label: string; color: string; bgColor: string }> = {
    'NOT_STARTED': { label: 'Not Started', color: 'text-gray-700', bgColor: 'bg-gray-100' },
    'READY_TO_START': { label: 'Ready to Start', color: 'text-blue-700', bgColor: 'bg-blue-100' },
    'IN_PROGRESS': { label: 'In Progress', color: 'text-purple-700', bgColor: 'bg-purple-100' },
    'READY_FOR_REVIEW': { label: 'Ready for Review', color: 'text-indigo-700', bgColor: 'bg-indigo-100' },
    'NEEDS_CHANGES': { label: 'Needs Changes', color: 'text-orange-700', bgColor: 'bg-orange-100' },
    'DONE_ON_TIME': { label: 'Done (On Time)', color: 'text-green-700', bgColor: 'bg-green-100' },
    'DONE_LATE': { label: 'Done (Late)', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
    'BLOCKED': { label: 'Blocked', color: 'text-red-700', bgColor: 'bg-red-100' },
    
    // Legacy statuses
    'PLANNED': { label: 'Planned', color: 'text-gray-700', bgColor: 'bg-gray-100' },
    'DONE': { label: 'Done', color: 'text-green-700', bgColor: 'bg-green-100' },
    'DELAYED': { label: 'Delayed', color: 'text-red-700', bgColor: 'bg-red-100' },
  };
  
  return statusMap[status] || { label: status, color: 'text-gray-700', bgColor: 'bg-gray-100' };
}
