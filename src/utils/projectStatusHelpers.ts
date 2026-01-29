/**
 * Project Status Helpers - HITRO
 * 
 * Centralized logic for determining project and task status from talent perspective
 */

import { Order, OrderTask } from '../App';

// ============================================
// PROJECT STATUS HIERARCHY
// ============================================

export type ProjectStatus = 
  | 'DRAFT'                      // Client still filling out
  | 'PENDING_PAYMENT'            // Awaiting client payment
  | 'PENDING_PRODUCER_REVIEW'    // Awaiting admin approval (rush, custom)
  | 'SCHEDULED'                  // Confirmed, scheduled, but not started
  | 'IN_PROGRESS'                // Actively running
  | 'ON_HOLD'                    // Temporarily paused
  | 'COMPLETED'                  // Finished
  | 'DELIVERED'                  // Delivered to client
  | 'CANCELLED';                 // Cancelled

// ============================================
// TASK STATUS HIERARCHY  
// ============================================

export type TalentTaskStatus =
  | 'PENDING_PROJECT_START'      // Project not started yet
  | 'BLOCKED_PAYMENT'            // Blocked by payment
  | 'BLOCKED_ADMIN'              // Blocked by admin review
  | 'BLOCKED_DEPENDENCIES'       // Blocked by other tasks
  | 'BLOCKED_CLIENT'             // Waiting for client materials/approval
  | 'BLOCKED_AVAILABILITY'       // Talent availability doesn't cover this
  | 'SCHEDULED'                  // Scheduled for future
  | 'READY_TO_START'             // Can start NOW
  | 'IN_PROGRESS'                // Currently working on it
  | 'READY_FOR_REVIEW'           // Submitted for review
  | 'NEEDS_CHANGES'              // Client requested changes
  | 'DONE';                      // Completed and accepted

// ============================================
// MAPPING FROM ORDER STATUS TO PROJECT STATUS
// ============================================

export function getProjectStatus(order: Order): ProjectStatus {
  const status = order.status;
  
  // Map order.status to ProjectStatus
  if (status === 'draft') return 'DRAFT';
  if (status === 'pending') return 'PENDING_PAYMENT';
  if (status === 'needs_admin_review' || status === 'auto_matching' || status === 'failed') {
    return 'PENDING_PRODUCER_REVIEW';
  }
  if (status === 'accepted' || status === 'ready_to_start' || status === 'awaiting_start_confirmation') {
    return 'SCHEDULED';
  }
  if (status === 'confirmed' || status === 'in-progress') return 'IN_PROGRESS';
  if (status === 'completed') return 'COMPLETED';
  if (status === 'cancelled' || status === 'rejected') return 'CANCELLED';
  
  return 'SCHEDULED'; // default
}

// ============================================
// TASK STATUS FROM TALENT PERSPECTIVE
// ============================================

export function getTalentTaskStatus(
  task: OrderTask, 
  order: Order,
  talentId: string,
  talentAvailability?: any // UserAvailability
): TalentTaskStatus {
  // 1. Check if task is already done
  if (task.status === 'DONE' || task.accountabilityStatus === 'DONE_ON_TIME' || task.accountabilityStatus === 'DONE_LATE') {
    return 'DONE';
  }
  
  // 2. Check if task is in review
  if (task.accountabilityStatus === 'READY_FOR_REVIEW') {
    return 'READY_FOR_REVIEW';
  }
  
  // 3. Check if task needs changes
  if (task.accountabilityStatus === 'NEEDS_CHANGES') {
    return 'NEEDS_CHANGES';
  }
  
  // 4. Check if task is in progress
  if (task.status === 'IN_PROGRESS' || task.accountabilityStatus === 'IN_PROGRESS') {
    return 'IN_PROGRESS';
  }
  
  // ============================================
  // NEW: "START EARLIER" LOGIC
  // ============================================
  
  // 5. Check if project is PAID and APPROVED by client AND admin
  const isPaid = order.paymentStatus === 'PAID';
  const isClientApproved = order.clientApprovalStatus === 'APPROVED';
  const isAdminApproved = order.adminApprovalStatus === 'APPROVED';
  
  // If NOT paid or approved, task is BLOCKED
  if (!isPaid) {
    return 'BLOCKED_PAYMENT';
  }
  if (!isClientApproved) {
    return 'BLOCKED_CLIENT';
  }
  if (!isAdminApproved) {
    return 'BLOCKED_ADMIN';
  }
  
  // 6. Check project-level blocks (legacy status system)
  const projectStatus = getProjectStatus(order);
  
  if (projectStatus === 'DRAFT') return 'PENDING_PROJECT_START';
  if (projectStatus === 'PENDING_PAYMENT') return 'BLOCKED_PAYMENT';
  if (projectStatus === 'PENDING_PRODUCER_REVIEW') return 'BLOCKED_ADMIN';
  
  // 7. Check if task is blocked
  if (task.status === 'BLOCKED' || task.accountabilityStatus === 'BLOCKED') {
    // Determine WHY it's blocked
    if (task.blockedReason?.toLowerCase().includes('client')) {
      return 'BLOCKED_CLIENT';
    }
    if (task.blockedReason?.toLowerCase().includes('payment')) {
      return 'BLOCKED_PAYMENT';
    }
    if (task.blockedReason?.toLowerCase().includes('admin') || task.blockedReason?.toLowerCase().includes('producer')) {
      return 'BLOCKED_ADMIN';
    }
    return 'BLOCKED_DEPENDENCIES'; // generic block
  }
  
  // 8. Check dependencies
  if (task.dependencies && task.dependencies.length > 0) {
    const allTasks = order.tasks || [];
    const dependencyTasks = allTasks.filter(t => task.dependencies.includes(t.id));
    const allDependenciesDone = dependencyTasks.every(t => 
      t.status === 'DONE' || t.accountabilityStatus === 'DONE_ON_TIME' || t.accountabilityStatus === 'DONE_LATE'
    );
    
    if (!allDependenciesDone) {
      return 'BLOCKED_DEPENDENCIES';
    }
  }
  
  // 9. Check if talent availability covers this task
  if (talentAvailability && task.scheduledStart) {
    const taskDate = new Date(task.scheduledStart);
    const dayOfWeek = taskDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Check if talent has any availability on this day
    const weeklySlots = talentAvailability.weeklySlots || [];
    const hasAvailabilityOnDay = weeklySlots.some((slot: any) => slot.dayOfWeek === dayOfWeek);
    
    if (!hasAvailabilityOnDay && weeklySlots.length > 0) {
      // Talent has availability set, but not for this day
      return 'BLOCKED_AVAILABILITY';
    }
  }
  
  // ============================================
  // NEW: "START EARLIER" DECISION LOGIC
  // ============================================
  
  // 10. Check if task is scheduled for future
  if (task.scheduledStart) {
    const now = new Date();
    const taskStart = new Date(task.scheduledStart);
    
    if (taskStart > now) {
      // Task is scheduled in the future
      
      // NEW: Check if task has FIXED DATE (e.g., shoot day)
      if (task.isDateFixed === true) {
        // MUST wait until exact date - cannot start earlier
        return 'SCHEDULED';
      }
      
      // NEW: If NOT fixed date, check if project is ready
      // Project is PAID + APPROVED → talent CAN start earlier!
      if (isPaid && isClientApproved && isAdminApproved && 
          (projectStatus === 'IN_PROGRESS' || projectStatus === 'SCHEDULED')) {
        // Task is flexible AND project is ready → READY TO START!
        return 'READY_TO_START';
      }
      
      // Otherwise: scheduled for future, not ready yet
      return 'SCHEDULED';
    }
  }
  
  // 11. Task is ready to start NOW (all checks passed)
  if (projectStatus === 'IN_PROGRESS' || projectStatus === 'SCHEDULED') {
    return 'READY_TO_START';
  }
  
  // Default: pending
  return 'PENDING_PROJECT_START';
}

// ============================================
// GET BLOCKAGE REASON (human-readable)
// ============================================

export function getBlockageReason(
  task: OrderTask,
  order: Order,
  talentTaskStatus: TalentTaskStatus,
  language: 'pl' | 'en' = 'pl'
): string | null {
  if (talentTaskStatus === 'READY_TO_START' || talentTaskStatus === 'IN_PROGRESS' || talentTaskStatus === 'DONE') {
    return null; // No blockage
  }
  
  // NEW: Enhanced messages with specific blockage reasons
  const messages = {
    pl: {
      PENDING_PROJECT_START: 'Projekt jeszcze nie został oficjalnie rozpoczęty',
      BLOCKED_PAYMENT: '❌ Nie możesz jeszcze zacząć – czekamy na opłacenie projektu przez klienta',
      BLOCKED_ADMIN: '❌ Projekt czeka na akcept producenta/admina. Dostaniesz powiadomienie, gdy będzie można zacząć',
      BLOCKED_DEPENDENCIES: `❌ Czekamy na zakończenie innych zadań: ${task.dependencies?.join(', ') || 'brak danych'}`,
      BLOCKED_CLIENT: '❌ ' + (task.blockedReason || 'Projekt czeka na akceptację klienta. Dostaniesz powiadomienie, gdy będzie można zacząć'),
      BLOCKED_AVAILABILITY: '⚠️ Twoja dostępność czasowa nie obejmuje tego terminu. Zaktualizuj swoją dostępność w profilu',
      SCHEDULED: task.isDateFixed 
        ? `📅 To zadanie (np. dzień zdjęciowy) jest przypisane do konkretnej daty: ${task.scheduledStart ? new Date(task.scheduledStart).toLocaleDateString('pl-PL') : 'termin'}. Nie można go zrobić wcześniej.`
        : `📅 Zadanie zaplanowane na ${task.scheduledStart ? new Date(task.scheduledStart).toLocaleDateString('pl-PL') : 'późniejszy termin'}. Możesz zacząć wcześniej, gdy projekt będzie opłacony i zaakceptowany.`,
      READY_FOR_REVIEW: 'Zadanie czeka na review klienta',
      NEEDS_CHANGES: 'Klient poprosił o poprawki',
    },
    en: {
      PENDING_PROJECT_START: 'Project has not officially started yet',
      BLOCKED_PAYMENT: '❌ Cannot start yet – waiting for client to pay for the project',
      BLOCKED_ADMIN: '❌ Project is waiting for producer/admin approval. You will be notified when you can start',
      BLOCKED_DEPENDENCIES: `❌ Waiting for other tasks to complete: ${task.dependencies?.join(', ') || 'no data'}`,
      BLOCKED_CLIENT: '❌ ' + (task.blockedReason || 'Project is waiting for client approval. You will be notified when you can start'),
      BLOCKED_AVAILABILITY: '⚠️ Your availability does not cover this time slot. Update your availability in profile',
      SCHEDULED: task.isDateFixed 
        ? `📅 This task (e.g., shoot day) is assigned to a specific date: ${task.scheduledStart ? new Date(task.scheduledStart).toLocaleDateString('en-US') : 'date'}. Cannot be done earlier.`
        : `📅 Task scheduled for ${task.scheduledStart ? new Date(task.scheduledStart).toLocaleDateString('en-US') : 'later date'}. You can start earlier once the project is paid and approved.`,
      READY_FOR_REVIEW: 'Task is waiting for client review',
      NEEDS_CHANGES: 'Client requested changes',
    }
  };
  
  return messages[language][talentTaskStatus] || null;
}

// ============================================
// CHECK IF PROJECT IS ACTIVE (for talent dashboard)
// ============================================

export function isProjectActiveForTalent(order: Order, talentId: string): boolean {
  const projectStatus = getProjectStatus(order);
  
  // Project is active if it's in one of these states
  const activeStatuses: ProjectStatus[] = [
    'PENDING_PAYMENT',
    'PENDING_PRODUCER_REVIEW',
    'SCHEDULED',
    'IN_PROGRESS',
    'ON_HOLD',
  ];
  
  if (!activeStatuses.includes(projectStatus)) {
    return false;
  }
  
  // Check if talent is assigned to at least one task
  const tasks = order.tasks || [];
  const hasAssignedTasks = tasks.some(task => 
    task.ownerTalentId === talentId ||
    task.supportingTalentIds?.includes(talentId) ||
    task.assignments?.some(a => a.talentId === talentId)
  );
  
  return hasAssignedTasks;
}

// ============================================
// GET PROJECT STATUS LABEL (human-readable)
// ============================================

export function getProjectStatusLabel(projectStatus: ProjectStatus, language: 'pl' | 'en' = 'pl'): string {
  const labels = {
    pl: {
      DRAFT: 'Szkic',
      PENDING_PAYMENT: 'Czeka na płatność',
      PENDING_PRODUCER_REVIEW: 'W weryfikacji',
      SCHEDULED: 'Zaplanowany',
      IN_PROGRESS: 'W realizacji',
      ON_HOLD: 'Wstrzymany',
      COMPLETED: 'Ukończony',
      DELIVERED: 'Dostarczony',
      CANCELLED: 'Anulowany',
    },
    en: {
      DRAFT: 'Draft',
      PENDING_PAYMENT: 'Pending Payment',
      PENDING_PRODUCER_REVIEW: 'Under Review',
      SCHEDULED: 'Scheduled',
      IN_PROGRESS: 'In Progress',
      ON_HOLD: 'On Hold',
      COMPLETED: 'Completed',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
    }
  };
  
  return labels[language][projectStatus] || projectStatus;
}

// ============================================
// GET PROJECT STATUS COLOR
// ============================================

export function getProjectStatusColor(projectStatus: ProjectStatus): string {
  const colors: Record<ProjectStatus, string> = {
    DRAFT: 'bg-gray-100 text-gray-700',
    PENDING_PAYMENT: 'bg-yellow-100 text-yellow-700',
    PENDING_PRODUCER_REVIEW: 'bg-blue-100 text-blue-700',
    SCHEDULED: 'bg-indigo-100 text-indigo-700',
    IN_PROGRESS: 'bg-purple-100 text-purple-700',
    ON_HOLD: 'bg-orange-100 text-orange-700',
    COMPLETED: 'bg-green-100 text-green-700',
    DELIVERED: 'bg-emerald-100 text-emerald-700',
    CANCELLED: 'bg-red-100 text-red-700',
  };
  
  return colors[projectStatus] || 'bg-gray-100 text-gray-700';
}

// ============================================
// COUNT TASKS BY STATUS FOR PROJECT
// ============================================

export function getTaskCountsByStatus(
  order: Order,
  talentId: string,
  talentAvailability?: any
): {
  readyToStart: number;
  inProgress: number;
  waitingForClient: number;
  done: number;
  blocked: number;
} {
  const tasks = order.tasks || [];
  const talentTasks = tasks.filter(task =>
    task.ownerTalentId === talentId ||
    task.supportingTalentIds?.includes(talentId) ||
    task.assignments?.some(a => a.talentId === talentId)
  );
  
  const counts = {
    readyToStart: 0,
    inProgress: 0,
    waitingForClient: 0,
    done: 0,
    blocked: 0,
  };
  
  talentTasks.forEach(task => {
    const status = getTalentTaskStatus(task, order, talentId, talentAvailability);
    
    if (status === 'READY_TO_START') counts.readyToStart++;
    else if (status === 'IN_PROGRESS') counts.inProgress++;
    else if (status === 'BLOCKED_CLIENT' || status === 'READY_FOR_REVIEW' || status === 'NEEDS_CHANGES') counts.waitingForClient++;
    else if (status === 'DONE') counts.done++;
    else counts.blocked++; // All other blocked states
  });
  
  return counts;
}