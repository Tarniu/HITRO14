/**
 * HITRO PREMIUM TONE SYSTEM
 * 
 * Single source of truth for all user-facing copy.
 * Tone: Professional, precise, calm, elegant, reliable.
 * 
 * NO: Silly phrases, infantile language, excessive emojis, "gamification"
 * YES: Progress indicators, professional milestones, clear status communication
 */

export const TONE = {
  // ============================================================================
  // PROGRESS & MILESTONES (nie "XP", "level up")
  // ============================================================================
  progress: {
    profileCompleted: {
      pl: 'Profil skompletowany',
      en: 'Profile completed'
    },
    profileCompletedDesc: {
      pl: 'Wszystkie wymagane informacje uzupełnione',
      en: 'All required information provided'
    },
    ratesConfigured: {
      pl: 'Stawki skonfigurowane',
      en: 'Rates configured'
    },
    ratesConfiguredDesc: {
      pl: 'Możesz teraz otrzymywać projekty',
      en: 'You can now receive projects'
    },
    availabilitySet: {
      pl: 'Dostępność określona',
      en: 'Availability configured'
    },
    availabilitySetDesc: {
      pl: 'System dopasuje projekty do Twojego harmonogramu',
      en: 'System will match projects to your schedule'
    },
    portfolioAdded: {
      pl: 'Portfolio dodane',
      en: 'Portfolio added'
    },
    portfolioAddedDesc: {
      pl: 'Twoje prace zwiększają wiarygodność profilu',
      en: 'Your work increases profile credibility'
    },
    milestoneReached: {
      pl: 'Kamień milowy osiągnięty',
      en: 'Milestone reached'
    },
    proProfileUnlocked: {
      pl: 'Profil Pro odblokowany',
      en: 'Pro profile unlocked'
    },
    proProfileDesc: {
      pl: 'Lepsze dopasowanie ofert i szybsza weryfikacja',
      en: 'Better offer matching and faster verification'
    },
    readinessConfirmed: {
      pl: 'Gotowość potwierdzona',
      en: 'Readiness confirmed'
    },
    reputationBuilding: {
      pl: 'Budowanie reputacji',
      en: 'Building reputation'
    }
  },

  // ============================================================================
  // SUCCESS MESSAGES (nie "Brawo!", "Gratulacje!", emojis)
  // ============================================================================
  success: {
    saved: {
      pl: 'Zapisano',
      en: 'Saved'
    },
    savedSuccessfully: {
      pl: 'Zapisano pomyślnie',
      en: 'Saved successfully'
    },
    updated: {
      pl: 'Zaktualizowano',
      en: 'Updated'
    },
    completed: {
      pl: 'Ukończono',
      en: 'Completed'
    },
    confirmed: {
      pl: 'Potwierdzono',
      en: 'Confirmed'
    },
    profileSaved: {
      pl: 'Profil zapisany',
      en: 'Profile saved'
    },
    profileSavedDesc: {
      pl: 'Twoje dane są bezpieczne',
      en: 'Your data is secure'
    },
    onboardingComplete: {
      pl: 'Rejestracja zakończona',
      en: 'Registration complete'
    },
    onboardingCompleteDesc: {
      pl: 'Możesz teraz korzystać z platformy',
      en: 'You can now use the platform'
    },
    taskCompleted: {
      pl: 'Zadanie ukończone',
      en: 'Task completed'
    },
    taskCompletedOnTime: {
      pl: 'Zadanie ukończone na czas',
      en: 'Task completed on time'
    },
    projectDelivered: {
      pl: 'Projekt dostarczony',
      en: 'Project delivered'
    },
    paymentProcessed: {
      pl: 'Płatność przetworzona',
      en: 'Payment processed'
    }
  },

  // ============================================================================
  // STATUS INDICATORS (professional, clear)
  // ============================================================================
  status: {
    ready: {
      pl: 'Gotowe',
      en: 'Ready'
    },
    inProgress: {
      pl: 'W trakcie',
      en: 'In progress'
    },
    pending: {
      pl: 'Oczekuje',
      en: 'Pending'
    },
    completed: {
      pl: 'Ukończone',
      en: 'Completed'
    },
    verified: {
      pl: 'Zweryfikowane',
      en: 'Verified'
    },
    active: {
      pl: 'Aktywne',
      en: 'Active'
    },
    inactive: {
      pl: 'Nieaktywne',
      en: 'Inactive'
    },
    available: {
      pl: 'Dostępne',
      en: 'Available'
    },
    unavailable: {
      pl: 'Niedostępne',
      en: 'Unavailable'
    }
  },

  // ============================================================================
  // ONBOARDING CELEBRATION (elegant, no emojis in main text)
  // ============================================================================
  onboarding: {
    welcomeTitle: {
      pl: 'Rejestracja zakończona',
      en: 'Registration complete'
    },
    welcomeMessage: {
      pl: 'Twój profil został pomyślnie utworzony',
      en: 'Your profile has been successfully created'
    },
    nextSteps: {
      pl: 'Następne kroki',
      en: 'Next steps'
    },
    exploreProjects: {
      pl: 'Przeglądaj dostępne projekty',
      en: 'Explore available projects'
    },
    completeProfile: {
      pl: 'Uzupełnij profil',
      en: 'Complete your profile'
    },
    setupPayment: {
      pl: 'Skonfiguruj płatności',
      en: 'Set up payments'
    }
  },

  // ============================================================================
  // CTA BUTTONS (clear, action-oriented)
  // ============================================================================
  cta: {
    continue: {
      pl: 'Kontynuuj',
      en: 'Continue'
    },
    save: {
      pl: 'Zapisz',
      en: 'Save'
    },
    saveChanges: {
      pl: 'Zapisz zmiany',
      en: 'Save changes'
    },
    confirm: {
      pl: 'Potwierdź',
      en: 'Confirm'
    },
    complete: {
      pl: 'Ukończ',
      en: 'Complete'
    },
    start: {
      pl: 'Rozpocznij',
      en: 'Start'
    },
    view: {
      pl: 'Zobacz',
      en: 'View'
    },
    viewDetails: {
      pl: 'Zobacz szczegóły',
      en: 'View details'
    },
    edit: {
      pl: 'Edytuj',
      en: 'Edit'
    },
    delete: {
      pl: 'Usuń',
      en: 'Delete'
    },
    cancel: {
      pl: 'Anuluj',
      en: 'Cancel'
    },
    back: {
      pl: 'Wstecz',
      en: 'Back'
    },
    next: {
      pl: 'Dalej',
      en: 'Next'
    },
    submit: {
      pl: 'Wyślij',
      en: 'Submit'
    },
    apply: {
      pl: 'Zastosuj',
      en: 'Apply'
    },
    proceed: {
      pl: 'Przejdź dalej',
      en: 'Proceed'
    },
    getDashboard: {
      pl: 'Przejdź do panelu',
      en: 'Go to dashboard'
    }
  },

  // ============================================================================
  // NOTIFICATIONS (professional, informative)
  // ============================================================================
  notifications: {
    newProject: {
      pl: 'Nowy projekt dostępny',
      en: 'New project available'
    },
    projectAssigned: {
      pl: 'Projekt przypisany',
      en: 'Project assigned'
    },
    deadlineApproaching: {
      pl: 'Zbliża się termin',
      en: 'Deadline approaching'
    },
    paymentReceived: {
      pl: 'Płatność otrzymana',
      en: 'Payment received'
    },
    reviewRequested: {
      pl: 'Wymagana weryfikacja',
      en: 'Review requested'
    },
    profileVerified: {
      pl: 'Profil zweryfikowany',
      en: 'Profile verified'
    }
  },

  // ============================================================================
  // ERROR MESSAGES (calm, solution-oriented)
  // ============================================================================
  errors: {
    somethingWrong: {
      pl: 'Wystąpił błąd',
      en: 'An error occurred'
    },
    tryAgain: {
      pl: 'Spróbuj ponownie',
      en: 'Please try again'
    },
    contactSupport: {
      pl: 'Skontaktuj się z pomocą techniczną',
      en: 'Contact support'
    },
    invalidInput: {
      pl: 'Nieprawidłowe dane',
      en: 'Invalid input'
    },
    requiredField: {
      pl: 'Pole wymagane',
      en: 'Required field'
    },
    saveFailed: {
      pl: 'Zapisywanie nie powiodło się',
      en: 'Save failed'
    },
    loadFailed: {
      pl: 'Ładowanie nie powiodło się',
      en: 'Load failed'
    }
  },

  // ============================================================================
  // TOOLTIPS & HELP TEXT (informative, concise)
  // ============================================================================
  tooltips: {
    optional: {
      pl: 'Opcjonalne',
      en: 'Optional'
    },
    required: {
      pl: 'Wymagane',
      en: 'Required'
    },
    recommended: {
      pl: 'Zalecane',
      en: 'Recommended'
    },
    moreInfo: {
      pl: 'Więcej informacji',
      en: 'More information'
    },
    learnMore: {
      pl: 'Dowiedz się więcej',
      en: 'Learn more'
    }
  },

  // ============================================================================
  // QUALITY INDICATORS (professional reputation system)
  // ============================================================================
  quality: {
    reliable: {
      pl: 'Wiarygodny',
      en: 'Reliable'
    },
    verified: {
      pl: 'Zweryfikowany',
      en: 'Verified'
    },
    experienced: {
      pl: 'Doświadczony',
      en: 'Experienced'
    },
    professional: {
      pl: 'Profesjonalny',
      en: 'Professional'
    },
    topRated: {
      pl: 'Najwyżej oceniani',
      en: 'Top rated'
    },
    recommended: {
      pl: 'Polecany',
      en: 'Recommended'
    }
  }
} as const;

// Helper function to get text by language
export function getTone(
  category: keyof typeof TONE,
  key: string,
  language: 'pl' | 'en' = 'pl'
): string {
  const section = TONE[category] as any;
  if (!section || !section[key]) {
    console.warn(`[TONE] Missing key: ${category}.${key}`);
    return key;
  }
  return section[key][language] || section[key].pl;
}

// Type-safe getter for specific categories
export const getProgressText = (key: keyof typeof TONE.progress, lang: 'pl' | 'en' = 'pl') => 
  getTone('progress', key, lang);

export const getSuccessText = (key: keyof typeof TONE.success, lang: 'pl' | 'en' = 'pl') => 
  getTone('success', key, lang);

export const getStatusText = (key: keyof typeof TONE.status, lang: 'pl' | 'en' = 'pl') => 
  getTone('status', key, lang);

export const getCTAText = (key: keyof typeof TONE.cta, lang: 'pl' | 'en' = 'pl') => 
  getTone('cta', key, lang);
