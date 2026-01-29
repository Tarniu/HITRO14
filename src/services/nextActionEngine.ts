/**
 * NEXT ACTION ENGINE - System ciągłego domykania spraw
 * 
 * Analizuje stan projektu i użytkownika, aby określić:
 * - Najważniejszą rzecz do zrobienia (primaryAction)
 * - Dodatkowe sensowne kroki (secondaryActions)
 * - Blokady projektu (blockingIssues)
 * - Project Health & Progress
 * - Gamification stats
 */

import { Order, ViewMode, OrderTask, TaskState, TaskPriority, ProjectBlocker, ProjectBlockerType, NextAction, NextActionEngineResult, UserBadge } from '../types/core';

// ============================================================================
// ANALIZA STANU PROJEKTU - Project Blockers
// ============================================================================

export function analyzeProjectBlockers(order: Order): ProjectBlocker[] {
  const blockers: ProjectBlocker[] = [];
  const now = new Date();

  // MISSING_PRODUCTION_MANAGER
  if (!order.productionManagerId || order.productionManagerAssignmentStatus === 'PENDING' || order.productionManagerAssignmentStatus === 'FAILED') {
    blockers.push({
      type: 'MISSING_PRODUCTION_MANAGER',
      severity: 'CRITICAL',
      titleForClient: 'Przypisujemy opiekuna produkcji',
      descriptionForClient: 'Za chwilę zostanie wyznaczona osoba, która będzie prowadziła Twój projekt od A do Z.',
      titleForTalent: 'Brak opiekuna produkcji',
      descriptionForTalent: 'Projekt czeka na przypisanie kierownika produkcji. Nie musisz nic robić.',
      titleForAdmin: '⚠️ Brak przypisanego kierownika produkcji',
      descriptionForAdmin: 'Projekt nie ma opiekuna produkcji. Przypisz go ręcznie lub uruchom auto-assign ponownie.',
      actionLabel: 'Przypisz opiekuna produkcji',
      actionTarget: { screen: 'order-details', tab: 'overview' },
      createdAt: new Date().toISOString(),
      blockedSince: order.createdAt,
      estimatedImpactDays: 999, // Blokuje wszystko
    });
  }

  // MISSING_BRIEF or BRIEF_WEAK
  const briefCompleteness = order.brief?.completenessScore || 0;
  if (briefCompleteness < 60) {
    blockers.push({
      type: 'MISSING_BRIEF',
      severity: briefCompleteness === 0 ? 'CRITICAL' : 'HIGH',
      titleForClient: 'Brief jest niepełny',
      descriptionForClient: `Brief ma kompletność ${briefCompleteness}%. Uzupełnij go, aby zespół dokładnie wiedział, co masz na myśli.`,
      titleForTalent: 'Brief niepełny',
      descriptionForTalent: 'Klient jeszcze dopracowuje brief. Czekamy na więcej informacji.',
      titleForAdmin: `Brief niepełny (${briefCompleteness}%)`,
      descriptionForAdmin: `Brief wymaga uzupełnienia. Rozważ zaproponowanie konsultacji briefu klientowi.`,
      actionLabel: 'Uzupełnij brief',
      actionTarget: { screen: 'order-details', tab: 'brief' },
      createdAt: new Date().toISOString(),
      estimatedImpactDays: 5,
    });
  }

  // MISSING_PAYMENT
  if (order.financials && !order.financials.baseCompensation.paid && order.status === 'pending_payment') {
    blockers.push({
      type: 'MISSING_PAYMENT',
      severity: 'CRITICAL',
      titleForClient: 'Wymagana płatność',
      descriptionForClient: 'Opłać projekt, abyśmy mogli zacząć pracę. Bez płatności zespół nie może ruszyć.',
      titleForTalent: 'Czekamy na płatność',
      descriptionForTalent: 'Projekt czeka na opłatę od klienta. Nie musisz nic robić.',
      titleForAdmin: 'Brak płatności podstawowej',
      descriptionForAdmin: `Projekt ${order.orderNumber} czeka na płatność ${order.financials.baseCompensation.amount} ${order.financials.currency}.`,
      actionLabel: 'Opłać projekt',
      actionTarget: { screen: 'payment' },
      createdAt: new Date().toISOString(),
      estimatedImpactDays: 999,
    });
  }

  // MISSING_TALENTS - brak przypisanych talentów do zadań
  const tasksWithoutTalents = order.tasks.filter(task => 
    task.ownerType === 'TALENT' && !task.ownerUserId && task.status !== 'completed'
  );
  if (tasksWithoutTalents.length > 0) {
    blockers.push({
      type: 'MISSING_TALENTS',
      severity: 'HIGH',
      titleForClient: 'Dobieramy ekipę',
      descriptionForClient: `Opiekun produkcji dobiera odpowiednich specjalistów do ${tasksWithoutTalents.length} zadań.`,
      titleForTalent: 'Brak przypisań do zadań',
      descriptionForTalent: 'Niektóre zadania czekają na przypisanie talentów.',
      titleForAdmin: `${tasksWithoutTalents.length} zadań bez przypisanych talentów`,
      descriptionForAdmin: 'Przypisz talenty do zadań, aby móc ruszyć z produkcją.',
      actionLabel: 'Przypisz talenty',
      actionTarget: { screen: 'order-details', tab: 'talents' },
      createdAt: new Date().toISOString(),
      estimatedImpactDays: 3,
    });
  }

  // TASKS_OVERDUE - zadania po terminie
  const overdueTasks = order.tasks.filter(task => {
    if (task.status === 'completed' || !task.expectedEndDate) return false;
    const endDate = new Date(task.expectedEndDate);
    return endDate < now;
  });
  if (overdueTasks.length > 0) {
    blockers.push({
      type: 'TASKS_OVERDUE',
      severity: overdueTasks.length > 3 ? 'CRITICAL' : 'HIGH',
      titleForClient: 'Niektóre zadania są opóźnione',
      descriptionForClient: `${overdueTasks.length} ${overdueTasks.length === 1 ? 'zadanie jest' : 'zadań jest'} po terminie. Opiekun produkcji pracuje nad rozwiązaniem.`,
      titleForTalent: `${overdueTasks.length} zadań po terminie`,
      descriptionForTalent: 'Sprawdź swoje zadania i zaktualizuj status lub przesuń terminy.',
      titleForAdmin: `ALARM: ${overdueTasks.length} zadań po terminie`,
      descriptionForAdmin: 'Wymagana natychmiastowa akcja - przeanalizuj przyczyny i dostosuj harmonogram.',
      actionLabel: 'Zobacz opóźnione zadania',
      actionTarget: { screen: 'order-details', tab: 'schedule' },
      createdAt: new Date().toISOString(),
      estimatedImpactDays: overdueTasks.length,
    });
  }

  // NO_TASKS_ASSIGNED - projekt bez zadań (po opłaceniu)
  if (order.financials && order.tasks.length === 0 && order.financials.baseCompensation.paid) {
    blockers.push({
      type: 'NO_TASKS_ASSIGNED',
      severity: 'HIGH',
      titleForClient: 'Planujemy harmonogram',
      descriptionForClient: 'Opiekun produkcji właśnie układa harmonogram prac. Za chwilę pojawią się szczegóły.',
      titleForTalent: 'Brak zadań w projekcie',
      descriptionForTalent: 'Projekt czeka na utworzenie harmonogramu przez opiekuna produkcji.',
      titleForAdmin: 'Projekt bez zadań',
      descriptionForAdmin: `Projekt ${order.orderNumber} jest opłacony, ale nie ma zadań. Wygeneruj harmonogram.`,
      actionLabel: 'Wygeneruj harmonogram',
      actionTarget: { screen: 'order-details', tab: 'schedule' },
      createdAt: new Date().toISOString(),
      estimatedImpactDays: 2,
    });
  }

  // WAITING_FOR_CLIENT_DECISION - pending additional fees
  if (order.financials) {
    const pendingFees = order.financials.additionalFees.filter(fee => fee.status === 'PENDING_APPROVAL');
    if (pendingFees.length > 0) {
      const totalPending = pendingFees.reduce((sum, fee) => sum + fee.amount, 0);
      blockers.push({
        type: 'WAITING_FOR_CLIENT_DECISION',
        severity: 'MEDIUM',
        titleForClient: 'Wymagana Twoja decyzja',
        descriptionForClient: `Czekamy na zatwierdzenie dodatkowych kosztów (${totalPending} ${order.financials.currency}).`,
        titleForTalent: 'Czekamy na decyzję klienta',
        descriptionForTalent: 'Klient musi zatwierdzić dodatkowe koszty. Nie musisz nic robić.',
        titleForAdmin: `Czekamy na akceptację ${pendingFees.length} dodatkowych opłat`,
        descriptionForAdmin: `Łącznie ${totalPending} ${order.financials.currency} czeka na zatwierdzenie.`,
        actionLabel: 'Sprawdź dodatkowe koszty',
        actionTarget: { screen: 'order-details', tab: 'financials' },
        createdAt: new Date().toISOString(),
        estimatedImpactDays: 1,
      });
    }
  }

  // Sort by severity
  const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  blockers.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return blockers;
}

// ============================================================================
// ANALIZA ZADAŃ - Task State Calculation
// ============================================================================

export function calculateTaskState(task: OrderTask, order: Order): TaskState {
  const now = new Date();

  // DONE
  if (task.status === 'completed') {
    return 'DONE';
  }

  // OVERDUE
  if (task.expectedEndDate && new Date(task.expectedEndDate) < now && task.status !== 'completed') {
    return 'OVERDUE';
  }

  // WAITING_ON_CLIENT
  if (task.status === 'waiting_for_client' || task.ownerType === 'CLIENT') {
    return 'WAITING_ON_CLIENT';
  }

  // WAITING_ON_ADMIN
  if (task.status === 'waiting_for_talent' && !task.ownerUserId) {
    return 'WAITING_ON_ADMIN'; // Czeka na przypisanie talentu przez admina
  }

  // BLOCKED - dependencies not met or payment not done
  if (task.dependencies && task.dependencies.length > 0) {
    const allDependenciesDone = task.dependencies.every(depId => {
      const depTask = order.tasks.find(t => t.id === depId);
      return depTask?.status === 'completed';
    });
    if (!allDependenciesDone) {
      return 'BLOCKED';
    }
  }

  // BLOCKED - payment required but not paid
  if (order.financials && !order.financials.baseCompensation.paid && order.status === 'pending_payment') {
    return 'BLOCKED';
  }

  // IN_PROGRESS
  if (task.status === 'in_progress' || task.actualStartDate) {
    return 'IN_PROGRESS';
  }

  // READY - all conditions met, can start now
  if (
    task.ownerUserId && // Has assigned person
    order.financials && order.financials.baseCompensation.paid && // Project is paid
    (!task.dependencies || task.dependencies.every(depId => order.tasks.find(t => t.id === depId)?.status === 'completed')) // Dependencies done
  ) {
    return 'READY';
  }

  // PLANNED - default state
  return 'PLANNED';
}

export function calculateTaskPriority(task: OrderTask, order: Order): TaskPriority {
  // CRITICAL - overdue and critical for timeline
  if (task.expectedEndDate && new Date(task.expectedEndDate) < new Date() && task.criticalForTimeline) {
    return 'CRITICAL';
  }

  // CRITICAL - client approval needed
  if (task.ownerType === 'CLIENT' && task.status !== 'completed') {
    return 'CRITICAL';
  }

  // HIGH - critical for timeline
  if (task.criticalForTimeline) {
    return 'HIGH';
  }

  // HIGH - due soon (within 2 days)
  if (task.expectedEndDate) {
    const daysUntilDue = (new Date(task.expectedEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
    if (daysUntilDue <= 2 && daysUntilDue > 0) {
      return 'HIGH';
    }
  }

  // NORMAL - default
  return 'NORMAL';
}

// ============================================================================
// PROJECT HEALTH & PROGRESS
// ============================================================================

export function calculateProjectHealth(order: Order): { health: number; label: string } {
  let health = 100;

  // Penalties
  const blockers = analyzeProjectBlockers(order);
  blockers.forEach(blocker => {
    switch (blocker.severity) {
      case 'CRITICAL':
        health -= 30;
        break;
      case 'HIGH':
        health -= 15;
        break;
      case 'MEDIUM':
        health -= 10;
        break;
      case 'LOW':
        health -= 5;
        break;
    }
  });

  // Brief completeness
  const briefCompleteness = order.brief?.completenessScore || 0;
  if (briefCompleteness < 60) {
    health -= 20;
  } else if (briefCompleteness < 80) {
    health -= 10;
  }

  // Overdue tasks
  const overdueTasks = order.tasks.filter(task => {
    if (task.status === 'completed' || !task.expectedEndDate) return false;
    return new Date(task.expectedEndDate) < new Date();
  });
  health -= overdueTasks.length * 5;

  // Clamp to 0-100
  health = Math.max(0, Math.min(100, health));

  // Label
  let label = '';
  if (health >= 80) {
    label = 'Na dobrym kursie 🚀';
  } else if (health >= 60) {
    label = 'Do ogarnięcia – kilka rzeczy przed nami';
  } else if (health >= 40) {
    label = 'Uwaga – projekt wymaga Twojej uwagi';
  } else {
    label = 'Krytyczny – lepiej zająć się tym dziś';
  }

  return { health, label };
}

export function calculateProjectProgress(order: Order): number {
  if (order.tasks.length === 0) return 0;

  const completedTasks = order.tasks.filter(task => task.status === 'completed').length;
  return Math.round((completedTasks / order.tasks.length) * 100);
}

// ============================================================================
// NEXT ACTION ENGINE - Main Function
// ============================================================================

export function generateNextActions(
  order: Order,
  userRole: ViewMode,
  userId?: string
): NextActionEngineResult {
  const blockers = analyzeProjectBlockers(order);
  const { health, label } = calculateProjectHealth(order);
  const progress = calculateProjectProgress(order);

  let primaryAction: NextAction | undefined;
  const secondaryActions: NextAction[] = [];

  // ===== CLIENT ACTIONS =====
  if (userRole === 'client') {
    // Priority 1: Payment required
    if (order.financials && !order.financials.baseCompensation.paid && order.status === 'pending_payment') {
      primaryAction = {
        id: `action_payment_${order.id}`,
        projectId: order.id,
        title: 'Opłać projekt, żebyśmy mogli zacząć pracę',
        description: `Projekt ${order.orderNumber} czeka na płatność ${order.financials.baseCompensation.amount} ${order.financials.currency}.`,
        benefit: 'Zespół ruszy z pracą natychmiast po potwierdzeniu płatności.',
        priority: 'CRITICAL',
        category: 'PAYMENT',
        ctaLabel: 'Opłać projekt',
        ctaTarget: { screen: 'payment', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 2: Pending additional fees approval
    if (order.financials) {
      const pendingFees = order.financials.additionalFees.filter(fee => fee.status === 'PENDING_APPROVAL');
      if (pendingFees.length > 0 && !primaryAction) {
        const totalPending = pendingFees.reduce((sum, fee) => sum + fee.amount, 0);
        primaryAction = {
          id: `action_approve_fees_${order.id}`,
          projectId: order.id,
          title: `Zatwierdź dodatkowe koszty (${totalPending} ${order.financials.currency})`,
          description: `${pendingFees.length} ${pendingFees.length === 1 ? 'opłata wymaga' : 'opłat wymaga'} Twojej akceptacji.`,
          benefit: 'Zespół będzie mógł kontynuować pracę bez opóźnień.',
          priority: 'HIGH',
          category: 'APPROVAL',
          ctaLabel: 'Sprawdź dodatkowe koszty',
          ctaTarget: { screen: 'order-details', tab: 'financials', orderId: order.id },
          createdAt: new Date().toISOString(),
        };
      }
    }

    // Priority 3: Brief incomplete
    const briefCompleteness = order.brief?.completenessScore || 0;
    if (briefCompleteness < 60 && !primaryAction) {
      primaryAction = {
        id: `action_complete_brief_${order.id}`,
        projectId: order.id,
        title: 'Uzupełnij brief projektu',
        description: `Brief ma kompletność ${briefCompleteness}%. Im więcej szczegółów, tym lepiej dopasujemy produkcję.`,
        benefit: 'Lepszy brief = film dokładnie taki, jakiego potrzebujesz.',
        priority: 'HIGH',
        category: 'BRIEF',
        ctaLabel: 'Uzupełnij brief',
        ctaTarget: { screen: 'order-details', tab: 'brief', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 4: Client approval tasks
    const clientApprovalTasks = order.tasks.filter(task => 
      task.ownerType === 'CLIENT' && task.status !== 'completed'
    );
    if (clientApprovalTasks.length > 0 && !primaryAction) {
      const task = clientApprovalTasks[0];
      primaryAction = {
        id: `action_approve_task_${task.id}`,
        projectId: order.id,
        title: task.name,
        description: task.description || 'Czekamy na Twoją akceptację.',
        benefit: 'Zespół będzie mógł przejść do następnego etapu.',
        priority: 'HIGH',
        category: 'APPROVAL',
        ctaLabel: 'Zobacz i zatwierdź',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Secondary actions
    if (briefCompleteness < 80 && briefCompleteness >= 60) {
      secondaryActions.push({
        id: `action_improve_brief_${order.id}`,
        projectId: order.id,
        title: 'Dopracuj brief',
        description: `Brief można jeszcze bardziej dopracować (obecna kompletność: ${briefCompleteness}%).`,
        priority: 'MEDIUM',
        category: 'BRIEF',
        ctaLabel: 'Edytuj brief',
        ctaTarget: { screen: 'order-details', tab: 'brief', orderId: order.id },
        createdAt: new Date().toISOString(),
      });
    }

    secondaryActions.push({
      id: `action_check_progress_${order.id}`,
      projectId: order.id,
      title: 'Zobacz postęp projektu',
      description: 'Sprawdź, na jakim etapie jest produkcja.',
      priority: 'LOW',
      category: 'REVIEW',
      ctaLabel: 'Zobacz status',
      ctaTarget: { screen: 'order-details', tab: 'overview', orderId: order.id },
      createdAt: new Date().toISOString(),
    });

    secondaryActions.push({
      id: `action_chat_${order.id}`,
      projectId: order.id,
      title: 'Napisz do opiekuna produkcji',
      description: 'Masz pytania? Opiekun produkcji jest do Twojej dyspozycji.',
      priority: 'LOW',
      category: 'COMMUNICATION',
      ctaLabel: 'Otwórz czat',
      ctaTarget: { screen: 'order-details', tab: 'activity', orderId: order.id },
      createdAt: new Date().toISOString(),
    });
  }

  // ===== TALENT ACTIONS =====
  if (userRole === 'talent' && userId) {
    // Find tasks assigned to this talent
    const myTasks = order.tasks.filter(task => task.ownerUserId === userId);
    const myReadyTasks = myTasks.filter(task => calculateTaskState(task, order) === 'READY');
    const myInProgressTasks = myTasks.filter(task => task.status === 'in_progress');

    // Priority 1: Tasks ready to start
    if (myReadyTasks.length > 0) {
      const task = myReadyTasks[0]; // Najbliższy deadline
      primaryAction = {
        id: `action_start_task_${task.id}`,
        projectId: order.id,
        title: task.name,
        description: task.description || 'To zadanie jest gotowe do rozpoczęcia.',
        benefit: `Deadline: ${task.expectedEndDate ? new Date(task.expectedEndDate).toLocaleDateString('pl-PL') : 'nie ustawiony'}`,
        priority: calculateTaskPriority(task, order),
        category: 'TASK',
        ctaLabel: 'Rozpocznij zadanie',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 2: Tasks in progress
    if (myInProgressTasks.length > 0 && !primaryAction) {
      const task = myInProgressTasks[0];
      primaryAction = {
        id: `action_continue_task_${task.id}`,
        projectId: order.id,
        title: `Kontynuuj: ${task.name}`,
        description: task.description || 'To zadanie jest w trakcie realizacji.',
        benefit: `Deadline: ${task.expectedEndDate ? new Date(task.expectedEndDate).toLocaleDateString('pl-PL') : 'nie ustawiony'}`,
        priority: calculateTaskPriority(task, order),
        category: 'TASK',
        ctaLabel: 'Zobacz szczegóły',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // No tasks assigned or all done
    if (!primaryAction) {
      if (myTasks.length === 0) {
        primaryAction = {
          id: `action_wait_${order.id}`,
          projectId: order.id,
          title: 'Czekamy na przypisanie zadań',
          description: 'Opiekun produkcji wkrótce przypisze Ci zadania.',
          priority: 'LOW',
          category: 'TASK',
          ctaLabel: 'Zobacz projekt',
          ctaTarget: { screen: 'order-details', tab: 'overview', orderId: order.id },
          createdAt: new Date().toISOString(),
        };
      } else {
        primaryAction = {
          id: `action_all_done_${order.id}`,
          projectId: order.id,
          title: '✅ Wszystkie Twoje zadania wykonane',
          description: 'Etap ukończony. Czekamy na kolejne kroki.',
          priority: 'LOW',
          category: 'TASK',
          ctaLabel: 'Zobacz projekt',
          ctaTarget: { screen: 'order-details', tab: 'overview', orderId: order.id },
          createdAt: new Date().toISOString(),
        };
      }
    }

    // Secondary actions for talent
    if (myReadyTasks.length > 1) {
      const secondTask = myReadyTasks[1];
      secondaryActions.push({
        id: `action_next_task_${secondTask.id}`,
        projectId: order.id,
        title: `Następne: ${secondTask.name}`,
        description: 'To zadanie też czeka na Ciebie.',
        priority: 'MEDIUM',
        category: 'TASK',
        ctaLabel: 'Zobacz zadanie',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      });
    }

    secondaryActions.push({
      id: `action_check_schedule_${order.id}`,
      projectId: order.id,
      title: 'Sprawdź harmonogram projektu',
      description: 'Zobacz wszystkie nadchodzące zadania.',
      priority: 'LOW',
      category: 'REVIEW',
      ctaLabel: 'Zobacz harmonogram',
      ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
      createdAt: new Date().toISOString(),
    });
  }

  // ===== ADMIN / PM ACTIONS =====
  if (userRole === 'admin' || userRole === 'production_manager') {
    // Priority 1: No production manager assigned
    if (!order.productionManagerId || order.productionManagerAssignmentStatus !== 'ASSIGNED') {
      primaryAction = {
        id: `action_assign_pm_${order.id}`,
        projectId: order.id,
        title: 'Przypisz opiekuna produkcji',
        description: `Projekt ${order.orderNumber} nie ma przypisanego kierownika produkcji.`,
        benefit: 'Bez PM projekt nie może ruszyć dalej.',
        priority: 'CRITICAL',
        category: 'SETUP',
        ctaLabel: 'Przypisz PM',
        ctaTarget: { screen: 'order-details', tab: 'overview', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 2: No tasks created but project is paid
    if (order.financials && order.tasks.length === 0 && order.financials.baseCompensation.paid && !primaryAction) {
      primaryAction = {
        id: `action_create_schedule_${order.id}`,
        projectId: order.id,
        title: 'Wygeneruj harmonogram produkcji',
        description: `Projekt ${order.orderNumber} jest opłacony, ale nie ma zadań.`,
        benefit: 'Harmonogram pozwoli zespołowi zacząć pracę.',
        priority: 'CRITICAL',
        category: 'SETUP',
        ctaLabel: 'Utwórz harmonogram',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 3: Tasks without assigned talents
    const unassignedTasks = order.tasks.filter(task => 
      task.ownerType === 'TALENT' && !task.ownerUserId && task.status !== 'completed'
    );
    if (unassignedTasks.length > 0 && !primaryAction) {
      primaryAction = {
        id: `action-assign-talents`,
        title: `${unassignedTasks} ${unassignedTasks === 1 ? 'zadanie wymaga' : 'zadań wymaga'} przypisania talentów`,
        description: 'Bez przypisanej obsady zadania nie mogą wystartować. Przypisz talenty ręcznie lub użyj auto-assign.',
        priority: 'HIGH',
        category: 'SETUP',
        ctaLabel: 'Przypisz talenty',
        ctaTarget: { screen: 'order-details', tab: 'talents', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Priority 4: Overdue tasks
    const overdueTasks = order.tasks.filter(task => {
      if (task.status === 'completed' || !task.expectedEndDate) return false;
      return new Date(task.expectedEndDate) < new Date();
    });
    if (overdueTasks.length > 0 && !primaryAction) {
      primaryAction = {
        id: `action_fix_overdue_${order.id}`,
        projectId: order.id,
        title: `Rozwiąż ${overdueTasks.length} opóźnionych zadań`,
        description: 'Projekt ma zadania po terminie. Wymaga interwencji.',
        benefit: 'Unikniesz dalszych opóźnień i niezadowolenia klienta.',
        priority: 'CRITICAL',
        category: 'TASK',
        ctaLabel: 'Zobacz opóźnione zadania',
        ctaTarget: { screen: 'order-details', tab: 'schedule', orderId: order.id },
        createdAt: new Date().toISOString(),
      };
    }

    // Secondary actions for admin
    if (health < 80) {
      secondaryActions.push({
        id: `action_improve_health_${order.id}`,
        projectId: order.id,
        title: 'Popraw zdrowie projektu',
        description: `Projekt ma health ${health}%. Sprawdź blokery.`,
        priority: 'MEDIUM',
        category: 'REVIEW',
        ctaLabel: 'Analiza projektu',
        ctaTarget: { screen: 'order-details', tab: 'overview', orderId: order.id },
        createdAt: new Date().toISOString(),
      });
    }

    const briefCompleteness = order.brief?.completenessScore || 0;
    if (briefCompleteness < 70) {
      secondaryActions.push({
        id: `action_brief_consultation_${order.id}`,
        projectId: order.id,
        title: 'Zaproponuj konsultację briefu',
        description: `Brief ma ${briefCompleteness}% kompletności. Konsultacja pomoże.`,
        priority: 'MEDIUM',
        category: 'BRIEF',
        ctaLabel: 'Kontakt z klientem',
        ctaTarget: { screen: 'order-details', tab: 'activity', orderId: order.id },
        createdAt: new Date().toISOString(),
      });
    }
  }

  return {
    projectId: order.id,
    primaryAction,
    secondaryActions: secondaryActions.slice(0, 4), // Max 4 secondary actions
    blockingIssues: blockers,
    projectHealth: health,
    projectHealthLabel: label,
    projectProgress: progress,
  };
}

// ============================================================================
// GAMIFICATION - User Stats & Badges
// ============================================================================

export function calculateUserStats(userId: string, orders: Order[]): any {
  // This will be implemented with real data later
  // For now, return mock stats
  return {
    userId,
    tasksCompleted: 45,
    tasksOnTime: 42,
    tasksLate: 3,
    onTimePercentage: 93,
    currentStreak: 7,
    badges: [
      {
        type: 'ON_TIME_PERFORMER',
        label: 'On-time performer',
        description: 'Wykonuje zadania przed terminem',
        iconEmoji: '⚡',
        earnedAt: new Date().toISOString(),
      },
    ],
  };
}