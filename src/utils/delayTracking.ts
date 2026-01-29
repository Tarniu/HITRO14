import { OrderTask, Order } from '../App';

/**
 * Calculate delay in days between expected and actual end dates
 */
export function calculateDelayDays(task: OrderTask): number {
  if (!task.expectedEndDate || !task.actualEndDate) {
    return 0;
  }

  const expected = new Date(task.expectedEndDate);
  const actual = new Date(task.actualEndDate);
  
  const diffMs = actual.getTime() - expected.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Check if task is delayed
 */
export function isTaskDelayed(task: OrderTask): boolean {
  return calculateDelayDays(task) > 0;
}

/**
 * Calculate total project delay from critical tasks
 */
export function calculateProjectDelay(tasks: OrderTask[]): number {
  const criticalDelays = tasks
    .filter(t => t.criticalForTimeline && isTaskDelayed(t))
    .map(t => calculateDelayDays(t));
  
  // Return maximum delay from critical tasks (they push timeline sequentially)
  return criticalDelays.length > 0 ? Math.max(...criticalDelays) : 0;
}

/**
 * Get delay statistics grouped by responsibility
 */
export function getDelayStatsByResponsibility(tasks: OrderTask[]) {
  const delayedTasks = tasks.filter(isTaskDelayed);
  
  const stats = {
    CLIENT: { count: 0, totalDays: 0 },
    TALENT: { count: 0, totalDays: 0 },
    ADMIN: { count: 0, totalDays: 0 },
    FORCE_MAJEURE: { count: 0, totalDays: 0 },
    NONE: { count: 0, totalDays: 0 },
  };

  delayedTasks.forEach(task => {
    const responsibility = task.delayResponsibility || 'NONE';
    const delayDays = task.delayDays || calculateDelayDays(task);
    
    stats[responsibility].count++;
    stats[responsibility].totalDays += delayDays;
  });

  return stats;
}

/**
 * Update all tasks with calculated delay days
 */
export function recalculateTaskDelays(tasks: OrderTask[]): OrderTask[] {
  return tasks.map(task => {
    const delayDays = calculateDelayDays(task);
    
    return {
      ...task,
      delayDays,
      delayImpactOnTimeline: task.criticalForTimeline ? delayDays : 0,
    };
  });
}

/**
 * Calculate new project end date based on delays
 */
export function calculateAdjustedProjectEndDate(
  originalEndDate: string,
  tasks: OrderTask[]
): string {
  const projectDelay = calculateProjectDelay(tasks);
  
  if (projectDelay === 0) {
    return originalEndDate;
  }

  const endDate = new Date(originalEndDate);
  endDate.setDate(endDate.getDate() + projectDelay);
  
  return endDate.toISOString();
}

/**
 * Check if task needs delay logging (delayed but no responsibility assigned)
 */
export function needsDelayLogging(task: OrderTask): boolean {
  return isTaskDelayed(task) && !task.delayResponsibility;
}

/**
 * Get tasks that need delay logging
 */
export function getTasksNeedingDelayLogging(tasks: OrderTask[]): OrderTask[] {
  return tasks.filter(needsDelayLogging);
}

/**
 * Get delay summary for client view (filtered and softened)
 */
export function getClientDelayInfo(tasks: OrderTask[], clientId: string) {
  const delayedTasks = tasks.filter(isTaskDelayed);
  const clientResponsibleDelays = delayedTasks.filter(t => t.delayResponsibility === 'CLIENT');
  const otherDelays = delayedTasks.filter(t => t.delayResponsibility !== 'CLIENT');
  
  const totalProjectDelay = calculateProjectDelay(tasks);
  const clientCausedDelay = clientResponsibleDelays.reduce((sum, t) => {
    return sum + (t.criticalForTimeline ? calculateDelayDays(t) : 0);
  }, 0);

  return {
    hasDelays: delayedTasks.length > 0,
    totalDelayedTasks: delayedTasks.length,
    clientDelayedTasks: clientResponsibleDelays.length,
    totalProjectDelay,
    clientCausedDelay,
    showWarning: clientResponsibleDelays.length > 0,
    message: clientResponsibleDelays.length > 0
      ? `Some timeline adjustments were needed. ${clientResponsibleDelays.length} task(s) are awaiting your input.`
      : totalProjectDelay > 0
      ? `The project timeline has been adjusted by ${totalProjectDelay} day(s) due to production needs.`
      : 'All tasks are on schedule.',
  };
}

/**
 * Calculate downtime cost for financial integration
 * Based on client-caused delays on critical tasks
 */
export function calculateDowntimeCost(
  tasks: OrderTask[],
  dailyCrewCost: number = 0
): number {
  const clientDelays = tasks.filter(
    t => t.delayResponsibility === 'CLIENT' && t.criticalForTimeline
  );

  const totalDowntimeDays = clientDelays.reduce((sum, t) => {
    return sum + calculateDelayDays(t);
  }, 0);

  // Downtime cost = days * daily crew cost
  // If no crew cost provided, use average of 500 per day as baseline
  const costPerDay = dailyCrewCost > 0 ? dailyCrewCost : 500;
  
  return totalDowntimeDays * costPerDay;
}

/**
 * Get human-readable delay reason suggestions
 */
export const DELAY_REASON_SUGGESTIONS = {
  CLIENT: [
    'Brak akceptacji materiałów',
    'Opóźnienie w dostarczeniu materiałów źródłowych',
    'Zmiana wymagań projektu',
    'Brak odpowiedzi na pytania',
    'Opóźnienie w płatności wynagrodzenia podstawowego',
  ],
  TALENT: [
    'Choroba talentu',
    'Problemy techniczne',
    'Niedoszacowanie czasu realizacji',
    'Problemy z jakością pierwszej iteracji',
  ],
  ADMIN: [
    'Opóźnienie w organizacji zasobów',
    'Błąd w harmonogramowaniu',
    'Problemy z dostawcami zewnętrznymi',
  ],
  FORCE_MAJEURE: [
    'Warunki pogodowe',
    'Choroba/wypadek',
    'Awaria sprzętu',
    'Zdarzenie losowe',
  ],
};
