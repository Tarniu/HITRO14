/**
 * PREMIUM TONE TOASTS - Professional notification system
 * 
 * Clear, precise, professional communication
 */

import { toast } from 'sonner';

// ============================================================================
// CLIENT ACTIONS
// ============================================================================

export function showClientPaymentSuccessToast(packageName?: string) {
  toast.success('Płatność potwierdzona', {
    description: `Zespół rozpoczyna pracę nad ${packageName ? `projektem "${packageName}"` : 'Twoim projektem'}.`,
    duration: 5000,
  });
}

export function showClientBriefCompletedToast(completeness: number) {
  if (completeness >= 80) {
    toast.success('Brief uzupełniony', {
      description: `Kompletność: ${completeness}%. Dysponujemy wszystkimi informacjami potrzebnymi do realizacji.`
    });
  } else {
    toast.success('Brief zapisany', {
      description: `Kompletność: ${completeness}%. Możesz go uzupełnić w dowolnym momencie.`
    });
  }
}

export function showClientApprovalSuccessToast() {
  toast.success('Zatwierdzono', {
    description: 'Zespół może kontynuować realizację bez opóźnień.'
  });
}

export function showClientFastResponseBadge(responseTimeHours: number) {
  if (responseTimeHours < 24) {
    toast.success('Szybka odpowiedź', {
      description: `Odpowiedź w ${responseTimeHours}h przyspiesza realizację projektu.`,
      duration: 5000,
    });
  }
}

// ============================================================================
// TALENT ACTIONS
// ============================================================================

export function showTalentTaskStartedToast(taskName: string) {
  toast.success('Zadanie rozpoczęte', {
    description: `"${taskName}" w realizacji.`
  });
}

export function showTalentTaskCompletedToast(taskName: string, beforeDeadline: boolean) {
  if (beforeDeadline) {
    toast.success('Zadanie zakończone przed terminem', {
      description: `"${taskName}" ukończone wcześniej. Projekt przesuwa się do przodu.`,
      duration: 5000,
    });
  } else {
    toast.success('Zadanie zakończone', {
      description: `"${taskName}" ukończone.`
    });
  }
}

export function showTalentStreakBadge(days: number) {
  if (days >= 7) {
    toast.success(`${days} dni ciągłej aktywności`, {
      description: 'Konsekwentna praca buduje reputację.',
      duration: 6000,
    });
  }
}

export function showTalentOnTimePerformanceBadge(percentage: number) {
  if (percentage >= 90) {
    toast.success('Terminowa realizacja', {
      description: `${percentage}% zadań dostarczonych na czas.`,
      duration: 6000,
    });
  }
}

// ============================================================================
// ONBOARDING PROGRESS
// ============================================================================

export function showOnboardingStepCompletedToast(stepName: string, xp: number, language: 'pl' | 'en' = 'pl') {
  const title = language === 'pl' ? stepName : stepName;
  const description = language === 'pl' 
    ? 'Krok ukończony. Pozostało jeszcze kilka etapów.'
    : 'Step completed. A few more stages remaining.';
  
  toast.success(title, {
    description,
    duration: 3000,
  });
}

export function showOnboardingCompletedToast(language: 'pl' | 'en' = 'pl') {
  const title = language === 'pl' ? 'Rejestracja zakończona' : 'Registration complete';
  const description = language === 'pl'
    ? 'Profil jest gotowy. Możesz rozpocząć pracę.'
    : 'Profile is ready. You can start working.';
  
  toast.success(title, {
    description,
    duration: 5000,
  });
}

// Availability configured
export function showAvailabilitySaveToast(language: 'pl' | 'en' = 'pl') {
  const title = language === 'pl' ? 'Dostępność skonfigurowana' : 'Availability configured';
  const description = language === 'pl' 
    ? 'System dopasuje projekty do Twojego harmonogramu.'
    : 'System will match projects to your schedule.';
  
  toast.success(title, {
    description,
    duration: 4000,
  });
}

// ============================================================================
// ADMIN / PM ACTIONS
// ============================================================================

export function showAdminPMAssignedToast(pmName: string, projectNumber: string) {
  toast.success('Project Manager przypisany', {
    description: `${pmName} odpowiada za projekt ${projectNumber}.`
  });
}

export function showAdminScheduleCreatedToast(projectNumber: string, tasksCount: number) {
  toast.success('Harmonogram utworzony', {
    description: `Projekt ${projectNumber}: ${tasksCount} zadań. Zespół może rozpocząć pracę.`
  });
}

export function showAdminTalentsAssignedToast(talentsCount: number) {
  toast.success(`${talentsCount} ${talentsCount === 1 ? 'talent przypisany' : 'talentów przypisanych'}`, {
    description: 'Zespół jest skompletowany.'
  });
}

export function showAdminBlockerResolvedToast(blockerType: string) {
  toast.success('Blokada usunięta', {
    description: `Projekt nie jest już blokowany: ${blockerType}.`,
    duration: 5000,
  });
}

export function showAdminProjectHealthImprovedToast(oldHealth: number, newHealth: number) {
  const improvement = newHealth - oldHealth;
  if (improvement > 0) {
    toast.success(`Stan projektu poprawiony +${improvement}%`, {
      description: `Obecny stan: ${newHealth}%.`,
      duration: 5000,
    });
  }
}

// ============================================================================
// UNIVERSAL - Milestone reached
// ============================================================================

export function showMilestoneReachedToast(milestoneName: string, role: string) {
  const messages = {
    client: 'Kamień milowy osiągnięty. Projekt realizowany zgodnie z planem.',
    talent: 'Etap ukończony.',
    admin: 'Milestone ukończony. Projekt on-track.',
  };

  toast.success(`✨ ${milestoneName}`, {
    description: messages[role as keyof typeof messages] || messages.admin,
    duration: 6000,
  });
}

// ============================================================================
// REMINDERS - Professional notifications
// ============================================================================

export function showDeadlineReminderToast(taskName: string, daysLeft: number) {
  if (daysLeft <= 2 && daysLeft > 0) {
    toast.info(`Zbliża się termin`, {
      description: `"${taskName}" - pozostało ${daysLeft} ${daysLeft === 1 ? 'dzień' : 'dni'}.`,
      duration: 7000,
    });
  }
}

export function showClientDecisionWaitingToast(projectNumber: string, daysWaiting: number) {
  if (daysWaiting >= 2) {
    toast.info(`Projekt ${projectNumber} oczekuje na decyzję`, {
      description: `Oczekiwanie: ${daysWaiting} dni. Sprawdź szczegóły.`,
      duration: 8000,
      action: {
        label: 'Sprawdź',
        onClick: () => {
          // Navigate to project
          window.location.href = `/orders/${projectNumber}`;
        },
      },
    });
  }
}