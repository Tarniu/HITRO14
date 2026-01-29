/**
 * TALENT RESPONSIBILITY SERVICE
 * 
 * Zarządza odpowiedzialnością talentów za projekty:
 * - Priorytetyzacja projektów (starsze = wyższy priorytet)
 * - Wykrywanie przeciążeń
 * - Blokady przed nadmiernym obciążeniem
 * - Logika akceptacji/wycofania
 */

import { TalentProjectAssignment, Order, OrderTask } from '../types/core';

// ============================================================================
// PRIORITY MANAGEMENT
// ============================================================================

/**
 * Kalkuluje priorityIndex dla nowego assignment
 * Im niższy index, tym wyższy priorytet (starsze projekty)
 */
export function calculatePriorityIndex(
  existingAssignments: TalentProjectAssignment[]
): number {
  const acceptedAssignments = existingAssignments.filter(
    (a) => a.status === 'ACCEPTED'
  );

  if (acceptedAssignments.length === 0) {
    return 1; // First project
  }

  // Find highest priority index and add 1
  const maxIndex = Math.max(
    ...acceptedAssignments.map((a) => a.priorityIndex)
  );
  
  return maxIndex + 1;
}

/**
 * Sortuje assignments po priorytecie (najstarsze najpierw)
 */
export function sortByPriority(
  assignments: TalentProjectAssignment[]
): TalentProjectAssignment[] {
  return [...assignments].sort((a, b) => a.priorityIndex - b.priorityIndex);
}

/**
 * Zwraca label priorytetu dla UI
 */
export function getPriorityLabel(priorityIndex: number): string {
  if (priorityIndex === 1) return 'Priorytet 1 – najpierw to dowieź';
  if (priorityIndex === 2) return 'Priorytet 2';
  if (priorityIndex === 3) return 'Priorytet 3';
  return `Priorytet ${priorityIndex}`;
}

// ============================================================================
// WORKLOAD ANALYSIS
// ============================================================================

export type TalentWorkloadStatus = 
  | 'HEALTHY'           // Wszystko OK
  | 'MODERATE_LOAD'     // Sporo pracy, ale do ogarnięcia
  | 'HIGH_LOAD'         // Dużo pracy, ryzyko opóźnień
  | 'OVERLOADED'        // Przeciążony, nie powinien brać nowych projektów
  | 'CRITICAL';         // Krytycznie przeciążony, wymaga interwencji

export type TalentWorkloadAnalysis = {
  status: TalentWorkloadStatus;
  statusLabel: string;
  statusColor: string; // For UI
  
  // Stats
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  
  // Warnings
  warnings: string[];
  canTakeNewProject: boolean;
  shouldContactPM: boolean;
  
  // Priority breakdown
  highestPriorityProject?: TalentProjectAssignment;
  projectsNeedingAttention: TalentProjectAssignment[];
};

/**
 * Analizuje obciążenie pracą talenta
 */
export function analyzeTalentWorkload(
  assignments: TalentProjectAssignment[],
  orders: Order[]
): TalentWorkloadAnalysis {
  const activeAssignments = assignments.filter((a) => a.status === 'ACCEPTED');
  
  // Calculate stats
  const activeProjects = activeAssignments.length;
  const totalTasks = activeAssignments.reduce((sum, a) => sum + (a.totalTasksCount || 0), 0);
  const completedTasks = activeAssignments.reduce((sum, a) => sum + (a.completedTasksCount || 0), 0);
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = activeAssignments.reduce((sum, a) => sum + (a.overdueTasksCount || 0), 0);

  const warnings: string[] = [];
  let status: TalentWorkloadStatus = 'HEALTHY';
  let canTakeNewProject = true;
  let shouldContactPM = false;

  // Analysis logic
  if (overdueTasks > 10) {
    status = 'CRITICAL';
    warnings.push(`Masz ${overdueTasks} zadań po terminie – wymaga natychmiastowej uwagi!`);
    canTakeNewProject = false;
    shouldContactPM = true;
  } else if (overdueTasks > 5) {
    status = 'OVERLOADED';
    warnings.push(`${overdueTasks} zadań po terminie – skup się na ich ukończeniu przed nowymi projektami.`);
    canTakeNewProject = false;
    shouldContactPM = true;
  } else if (activeProjects > 4) {
    status = 'OVERLOADED';
    warnings.push(`Masz ${activeProjects} aktywnych projektów – to bardzo dużo. Rozważ odmówienie nowych do czasu domknięcia starszych.`);
    canTakeNewProject = false;
    shouldContactPM = true;
  } else if (activeProjects > 3) {
    status = 'HIGH_LOAD';
    warnings.push(`${activeProjects} aktywne projekty – bardzo wysoki poziom obciążenia.`);
    canTakeNewProject = false;
  } else if (pendingTasks > 15) {
    status = 'HIGH_LOAD';
    warnings.push(`${pendingTasks} zadań do wykonania – skupi się na priorytetach.`);
    canTakeNewProject = false;
  } else if (activeProjects > 2 || pendingTasks > 10) {
    status = 'MODERATE_LOAD';
    warnings.push('Masz sporo pracy – upewnij się, że najpierw kończysz starsze projekty.');
  }

  // Find highest priority project
  const sortedAssignments = sortByPriority(activeAssignments);
  const highestPriorityProject = sortedAssignments[0];

  // Projects needing attention (overdue tasks or low completion)
  const projectsNeedingAttention = activeAssignments.filter(
    (a) => 
      (a.hasOverdueTasks && a.overdueTasksCount && a.overdueTasksCount > 0) ||
      (a.completionPercentage !== undefined && a.completionPercentage < 50)
  );

  // Status labels
  const statusLabels: Record<TalentWorkloadStatus, { label: string; color: string }> = {
    HEALTHY: { label: 'Wszystko OK 🟢', color: 'green' },
    MODERATE_LOAD: { label: 'Umiarkowane obciążenie 🟡', color: 'yellow' },
    HIGH_LOAD: { label: 'Wysokie obciążenie 🟠', color: 'orange' },
    OVERLOADED: { label: 'Przeciążony 🔴', color: 'red' },
    CRITICAL: { label: 'Krytyczne przeciążenie 🚨', color: 'red' },
  };

  return {
    status,
    statusLabel: statusLabels[status].label,
    statusColor: statusLabels[status].color,
    
    activeProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    
    warnings,
    canTakeNewProject,
    shouldContactPM,
    
    highestPriorityProject,
    projectsNeedingAttention,
  };
}

// ============================================================================
// NEW PROJECT ACCEPTANCE CHECKS
// ============================================================================

export type ProjectAcceptanceCheck = {
  canAccept: boolean;
  warnings: string[];
  blockers: string[];
  recommendation: string;
};

/**
 * Sprawdza czy talent powinien zaakceptować nowy projekt
 */
export function checkProjectAcceptance(
  talentId: string,
  newAssignment: TalentProjectAssignment,
  existingAssignments: TalentProjectAssignment[],
  orders: Order[]
): ProjectAcceptanceCheck {
  const workload = analyzeTalentWorkload(existingAssignments, orders);
  
  const warnings: string[] = [];
  const blockers: string[] = [];
  let canAccept = true;
  let recommendation = '';

  // Check workload status
  if (workload.status === 'CRITICAL' || workload.status === 'OVERLOADED') {
    blockers.push('Jesteś już przeciążony pracą. Przyjęcie nowego projektu spowoduje opóźnienia w starszych projektach.');
    canAccept = false;
    recommendation = 'Odrzuć projekt lub skontaktuj się z kierownikiem produkcji, aby omówić sytuację.';
  } else if (workload.status === 'HIGH_LOAD') {
    warnings.push('Masz już wysokie obciążenie pracą. Starsze projekty mogą być opóźnione.');
    warnings.push('Jeśli przyjmiesz ten projekt, będzie on miał najniższy priorytet.');
    recommendation = 'Rozważ odrzucenie lub poproś PM o realistyczne terminy dla tego projektu.';
  } else if (workload.status === 'MODERATE_LOAD') {
    warnings.push('Pamiętaj: starsze projekty mają priorytet. Ten projekt będzie niżej w kolejce.');
    recommendation = 'Możesz przyjąć, ale upewnij się, że najpierw kończysz starsze zobowiązania.';
  } else {
    recommendation = 'Możesz bezpiecznie przyjąć ten projekt.';
  }

  // Check time conflicts (if dates available)
  if (newAssignment.estimatedStartDate && newAssignment.estimatedEndDate) {
    const newStart = new Date(newAssignment.estimatedStartDate);
    const newEnd = new Date(newAssignment.estimatedEndDate);

    existingAssignments.forEach((existing) => {
      if (existing.status !== 'ACCEPTED') return;
      if (!existing.estimatedStartDate || !existing.estimatedEndDate) return;

      const existingStart = new Date(existing.estimatedStartDate);
      const existingEnd = new Date(existing.estimatedEndDate);

      // Check overlap
      if (
        (newStart >= existingStart && newStart <= existingEnd) ||
        (newEnd >= existingStart && newEnd <= existingEnd) ||
        (newStart <= existingStart && newEnd >= existingEnd)
      ) {
        warnings.push(
          `Nakładanie się terminów z projektem: ${existing.projectName} (${existing.role})`
        );
      }
    });
  }

  return {
    canAccept,
    warnings,
    blockers,
    recommendation,
  };
}

// ============================================================================
// TASK PRIORITIZATION
// ============================================================================

export type PrioritizedTask = {
  task: OrderTask;
  order: Order;
  assignment: TalentProjectAssignment;
  priorityScore: number; // Higher = more urgent
  priorityLabel: string;
  reason: string;
};

/**
 * Priorytetyzuje zadania talenta (starsze projekty najpierw)
 */
export function prioritizeTalentTasks(
  talentId: string,
  assignments: TalentProjectAssignment[],
  orders: Order[]
): PrioritizedTask[] {
  const prioritizedTasks: PrioritizedTask[] = [];

  assignments.forEach((assignment) => {
    if (assignment.status !== 'ACCEPTED') return;

    const order = orders.find((o) => o.id === assignment.orderId);
    if (!order) return;

    // Get tasks assigned to this talent in this assignment
    const tasks = order.tasks.filter(
      (t) => assignment.assignedTaskIds.includes(t.id) && t.status !== 'completed'
    );

    tasks.forEach((task) => {
      let priorityScore = 0;
      let priorityLabel = '';
      let reason = '';

      // Base score from project priority (lower priorityIndex = higher score)
      const baseScore = (100 - assignment.priorityIndex * 10);
      priorityScore += baseScore;

      // Overdue tasks get MASSIVE priority
      if (task.expectedEndDate && new Date(task.expectedEndDate) < new Date()) {
        const daysOverdue = Math.ceil(
          (new Date().getTime() - new Date(task.expectedEndDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        priorityScore += 1000 + daysOverdue * 10;
        priorityLabel = '🚨 PO TERMINIE';
        reason = `Zadanie po terminie (${daysOverdue} dni)`;
      }
      // Tasks due soon
      else if (task.expectedEndDate) {
        const daysUntil = Math.ceil(
          (new Date(task.expectedEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (daysUntil <= 1) {
          priorityScore += 500;
          priorityLabel = '🔥 PILNE (dziś/jutro)';
          reason = `Deadline: ${daysUntil === 0 ? 'dziś' : 'jutro'}`;
        } else if (daysUntil <= 3) {
          priorityScore += 300;
          priorityLabel = '⚡ Bardzo pilne';
          reason = `Deadline za ${daysUntil} dni`;
        } else if (daysUntil <= 7) {
          priorityScore += 100;
          priorityLabel = '⏰ Pilne';
          reason = `Deadline za ${daysUntil} dni`;
        }
      }

      // Critical for timeline
      if (task.criticalForTimeline) {
        priorityScore += 200;
        if (!priorityLabel) {
          priorityLabel = '⭐ Krytyczne dla projektu';
          reason = 'Opóźnienie zablokuje cały projekt';
        }
      }

      // In progress tasks get slight boost
      if (task.status === 'in_progress') {
        priorityScore += 50;
      }

      // Default label if none assigned
      if (!priorityLabel) {
        priorityLabel = `Priorytet ${assignment.priorityIndex}`;
        reason = `Z projektu: ${assignment.projectName}`;
      }

      prioritizedTasks.push({
        task,
        order,
        assignment,
        priorityScore,
        priorityLabel,
        reason,
      });
    });
  });

  // Sort by priority score (highest first)
  return prioritizedTasks.sort((a, b) => b.priorityScore - a.priorityScore);
}

// ============================================================================
// PM HELPERS - Auto-assign blocking
// ============================================================================

export type AutoAssignCheck = {
  canAutoAssign: boolean;
  reason?: string;
  requiresManualReview: boolean;
  workloadAnalysis: TalentWorkloadAnalysis;
};

/**
 * Sprawdza czy talent może być automatycznie przypisany do nowego projektu
 * (blokada przed przeciążeniem)
 */
export function checkAutoAssignEligibility(
  talentId: string,
  assignments: TalentProjectAssignment[],
  orders: Order[]
): AutoAssignCheck {
  const workload = analyzeTalentWorkload(assignments, orders);

  // HARD BLOCKS - absolutely cannot auto-assign
  if (workload.overdueTasks > 5) {
    return {
      canAutoAssign: false,
      reason: `Talent ma ${workload.overdueTasks} zadań po terminie. Wymaga ręcznej decyzji PM.`,
      requiresManualReview: true,
      workloadAnalysis: workload,
    };
  }

  if (workload.activeProjects > 3) {
    return {
      canAutoAssign: false,
      reason: `Talent ma już ${workload.activeProjects} aktywnych projektów. Wymaga ręcznej decyzji PM.`,
      requiresManualReview: true,
      workloadAnalysis: workload,
    };
  }

  // SOFT BLOCKS - can assign but requires manual review
  if (workload.status === 'HIGH_LOAD') {
    return {
      canAutoAssign: true, // Technically can, but...
      reason: `Talent ma wysokie obciążenie (${workload.activeProjects} projektów, ${workload.pendingTasks} zadań). Rozważ ręczny wybór lub zmniejszenie obciążenia.`,
      requiresManualReview: true,
      workloadAnalysis: workload,
    };
  }

  // OK to auto-assign
  return {
    canAutoAssign: true,
    requiresManualReview: false,
    workloadAnalysis: workload,
  };
}
