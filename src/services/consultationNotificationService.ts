import { ConsultationStatus } from '../types/userProfile';

/**
 * HITRO Consultation Notification Service
 * 
 * Handles all notification logic for consultations including:
 * - Pre-call reminders (T-24h, T-2h, T-15min)
 * - Running late notifications
 * - No-show outcome notifications
 * - Resolution status updates
 */

// ============================================================================
// TYPES
// ============================================================================

export type NotificationType = 
  | 'REMINDER_24H'
  | 'REMINDER_2H'
  | 'REMINDER_15MIN'
  | 'RUNNING_LATE_ALERT'
  | 'NO_SHOW_DETECTED'
  | 'RESOLUTION_REQUIRED'
  | 'RESCHEDULE_PROPOSAL'
  | 'REFUND_PROCESSED'
  | 'CREDIT_GRANTED';

export type NotificationChannel = 'EMAIL' | 'IN_APP' | 'PUSH' | 'SMS';

export interface NotificationTemplate {
  type: NotificationType;
  subject: {
    pl: string;
    en: string;
  };
  body: {
    pl: string;
    en: string;
  };
  channels: NotificationChannel[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface ScheduledNotification {
  id: string;
  consultationId: string;
  recipientId: string;
  recipientType: 'CLIENT' | 'CONSULTANT' | 'ADMIN';
  type: NotificationType;
  scheduledFor: string; // ISO datetime
  status: 'SCHEDULED' | 'SENT' | 'FAILED' | 'CANCELLED';
  sentAt?: string;
  metadata?: Record<string, any>;
}

export interface NotificationContext {
  consultation: ConsultationStatus;
  recipientName: string;
  otherPartyName?: string;
  brandName?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  meetingLink?: string;
  creditAmount?: number;
  refundAmount?: number;
}

// ============================================================================
// NOTIFICATION TEMPLATES
// ============================================================================

const NOTIFICATION_TEMPLATES: Record<NotificationType, NotificationTemplate> = {
  REMINDER_24H: {
    type: 'REMINDER_24H',
    subject: {
      pl: '📅 Przypomnienie: Konsultacja jutro',
      en: '📅 Reminder: Consultation tomorrow'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nTwoja konsultacja z {{brandName}} odbędzie się jutro:\n📅 {{scheduledDate}} o {{scheduledTime}}\n\n✨ Co przygotować:\n• Lista pytań i celów\n• Materiały brandowe (jeśli dotyczy)\n• Spokojne miejsce do rozmowy\n\nLink do spotkania otrzymasz 2 godziny przed rozpoczęciem.\n\nDo zobaczenia!\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nYour consultation with {{brandName}} is tomorrow:\n📅 {{scheduledDate}} at {{scheduledTime}}\n\n✨ What to prepare:\n• List of questions and goals\n• Brand materials (if applicable)\n• Quiet place for the call\n\nMeeting link will be sent 2 hours before.\n\nSee you soon!\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP'],
    priority: 'MEDIUM'
  },

  REMINDER_2H: {
    type: 'REMINDER_2H',
    subject: {
      pl: '⏰ Konsultacja za 2 godziny',
      en: '⏰ Consultation in 2 hours'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nTwoja konsultacja rozpoczyna się za 2 godziny:\n🕐 {{scheduledTime}}\n\n🎯 Link do spotkania:\n{{meetingLink}}\n\nPamiętaj:\n• Dołącz 5 min przed czasem\n• Sprawdź mikrofon i kamerę\n• Przygotuj notatnik\n\nJeśli coś się zmieni, kliknij "I'm running late" w panelu.\n\nPowodzenia!\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nYour consultation starts in 2 hours:\n🕐 {{scheduledTime}}\n\n🎯 Meeting link:\n{{meetingLink}}\n\nRemember:\n• Join 5 min early\n• Check your mic and camera\n• Have a notepad ready\n\nIf something changes, click "I'm running late" in your dashboard.\n\nGood luck!\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    priority: 'HIGH'
  },

  REMINDER_15MIN: {
    type: 'REMINDER_15MIN',
    subject: {
      pl: '🚀 Czas na konsultację!',
      en: '🚀 Time for your consultation!'
    },
    body: {
      pl: `{{recipientName}}, Twoja konsultacja zaczyna się za 15 minut!\n\n🎥 Kliknij, aby dołączyć:\n{{meetingLink}}\n\nWidzimy się zaraz!`,
      en: `{{recipientName}}, Your consultation starts in 15 minutes!\n\n🎥 Click to join:\n{{meetingLink}}\n\nSee you soon!`
    },
    channels: ['IN_APP', 'PUSH', 'SMS'],
    priority: 'URGENT'
  },

  RUNNING_LATE_ALERT: {
    type: 'RUNNING_LATE_ALERT',
    subject: {
      pl: '⏰ {{otherPartyName}} będzie spóźniony/a',
      en: '⏰ {{otherPartyName}} is running late'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\n{{otherPartyName}} poinformował/a, że będzie 10-15 minut spóźniony/a do konsultacji.\n\nPrzedłużyliśmy okres oczekiwania. Prosimy o cierpliwość.\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\n{{otherPartyName}} notified us they'll be 10-15 minutes late for the consultation.\n\nWe've extended the grace period. Thank you for your patience.\n\nHITRO Team`
    },
    channels: ['IN_APP', 'PUSH'],
    priority: 'HIGH'
  },

  NO_SHOW_DETECTED: {
    type: 'NO_SHOW_DETECTED',
    subject: {
      pl: '⚠️ Konsultacja się nie odbyła',
      en: '⚠️ Consultation didn\'t happen'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nWykryliśmy, że konsultacja z {{brandName}} ({{scheduledDate}}) się nie odbyła.\n\n💡 Naprawimy to szybko:\n1. Zaloguj się na HITRO\n2. Przejdź do zakładki "Nieodbyte"\n3. Wybierz opcję: przełóż lub poproś o zwrot\n\nMasz 14 dni na przełożenie bez dodatkowych opłat.\n\nPotrzebujesz pomocy? Napisz do nas.\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nWe detected that your consultation with {{brandName}} ({{scheduledDate}}) didn't happen.\n\n💡 We'll fix this quickly:\n1. Log in to HITRO\n2. Go to "Missed" tab\n3. Choose option: reschedule or request refund\n\nYou have 14 days to reschedule at no extra charge.\n\nNeed help? Message us.\n\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    priority: 'HIGH'
  },

  RESOLUTION_REQUIRED: {
    type: 'RESOLUTION_REQUIRED',
    subject: {
      pl: '🎯 Wybierz opcję dla nieodebranej konsultacji',
      en: '🎯 Choose option for missed consultation'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nTwoja konsultacja wymaga akcji.\n\nDostępne opcje:\n✓ Przełóż na nowy termin (bez dopłaty)\n✓ Poproś o zwrot środków\n\nKliknij poniżej, aby wybrać:\n[Link do akcji]\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nYour consultation requires action.\n\nAvailable options:\n✓ Reschedule to new date (no charge)\n✓ Request refund\n\nClick below to choose:\n[Action link]\n\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP'],
    priority: 'HIGH'
  },

  RESCHEDULE_PROPOSAL: {
    type: 'RESCHEDULE_PROPOSAL',
    subject: {
      pl: '📅 Nowa propozycja terminu',
      en: '📅 New date proposal'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\n{{otherPartyName}} zaproponował/a nowy termin konsultacji:\n\n📅 {{scheduledDate}} o {{scheduledTime}}\n\nZaloguj się, aby zaakceptować lub odrzucić.\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\n{{otherPartyName}} proposed a new consultation date:\n\n📅 {{scheduledDate}} at {{scheduledTime}}\n\nLog in to accept or decline.\n\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    priority: 'MEDIUM'
  },

  REFUND_PROCESSED: {
    type: 'REFUND_PROCESSED',
    subject: {
      pl: '✅ Zwrot środków przetworzony',
      en: '✅ Refund processed'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nZwrot za konsultację został przetworzony:\n💰 Kwota: {{refundAmount}} PLN\n\nŚrodki pojawią się na koncie w ciągu 3-5 dni roboczych.\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nYour consultation refund has been processed:\n💰 Amount: {{refundAmount}} PLN\n\nFunds will appear in your account within 3-5 business days.\n\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP'],
    priority: 'MEDIUM'
  },

  CREDIT_GRANTED: {
    type: 'CREDIT_GRANTED',
    subject: {
      pl: '🎁 Otrzymałeś kredyt na konsultacje',
      en: '🎁 You\'ve received consultation credit'
    },
    body: {
      pl: `Cześć {{recipientName}},\n\nOtrzymałeś bonus na konto:\n🎉 +{{creditAmount}} minut gratis\n\nMożesz wykorzystać kredyt przy rezerwacji dowolnej konsultacji.\n\nZespół HITRO`,
      en: `Hi {{recipientName}},\n\nYou've received a bonus credit:\n🎉 +{{creditAmount}} free minutes\n\nYou can use this credit when booking any consultation.\n\nHITRO Team`
    },
    channels: ['EMAIL', 'IN_APP'],
    priority: 'MEDIUM'
  }
};

// ============================================================================
// NOTIFICATION SERVICE
// ============================================================================

export class ConsultationNotificationService {
  
  /**
   * Schedule reminder notifications for upcoming consultation
   */
  static scheduleReminders(consultation: ConsultationStatus): ScheduledNotification[] {
    if (!consultation.scheduledDateTime) {
      return [];
    }

    const scheduledTime = new Date(consultation.scheduledDateTime);
    const notifications: ScheduledNotification[] = [];

    // T-24h reminder
    const reminder24h = new Date(scheduledTime);
    reminder24h.setHours(reminder24h.getHours() - 24);
    
    notifications.push({
      id: `${consultation.bookingId}-24h`,
      consultationId: consultation.bookingId || '',
      recipientId: consultation.specialistId || '',
      recipientType: 'CLIENT',
      type: 'REMINDER_24H',
      scheduledFor: reminder24h.toISOString(),
      status: 'SCHEDULED'
    });

    // T-2h reminder
    const reminder2h = new Date(scheduledTime);
    reminder2h.setHours(reminder2h.getHours() - 2);
    
    notifications.push({
      id: `${consultation.bookingId}-2h`,
      consultationId: consultation.bookingId || '',
      recipientId: consultation.specialistId || '',
      recipientType: 'CLIENT',
      type: 'REMINDER_2H',
      scheduledFor: reminder2h.toISOString(),
      status: 'SCHEDULED'
    });

    // T-15min reminder
    const reminder15min = new Date(scheduledTime);
    reminder15min.setMinutes(reminder15min.getMinutes() - 15);
    
    notifications.push({
      id: `${consultation.bookingId}-15min`,
      consultationId: consultation.bookingId || '',
      recipientId: consultation.specialistId || '',
      recipientType: 'CLIENT',
      type: 'REMINDER_15MIN',
      scheduledFor: reminder15min.toISOString(),
      status: 'SCHEDULED'
    });

    return notifications;
  }

  /**
   * Render notification from template with context
   */
  static renderNotification(
    type: NotificationType,
    context: NotificationContext,
    language: 'pl' | 'en'
  ): { subject: string; body: string } {
    const template = NOTIFICATION_TEMPLATES[type];
    
    let subject = template.subject[language];
    let body = template.body[language];

    // Replace placeholders
    const replacements: Record<string, string> = {
      recipientName: context.recipientName || '',
      otherPartyName: context.otherPartyName || '',
      brandName: context.brandName || context.consultation.brandName || '',
      scheduledDate: context.scheduledDate || context.consultation.scheduledDate || '',
      scheduledTime: context.scheduledTime || context.consultation.scheduledTime || '',
      meetingLink: context.meetingLink || context.consultation.meetingLink || '',
      creditAmount: context.creditAmount?.toString() || '',
      refundAmount: context.refundAmount?.toString() || ''
    };

    Object.entries(replacements).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    });

    return { subject, body };
  }

  /**
   * Send "running late" notification to other party
   */
  static async sendRunningLateNotification(
    consultation: ConsultationStatus,
    lateParty: 'CLIENT' | 'CONSULTANT',
    recipientName: string,
    latePartyName: string
  ): Promise<void> {
    const notification = this.renderNotification(
      'RUNNING_LATE_ALERT',
      {
        consultation,
        recipientName,
        otherPartyName: latePartyName
      },
      'pl' // TODO: Get from user preferences
    );

    // TODO: In real implementation, send via notification service
    console.log('📨 Sending running late notification:', notification);
  }

  /**
   * Send no-show detected notification
   */
  static async sendNoShowNotification(
    consultation: ConsultationStatus,
    recipientId: string,
    recipientName: string,
    recipientType: 'CLIENT' | 'CONSULTANT'
  ): Promise<void> {
    const notification = this.renderNotification(
      'NO_SHOW_DETECTED',
      {
        consultation,
        recipientName,
        brandName: consultation.brandName
      },
      'pl'
    );

    // TODO: In real implementation, send via notification service
    console.log('📨 Sending no-show notification:', notification);
  }

  /**
   * Send resolution required notification
   */
  static async sendResolutionRequiredNotification(
    consultation: ConsultationStatus,
    recipientId: string,
    recipientName: string
  ): Promise<void> {
    const notification = this.renderNotification(
      'RESOLUTION_REQUIRED',
      {
        consultation,
        recipientName
      },
      'pl'
    );

    // TODO: In real implementation, send via notification service
    console.log('📨 Sending resolution required notification:', notification);
  }

  /**
   * Send refund processed notification
   */
  static async sendRefundProcessedNotification(
    consultation: ConsultationStatus,
    recipientId: string,
    recipientName: string,
    refundAmount: number
  ): Promise<void> {
    const notification = this.renderNotification(
      'REFUND_PROCESSED',
      {
        consultation,
        recipientName,
        refundAmount
      },
      'pl'
    );

    // TODO: In real implementation, send via notification service
    console.log('📨 Sending refund notification:', notification);
  }

  /**
   * Send credit granted notification
   */
  static async sendCreditGrantedNotification(
    consultation: ConsultationStatus,
    recipientId: string,
    recipientName: string,
    creditAmount: number
  ): Promise<void> {
    const notification = this.renderNotification(
      'CREDIT_GRANTED',
      {
        consultation,
        recipientName,
        creditAmount
      },
      'pl'
    );

    // TODO: In real implementation, send via notification service
    console.log('📨 Sending credit notification:', notification);
  }

  /**
   * Get template for notification type
   */
  static getTemplate(type: NotificationType): NotificationTemplate {
    return NOTIFICATION_TEMPLATES[type];
  }

  /**
   * Check if notification should be sent (deduplication, timing)
   */
  static shouldSendNotification(
    type: NotificationType,
    consultation: ConsultationStatus
  ): boolean {
    // Don't send if consultation is already completed/cancelled
    if (consultation.status === 'COMPLETED' || consultation.status === 'CANCELLED') {
      return false;
    }

    // Don't send reminders for missed consultations
    if (
      (type === 'REMINDER_24H' || type === 'REMINDER_2H' || type === 'REMINDER_15MIN') &&
      (consultation.status?.includes('MISSED') || consultation.wasNoShow)
    ) {
      return false;
    }

    return true;
  }
}
