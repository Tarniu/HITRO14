/**
 * POST-SHOOT RECONCILIATION AUTO-TRIGGER SERVICE
 * 
 * Automatically triggers cost reconciliation when:
 * 1. PM submits worklog for a shoot day
 * 2. Task is marked as completed
 * 3. Project moves to post-production phase
 * 
 * Compares planned vs actual costs and creates Change Orders if needed.
 */

import { reconcileCosts, type ReconciliationResult } from '../utils/cost-engine';
import type { CostCalculationInput } from '../types/cost-engine';
import type { Order, OrderTask } from '../types/core';
import { toast } from 'sonner';

// ============================================================================
// TYPES
// ============================================================================

export type ReconciliationTrigger = {
  type: 'WORKLOG_SUBMITTED' | 'TASK_COMPLETED' | 'PHASE_CHANGE';
  orderId: string;
  taskId?: string;
  triggeredBy: string;
  triggeredAt: string;
  autoApprovalEnabled: boolean;
};

export type ReconciliationAction = {
  id: string;
  trigger: ReconciliationTrigger;
  result: ReconciliationResult;
  changeOrderCreated: boolean;
  changeOrderId?: string;
  notificationSent: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'AUTO_APPROVED';
};

// ============================================================================
// AUTO-TRIGGER LOGIC
// ============================================================================

/**
 * Trigger reconciliation when PM submits worklog
 */
export async function onWorklogSubmitted(
  orderId: string,
  taskId: string,
  plannedInput: CostCalculationInput,
  actualInput: CostCalculationInput,
  submittedBy: string
): Promise<ReconciliationAction> {
  console.log('[ReconciliationTrigger] Worklog submitted:', { orderId, taskId, submittedBy });
  
  // Perform reconciliation
  const result = await reconcileCosts(orderId, plannedInput, actualInput, taskId);
  
  const trigger: ReconciliationTrigger = {
    type: 'WORKLOG_SUBMITTED',
    orderId,
    taskId,
    triggeredBy: submittedBy,
    triggeredAt: new Date().toISOString(),
    autoApprovalEnabled: shouldAutoApprove(result),
  };
  
  // Create Change Order if needed
  let changeOrderCreated = false;
  let changeOrderId: string | undefined;
  
  if (result.resolution === 'CHARGE_CLIENT' && result.postShootChangeOrder) {
    changeOrderCreated = true;
    changeOrderId = result.postShootChangeOrder.id;
    
    // TODO: Save Change Order to database
    console.log('[ReconciliationTrigger] Change Order created:', changeOrderId);
  }
  
  // Send notification
  const notificationSent = await sendReconciliationNotification(trigger, result);
  
  // Determine status
  let status: ReconciliationAction['status'] = 'PENDING';
  if (trigger.autoApprovalEnabled && shouldAutoApprove(result)) {
    status = 'AUTO_APPROVED';
  }
  
  const action: ReconciliationAction = {
    id: `recon-${Date.now()}`,
    trigger,
    result,
    changeOrderCreated,
    changeOrderId,
    notificationSent,
    status,
  };
  
  // Show toast
  showReconciliationToast(action);
  
  return action;
}

/**
 * Trigger reconciliation when task is completed
 */
export async function onTaskCompleted(
  order: Order,
  task: OrderTask,
  completedBy: string
): Promise<ReconciliationAction | null> {
  console.log('[ReconciliationTrigger] Task completed:', { orderId: order.id, taskId: task.id });
  
  // Only reconcile shoot tasks with actual worklog data
  if (!task.worklogActual || task.taskType !== 'SHOOT') {
    console.log('[ReconciliationTrigger] Skipping - no worklog or not a shoot task');
    return null;
  }
  
  // Build planned input from task
  const plannedInput: CostCalculationInput = buildPlannedInputFromTask(order, task);
  
  // Build actual input from worklog
  const actualInput: CostCalculationInput = buildActualInputFromWorklog(order, task);
  
  // Trigger reconciliation
  return await onWorklogSubmitted(
    order.id,
    task.id,
    plannedInput,
    actualInput,
    completedBy
  );
}

/**
 * Trigger reconciliation when project phase changes
 */
export async function onPhaseChange(
  order: Order,
  oldPhase: string,
  newPhase: string,
  changedBy: string
): Promise<ReconciliationAction[]> {
  console.log('[ReconciliationTrigger] Phase change:', { orderId: order.id, oldPhase, newPhase });
  
  // Only reconcile when entering post-production
  if (newPhase !== 'POST_PRODUCTION') {
    return [];
  }
  
  const actions: ReconciliationAction[] = [];
  
  // Find all completed shoot tasks with worklogs
  const shootTasks = (order.tasks || []).filter(
    (t) => t.taskType === 'SHOOT' && t.status === 'completed' && t.worklogActual
  );
  
  console.log('[ReconciliationTrigger] Found shoot tasks to reconcile:', shootTasks.length);
  
  // Reconcile each task
  for (const task of shootTasks) {
    const plannedInput = buildPlannedInputFromTask(order, task);
    const actualInput = buildActualInputFromWorklog(order, task);
    
    const action = await onWorklogSubmitted(
      order.id,
      task.id,
      plannedInput,
      actualInput,
      changedBy
    );
    
    actions.push(action);
  }
  
  // Show summary toast
  if (actions.length > 0) {
    toast.info('Reconciliation triggered', {
      description: `Reconciling ${actions.length} shoot days. Check Payments & Costs tab.`,
    });
  }
  
  return actions;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Build planned cost input from task
 */
function buildPlannedInputFromTask(order: Order, task: OrderTask): CostCalculationInput {
  // TODO: Get actual policy from talent contract
  const mockPolicy: any = {
    id: 'employment-pl-default',
    name: 'Employment (Kodeks Pracy)',
    contractType: 'EMPLOYMENT',
    nightRate: { type: 'MINIMUM_PERCENTAGE', value: 20 },
    weekendRate: { type: 'PERCENTAGE', value: 100 },
    holidayRate: { type: 'PERCENTAGE', value: 100 },
    overtimeRate: { weekdayRate: 50, nightRate: 100, holidayRate: 100 },
    travelRate: { type: 'PERCENTAGE', value: 30 },
    antiDouble100Enabled: true,
    dayOffDeadlineDays: 6,
  };
  
  return {
    date: task.deadline || order.date || '2026-01-20',
    startTime: task.estimatedStartTime || '09:00',
    endTime: task.estimatedEndTime || '17:00',
    talentBaseRateHourly: task.talentBaseRate || 80,
    policy: mockPolicy,
    isWeekend: false, // TODO: Calculate from date
    isHoliday: false,
    requiresTravel: task.requiresTravel || false,
  };
}

/**
 * Build actual cost input from worklog
 */
function buildActualInputFromWorklog(order: Order, task: OrderTask): CostCalculationInput {
  if (!task.worklogActual) {
    throw new Error('Task has no worklog data');
  }
  
  // TODO: Get actual policy from talent contract
  const mockPolicy: any = {
    id: 'employment-pl-default',
    name: 'Employment (Kodeks Pracy)',
    contractType: 'EMPLOYMENT',
    nightRate: { type: 'MINIMUM_PERCENTAGE', value: 20 },
    weekendRate: { type: 'PERCENTAGE', value: 100 },
    holidayRate: { type: 'PERCENTAGE', value: 100 },
    overtimeRate: { weekdayRate: 50, nightRate: 100, holidayRate: 100 },
    travelRate: { type: 'PERCENTAGE', value: 30 },
    antiDouble100Enabled: true,
    dayOffDeadlineDays: 6,
  };
  
  return {
    date: task.worklogActual.actualDate || task.deadline || order.date || '2026-01-20',
    startTime: task.worklogActual.actualStartTime,
    endTime: task.worklogActual.actualEndTime,
    talentBaseRateHourly: task.talentBaseRate || 80,
    policy: mockPolicy,
    isWeekend: task.worklogActual.wasWeekend || false,
    isHoliday: task.worklogActual.wasHoliday || false,
    requiresTravel: task.worklogActual.requiresTravel || false,
    worklogActual: task.worklogActual,
  };
}

/**
 * Determine if reconciliation should be auto-approved
 */
function shouldAutoApprove(result: ReconciliationResult): boolean {
  // Auto-approve if:
  // 1. No change needed
  if (result.resolution === 'NO_CHANGE') {
    return true;
  }
  
  // 2. Refund to client (always auto-approve refunds)
  if (result.resolution === 'REFUND_CLIENT') {
    return true;
  }
  
  // 3. Small additional charge (<500 PLN)
  if (result.resolution === 'CHARGE_CLIENT' && result.additionalChargeAmount && result.additionalChargeAmount < 500) {
    return true;
  }
  
  // Otherwise, require manual approval
  return false;
}

/**
 * Send reconciliation notification
 */
async function sendReconciliationNotification(
  trigger: ReconciliationTrigger,
  result: ReconciliationResult
): Promise<boolean> {
  console.log('[ReconciliationTrigger] Sending notification:', {
    trigger: trigger.type,
    resolution: result.resolution,
  });
  
  // TODO: Send email/in-app notification to client and PM
  // For now, just log
  
  return true;
}

/**
 * Show toast notification
 */
function showReconciliationToast(action: ReconciliationAction): void {
  const { result, status } = action;
  
  if (result.resolution === 'NO_CHANGE') {
    toast.success('Rozliczenie zakończone', {
      description: 'Czas rzeczywisty zgodny z planem. Brak dodatkowych kosztów.',
    });
  } else if (result.resolution === 'REFUND_CLIENT') {
    toast.success('Zwrot dla klienta', {
      description: `Produkcja krótsza niż planowano. Zwrot: ${result.refundAmount?.toFixed(0)} PLN.`,
    });
  } else if (result.resolution === 'CHARGE_CLIENT') {
    if (status === 'AUTO_APPROVED') {
      toast.info('Rozliczenie zatwierdzone automatycznie', {
        description: `Dodatkowy koszt ${result.additionalChargeAmount?.toFixed(0)} PLN został zatwierdzony.`,
      });
    } else {
      toast.warning('Wymagana akceptacja klienta', {
        description: `Dodatkowy koszt ${result.additionalChargeAmount?.toFixed(0)} PLN wymaga zatwierdzenia.`,
      });
    }
  } else if (result.resolution === 'PENDING_APPROVAL') {
    toast.info('Rozliczenie wymaga weryfikacji', {
      description: 'Niewielka różnica czasu. PM sprawdzi szczegóły.',
    });
  }
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Manual reconciliation trigger (for testing or admin override)
 */
export async function triggerManualReconciliation(
  orderId: string,
  taskId: string,
  triggeredBy: string
): Promise<ReconciliationAction> {
  console.log('[ReconciliationTrigger] Manual trigger:', { orderId, taskId, triggeredBy });
  
  // TODO: Load order and task from database
  // For now, use mock data
  const mockPlannedInput: CostCalculationInput = {
    date: '2026-01-20',
    startTime: '09:00',
    endTime: '17:00',
    talentBaseRateHourly: 80,
    policy: {} as any,
    isWeekend: false,
    isHoliday: false,
  };
  
  const mockActualInput: CostCalculationInput = {
    ...mockPlannedInput,
    endTime: '18:30', // 1.5h overtime
  };
  
  return await onWorklogSubmitted(
    orderId,
    taskId,
    mockPlannedInput,
    mockActualInput,
    triggeredBy
  );
}

/**
 * Get reconciliation history for an order
 */
export function getReconciliationHistory(orderId: string): ReconciliationAction[] {
  // TODO: Load from database
  // For now, return empty array
  console.log('[ReconciliationTrigger] Loading history for order:', orderId);
  return [];
}

/**
 * Approve pending reconciliation
 */
export async function approveReconciliation(
  actionId: string,
  approvedBy: string
): Promise<boolean> {
  console.log('[ReconciliationTrigger] Approving reconciliation:', { actionId, approvedBy });
  
  // TODO: Update database
  // TODO: Create actual invoice
  
  toast.success('Rozliczenie zatwierdzone', {
    description: 'Faktura zostanie wystawiona automatycznie.',
  });
  
  return true;
}

/**
 * Reject pending reconciliation
 */
export async function rejectReconciliation(
  actionId: string,
  reason: string,
  rejectedBy: string
): Promise<boolean> {
  console.log('[ReconciliationTrigger] Rejecting reconciliation:', { actionId, reason, rejectedBy });
  
  // TODO: Update database
  // TODO: Notify PM to review
  
  toast.info('Rozliczenie odrzucone', {
    description: 'PM zostanie poproszony o weryfikację danych.',
  });
  
  return true;
}
