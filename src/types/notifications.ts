import { User, Order, OrderTask } from '../App';

// ============================================================================
// NOTIFICATION CHANNELS
// ============================================================================

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'PUSH' | 'SMS';

// ============================================================================
// NOTIFICATION STATE
// ============================================================================

export type NotificationState =
  | 'PENDING'      // Scheduled but not sent yet
  | 'SENT'         // Sent to channel
  | 'DELIVERED'    // Confirmed delivery
  | 'OPENED'       // User opened/viewed
  | 'CLICKED'      // User clicked CTA
  | 'ACTED'        // User completed the action
  | 'SNOOZED'      // User postponed
  | 'SUPPRESSED';  // Blocked by anti-spam/quiet hours

// ============================================================================
// ESCALATION LEVEL
// ============================================================================

export type EscalationLevel = 'NUDGE' | 'ESCALATE' | 'RESCUE';

// ============================================================================
// NOTIFICATION PRIORITY (enhanced)
// ============================================================================

export type NotificationPriority = 'P0' | 'P1' | 'P2';

// P0 = Critical (Payment, Legal, Rush deadline)
// P1 = Important (Approval, Brief missing, Assets missing)
// P2 = Info (Update, Progress, FYI)

// ============================================================================
// QUIET HOURS SETTINGS
// ============================================================================

export type QuietHoursConfig = {
  enabled: boolean;
  weekdayStart: string; // HH:mm format (e.g., "20:30")
  weekdayEnd: string;   // HH:mm format (e.g., "08:00")
  weekendMode: 'QUIET_ALL_DAY' | 'SAME_AS_WEEKDAY' | 'DISABLED';
  allowP0Always: boolean; // P0 can bypass quiet hours
  digestMode: boolean;    // Bundle P2 into daily digest
  digestTime: string;     // When to send digest (e.g., "17:30")
};

// ============================================================================
// ANTI-SPAM RULES
// ============================================================================

export type AntiSpamConfig = {
  maxNotificationsPerDay: number;        // Max 3/day/user/project (excluding P0)
  cooldownMinutes: number;               // 120 min cooldown for same event
  bundlingThreshold: number;             // If 3 P2 in 30 min → bundle
  bundlingWindowMinutes: number;         // 30 min window
  stopEscalationOnAction: boolean;       // Stop when ACTED=true
  stopEscalationOnSnooze: boolean;       // Stop when user snoozes
};

export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_DUE_SOON'
  | 'TASK_OVERDUE'
  | 'PROJECT_EVENT'
  | 'SCHEDULE_CHANGE'
  | 'ADDITIONAL_COST_PROPOSAL'
  | 'PAYMENT_REQUIRED'
  | 'PAYMENT_RECEIVED'
  | 'ESCALATION_CREATED'
  | 'CLIENT_DELAY_LOGGED'
  | 'LOCATION_NOT_CONFIRMED'
  | 'TALENT_TASK_COMPLETE'
  | 'FEEDBACK_REQUIRED'
  | 'SCOPE_CHANGE'
  | 'TIMELINE_SHIFTED'
  | 'URGENT_ACTION_NEEDED'
  | 'MILESTONE_REACHED'
  | 'COMMENT_ADDED'
  | 'FILE_UPLOADED'
  | 'APPROVAL_PENDING'
  // Smart Notifications Engine event types
  | 'RIGHTS_LICENSE_PAYMENT_REQUIRED'
  | 'RUSH_DETECTED'
  | 'BRIEF_REQUIRED'
  | 'ASSET_MISSING_BLOCKER'
  | 'TASK_APPROVAL_REQUIRED'
  | 'ADDITIONAL_COST_PROPOSED'
  | 'CONSULTATION_BOOKED'
  | 'CONSULTATION_NO_SHOW'
  | 'CREW_PROPOSED'
  | 'CLIENT_UNRESPONSIVE';

// ============================================================================
// NOTIFICATION MODEL (enhanced)
// ============================================================================

export type Notification = {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  recipientUserId: string;
  relatedTaskId?: string;
  relatedProjectId: string;
  message: string;
  title: string;
  createdAt: string;
  readAt?: string;
  
  // State tracking
  state: NotificationState;
  channels: NotificationChannel[];
  
  // Escalation tracking
  escalationLevel?: EscalationLevel;
  escalationSequenceId?: string; // Group related escalations
  escalatedAt?: string;
  
  // Snooze tracking
  snoozedUntil?: string;
  snoozeCount: number;
  
  // Additional metadata
  actionUrl?: string; // Deep link URL
  actionLabel?: string; // CTA button text
  estimatedDuration?: string; // "~30 sek"
  whyItMatters?: string; // Dlaczego to ważne
  metadata?: {
    orderId?: string;
    taskName?: string;
    projectName?: string;
    daysOverdue?: number;
    daysUntilDue?: number;
    cost?: number;
    currency?: string;
    fromUser?: string;
    deadline?: string;
    [key: string]: any;
  };
};

// ============================================================================
// ESCALATION TIMER CONFIG
// ============================================================================

export type EscalationTimerConfig = {
  priority: NotificationPriority;
  nudgeDelayHours: number;
  escalateDelayHours: number;
  rescueDelayHours: number;
  rescueIfDeadlineWithinHours?: number;
  enableSMS?: boolean;
  smsThresholdHours?: number;
};

export const ESCALATION_TIMERS: Record<NotificationPriority, EscalationTimerConfig> = {
  P0: {
    priority: 'P0',
    nudgeDelayHours: 0,        // Immediately
    escalateDelayHours: 2,     // After 2h
    rescueDelayHours: 8,       // After 8h
    rescueIfDeadlineWithinHours: 24,
    enableSMS: true,
    smsThresholdHours: 12,     // SMS only if deadline < 12h
  },
  P1: {
    priority: 'P1',
    nudgeDelayHours: 0,        // Immediately
    escalateDelayHours: 24,    // After 24h
    rescueDelayHours: 48,      // After 48h
    rescueIfDeadlineWithinHours: 72,
    enableSMS: false,
  },
  P2: {
    priority: 'P2',
    nudgeDelayHours: 0,
    escalateDelayHours: 0,
    rescueDelayHours: 0,
    enableSMS: false,
  },
};

// ============================================================================
// NOTIFICATION ROUTING (who gets what)
// ============================================================================

export type NotificationRouting = {
  client: boolean;
  talent: boolean;
  pm: boolean;
  admin: boolean;
};

// ============================================================================
// NOTIFICATION CONFIG (enhanced)
// ============================================================================

export type NotificationConfig = {
  type: NotificationType;
  label: {
    pl: string;
    en: string;
  };
  icon: string;
  defaultPriority: NotificationPriority;
  defaultRecipientRoles: Array<'client' | 'talent' | 'pm' | 'admin'>;
  defaultChannels: NotificationChannel[];
  enableEscalation: boolean;
  copyTemplate?: {
    pl: {
      title: string;
      body: string;
      cta: string;
      whyItMatters: string;
    };
    en: {
      title: string;
      body: string;
      cta: string;
      whyItMatters: string;
    };
  };
};

// All notification types configuration
export const NOTIFICATION_CONFIGS: Record<NotificationType, NotificationConfig> = {
  TASK_ASSIGNED: {
    type: 'TASK_ASSIGNED',
    label: { pl: 'Przypisano zadanie', en: 'Task Assigned' },
    icon: '📋',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
  },
  TASK_DUE_SOON: {
    type: 'TASK_DUE_SOON',
    label: { pl: 'Zbliża się termin', en: 'Due Soon' },
    icon: '⏰',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
  },
  TASK_OVERDUE: {
    type: 'TASK_OVERDUE',
    label: { pl: 'Zadanie po terminie', en: 'Task Overdue' },
    icon: '🚨',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
  },
  PROJECT_EVENT: {
    type: 'PROJECT_EVENT',
    label: { pl: 'Wydarzenie projektu', en: 'Project Event' },
    icon: '📅',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  SCHEDULE_CHANGE: {
    type: 'SCHEDULE_CHANGE',
    label: { pl: 'Zmiana harmonogramu', en: 'Schedule Change' },
    icon: '🔄',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: false,
  },
  ADDITIONAL_COST_PROPOSAL: {
    type: 'ADDITIONAL_COST_PROPOSAL',
    label: { pl: 'Propozycja dodatkowych kosztów', en: 'Additional Cost Proposal' },
    icon: '💰',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
  },
  PAYMENT_REQUIRED: {
    type: 'PAYMENT_REQUIRED',
    label: { pl: 'Wymagana płatność', en: 'Payment Required' },
    icon: '💳',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Płatność wymagana',
        body: 'Opłać zamówienie, aby zespół mógł wystartować.',
        cta: 'Opłać teraz',
        whyItMatters: 'Produkcja czeka na płatność. Każdy dzień opóźnienia przesuwa termin dostawy.',
      },
      en: {
        title: 'Payment required',
        body: 'Pay for the order so the team can start.',
        cta: 'Pay now',
        whyItMatters: 'Production is waiting for payment. Every day of delay shifts the delivery date.',
      },
    },
  },
  PAYMENT_RECEIVED: {
    type: 'PAYMENT_RECEIVED',
    label: { pl: 'Płatność otrzymana', en: 'Payment Received' },
    icon: '✅',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  ESCALATION_CREATED: {
    type: 'ESCALATION_CREATED',
    label: { pl: 'Eskalacja utworzona', en: 'Escalation Created' },
    icon: '⚠️',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: false,
  },
  CLIENT_DELAY_LOGGED: {
    type: 'CLIENT_DELAY_LOGGED',
    label: { pl: 'Opóźnienie klienta', en: 'Client Delay Logged' },
    icon: '⏱️',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  LOCATION_NOT_CONFIRMED: {
    type: 'LOCATION_NOT_CONFIRMED',
    label: { pl: 'Lokacja niepotwierdziona', en: 'Location Not Confirmed' },
    icon: '📍',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
  },
  TALENT_TASK_COMPLETE: {
    type: 'TALENT_TASK_COMPLETE',
    label: { pl: 'Zadanie wykonane', en: 'Task Complete' },
    icon: '✓',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  FEEDBACK_REQUIRED: {
    type: 'FEEDBACK_REQUIRED',
    label: { pl: 'Wymagana opinia', en: 'Feedback Required' },
    icon: '💬',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
  },
  SCOPE_CHANGE: {
    type: 'SCOPE_CHANGE',
    label: { pl: 'Zmiana zakresu', en: 'Scope Change' },
    icon: '📝',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
  },
  TIMELINE_SHIFTED: {
    type: 'TIMELINE_SHIFTED',
    label: { pl: 'Przesunięcie timeline', en: 'Timeline Shifted' },
    icon: '📊',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
  },
  URGENT_ACTION_NEEDED: {
    type: 'URGENT_ACTION_NEEDED',
    label: { pl: 'Pilna akcja wymagana', en: 'Urgent Action Needed' },
    icon: '🔥',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
  },
  MILESTONE_REACHED: {
    type: 'MILESTONE_REACHED',
    label: { pl: 'Kamień milowy osiągnięty', en: 'Milestone Reached' },
    icon: '🎉',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  COMMENT_ADDED: {
    type: 'COMMENT_ADDED',
    label: { pl: 'Dodano komentarz', en: 'Comment Added' },
    icon: '💭',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'talent', 'admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  FILE_UPLOADED: {
    type: 'FILE_UPLOADED',
    label: { pl: 'Przesłano plik', en: 'File Uploaded' },
    icon: '📎',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP'],
    enableEscalation: false,
  },
  APPROVAL_PENDING: {
    type: 'APPROVAL_PENDING',
    label: { pl: 'Oczekuje zatwierdzenia', en: 'Approval Pending' },
    icon: '👀',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
  },

  // ============================================================================
  // SMART NOTIFICATIONS ENGINE EVENTS
  // ============================================================================

  RIGHTS_LICENSE_PAYMENT_REQUIRED: {
    type: 'RIGHTS_LICENSE_PAYMENT_REQUIRED',
    label: { pl: 'Wymagana płatność za licencję', en: 'License Payment Required' },
    icon: '📜',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Płatność za licencję wymagana',
        body: 'Opłać licencję, aby aktorzy mogli rozpocząć pracę.',
        cta: 'Opłać licencję',
        whyItMatters: 'Bez opłaconej licencji aktorzy nie mogą rozpocząć pracy. Projekt zablokowany.',
      },
      en: {
        title: 'License payment required',
        body: 'Pay for the license so actors can start work.',
        cta: 'Pay license',
        whyItMatters: 'Without paid license, actors cannot start work. Project is blocked.',
      },
    },
  },

  RUSH_DETECTED: {
    type: 'RUSH_DETECTED',
    label: { pl: 'Wykryto tryb ekspresowy', en: 'Rush Detected' },
    icon: '⚡',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Termin realizacji wymaga trybu ekspresowego',
        body: 'Termin jest bardzo napięty. Wybierz: zmień termin lub zgłoś ekspres.',
        cta: 'Wybierz opcję',
        whyItMatters: 'Standardowa produkcja nie zmieści się w terminie. Decyzja wymagana w 24h.',
      },
      en: {
        title: 'Delivery requires rush mode',
        body: 'Timeline is very tight. Choose: change deadline or request rush.',
        cta: 'Choose option',
        whyItMatters: 'Standard production won\'t fit the deadline. Decision required within 24h.',
      },
    },
  },

  BRIEF_REQUIRED: {
    type: 'BRIEF_REQUIRED',
    label: { pl: 'Brief wymagany', en: 'Brief Required' },
    icon: '📋',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Uzupełnij brief',
        body: 'Wypełnij 3 brakujące pola lub umów konsultację ze specjalistą.',
        cta: 'Uzupełnij brief',
        whyItMatters: 'Zespół czeka na kompletny brief, aby móc zaplanować produkcję.',
      },
      en: {
        title: 'Complete the brief',
        body: 'Fill in 3 missing fields or schedule a consultation with a specialist.',
        cta: 'Complete brief',
        whyItMatters: 'Team is waiting for complete brief to plan production.',
      },
    },
  },

  ASSET_MISSING_BLOCKER: {
    type: 'ASSET_MISSING_BLOCKER',
    label: { pl: 'Brakujące pliki blokują projekt', en: 'Missing Assets Block Project' },
    icon: '📎',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Brakujące pliki',
        body: 'Dodaj brakujące pliki: {missingAssets}.',
        cta: 'Dodaj pliki',
        whyItMatters: 'Zespół nie może kontynuować bez tych plików. Każdy dzień opóźnienia przesuwa termin.',
      },
      en: {
        title: 'Missing assets',
        body: 'Add missing files: {missingAssets}.',
        cta: 'Add files',
        whyItMatters: 'Team cannot continue without these files. Every day of delay shifts the deadline.',
      },
    },
  },

  TASK_APPROVAL_REQUIRED: {
    type: 'TASK_APPROVAL_REQUIRED',
    label: { pl: 'Wymagane zatwierdzenie zadania', en: 'Task Approval Required' },
    icon: '✓',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Zatwierdź wykonane zadanie',
        body: 'Wykonawca czeka na Twoją akceptację: {taskName}.',
        cta: 'Zatwierdź',
        whyItMatters: 'Zespół czeka na Twoją decyzję, aby przejść do kolejnego etapu.',
      },
      en: {
        title: 'Approve completed task',
        body: 'Talent is waiting for your approval: {taskName}.',
        cta: 'Approve',
        whyItMatters: 'Team is waiting for your decision to move to the next stage.',
      },
    },
  },

  ADDITIONAL_COST_PROPOSED: {
    type: 'ADDITIONAL_COST_PROPOSED',
    label: { pl: 'Zaproponowano dodatkowy koszt', en: 'Additional Cost Proposed' },
    icon: '💰',
    defaultPriority: 'P0',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL', 'PUSH'],
    enableEscalation: true,
    copyTemplate: {
      pl: {
        title: 'Dodatkowy koszt wymaga decyzji',
        body: 'Zatwierdź lub odrzuć propozycję: {costAmount} {currency}.',
        cta: 'Przejrzyj',
        whyItMatters: 'Zespół czeka na Twoją decyzję, aby kontynuować produkcję.',
      },
      en: {
        title: 'Additional cost requires decision',
        body: 'Approve or reject proposal: {costAmount} {currency}.',
        cta: 'Review',
        whyItMatters: 'Team is waiting for your decision to continue production.',
      },
    },
  },

  CONSULTATION_BOOKED: {
    type: 'CONSULTATION_BOOKED',
    label: { pl: 'Konsultacja zarezerwowana', en: 'Consultation Booked' },
    icon: '📅',
    defaultPriority: 'P2',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
  },

  CONSULTATION_NO_SHOW: {
    type: 'CONSULTATION_NO_SHOW',
    label: { pl: 'Brak obecności na konsultacji', en: 'Consultation No-Show' },
    icon: '❌',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
    copyTemplate: {
      pl: {
        title: 'Nie dotarłeś na konsultację',
        body: 'Umów nowy termin bez ponownej płatności (prepaid).',
        cta: 'Umów termin',
        whyItMatters: 'Konsultacja jest już opłacona. Możesz ją przełożyć bez dodatkowych kosztów.',
      },
      en: {
        title: 'You missed the consultation',
        body: 'Schedule a new time without additional payment (prepaid).',
        cta: 'Reschedule',
        whyItMatters: 'Consultation is already paid for. You can reschedule at no extra cost.',
      },
    },
  },

  CREW_PROPOSED: {
    type: 'CREW_PROPOSED',
    label: { pl: 'Zaproponowano ekipę', en: 'Crew Proposed' },
    icon: '👥',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['client', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
    copyTemplate: {
      pl: {
        title: 'Poznaj swoją ekipę',
        body: 'Przejrzyj proponowanych wykonawców przed startem produkcji.',
        cta: 'Zobacz ekipę',
        whyItMatters: 'To ostatni moment na sugestie lub zmiany przed startem.',
      },
      en: {
        title: 'Meet your crew',
        body: 'Review proposed talent before production starts.',
        cta: 'View crew',
        whyItMatters: 'This is the last chance for suggestions or changes before start.',
      },
    },
  },

  CLIENT_UNRESPONSIVE: {
    type: 'CLIENT_UNRESPONSIVE',
    label: { pl: 'Klient nie odpowiada', en: 'Client Unresponsive' },
    icon: '⏰',
    defaultPriority: 'P1',
    defaultRecipientRoles: ['pm', 'admin'],
    defaultChannels: ['IN_APP', 'EMAIL'],
    enableEscalation: false,
  },
};

// Get priority color
export function getPriorityColor(priority: NotificationPriority): {
  bg: string;
  text: string;
  border: string;
  icon: string;
} {
  switch (priority) {
    case 'P0':
      return {
        bg: 'bg-red-50',
        text: 'text-red-900',
        border: 'border-red-200',
        icon: 'text-red-600',
      };
    case 'P1':
      return {
        bg: 'bg-yellow-50',
        text: 'text-yellow-900',
        border: 'border-yellow-200',
        icon: 'text-yellow-600',
      };
    case 'P2':
      return {
        bg: 'bg-blue-50',
        text: 'text-blue-900',
        border: 'border-blue-200',
        icon: 'text-blue-600',
      };
  }
}

// Get priority label
export function getPriorityLabel(
  priority: NotificationPriority,
  language: 'pl' | 'en' = 'pl'
): string {
  const labels: Record<NotificationPriority, { pl: string; en: string }> = {
    P0: { pl: 'Krytyczne', en: 'Critical' },
    P1: { pl: 'Ważne', en: 'Important' },
    P2: { pl: 'Info', en: 'Info' },
  };
  return labels[priority][language];
}

// Check if notification is relevant for user role
export function isNotificationRelevantForRole(
  notification: Notification,
  userRole: 'client' | 'talent' | 'admin'
): boolean {
  const config = NOTIFICATION_CONFIGS[notification.type];
  return config.defaultRecipientRoles.includes(userRole);
}

// Filter notifications for role
export function filterNotificationsForRole(
  notifications: Notification[],
  userRole: 'client' | 'talent' | 'admin'
): Notification[] {
  return notifications.filter((n) => isNotificationRelevantForRole(n, userRole));
}

// Get unread count by priority
export function getUnreadCountByPriority(
  notifications: Notification[]
): Record<NotificationPriority, number> {
  const counts: Record<NotificationPriority, number> = {
    P0: 0,
    P1: 0,
    P2: 0,
  };

  notifications
    .filter((n) => !n.readAt)
    .forEach((n) => {
      counts[n.priority]++;
    });

  return counts;
}