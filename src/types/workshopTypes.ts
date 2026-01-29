/**
 * OUTCOME WORKSHOP TYPES
 * 
 * System dla strategicznych konsultacji "Outcome Workshop"
 * jako upsell/cross-sell w HITRO
 */

// ============================================================================
// WORKSHOP PACKAGE TYPES
// ============================================================================

export type WorkshopDuration = 30 | 60 | 90 | 120 | 540; // 540 min = 9h

export type WorkshopPackageType = 
  | 'quick_outcome_30'      // 30 min - Quick Outcome
  | 'outcome_sprint_60'     // 60 min - Outcome Sprint
  | 'outcome_deep_90'       // 90 min - Outcome Deep Dive
  | 'outcome_strategy_120'  // 120 min - Outcome Strategy
  | 'outcome_day_540';      // 9h - Full Day Workshop

export type WorkshopPackage = {
  id: WorkshopPackageType;
  duration: WorkshopDuration; // in minutes
  price: number;
  currency: 'PLN' | 'EUR' | 'USD';
  
  // Labels
  name: { pl: string; en: string };
  subtitle: { pl: string; en: string };
  
  // Deliverables
  deliverables: { pl: string[]; en: string[] };
  
  // Who leads
  leadBy: { pl: string; en: string };
  
  // What client needs to prepare
  clientPrep: { pl: string[]; en: string[] };
  
  // Recommended for
  recommendedFor: { pl: string; en: string };
};

// ============================================================================
// WORKSHOP ORDER STATUS
// ============================================================================

export type WorkshopOrderStatus =
  | 'pending_payment'   // Wybrany pakiet, czeka na płatność
  | 'paid'              // Opłacone, czeka na wybór terminu
  | 'scheduled'         // Zaplanowane (ma datę i godzinę)
  | 'starting_soon'     // 15 min przed rozpoczęciem
  | 'in_progress'       // W trakcie
  | 'completed'         // Ukończone
  | 'missed'            // Klient nie przyszedł
  | 'rescheduled'       // Przełożone (temporary status)
  | 'cancelled';        // Anulowane (przed rozpoczęciem)

// ============================================================================
// WORKSHOP ORDER
// ============================================================================

export type WorkshopOrder = {
  id: string;
  projectId: string;
  orderId: string; // Main order ID
  brandId?: string;
  brandName?: string;
  
  // Package
  packageType: WorkshopPackageType;
  duration: WorkshopDuration;
  price: number;
  currency: 'PLN' | 'EUR' | 'USD';
  
  // Status
  status: WorkshopOrderStatus;
  
  // Payment
  isPaid: boolean;
  paidAt?: string; // ISO datetime
  paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later';
  
  // Paid Minutes Tracking (for reschedule without payment)
  paidMinutesTotal: WorkshopDuration;
  paidMinutesUsed: number; // How many minutes already consumed
  paidMinutesRemaining: number; // paidMinutesTotal - paidMinutesUsed
  
  // Scheduling
  scheduledDate?: string; // ISO date "2025-01-15"
  scheduledTime?: string; // "10:00"
  scheduledTimezone?: string; // "Europe/Warsaw"
  scheduledDateFormatted?: string; // "poniedziałek, 15 stycznia 2025"
  
  // Specialist/PM Assignment
  specialistId?: string;
  specialistName?: string;
  specialistAvatar?: string;
  specialistRole?: string; // "Producer", "Strategist", etc.
  
  // Meeting
  meetingLink?: string; // Google Meet / Zoom / Teams
  meetingPlatform?: 'google_meet' | 'zoom' | 'teams' | 'other';
  calendarEventId?: string; // ID eventu w kalendarzu (Google/Teams/Apple)
  
  // Client details
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  
  // Client notes (before workshop)
  clientNotes?: string;
  clientQuestions?: string[];
  clientMaterialsUrls?: string[]; // URLs do materiałów przygotowanych przez klienta
  
  // Post-workshop
  completedAt?: string; // ISO datetime
  summary?: string; // Post-workshop summary/notes by specialist
  recommendations?: string[]; // Action items / recommendations
  outcomePlanGenerated?: boolean; // Czy wygenerowano Outcome Plan z notatek
  outcomePlanId?: string; // ID wygenerowanego Outcome Plan
  
  // Missed / No-show
  missedAt?: string; // ISO datetime
  missedReason?: string;
  
  // Reschedule tracking
  rescheduleCount: number; // How many times rescheduled
  rescheduleHistory: WorkshopRescheduleEntry[];
  maxReschedules: number; // Policy limit (np. 3)
  
  // Cancellation
  cancelledAt?: string;
  cancelledBy?: string; // userId
  cancellationReason?: string;
  refundIssued?: boolean;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string; // userId
};

// ============================================================================
// RESCHEDULE ENTRY
// ============================================================================

export type WorkshopRescheduleEntry = {
  id: string;
  fromDate: string; // ISO date
  fromTime: string;
  toDate: string; // ISO date
  toTime: string;
  reason?: string;
  rescheduledBy: string; // userId (client or PM)
  rescheduledByName: string;
  rescheduledAt: string; // ISO datetime
};

// ============================================================================
// WORKSHOP UPSELL CONTEXT
// ============================================================================

export type WorkshopUpsellContext =
  | 'outcome_plan_missing'    // Outcome Plan jest MISSING
  | 'outcome_plan_weak'       // Outcome Plan ma Strength = WEAK
  | 'outcome_plan_partial'    // Outcome Plan ma status PARTIAL
  | 'brand_incomplete'        // Brand Directory jest niepełny
  | 'brief_empty'             // Brief jest pusty lub zbyt krótki
  | 'kpi_unclear'             // KPI w Outcome Plan są niejasne
  | 'tracking_missing';       // Tracking setup brakuje

export type WorkshopUpsellLocation =
  | 'outcome_plan_tab'
  | 'brand_modal'
  | 'brief_tab'
  | 'client_dashboard'
  | 'mission_control';

export type WorkshopUpsellSuggestion = {
  context: WorkshopUpsellContext;
  location: WorkshopUpsellLocation;
  
  // Message
  title: { pl: string; en: string };
  subtitle: { pl: string; en: string };
  
  // Recommended package
  recommendedPackage: WorkshopPackageType;
  
  // Priority (higher = more important)
  priority: number; // 1-10
  
  // Should show?
  shouldShow: boolean;
};

// ============================================================================
// WORKSHOP CHECKLIST (for PM after workshop)
// ============================================================================

export type WorkshopChecklistItem = {
  id: string;
  label: { pl: string; en: string };
  completed: boolean;
  completedAt?: string;
  completedBy?: string; // userId
  notes?: string;
};

export type WorkshopChecklist = {
  workshopOrderId: string;
  items: WorkshopChecklistItem[];
  allCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

// ============================================================================
// CALENDAR SYNC SETTINGS
// ============================================================================

export type CalendarProvider = 'google' | 'microsoft' | 'apple' | 'other';

export type CalendarSyncStatus = 'not_connected' | 'connected' | 'error';

export type CalendarSync = {
  provider: CalendarProvider;
  status: CalendarSyncStatus;
  connectedAt?: string;
  lastSyncAt?: string;
  email?: string; // Calendar email
  calendarId?: string; // Primary calendar ID
  errorMessage?: string;
};

export type PMCalendarSettings = {
  userId: string; // PM/Producer ID
  calendars: CalendarSync[];
  autoAddToCalendar: boolean; // Auto-add workshops to calendar?
  sendInvites: boolean; // Send calendar invites to clients?
  reminderBefore: number; // Reminder X minutes before (default: 15)
};

// ============================================================================
// WORKSHOP AVAILABILITY SLOT
// ============================================================================

export type WorkshopAvailabilitySlot = {
  date: string; // ISO date "2025-01-15"
  time: string; // "10:00"
  duration: WorkshopDuration; // How long this slot is
  available: boolean;
  specialistId?: string; // Who is available for this slot
  specialistName?: string;
  timezone: string; // "Europe/Warsaw"
};

// ============================================================================
// CONSTANTS & DEFAULTS
// ============================================================================

export const DEFAULT_WORKSHOP_PACKAGES: Record<WorkshopPackageType, WorkshopPackage> = {
  quick_outcome_30: {
    id: 'quick_outcome_30',
    duration: 30,
    price: 199,
    currency: 'PLN',
    name: { 
      pl: 'Quick Outcome', 
      en: 'Quick Outcome' 
    },
    subtitle: { 
      pl: 'Szybka analiza celu i KPI', 
      en: 'Quick goal and KPI analysis' 
    },
    deliverables: {
      pl: [
        'Zdefiniowany cel biznesowy',
        'Primary KPI + 1-2 Secondary KPI',
        'Rekomendacja kanałów dystrybucji'
      ],
      en: [
        'Defined business goal',
        'Primary KPI + 1-2 Secondary KPIs',
        'Distribution channels recommendation'
      ]
    },
    leadBy: {
      pl: 'Producer / Strategist',
      en: 'Producer / Strategist'
    },
    clientPrep: {
      pl: [
        'Krótki opis produktu/usługi',
        'Gdzie zamierzasz publikować film',
        'Czego oczekujesz od kampanii'
      ],
      en: [
        'Brief product/service description',
        'Where you plan to publish the video',
        'What you expect from the campaign'
      ]
    },
    recommendedFor: {
      pl: 'Klienci z jasną wizją, którzy potrzebują potwierdzenia kierunku',
      en: 'Clients with clear vision who need direction validation'
    }
  },
  
  outcome_sprint_60: {
    id: 'outcome_sprint_60',
    duration: 60,
    price: 399,
    currency: 'PLN',
    name: { 
      pl: 'Outcome Sprint', 
      en: 'Outcome Sprint' 
    },
    subtitle: { 
      pl: 'Kompletny Outcome Plan v1', 
      en: 'Complete Outcome Plan v1' 
    },
    deliverables: {
      pl: [
        'Approved Outcome Plan v1',
        'Zdefiniowane KPI + tracking checklist',
        'Kanały + Primary CTA',
        'Sugestie do briefu'
      ],
      en: [
        'Approved Outcome Plan v1',
        'Defined KPIs + tracking checklist',
        'Channels + Primary CTA',
        'Brief suggestions'
      ]
    },
    leadBy: {
      pl: 'Producer / Strategist (certyfikowany)',
      en: 'Producer / Strategist (certified)'
    },
    clientPrep: {
      pl: [
        'URL do strony/produktu',
        'Informacje o budżecie reklamowym (jeśli planujesz ads)',
        'Przykłady konkurencji (opcjonalnie)'
      ],
      en: [
        'Website/product URL',
        'Ad budget info (if planning ads)',
        'Competitor examples (optional)'
      ]
    },
    recommendedFor: {
      pl: 'Większość projektów - najlepszy balans wartość/czas',
      en: 'Most projects - best value/time balance'
    }
  },
  
  outcome_deep_90: {
    id: 'outcome_deep_90',
    duration: 90,
    price: 599,
    currency: 'PLN',
    name: { 
      pl: 'Outcome Deep Dive', 
      en: 'Outcome Deep Dive' 
    },
    subtitle: { 
      pl: 'Strategia + konkurencja + tracking', 
      en: 'Strategy + competition + tracking' 
    },
    deliverables: {
      pl: [
        'Approved Outcome Plan v1',
        'Analiza konkurencji (2-3 firmy)',
        'Szczegółowy tracking setup',
        'Landing page review + sugestie CTA',
        'Dystrybucja + media plan (wstępny)'
      ],
      en: [
        'Approved Outcome Plan v1',
        'Competition analysis (2-3 companies)',
        'Detailed tracking setup',
        'Landing page review + CTA suggestions',
        'Distribution + media plan (initial)'
      ]
    },
    leadBy: {
      pl: 'Senior Producer / Strategist',
      en: 'Senior Producer / Strategist'
    },
    clientPrep: {
      pl: [
        'Wszystko z "Outcome Sprint" +',
        'Dostęp do analytics (Google/Meta)',
        'Poprzednie kampanie (jeśli były)'
      ],
      en: [
        'Everything from "Outcome Sprint" +',
        'Analytics access (Google/Meta)',
        'Previous campaigns (if any)'
      ]
    },
    recommendedFor: {
      pl: 'Projekty z wysokimi oczekiwaniami ROI lub skomplikowanym funnelem',
      en: 'Projects with high ROI expectations or complex funnel'
    }
  },
  
  outcome_strategy_120: {
    id: 'outcome_strategy_120',
    duration: 120,
    price: 799,
    currency: 'PLN',
    name: { 
      pl: 'Outcome Strategy', 
      en: 'Outcome Strategy' 
    },
    subtitle: { 
      pl: 'Pełna strategia wideo + dystrybucja', 
      en: 'Full video strategy + distribution' 
    },
    deliverables: {
      pl: [
        'Approved Outcome Plan v1',
        'Analiza konkurencji + benchmarks',
        'Multi-channel distribution plan',
        'A/B testing recommendations',
        'Tracking + attribution setup',
        'Post-launch monitoring plan'
      ],
      en: [
        'Approved Outcome Plan v1',
        'Competition analysis + benchmarks',
        'Multi-channel distribution plan',
        'A/B testing recommendations',
        'Tracking + attribution setup',
        'Post-launch monitoring plan'
      ]
    },
    leadBy: {
      pl: 'Senior Strategist + Producer',
      en: 'Senior Strategist + Producer'
    },
    clientPrep: {
      pl: [
        'Wszystko z "Outcome Deep Dive" +',
        'Zespół marketingowy dostępny podczas sesji',
        'Dostęp do CRM/marketing automation'
      ],
      en: [
        'Everything from "Outcome Deep Dive" +',
        'Marketing team available during session',
        'CRM/marketing automation access'
      ]
    },
    recommendedFor: {
      pl: 'Duże kampanie z budżetem >20K PLN na dystrybucję',
      en: 'Large campaigns with distribution budget >20K PLN'
    }
  },
  
  outcome_day_540: {
    id: 'outcome_day_540',
    duration: 540,
    price: 2999,
    currency: 'PLN',
    name: { 
      pl: 'Outcome Day Workshop', 
      en: 'Outcome Day Workshop' 
    },
    subtitle: { 
      pl: 'Całodniowy warsztat strategiczny', 
      en: 'Full-day strategic workshop' 
    },
    deliverables: {
      pl: [
        'Approved Outcome Plan v1',
        'Pełna strategia content marketing',
        'Video series roadmap (3-6 miesięcy)',
        'Omnichannel distribution strategy',
        'ROI forecasting model',
        'Implementation timeline',
        'Team training + documentation'
      ],
      en: [
        'Approved Outcome Plan v1',
        'Full content marketing strategy',
        'Video series roadmap (3-6 months)',
        'Omnichannel distribution strategy',
        'ROI forecasting model',
        'Implementation timeline',
        'Team training + documentation'
      ]
    },
    leadBy: {
      pl: 'Senior Strategist + Producer + Brand Specialist',
      en: 'Senior Strategist + Producer + Brand Specialist'
    },
    clientPrep: {
      pl: [
        'Wszystko z poprzednich pakietów +',
        'C-level decision maker obecny',
        'Marketing + Sales teams dostępni',
        'Budżet i cele firmowe przygotowane'
      ],
      en: [
        'Everything from previous packages +',
        'C-level decision maker present',
        'Marketing + Sales teams available',
        'Budget and company goals prepared'
      ]
    },
    recommendedFor: {
      pl: 'Transformacja video strategy lub seria treści (>50K PLN projekt)',
      en: 'Video strategy transformation or content series (>50K PLN project)'
    }
  }
};

export const WORKSHOP_RESCHEDULE_POLICY = {
  maxReschedules: 3, // Maximum number of reschedules allowed
  noPaymentRequired: true, // Can reschedule without payment
  advanceNoticeHours: 24, // Must reschedule at least 24h before
  missedAllowsReschedule: true // Can reschedule after no-show
};

export const WORKSHOP_STATUS_LABELS: Record<WorkshopOrderStatus, { pl: string; en: string; color: string }> = {
  pending_payment: { pl: 'Oczekuje na płatność', en: 'Pending payment', color: 'yellow' },
  paid: { pl: 'Opłacone', en: 'Paid', color: 'blue' },
  scheduled: { pl: 'Zaplanowane', en: 'Scheduled', color: 'indigo' },
  starting_soon: { pl: 'Za chwilę', en: 'Starting soon', color: 'purple' },
  in_progress: { pl: 'W trakcie', en: 'In progress', color: 'green' },
  completed: { pl: 'Ukończone', en: 'Completed', color: 'green' },
  missed: { pl: 'Nieobecność', en: 'Missed', color: 'orange' },
  rescheduled: { pl: 'Przełożone', en: 'Rescheduled', color: 'gray' },
  cancelled: { pl: 'Anulowane', en: 'Cancelled', color: 'red' }
};
