/**
 * OUTCOME WORKSHOP SERVICE
 * 
 * Centralna logika biznesowa dla systemu Outcome Workshop
 */

import { 
  WorkshopOrder, 
  WorkshopOrderStatus, 
  WorkshopPackageType,
  WorkshopUpsellSuggestion,
  WorkshopUpsellContext,
  WorkshopAvailabilitySlot,
  WorkshopRescheduleEntry,
  WorkshopChecklist,
  WorkshopChecklistItem,
  DEFAULT_WORKSHOP_PACKAGES,
  WORKSHOP_RESCHEDULE_POLICY
} from '../types/workshopTypes';
import { OutcomePlan, OutcomePlanStatus } from '../types/core';
import { Brand } from '../types/userProfile';
import { Order } from '../App';

// ============================================================================
// WORKSHOP UPSELL DETECTION
// ============================================================================

/**
 * Detect if workshop upsell should be shown based on project state
 */
export function detectWorkshopUpsellOpportunities(
  order: Order,
  location: 'outcome_plan_tab' | 'brand_modal' | 'brief_tab' | 'client_dashboard' | 'mission_control',
  language: 'pl' | 'en'
): WorkshopUpsellSuggestion[] {
  const suggestions: WorkshopUpsellSuggestion[] = [];
  
  // Check if already has paid workshop
  const hasPaidWorkshop = order.workshopOrder && order.workshopOrder.isPaid;
  
  // Don't show upsells if workshop already paid
  if (hasPaidWorkshop) {
    return [];
  }
  
  const outcomePlan = order.outcomePlan;
  const brief = order.brief;
  const brand = order.brand;
  
  // 1. Outcome Plan Missing
  if (location === 'outcome_plan_tab' || location === 'mission_control') {
    if (!outcomePlan || outcomePlan.status === 'MISSING') {
      suggestions.push({
        context: 'outcome_plan_missing',
        location,
        title: {
          pl: 'Chcesz, żebyśmy ustawili KPI i plan dystrybucji za Ciebie?',
          en: 'Want us to set up KPIs and distribution plan for you?'
        },
        subtitle: {
          pl: 'Umów Outcome Workshop - od 30 min',
          en: 'Book an Outcome Workshop - from 30 min'
        },
        recommendedPackage: 'outcome_sprint_60',
        priority: 10,
        shouldShow: true
      });
    }
  }
  
  // 2. Outcome Plan Weak
  if (location === 'outcome_plan_tab') {
    if (outcomePlan && outcomePlan.strength === 'WEAK') {
      suggestions.push({
        context: 'outcome_plan_weak',
        location,
        title: {
          pl: 'Outcome Plan wymaga wzmocnienia',
          en: 'Outcome Plan needs strengthening'
        },
        subtitle: {
          pl: 'Pomożemy Ci zdefiniować mocne KPI i tracking',
          en: "We'll help you define strong KPIs and tracking"
        },
        recommendedPackage: 'outcome_deep_90',
        priority: 8,
        shouldShow: true
      });
    }
  }
  
  // 3. Outcome Plan Partial
  if (location === 'outcome_plan_tab' || location === 'mission_control') {
    if (outcomePlan && outcomePlan.status === 'PARTIAL') {
      suggestions.push({
        context: 'outcome_plan_partial',
        location,
        title: {
          pl: 'Uzupełnimy plan w 60 minut',
          en: 'We\'ll complete the plan in 60 minutes'
        },
        subtitle: {
          pl: 'Outcome Sprint - wypełnimy brakujące pola razem',
          en: 'Outcome Sprint - we\'ll fill missing fields together'
        },
        recommendedPackage: 'outcome_sprint_60',
        priority: 9,
        shouldShow: true
      });
    }
  }
  
  // 4. Brand Incomplete
  if (location === 'brand_modal') {
    const brandIncomplete = !brand || 
      !brand.directory?.directoryUrl || 
      (brand.directory?.assets?.length || 0) === 0;
    
    if (brandIncomplete) {
      suggestions.push({
        context: 'brand_incomplete',
        location,
        title: {
          pl: 'Ustawmy markę tak, by produkcja szła 2× szybciej',
          en: 'Let\'s set up your brand for 2× faster production'
        },
        subtitle: {
          pl: 'Brand Setup Workshop - organizujemy assets i tone of voice',
          en: 'Brand Setup Workshop - organize assets and tone of voice'
        },
        recommendedPackage: 'outcome_sprint_60',
        priority: 7,
        shouldShow: true
      });
    }
  }
  
  // 5. Brief Empty or Too Short
  if (location === 'brief_tab') {
    const briefEmpty = !brief || 
      !brief.description || 
      brief.description.length < 50;
    
    if (briefEmpty) {
      suggestions.push({
        context: 'brief_empty',
        location,
        title: {
          pl: 'Możemy to ogarnąć z Tobą w 60 min',
          en: 'We can sort this out with you in 60 min'
        },
        subtitle: {
          pl: 'I od razu zrobić plan scen + shot list',
          en: 'And immediately create scene plan + shot list'
        },
        recommendedPackage: 'outcome_sprint_60',
        priority: 6,
        shouldShow: true
      });
    }
  }
  
  // 6. Tracking Missing
  if (location === 'outcome_plan_tab') {
    const trackingMissing = outcomePlan && 
      (!outcomePlan.trackingItems || outcomePlan.trackingItems.length === 0);
    
    if (trackingMissing) {
      suggestions.push({
        context: 'tracking_missing',
        location,
        title: {
          pl: 'Bez trackingu nie zmierzysz wyników',
          en: 'Without tracking you won\'t measure results'
        },
        subtitle: {
          pl: 'Pomożemy ustawić UTM, piksele i CRM tracking',
          en: 'We\'ll help set up UTM, pixels and CRM tracking'
        },
        recommendedPackage: 'outcome_deep_90',
        priority: 7,
        shouldShow: true
      });
    }
  }
  
  return suggestions.filter(s => s.shouldShow);
}

/**
 * Get the highest priority workshop upsell for location
 */
export function getTopWorkshopUpsell(
  order: Order,
  location: 'outcome_plan_tab' | 'brand_modal' | 'brief_tab' | 'client_dashboard' | 'mission_control',
  language: 'pl' | 'en'
): WorkshopUpsellSuggestion | null {
  const suggestions = detectWorkshopUpsellOpportunities(order, location, language);
  
  if (suggestions.length === 0) return null;
  
  // Sort by priority (highest first)
  suggestions.sort((a, b) => b.priority - a.priority);
  
  return suggestions[0];
}

// ============================================================================
// WORKSHOP AVAILABILITY
// ============================================================================

/**
 * Generate available slots for workshop booking
 * (Mock implementation - in production, query PM calendars)
 */
export function generateWorkshopAvailabilitySlots(
  specialistId: string | undefined,
  startDate: Date,
  endDate: Date,
  timezone: string = 'Europe/Warsaw'
): WorkshopAvailabilitySlot[] {
  const slots: WorkshopAvailabilitySlot[] = [];
  
  // Generate slots for business days only (Mon-Fri)
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Generate slots from 9:00 to 17:00 (every hour)
      for (let hour = 9; hour <= 17; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        
        slots.push({
          date: currentDate.toISOString().split('T')[0],
          time,
          duration: 60, // Default 60 min slots
          available: true,
          specialistId,
          specialistName: specialistId ? 'Producer' : undefined,
          timezone
        });
      }
    }
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return slots;
}

/**
 * Check if workshop can be rescheduled
 */
export function canRescheduleWorkshop(workshop: WorkshopOrder): {
  canReschedule: boolean;
  reason?: string;
} {
  // Check if workshop is paid
  if (!workshop.isPaid) {
    return {
      canReschedule: false,
      reason: 'Workshop must be paid first'
    };
  }
  
  // Check reschedule limit
  if (workshop.rescheduleCount >= WORKSHOP_RESCHEDULE_POLICY.maxReschedules) {
    return {
      canReschedule: false,
      reason: `Maximum reschedules (${WORKSHOP_RESCHEDULE_POLICY.maxReschedules}) reached`
    };
  }
  
  // Check if workshop is in valid state for reschedule
  const validStates: WorkshopOrderStatus[] = [
    'scheduled',
    'missed', // Can reschedule after no-show
    'rescheduled'
  ];
  
  if (!validStates.includes(workshop.status)) {
    return {
      canReschedule: false,
      reason: 'Workshop cannot be rescheduled in current state'
    };
  }
  
  // Check advance notice (if scheduled)
  if (workshop.status === 'scheduled' && workshop.scheduledDate && workshop.scheduledTime) {
    const scheduledDateTime = new Date(`${workshop.scheduledDate}T${workshop.scheduledTime}`);
    const now = new Date();
    const hoursUntil = (scheduledDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntil < WORKSHOP_RESCHEDULE_POLICY.advanceNoticeHours) {
      return {
        canReschedule: false,
        reason: `Must reschedule at least ${WORKSHOP_RESCHEDULE_POLICY.advanceNoticeHours}h before`
      };
    }
  }
  
  return { canReschedule: true };
}

// ============================================================================
// WORKSHOP STATUS TRANSITIONS
// ============================================================================

/**
 * Update workshop status with validation
 */
export function transitionWorkshopStatus(
  workshop: WorkshopOrder,
  newStatus: WorkshopOrderStatus
): { success: boolean; error?: string } {
  const currentStatus = workshop.status;
  
  // Validate transitions
  const validTransitions: Record<WorkshopOrderStatus, WorkshopOrderStatus[]> = {
    pending_payment: ['paid', 'cancelled'],
    paid: ['scheduled', 'cancelled'],
    scheduled: ['starting_soon', 'in_progress', 'missed', 'rescheduled', 'cancelled'],
    starting_soon: ['in_progress', 'missed'],
    in_progress: ['completed', 'missed'],
    completed: [],
    missed: ['scheduled', 'rescheduled'], // Can reschedule after no-show
    rescheduled: ['scheduled'],
    cancelled: []
  };
  
  const allowedNextStates = validTransitions[currentStatus] || [];
  
  if (!allowedNextStates.includes(newStatus)) {
    return {
      success: false,
      error: `Invalid transition from ${currentStatus} to ${newStatus}`
    };
  }
  
  return { success: true };
}

// ============================================================================
// POST-WORKSHOP ACTIONS
// ============================================================================

/**
 * Generate checklist for PM after workshop completion
 */
export function generatePostWorkshopChecklist(
  workshop: WorkshopOrder,
  language: 'pl' | 'en'
): WorkshopChecklist {
  const items: WorkshopChecklistItem[] = [
    {
      id: 'draft_outcome_plan',
      label: {
        pl: 'Przygotuj draft Outcome Plan v1',
        en: 'Prepare draft Outcome Plan v1'
      },
      completed: false
    },
    {
      id: 'verify_tracking',
      label: {
        pl: 'Zweryfikuj tracking requirements',
        en: 'Verify tracking requirements'
      },
      completed: false
    },
    {
      id: 'send_summary',
      label: {
        pl: 'Wyślij notatkę z warsztatu do klienta',
        en: 'Send workshop notes to client'
      },
      completed: false
    },
    {
      id: 'approve_plan',
      label: {
        pl: 'Zatwierdź Outcome Plan + opublikuj',
        en: 'Approve Outcome Plan + publish'
      },
      completed: false
    },
    {
      id: 'update_brief',
      label: {
        pl: 'Zaktualizuj Brief na podstawie ustaleń',
        en: 'Update Brief based on findings'
      },
      completed: false
    }
  ];
  
  return {
    workshopOrderId: workshop.id,
    items,
    allCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

/**
 * Auto-populate Outcome Plan from workshop notes
 */
export function autopopulateOutcomePlanFromWorkshop(
  workshop: WorkshopOrder,
  existingPlan: Partial<OutcomePlan> | undefined,
  language: 'pl' | 'en'
): Partial<OutcomePlan> {
  // This would integrate with AI service to extract structured data from notes
  // For now, return skeleton
  
  return {
    ...existingPlan,
    status: 'NEEDS_REVIEW' as OutcomePlanStatus,
    aiDraftUsed: false,
    // businessGoal, KPIs, channels, etc. would be extracted from workshop.summary
  };
}

// ============================================================================
// WORKSHOP ANALYTICS & TRACKING
// ============================================================================

/**
 * Generate analytics event for workshop action
 */
export function trackWorkshopEvent(
  eventType: 
    | 'workshop_viewed'
    | 'workshop_package_selected'
    | 'workshop_paid'
    | 'workshop_scheduled'
    | 'workshop_started'
    | 'workshop_completed'
    | 'workshop_missed'
    | 'workshop_rescheduled'
    | 'workshop_cancelled',
  workshop: WorkshopOrder,
  metadata?: Record<string, any>
): void {
  // This would send event to analytics service (GA, Mixpanel, etc.)
  console.log('[Workshop Analytics]', {
    event: eventType,
    workshopId: workshop.id,
    packageType: workshop.packageType,
    duration: workshop.duration,
    price: workshop.price,
    status: workshop.status,
    ...metadata
  });
  
  // In production:
  // - Send to Google Analytics
  // - Send to internal analytics DB
  // - Trigger webhooks if needed
}

/**
 * Calculate workshop completion rate
 */
export function calculateWorkshopCompletionRate(workshops: WorkshopOrder[]): {
  total: number;
  completed: number;
  missed: number;
  rate: number; // 0-1
} {
  const total = workshops.filter(w => 
    ['scheduled', 'completed', 'missed'].includes(w.status)
  ).length;
  
  const completed = workshops.filter(w => w.status === 'completed').length;
  const missed = workshops.filter(w => w.status === 'missed').length;
  
  return {
    total,
    completed,
    missed,
    rate: total > 0 ? completed / total : 0
  };
}

// ============================================================================
// WORKSHOP REMINDERS
// ============================================================================

/**
 * Check if workshop needs reminder
 */
export function shouldSendWorkshopReminder(
  workshop: WorkshopOrder,
  reminderBeforeMinutes: number = 15
): boolean {
  if (workshop.status !== 'scheduled' || !workshop.scheduledDate || !workshop.scheduledTime) {
    return false;
  }
  
  const scheduledDateTime = new Date(`${workshop.scheduledDate}T${workshop.scheduledTime}`);
  const now = new Date();
  const minutesUntil = (scheduledDateTime.getTime() - now.getTime()) / (1000 * 60);
  
  // Send reminder if within window (e.g., 15 min before)
  return minutesUntil > 0 && minutesUntil <= reminderBeforeMinutes;
}

/**
 * Generate reminder message
 */
export function generateWorkshopReminderMessage(
  workshop: WorkshopOrder,
  language: 'pl' | 'en'
): {
  title: string;
  body: string;
  actions: Array<{ label: string; action: string }>;
} {
  const pkg = DEFAULT_WORKSHOP_PACKAGES[workshop.packageType];
  
  if (language === 'pl') {
    return {
      title: 'Twój warsztat zaczyna się za chwilę',
      body: `${pkg.name.pl} z ${workshop.specialistName || 'opiekunem'} rozpoczyna się o ${workshop.scheduledTime}. Przygotuj materiały i dołącz do spotkania.`,
      actions: [
        { label: 'Dołącz do spotkania', action: 'join_meeting' },
        { label: 'Dodaj materiały', action: 'add_materials' }
      ]
    };
  } else {
    return {
      title: 'Your workshop starts soon',
      body: `${pkg.name.en} with ${workshop.specialistName || 'your specialist'} starts at ${workshop.scheduledTime}. Prepare your materials and join the meeting.`,
      actions: [
        { label: 'Join meeting', action: 'join_meeting' },
        { label: 'Add materials', action: 'add_materials' }
      ]
    };
  }
}

// ============================================================================
// PRICING & CURRENCY
// ============================================================================

/**
 * Convert workshop price to different currency
 */
export function convertWorkshopPrice(
  price: number,
  fromCurrency: 'PLN' | 'EUR' | 'USD',
  toCurrency: 'PLN' | 'EUR' | 'USD'
): number {
  // Mock exchange rates (in production, use real rates)
  const rates: Record<string, number> = {
    'PLN_EUR': 0.23,
    'PLN_USD': 0.25,
    'EUR_PLN': 4.35,
    'EUR_USD': 1.09,
    'USD_PLN': 4.0,
    'USD_EUR': 0.92
  };
  
  if (fromCurrency === toCurrency) return price;
  
  const rateKey = `${fromCurrency}_${toCurrency}`;
  const rate = rates[rateKey] || 1;
  
  return Math.round(price * rate);
}

/**
 * Format workshop price with currency
 */
export function formatWorkshopPrice(
  price: number,
  currency: 'PLN' | 'EUR' | 'USD',
  language: 'pl' | 'en'
): string {
  const formatted = new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
  
  return formatted;
}

// ============================================================================
// EXPORTS
// ============================================================================

export const workshopService = {
  // Upsell detection
  detectWorkshopUpsellOpportunities,
  getTopWorkshopUpsell,
  
  // Availability
  generateWorkshopAvailabilitySlots,
  canRescheduleWorkshop,
  
  // Status transitions
  transitionWorkshopStatus,
  
  // Post-workshop
  generatePostWorkshopChecklist,
  autopopulateOutcomePlanFromWorkshop,
  
  // Analytics
  trackWorkshopEvent,
  calculateWorkshopCompletionRate,
  
  // Reminders
  shouldSendWorkshopReminder,
  generateWorkshopReminderMessage,
  
  // Pricing
  convertWorkshopPrice,
  formatWorkshopPrice
};