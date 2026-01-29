import { OrderTask, TaskEscalation } from '../App';

/**
 * Check if task is breaching SLA
 */
export function isBreachingSLA(task: OrderTask): boolean {
  if (!task.slaHours || !task.actualStart) {
    return false;
  }

  const startTime = new Date(task.actualStart).getTime();
  const now = new Date().getTime();
  const elapsedHours = (now - startTime) / (1000 * 60 * 60);

  return elapsedHours > task.slaHours && task.status !== 'DONE';
}

/**
 * Calculate hours over SLA
 */
export function getHoursOverSLA(task: OrderTask): number {
  if (!task.slaHours || !task.actualStart) {
    return 0;
  }

  const startTime = new Date(task.actualStart).getTime();
  const now = new Date().getTime();
  const elapsedHours = (now - startTime) / (1000 * 60 * 60);

  const overSLA = elapsedHours - task.slaHours;
  return overSLA > 0 ? Math.round(overSLA) : 0;
}

/**
 * Check if task is approaching SLA deadline (within 20% of SLA time)
 */
export function isApproachingSLA(task: OrderTask): boolean {
  if (!task.slaHours || !task.actualStart || task.status === 'DONE') {
    return false;
  }

  const startTime = new Date(task.actualStart).getTime();
  const now = new Date().getTime();
  const elapsedHours = (now - startTime) / (1000 * 60 * 60);

  const threshold = task.slaHours * 0.8; // 80% of SLA time
  return elapsedHours >= threshold && elapsedHours < task.slaHours;
}

/**
 * Check if task should be escalated
 */
export function shouldEscalateTask(task: OrderTask): boolean {
  // Escalate if:
  // 1. Breaching SLA by more than 50%
  // 2. Critical for timeline and delayed
  // 3. Already marked as escalated
  
  const hoursOverSLA = getHoursOverSLA(task);
  const significantBreach = task.slaHours && hoursOverSLA > task.slaHours * 0.5;
  const criticalAndDelayed = task.criticalForTimeline && (task.delayDays || 0) > 0;
  
  return !!significantBreach || criticalAndDelayed || !!task.isEscalated;
}

/**
 * Get escalation severity level
 */
export function getEscalationSeverity(task: OrderTask): 'low' | 'medium' | 'high' | 'critical' {
  const hoursOverSLA = getHoursOverSLA(task);
  
  if (!task.slaHours) {
    if (task.criticalForTimeline && (task.delayDays || 0) > 3) return 'critical';
    if (task.criticalForTimeline && (task.delayDays || 0) > 1) return 'high';
    return 'medium';
  }

  const percentOverSLA = (hoursOverSLA / task.slaHours) * 100;

  if (percentOverSLA > 100) return 'critical'; // Over 200% of SLA
  if (percentOverSLA > 50) return 'high';      // 150-200% of SLA
  if (percentOverSLA > 20) return 'medium';    // 120-150% of SLA
  return 'low';                                 // 100-120% of SLA
}

/**
 * Create an escalation for a task
 */
export function createEscalation(
  task: OrderTask,
  orderId: string,
  reason: 'OVERDUE' | 'QUALITY_ISSUES' | 'BLOCKED_TOO_LONG' | 'CLIENT_COMPLAINT' | 'OTHER',
  description: string,
  createdBy: string
): TaskEscalation {
  return {
    id: `esc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    taskId: task.id,
    orderId,
    reason,
    description,
    createdAt: new Date().toISOString(),
    createdBy,
  };
}

/**
 * Get SLA status for task
 */
export type SLAStatus = 'on-track' | 'at-risk' | 'breached' | 'no-sla';

export function getSLAStatus(task: OrderTask): SLAStatus {
  if (!task.slaHours) return 'no-sla';
  if (task.status === 'DONE') return 'on-track';
  if (isBreachingSLA(task)) return 'breached';
  if (isApproachingSLA(task)) return 'at-risk';
  return 'on-track';
}

/**
 * Get SLA color coding
 */
export function getSLAColor(status: SLAStatus): string {
  const colors = {
    'on-track': 'bg-green-100 text-green-700 border-green-300',
    'at-risk': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'breached': 'bg-red-100 text-red-700 border-red-300',
    'no-sla': 'bg-gray-100 text-gray-600 border-gray-300',
  };
  return colors[status];
}

/**
 * Calculate SLA metrics for all tasks
 */
export function calculateSLAMetrics(tasks: OrderTask[]) {
  const tasksWithSLA = tasks.filter(t => t.slaHours);
  const total = tasksWithSLA.length;
  
  if (total === 0) {
    return {
      total: 0,
      onTrack: 0,
      atRisk: 0,
      breached: 0,
      complianceRate: 100,
    };
  }

  const onTrack = tasksWithSLA.filter(t => getSLAStatus(t) === 'on-track').length;
  const atRisk = tasksWithSLA.filter(t => getSLAStatus(t) === 'at-risk').length;
  const breached = tasksWithSLA.filter(t => getSLAStatus(t) === 'breached').length;
  
  const complianceRate = ((onTrack / total) * 100).toFixed(1);

  return {
    total,
    onTrack,
    atRisk,
    breached,
    complianceRate: parseFloat(complianceRate),
  };
}

/**
 * Get tasks that need escalation
 */
export function getTasksNeedingEscalation(tasks: OrderTask[]): OrderTask[] {
  return tasks.filter(shouldEscalateTask).filter(t => !t.isEscalated);
}

/**
 * Get active escalations from tasks
 */
export function getActiveEscalations(tasks: OrderTask[]): TaskEscalation[] {
  const escalations: TaskEscalation[] = [];
  
  tasks.forEach(task => {
    if (task.escalations && task.escalations.length > 0) {
      const activeEscs = task.escalations.filter(e => !e.resolvedAt);
      escalations.push(...activeEscs);
    }
  });

  return escalations;
}

/**
 * Calculate time remaining until SLA breach
 */
export function getTimeUntilSLABreach(task: OrderTask): number | null {
  if (!task.slaHours || !task.actualStart || task.status === 'DONE') {
    return null;
  }

  const startTime = new Date(task.actualStart).getTime();
  const now = new Date().getTime();
  const elapsedHours = (now - startTime) / (1000 * 60 * 60);
  const remainingHours = task.slaHours - elapsedHours;

  return remainingHours > 0 ? Math.round(remainingHours) : 0;
}

/**
 * Get human-readable SLA time remaining
 */
export function formatSLATimeRemaining(hours: number | null): string {
  if (hours === null) return 'No SLA';
  if (hours <= 0) return 'Breached';
  if (hours < 1) return `${Math.round(hours * 60)}m remaining`;
  if (hours < 24) return `${Math.round(hours)}h remaining`;
  const days = Math.round(hours / 24);
  return `${days}d remaining`;
}
