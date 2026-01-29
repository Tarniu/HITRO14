/**
 * PROJECT HEALTH SERVICE
 * 
 * Kalkuluje status zdrowia projektu i generuje Call-to-Action dla klienta
 */

import { Order, ProjectHealth, ProjectHealthStatus, OrderTask } from '../types/core';

export function calculateProjectHealth(order: Order): ProjectHealth {
  const now = new Date();
  
  // 1. Check payment status
  if (order.paymentStatus !== 'PAID' && order.status === 'pending_payment') {
    return {
      status: 'AWAITING_CLIENT',
      explanationForClient: 'Projekt czeka na opłacenie, żeby produkcja mogła się rozpocząć.',
      explanationForPM: `Payment pending for ${order.orderNumber}`,
      ctaLabel: 'Opłać projekt teraz',
      ctaAction: 'MAKE_PAYMENT',
      ctaTarget: {
        screen: 'payment',
        itemId: order.id
      },
      responsibleParty: 'CLIENT',
      calculatedAt: now.toISOString()
    };
  }
  
  // 2. Check brief completeness
  if (!order.brief || (order.brief.completenessScore && order.brief.completenessScore < 70)) {
    return {
      status: 'AWAITING_CLIENT',
      explanationForClient: 'Brief wymaga uzupełnienia - brakuje nam informacji do rozpoczęcia produkcji.',
      explanationForPM: `Brief incomplete (${order.brief?.completenessScore || 0}% complete)`,
      ctaLabel: 'Uzupełnij brief',
      ctaAction: 'COMPLETE_BRIEF',
      ctaTarget: {
        screen: 'order-details',
        tab: 'brief',
        itemId: order.id
      },
      responsibleParty: 'CLIENT',
      calculatedAt: now.toISOString()
    };
  }
  
  // 3. Check client tasks - czy są overdue
  const clientTasks = (order.tasks || []).filter(
    t => t.ownerType === 'CLIENT' && t.status !== 'DONE' && t.status !== 'CANCELLED'
  );
  
  const overdueClientTasks = clientTasks.filter(t => {
    if (!t.expectedEndDate) return false;
    const deadline = new Date(t.expectedEndDate);
    return deadline < now;
  });
  
  if (overdueClientTasks.length > 0) {
    const mostOverdueTask = overdueClientTasks.sort((a, b) => {
      const aDate = new Date(a.expectedEndDate!);
      const bDate = new Date(b.expectedEndDate!);
      return aDate.getTime() - bDate.getTime();
    })[0];
    
    const daysOverdue = Math.ceil((now.getTime() - new Date(mostOverdueTask.expectedEndDate!).getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      status: 'AWAITING_CLIENT',
      explanationForClient: `${overdueClientTasks.length} ${overdueClientTasks.length === 1 ? 'zadanie czeka' : 'zadania czekają'} na Twoją decyzję - opóźnia to projekt o ${daysOverdue} ${daysOverdue === 1 ? 'dzień' : 'dni'}.`,
      explanationForPM: `${overdueClientTasks.length} client tasks overdue, delaying project by ${daysOverdue} days`,
      ctaLabel: overdueClientTasks.length === 1 ? 'Przejdź do zadania' : 'Zobacz zadania',
      ctaAction: 'REVIEW_MATERIALS',
      ctaTarget: {
        screen: 'order-details',
        tab: 'tasks',
        itemId: order.id
      },
      daysToDeadline: order.expectedEndDate ? Math.ceil((new Date(order.expectedEndDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : undefined,
      delayDays: daysOverdue,
      responsibleParty: 'CLIENT',
      calculatedAt: now.toISOString()
    };
  }
  
  // 4. Check client tasks due soon
  const dueClientTasks = clientTasks.filter(t => {
    if (!t.expectedEndDate) return false;
    const deadline = new Date(t.expectedEndDate);
    const hoursUntil = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntil > 0 && hoursUntil <= 48;
  });
  
  if (dueClientTasks.length > 0) {
    return {
      status: 'AWAITING_CLIENT',
      explanationForClient: `${dueClientTasks.length} ${dueClientTasks.length === 1 ? 'zadanie wymaga' : 'zadania wymagają'} Twojej decyzji w ciągu 48h, żeby utrzymać termin.`,
      explanationForPM: `${dueClientTasks.length} client tasks due within 48h`,
      ctaLabel: 'Zobacz zadania',
      ctaAction: 'REVIEW_MATERIALS',
      ctaTarget: {
        screen: 'order-details',
        tab: 'tasks',
        itemId: order.id
      },
      daysToDeadline: order.expectedEndDate ? Math.ceil((new Date(order.expectedEndDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : undefined,
      responsibleParty: 'CLIENT',
      calculatedAt: now.toISOString()
    };
  }
  
  // 5. Check if project is at risk (overdue tasks from team)
  const teamTasks = (order.tasks || []).filter(
    t => (t.ownerType === 'TALENT' || t.ownerType === 'ADMIN') && t.status !== 'DONE' && t.status !== 'CANCELLED'
  );
  
  const overdueTeamTasks = teamTasks.filter(t => {
    if (!t.expectedEndDate) return false;
    const deadline = new Date(t.expectedEndDate);
    return deadline < now;
  });
  
  if (overdueTeamTasks.length > 0 && order.expectedEndDate) {
    const projectDeadline = new Date(order.expectedEndDate);
    const daysToProjectDeadline = Math.ceil((projectDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    // Jeśli team tasks są overdue, a projekt zbliża się do deadline
    if (daysToProjectDeadline <= 7) {
      return {
        status: 'AT_RISK',
        explanationForClient: 'Kilka zadań wymaga więcej czasu - możemy przekroczyć pierwotny termin.',
        explanationForPM: `${overdueTeamTasks.length} team tasks overdue, ${daysToProjectDeadline} days to deadline`,
        ctaLabel: 'Zobacz opcje recovery',
        ctaAction: 'VIEW_RECOVERY_OPTIONS',
        ctaTarget: {
          screen: 'order-details',
          tab: 'timeline',
          itemId: order.id
        },
        daysToDeadline: daysToProjectDeadline,
        confidenceLevel: 40,
        responsibleParty: 'PM',
        internalNotes: `Team tasks overdue: ${overdueTeamTasks.map(t => t.name).join(', ')}`,
        calculatedAt: now.toISOString()
      };
    }
  }
  
  // 6. Check if project requires rush (very tight deadline)
  if (order.expectedEndDate) {
    const projectDeadline = new Date(order.expectedEndDate);
    const daysToDeadline = Math.ceil((projectDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    const totalTasks = order.tasks?.length || 0;
    const completedTasks = order.tasks?.filter(t => t.status === 'DONE').length || 0;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    // Rush needed if: less than 3 days and less than 50% done
    if (daysToDeadline <= 3 && progress < 50) {
      return {
        status: 'RUSH_REQUIRED',
        explanationForClient: 'Projekt wymaga rush action, żeby zrealizować go w aktualnym terminie.',
        explanationForPM: `Rush required: ${daysToDeadline} days to deadline, ${Math.round(progress)}% complete`,
        ctaLabel: 'Zobacz opcje rush',
        ctaAction: 'VIEW_RECOVERY_OPTIONS',
        ctaTarget: {
          screen: 'order-details',
          tab: 'timeline',
          itemId: order.id
        },
        daysToDeadline,
        confidenceLevel: 25,
        responsibleParty: 'PM',
        calculatedAt: now.toISOString()
      };
    }
  }
  
  // 7. All good - ON_TRACK
  const daysToDeadline = order.expectedEndDate 
    ? Math.ceil((new Date(order.expectedEndDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : undefined;
  
  const totalTasks = order.tasks?.length || 0;
  const completedTasks = order.tasks?.filter(t => t.status === 'DONE').length || 0;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  return {
    status: 'ON_TRACK',
    explanationForClient: 'Wszystko idzie zgodnie z planem! Zespół pracuje nad Twoim projektem.',
    explanationForPM: `Project on track, ${Math.round(progress)}% complete`,
    ctaLabel: 'Zobacz postęp',
    ctaAction: 'NONE',
    ctaTarget: {
      screen: 'order-details',
      tab: 'timeline',
      itemId: order.id
    },
    daysToDeadline,
    confidenceLevel: 85,
    responsibleParty: 'PM',
    calculatedAt: now.toISOString()
  };
}

// Format days to human-readable
export function formatDaysToDeadline(days: number): string {
  if (days < 0) {
    return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'dzień' : 'dni'} po terminie`;
  }
  
  if (days === 0) {
    return 'Dzisiaj';
  }
  
  if (days === 1) {
    return 'Jutro';
  }
  
  if (days <= 7) {
    return `${days} dni`;
  }
  
  const weeks = Math.floor(days / 7);
  const remainingDays = days % 7;
  
  if (remainingDays === 0) {
    return `${weeks} ${weeks === 1 ? 'tydzień' : 'tygodnie'}`;
  }
  
  return `${weeks} ${weeks === 1 ? 'tydzień' : 'tygodnie'} i ${remainingDays} ${remainingDays === 1 ? 'dzień' : 'dni'}`;
}

// Get health color
export function getProjectHealthColor(status: ProjectHealthStatus): string {
  switch (status) {
    case 'ON_TRACK':
      return 'from-green-500 to-emerald-600';
    case 'AWAITING_CLIENT':
      return 'from-blue-500 to-indigo-600';
    case 'AT_RISK':
      return 'from-orange-500 to-red-600';
    case 'RUSH_REQUIRED':
      return 'from-red-600 to-red-800';
    default:
      return 'from-gray-500 to-gray-600';
  }
}

// Get health icon emoji
export function getProjectHealthIcon(status: ProjectHealthStatus): string {
  switch (status) {
    case 'ON_TRACK':
      return '✅';
    case 'AWAITING_CLIENT':
      return '⏳';
    case 'AT_RISK':
      return '⚠️';
    case 'RUSH_REQUIRED':
      return '🚨';
    default:
      return '📋';
  }
}
