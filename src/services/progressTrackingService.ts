import { OrderTask, TaskCheckpoint, TaskTimeLog } from '../App';

/**
 * PROGRESS TRACKING SERVICE
 * 
 * Handles task progress updates, time logging, and checkpoint tracking
 */

// ============================================
// TIME LOGGING
// ============================================

/**
 * Start a new time log entry
 */
export function startTimeLog(
  taskId: string,
  userId: string,
  userName: string
): TaskTimeLog {
  return {
    id: `timelog_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    userName,
    startTime: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
}

/**
 * Stop an active time log entry
 */
export function stopTimeLog(timeLog: TaskTimeLog): TaskTimeLog {
  const endTime = new Date();
  const startTime = new Date(timeLog.startTime);
  const durationMinutes = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
  
  return {
    ...timeLog,
    endTime: endTime.toISOString(),
    durationMinutes,
  };
}

/**
 * Find active time log for user in task
 */
export function findActiveTimeLog(
  task: OrderTask,
  userId: string
): TaskTimeLog | null {
  if (!task.timeLogs) return null;
  
  return task.timeLogs.find(log => 
    log.userId === userId && !log.endTime
  ) || null;
}

/**
 * Calculate total time logged for task
 */
export function calculateTotalTimeLogged(task: OrderTask): number {
  if (!task.timeLogs) return 0;
  
  return task.timeLogs.reduce((total, log) => {
    return total + (log.durationMinutes || 0);
  }, 0);
}

/**
 * Calculate total time logged by user
 */
export function calculateTimeLoggedByUser(
  task: OrderTask,
  userId: string
): number {
  if (!task.timeLogs) return 0;
  
  return task.timeLogs
    .filter(log => log.userId === userId)
    .reduce((total, log) => total + (log.durationMinutes || 0), 0);
}

// ============================================
// PROGRESS UPDATES
// ============================================

/**
 * Update task progress
 */
export function updateTaskProgress(
  task: OrderTask,
  newProgress: number
): OrderTask {
  return {
    ...task,
    progressPercent: Math.max(0, Math.min(100, newProgress)),
    lastProgressAt: new Date().toISOString(),
  };
}

/**
 * Calculate progress based on checkpoints
 */
export function calculateProgressFromCheckpoints(task: OrderTask): number {
  if (!task.checkpoints || task.checkpoints.length === 0) {
    return task.progressPercent || 0;
  }
  
  const reachedCheckpoints = task.checkpoints.filter(cp => cp.reachedAt);
  
  if (reachedCheckpoints.length === 0) return 0;
  
  // Find the highest target percent reached
  const maxReachedPercent = Math.max(
    ...reachedCheckpoints.map(cp => cp.targetPercent)
  );
  
  return maxReachedPercent;
}

// ============================================
// CHECKPOINT MANAGEMENT
// ============================================

/**
 * Create default checkpoints for task type
 */
export function createDefaultCheckpoints(taskType: string): TaskCheckpoint[] {
  const checkpoints: Record<string, TaskCheckpoint[]> = {
    edit: [
      {
        id: 'cp_roughcut',
        name: 'Rough Cut',
        targetPercent: 30,
        notes: 'Initial assembly of footage',
      },
      {
        id: 'cp_finecut',
        name: 'Fine Cut',
        targetPercent: 70,
        notes: 'Refined edit with timing',
      },
      {
        id: 'cp_export',
        name: 'Export Ready',
        targetPercent: 90,
        notes: 'Final tweaks and export',
      },
    ],
    color: [
      {
        id: 'cp_primary',
        name: 'Primary Color',
        targetPercent: 40,
        notes: 'Basic color correction',
      },
      {
        id: 'cp_secondary',
        name: 'Secondary/LUTs',
        targetPercent: 80,
        notes: 'Creative grading and LUTs',
      },
      {
        id: 'cp_finalize',
        name: 'Final Review',
        targetPercent: 95,
        notes: 'Final checks and export',
      },
    ],
    sound: [
      {
        id: 'cp_cleanup',
        name: 'Audio Cleanup',
        targetPercent: 30,
        notes: 'Remove noise, normalize levels',
      },
      {
        id: 'cp_mix',
        name: 'Sound Mix',
        targetPercent: 70,
        notes: 'Balance dialogue, music, SFX',
      },
      {
        id: 'cp_master',
        name: 'Master Export',
        targetPercent: 95,
        notes: 'Final master and export',
      },
    ],
    motion: [
      {
        id: 'cp_animation',
        name: 'Animation',
        targetPercent: 50,
        notes: 'Core animation work',
      },
      {
        id: 'cp_render',
        name: 'Render & Polish',
        targetPercent: 90,
        notes: 'Final render and adjustments',
      },
    ],
  };
  
  return checkpoints[taskType] || [];
}

/**
 * Reach a checkpoint
 */
export function reachCheckpoint(
  checkpoint: TaskCheckpoint
): TaskCheckpoint {
  return {
    ...checkpoint,
    reachedAt: new Date().toISOString(),
  };
}

/**
 * Check if checkpoint is overdue
 */
export function isCheckpointOverdue(checkpoint: TaskCheckpoint): boolean {
  if (!checkpoint.dueAt || checkpoint.reachedAt) return false;
  
  return new Date(checkpoint.dueAt) < new Date();
}

/**
 * Get next checkpoint to reach
 */
export function getNextCheckpoint(task: OrderTask): TaskCheckpoint | null {
  if (!task.checkpoints) return null;
  
  const unreachedCheckpoints = task.checkpoints
    .filter(cp => !cp.reachedAt)
    .sort((a, b) => a.targetPercent - b.targetPercent);
  
  return unreachedCheckpoints[0] || null;
}

// ============================================
// ACTIVITY DETECTION
// ============================================

/**
 * Check if task has recent activity
 */
export function hasRecentActivity(
  task: OrderTask,
  hoursThreshold: number = 24
): boolean {
  if (!task.lastProgressAt) return false;
  
  const now = new Date();
  const lastProgress = new Date(task.lastProgressAt);
  const hoursSinceLastProgress = (now.getTime() - lastProgress.getTime()) / (1000 * 60 * 60);
  
  return hoursSinceLastProgress < hoursThreshold;
}

/**
 * Calculate velocity (progress per hour)
 */
export function calculateVelocity(task: OrderTask): number | null {
  if (!task.startedAt || !task.progressPercent) return null;
  
  const now = new Date();
  const startedAt = new Date(task.startedAt);
  const hoursElapsed = (now.getTime() - startedAt.getTime()) / (1000 * 60 * 60);
  
  if (hoursElapsed === 0) return null;
  
  return task.progressPercent / hoursElapsed;
}

/**
 * Estimate completion time based on current velocity
 */
export function estimateCompletionTime(task: OrderTask): Date | null {
  const velocity = calculateVelocity(task);
  
  if (!velocity || velocity === 0) return null;
  
  const progressPercent = task.progressPercent || 0;
  const remainingPercent = 100 - progressPercent;
  const hoursRemaining = remainingPercent / velocity;
  
  const now = new Date();
  const completionTime = new Date(now.getTime() + hoursRemaining * 60 * 60 * 1000);
  
  return completionTime;
}

// ============================================
// BLOCKING MANAGEMENT
// ============================================

/**
 * Block a task with reason
 */
export function blockTask(
  task: OrderTask,
  reason: string
): OrderTask {
  return {
    ...task,
    status: 'BLOCKED',
    blockedReason: reason,
    blockedAt: new Date().toISOString(),
  };
}

/**
 * Unblock a task
 */
export function unblockTask(task: OrderTask): OrderTask {
  return {
    ...task,
    status: 'IN_PROGRESS',
    blockedReason: undefined,
    unblockedAt: new Date().toISOString(),
  };
}

/**
 * Calculate blocked duration
 */
export function calculateBlockedDuration(task: OrderTask): number | null {
  if (!task.blockedAt) return null;
  
  const blockedAt = new Date(task.blockedAt);
  const unblockedAt = task.unblockedAt ? new Date(task.unblockedAt) : new Date();
  
  return (unblockedAt.getTime() - blockedAt.getTime()) / (1000 * 60 * 60);
}

// ============================================
// COMPLETION
// ============================================

/**
 * Complete a task and calculate metrics
 */
export function completeTask(task: OrderTask): OrderTask {
  const totalTimeLogged = calculateTotalTimeLogged(task);
  const actualDurationHours = totalTimeLogged / 60;
  
  return {
    ...task,
    status: 'DONE',
    progressPercent: 100,
    completedAt: new Date().toISOString(),
    actualEnd: new Date().toISOString(),
    actualDurationHours,
    lastProgressAt: new Date().toISOString(),
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Format duration in hours and minutes
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `${mins}m`;
  }
  
  if (mins === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${mins}m`;
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(dueDate: string): string {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  
  if (diffMs < 0) {
    return 'Overdue';
  }
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days}d remaining`;
  }
  
  return `${hours}h remaining`;
}
