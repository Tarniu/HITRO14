import { Order, OrderTask, User } from '../App';

// Auto-calculate delay days for client tasks
export function calculateClientTaskDelay(task: OrderTask): number {
  if (!task.expectedEndDate) return 0;
  if (task.status === 'DONE') return 0;
  
  const now = new Date();
  const deadline = new Date(task.expectedEndDate);
  
  if (deadline < now) {
    // Calculate days overdue
    const diffMs = now.getTime() - deadline.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return diffDays;
  }
  
  return 0;
}

// Auto-log delay for client task (updates task object)
export function autoLogClientTaskDelay(task: OrderTask, adminUserId?: string): OrderTask {
  if (task.ownerType !== 'CLIENT') return task;
  
  const delayDays = calculateClientTaskDelay(task);
  
  if (delayDays > 0 && !task.delayLoggedAt) {
    return {
      ...task,
      status: 'DELAYED',
      delayReason: `Client task overdue by ${delayDays} days - awaiting client action`,
      delayResponsibility: 'CLIENT',
      delayDays,
      delayLoggedAt: new Date().toISOString(),
      delayLoggedBy: adminUserId || 'AUTO_SYSTEM',
    };
  }
  
  return task;
}

// Get all overdue client tasks from all orders
export function getOverdueClientTasks(orders: Order[]): Array<{ order: Order; task: OrderTask; daysOverdue: number }> {
  const overdueTasks: Array<{ order: Order; task: OrderTask; daysOverdue: number }> = [];
  
  orders.forEach(order => {
    if (!order.tasks) return;
    
    order.tasks.forEach(task => {
      if (task.ownerType === 'CLIENT' && task.status !== 'DONE') {
        const daysOverdue = calculateClientTaskDelay(task);
        if (daysOverdue > 0) {
          overdueTasks.push({ order, task, daysOverdue });
        }
      }
    });
  });
  
  return overdueTasks;
}

// Get approaching deadline client tasks (within X days)
export function getApproachingClientTasks(
  orders: Order[],
  daysThreshold: number = 2
): Array<{ order: Order; task: OrderTask; daysRemaining: number }> {
  const approachingTasks: Array<{ order: Order; task: OrderTask; daysRemaining: number }> = [];
  
  orders.forEach(order => {
    if (!order.tasks) return;
    
    order.tasks.forEach(task => {
      if (task.ownerType === 'CLIENT' && task.status !== 'DONE' && task.expectedEndDate) {
        const now = new Date();
        const deadline = new Date(task.expectedEndDate);
        const diffMs = deadline.getTime() - now.getTime();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0 && diffDays <= daysThreshold) {
          approachingTasks.push({ order, task, daysRemaining: diffDays });
        }
      }
    });
  });
  
  return approachingTasks;
}

// Generate email notification content for overdue task
export function generateOverdueEmailContent(
  task: OrderTask,
  order: Order,
  user: User,
  daysOverdue: number,
  language: 'pl' | 'en' = 'pl'
): { subject: string; body: string; directLink: string } {
  const taskActionText = getTaskActionText(task.clientTaskType, language);
  const projectName = order.packageName;
  const deadline = task.expectedEndDate ? new Date(task.expectedEndDate).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US') : '';
  
  const subject = language === 'pl'
    ? `⚠️ Pilne: Opóźnienie w projekcie ${projectName}`
    : `⚠️ Urgent: Delay in project ${projectName}`;
  
  const body = language === 'pl'
    ? `
Cześć ${user.firstName || user.name},

Twoje działanie jest potrzebne w projekcie "${projectName}".

**Zadanie:** ${task.name}
**Termin:** ${deadline} (${daysOverdue} dni temu)
**Co musisz zrobić:** ${taskActionText}

Bez Twojej akcji nie możemy kontynuować produkcji. Prosimy o jak najszybsze wykonanie zadania.

Kliknij poniżej, aby przejść bezpośrednio do zadania:
[Wejdź do zadania]

Dziękujemy,
Zespół HITRO
    `.trim()
    : `
Hi ${user.firstName || user.name},

Your action is needed in project "${projectName}".

**Task:** ${task.name}
**Deadline:** ${deadline} (${daysOverdue} days ago)
**What you need to do:** ${taskActionText}

Without your action, we cannot continue production. Please complete this task as soon as possible.

Click below to go directly to the task:
[Go to task]

Thank you,
HITRO Team
    `.trim();
  
  const directLink = `/orders/${order.id}/tasks/${task.id}`;
  
  return { subject, body, directLink };
}

// Generate email notification content for approaching deadline
export function generateApproachingDeadlineEmailContent(
  task: OrderTask,
  order: Order,
  user: User,
  daysRemaining: number,
  language: 'pl' | 'en' = 'pl'
): { subject: string; body: string; directLink: string } {
  const taskActionText = getTaskActionText(task.clientTaskType, language);
  const projectName = order.packageName;
  const deadline = task.expectedEndDate ? new Date(task.expectedEndDate).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US') : '';
  
  const subject = language === 'pl'
    ? `⏰ Przypomnienie: Zbliża się termin w projekcie ${projectName}`
    : `⏰ Reminder: Deadline approaching in project ${projectName}`;
  
  const body = language === 'pl'
    ? `
Cześć ${user.firstName || user.name},

Przypominamy o zbliżającym się terminie w projekcie "${projectName}".

**Zadanie:** ${task.name}
**Termin:** ${deadline} (zostało ${daysRemaining} dni)
**Co musisz zrobić:** ${taskActionText}

Zaplanuj czas na wykonanie tego zadania, aby uniknąć opóźnień w produkcji.

Kliknij poniżej, aby przejść bezpośrednio do zadania:
[Wejdź do zadania]

Dziękujemy,
Zespół HITRO
    `.trim()
    : `
Hi ${user.firstName || user.name},

This is a reminder about an approaching deadline in project "${projectName}".

**Task:** ${task.name}
**Deadline:** ${deadline} (${daysRemaining} days remaining)
**What you need to do:** ${taskActionText}

Please plan time to complete this task to avoid delays in production.

Click below to go directly to the task:
[Go to task]

Thank you,
HITRO Team
    `.trim();
  
  const directLink = `/orders/${order.id}/tasks/${task.id}`;
  
  return { subject, body, directLink };
}

// Helper to get task action text
function getTaskActionText(taskType?: string, language: 'pl' | 'en' = 'pl'): string {
  const actionTexts: Record<string, { pl: string; en: string }> = {
    CLIENT_REVIEW_SCRIPT: { pl: 'Oceń scenariusz', en: 'Review screenplay' },
    CLIENT_REVIEW_SHOTLIST: { pl: 'Zaakceptuj listę ujęć', en: 'Approve shot list' },
    CLIENT_REVIEW_EDIT: { pl: 'Oceń montaż', en: 'Review edit' },
    CLIENT_SUPPLY_MATERIALS: { pl: 'Załaduj materiały (logo, brandbook, etc.)', en: 'Upload materials (logo, brandbook, etc.)' },
    CLIENT_APPROVAL_FINAL: { pl: 'Finalna akceptacja', en: 'Final approval' },
    CLIENT_MEETING: { pl: 'Dołącz do spotkania', en: 'Join meeting' },
    CLIENT_FEEDBACK: { pl: 'Zostaw feedback', en: 'Provide feedback' },
    CLIENT_PAYMENT: { pl: 'Dokonaj płatności', en: 'Make payment' },
    CLIENT_OTHER: { pl: 'Zobacz szczegóły', en: 'View details' },
  };
  
  if (!taskType) return language === 'pl' ? 'Wykonaj zadanie' : 'Complete task';
  
  const text = actionTexts[taskType];
  return text ? text[language] : (language === 'pl' ? 'Wykonaj zadanie' : 'Complete task');
}

// Auto-process all client tasks and log delays (call this periodically or on app load)
export function autoProcessClientTaskDelays(orders: Order[], adminUserId?: string): Order[] {
  return orders.map(order => {
    if (!order.tasks) return order;
    
    const updatedTasks = order.tasks.map(task => autoLogClientTaskDelay(task, adminUserId));
    
    return {
      ...order,
      tasks: updatedTasks,
    };
  });
}
