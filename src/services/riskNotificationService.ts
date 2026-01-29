import { OrderTask, User } from '../App';
import { detectTaskRiskStatus, identifyRiskDrivers } from './riskManagementService';
import { toast } from 'sonner';

/**
 * RISK NOTIFICATION SERVICE
 * 
 * Manages notifications for at-risk, blocked, and delayed tasks
 */

// Track which tasks we've already notified about (in memory - would be in DB in production)
const notifiedTasksCache = new Set<string>();

/**
 * Check tasks for risk and trigger notifications
 */
export function checkTasksForRiskNotifications(
  tasks: OrderTask[],
  currentUser: User
): void {
  tasks.forEach(task => {
    // Skip done tasks
    if (task.status === 'DONE') return;
    
    // Only notify about tasks owned by current user
    if (task.ownerType === 'TALENT' && task.ownerTalentId !== currentUser.id) return;
    
    const riskStatus = detectTaskRiskStatus(task);
    
    // Only notify for risk statuses
    if (riskStatus === 'ON_TRACK') {
      // Remove from cache if it's back on track
      notifiedTasksCache.delete(`${task.id}_AT_RISK`);
      notifiedTasksCache.delete(`${task.id}_DELAYED`);
      return;
    }
    
    // Generate notification key
    const notificationKey = `${task.id}_${riskStatus}`;
    
    // Skip if already notified
    if (notifiedTasksCache.has(notificationKey)) return;
    
    // Mark as notified
    notifiedTasksCache.add(notificationKey);
    
    // Send notification
    sendRiskNotification(task, riskStatus);
  });
}

/**
 * Send a risk notification for a task
 */
function sendRiskNotification(
  task: OrderTask,
  riskStatus: 'AT_RISK' | 'BLOCKED' | 'DELAYED'
): void {
  const messages = {
    'AT_RISK': {
      title: '⚠️ Task At Risk',
      description: `"${task.name}" is falling behind schedule. Consider updating progress or requesting help.`,
      type: 'warning' as const,
    },
    'BLOCKED': {
      title: '🔴 Task Blocked',
      description: `"${task.name}" is blocked. Please unblock it or request admin assistance.`,
      type: 'error' as const,
    },
    'DELAYED': {
      title: '⏰ Task Delayed',
      description: `"${task.name}" is past its deadline. Please prioritize completion.`,
      type: 'error' as const,
    },
  };
  
  const message = messages[riskStatus];
  
  // Show toast notification
  if (message.type === 'error') {
    toast.error(message.title, {
      description: message.description,
      duration: 8000,
    });
  } else {
    toast.warning(message.title, {
      description: message.description,
      duration: 6000,
    });
  }
}

/**
 * Check if task needs attention (for dashboard badge)
 */
export function getTasksNeedingAttention(tasks: OrderTask[]): OrderTask[] {
  return tasks.filter(task => {
    if (task.status === 'DONE') return false;
    const riskStatus = detectTaskRiskStatus(task);
    return riskStatus !== 'ON_TRACK';
  });
}

/**
 * Get risk summary for user
 */
export function getRiskSummary(tasks: OrderTask[]): {
  total: number;
  blocked: number;
  atRisk: number;
  delayed: number;
} {
  const summary = {
    total: 0,
    blocked: 0,
    atRisk: 0,
    delayed: 0,
  };
  
  tasks.forEach(task => {
    if (task.status === 'DONE') return;
    
    const riskStatus = detectTaskRiskStatus(task);
    
    if (riskStatus !== 'ON_TRACK') {
      summary.total++;
      
      if (riskStatus === 'BLOCKED') summary.blocked++;
      else if (riskStatus === 'AT_RISK') summary.atRisk++;
      else if (riskStatus === 'DELAYED') summary.delayed++;
    }
  });
  
  return summary;
}

/**
 * Get notification message for client about their required actions
 */
export function getClientActionNotification(tasks: OrderTask[]): string | null {
  const clientTasks = tasks.filter(t => 
    t.ownerType === 'CLIENT' && 
    t.status !== 'DONE'
  );
  
  if (clientTasks.length === 0) return null;
  
  const blockedByClient = tasks.filter(t => 
    t.blockedReason === 'AWAITING_CLIENT_FEEDBACK' ||
    t.blockedReason === 'AWAITING_DECISION'
  );
  
  if (blockedByClient.length > 0) {
    return `⚠️ ${blockedByClient.length} task${blockedByClient.length !== 1 ? 's are' : ' is'} waiting for your input`;
  }
  
  return `${clientTasks.length} task${clientTasks.length !== 1 ? 's' : ''} need${clientTasks.length === 1 ? 's' : ''} your review`;
}

/**
 * Clear notification cache (useful for testing or when user dismisses)
 */
export function clearNotificationCache(): void {
  notifiedTasksCache.clear();
}

/**
 * Dismiss notification for specific task
 */
export function dismissTaskNotification(taskId: string, riskStatus: string): void {
  notifiedTasksCache.delete(`${taskId}_${riskStatus}`);
}
