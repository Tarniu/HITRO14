/**
 * SMART SUGGESTIONS ENGINE
 * Commerce Intelligence Layer - kontekstowe propozycje upsell/cross-sell/down-sell
 * 
 * ZASADY:
 * - Tylko kontekstowo (na podstawie braków, ryzyk i intencji użytkownika)
 * - Max 1-2 propozycje na ekran
 * - Zawsze z powodem "Dlaczego to teraz widzisz?"
 * - Zawsze z opcją dismiss/snooze
 * - Zero spamu - pomagamy dowieźć projekt
 */

import { Order, User } from '../App';
import { Brand } from '../types/userProfile';

// ============================================
// TYPES
// ============================================

export type SuggestionType = 'upsell' | 'cross_sell' | 'down_sell';

export type SuggestionTrigger = 
  | 'brand_incomplete'
  | 'no_brandbook'
  | 'project_rush'
  | 'missing_location'
  | 'high_revision_count'
  | 'budget_quality_mismatch'
  | 'preproduction_gaps'
  | 'client_decision_pending'
  | 'license_complexity'
  | 'scope_creep'
  | 'tight_deadline'
  | 'no_materials';

export type SuggestionOffer = {
  id: string;
  trigger: SuggestionTrigger;
  type: SuggestionType;
  
  // Content
  title: string;
  description: string;
  benefit: string;
  reason: string; // "Dlaczego to teraz widzisz?"
  
  // Pricing & Timeline
  price?: number;
  priceLabel?: string;
  timeline?: string; // "2 days", "same day", "1 week"
  
  // Action
  ctaLabel: string;
  ctaAction: string; // 'book_consultation' | 'add_service' | 'reschedule' | 'scope_cut' | etc
  
  // Metadata
  priority: 'high' | 'medium' | 'low';
  context?: string; // orderId, brandId, etc
  validUntil?: string; // Expiry date
};

export type SuggestionStatus = 'pending' | 'accepted' | 'dismissed' | 'snoozed' | 'hidden';

export type UserSuggestionTracking = {
  suggestionId: string;
  userId: string;
  projectId?: string;
  brandId?: string;
  status: SuggestionStatus;
  shownAt: string;
  respondedAt?: string;
  snoozedUntil?: string;
  dismissReason?: string;
};

// ============================================
// TRIGGER DETECTION FUNCTIONS
// ============================================

/**
 * Detect if brand is incomplete (missing data)
 */
export function detectBrandIncomplete(brand: Brand): boolean {
  if (!brand) return true;
  
  const hasLogo = !!brand.logo;
  const hasDescription = !!brand.description && brand.description.length > 20;
  const hasBrandVoice = !!brand.brandVoice && brand.brandVoice.length > 0;
  const hasColors = brand.primaryColor && brand.secondaryColor;
  const hasDirectory = brand.brandDirectory && brand.brandDirectory.length > 0;
  
  const completeness = [hasLogo, hasDescription, hasBrandVoice, hasColors, hasDirectory]
    .filter(Boolean).length;
  
  return completeness < 3; // Less than 60% complete
}

/**
 * Detect if project is in rush mode
 */
export function detectProjectRush(order: Order): boolean {
  if (!order.isRushProject) return false;
  if (order.status === 'completed' || order.status === 'cancelled') return false;
  return true;
}

/**
 * Detect high revision count
 */
export function detectHighRevisionCount(order: Order): boolean {
  // Check if there are edit tasks with many iterations
  const editTasks = (order.tasks || []).filter(t => t.type === 'edit' || t.type === 'review');
  
  // Simple heuristic: if we have review packs with > 2 rounds
  // (In real app, you'd check actual revision data)
  return editTasks.length > 3; // Simplified check
}

/**
 * Detect missing location
 */
export function detectMissingLocation(order: Order): boolean {
  if (!order.locationId || order.locationId === 'tbd') return true;
  return false;
}

/**
 * Detect budget/quality mismatch
 */
export function detectBudgetQualityMismatch(order: Order): boolean {
  // If client wants "cinematic" style but budget is low
  const wantsCinematic = order.selectedStyle?.toLowerCase().includes('cinematic') ||
                         order.selectedVibe?.toLowerCase().includes('cinematic') ||
                         order.selectedVibe?.toLowerCase().includes('luxury');
  
  const lowBudget = order.totalPrice < 5000; // Arbitrary threshold
  
  return wantsCinematic && lowBudget;
}

/**
 * Detect preproduction gaps
 */
export function detectPreproductionGaps(order: Order): boolean {
  // Check if brief completeness is low
  if (!order.brief) return true;
  const score = order.brief.completenessScore || 0;
  return score < 70;
}

// ============================================
// OFFER LIBRARY
// ============================================

/**
 * Get offers for detected triggers
 */
export function getOffersForTriggers(
  triggers: SuggestionTrigger[],
  context: {
    order?: Order;
    brand?: Brand;
    user?: User;
    language?: 'pl' | 'en';
  }
): SuggestionOffer[] {
  const { order, brand, language = 'pl' } = context;
  const offers: SuggestionOffer[] = [];

  triggers.forEach(trigger => {
    const offerTemplates = OFFER_LIBRARY[trigger];
    if (!offerTemplates) return;

    // Get language-specific offer
    const offer = offerTemplates[language] || offerTemplates['pl'];
    
    // Add context
    if (offer) {
      offers.push({
        ...offer,
        context: order?.id || brand?.id || ''
      });
    }
  });

  // Sort by priority and return max 2
  return offers
    .sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    })
    .slice(0, 2); // MAX 2 SUGGESTIONS
}

// ============================================
// OFFER TEMPLATES LIBRARY
// ============================================

const OFFER_LIBRARY: Record<SuggestionTrigger, { pl: SuggestionOffer; en: SuggestionOffer }> = {
  // 1. Brand incomplete
  brand_incomplete: {
    pl: {
      id: 'brand-consult-short',
      trigger: 'brand_incomplete',
      type: 'upsell',
      title: 'Rozmowa ze specjalistą HITRO',
      description: 'Przejdziemy przez assets, spójność komunikacji i przygotujemy wszystko tak, żeby produkcja poszła szybko i bez chaosu.',
      benefit: 'Oszczędź 3–7h chaosu w produkcji',
      reason: 'Twój brand ma mało danych — to spowalnia matching ekipy i zwiększa ryzyko poprawek.',
      price: 299,
      priceLabel: '299 PLN',
      timeline: 'do 1:30h',
      ctaLabel: 'Umów rozmowę',
      ctaAction: 'book_consultation',
      priority: 'high'
    },
    en: {
      id: 'brand-consult-short',
      trigger: 'brand_incomplete',
      type: 'upsell',
      title: 'Consultation with HITRO specialist',
      description: 'We\'ll review assets, communication consistency and prepare everything for fast, chaos-free production.',
      benefit: 'Save 3-7h of production chaos',
      reason: 'Your brand has limited data — this slows down team matching and increases revision risk.',
      price: 299,
      priceLabel: '299 PLN',
      timeline: 'up to 1:30h',
      ctaLabel: 'Book consultation',
      ctaAction: 'book_consultation',
      priority: 'high'
    }
  },

  // 2. No brandbook
  no_brandbook: {
    pl: {
      id: 'workshop-full',
      trigger: 'no_brandbook',
      type: 'cross_sell',
      title: 'Warsztat całodniowy: Brand + Messaging',
      description: 'Pełny audit brandu + komunikacji + gotowy pakiet do produkcji: brief + checklisty.',
      benefit: 'Gotowy brand kit na każdy projekt',
      reason: 'Brak brandbook spowalnia każdą produkcję i generuje chaos w feedbackach.',
      price: 1999,
      priceLabel: '1,999 PLN',
      timeline: '9h',
      ctaLabel: 'Zarezerwuj warsztat',
      ctaAction: 'book_consultation',
      priority: 'medium'
    },
    en: {
      id: 'workshop-full',
      trigger: 'no_brandbook',
      type: 'cross_sell',
      title: 'Full-day workshop: Brand + Messaging',
      description: 'Complete brand audit + communication + production-ready package: brief + checklists.',
      benefit: 'Ready brand kit for every project',
      reason: 'Missing brandbook slows down every production and creates feedback chaos.',
      price: 1999,
      priceLabel: '1,999 PLN',
      timeline: '9h',
      ctaLabel: 'Book workshop',
      ctaAction: 'book_consultation',
      priority: 'medium'
    }
  },

  // 3. Project rush
  project_rush: {
    pl: {
      id: 'rush-priority',
      trigger: 'project_rush',
      type: 'upsell',
      title: 'Priority handling',
      description: 'Dedykowany producent + priorytet potwierdzeń + szybsza koordynacja. Skracamy czas o 30-40%.',
      benefit: 'Dostawa w połowie czasu',
      reason: 'Twój projekt ma bardzo krótki deadline — potrzebujesz priorytetu w harmonogramie.',
      price: 800,
      priceLabel: '800 PLN',
      timeline: 'Natychmiast',
      ctaLabel: 'Dodaj Priority',
      ctaAction: 'add_service',
      priority: 'high'
    },
    en: {
      id: 'rush-priority',
      trigger: 'project_rush',
      type: 'upsell',
      title: 'Priority handling',
      description: 'Dedicated producer + priority confirmations + faster coordination. Reduce time by 30-40%.',
      benefit: 'Delivery in half the time',
      reason: 'Your project has a very tight deadline — you need priority scheduling.',
      price: 800,
      priceLabel: '800 PLN',
      timeline: 'Immediately',
      ctaLabel: 'Add Priority',
      ctaAction: 'add_service',
      priority: 'high'
    }
  },

  // 4. Missing location
  missing_location: {
    pl: {
      id: 'location-scouting',
      trigger: 'missing_location',
      type: 'cross_sell',
      title: 'Location scouting',
      description: 'Znajdziemy i zarezerwujemy idealną lokację. Przygotujemy 3 opcje dopasowane do Twojego projektu.',
      benefit: 'Oszczędź 5-10h szukania',
      reason: 'Nie masz jeszcze lokacji — to blokuje dalszy planning.',
      price: 500,
      priceLabel: '500 PLN',
      timeline: '2-3 dni',
      ctaLabel: 'Zamów scouting',
      ctaAction: 'add_service',
      priority: 'medium'
    },
    en: {
      id: 'location-scouting',
      trigger: 'missing_location',
      type: 'cross_sell',
      title: 'Location scouting',
      description: 'We\'ll find and book the perfect location. 3 options tailored to your project.',
      benefit: 'Save 5-10h of searching',
      reason: 'You don\'t have a location yet — this blocks further planning.',
      price: 500,
      priceLabel: '500 PLN',
      timeline: '2-3 days',
      ctaLabel: 'Order scouting',
      ctaAction: 'add_service',
      priority: 'medium'
    }
  },

  // 5. High revision count
  high_revision_count: {
    pl: {
      id: 'revision-pack',
      trigger: 'high_revision_count',
      type: 'upsell',
      title: 'Pakiet dodatkowych rund zmian',
      description: '3 dodatkowe rundy edycji + dedykowana komunikacja. Bez limitów czasu na feedback.',
      benefit: 'Dopracuj do perfekcji',
      reason: 'Projekt wymaga więcej poprawek niż standardowo — możesz wyczerpać limity.',
      price: 600,
      priceLabel: '600 PLN',
      timeline: 'Natychmiast',
      ctaLabel: 'Dodaj rundy',
      ctaAction: 'add_service',
      priority: 'medium'
    },
    en: {
      id: 'revision-pack',
      trigger: 'high_revision_count',
      type: 'upsell',
      title: 'Additional revision rounds pack',
      description: '3 extra edit rounds + dedicated communication. No time limits on feedback.',
      benefit: 'Polish to perfection',
      reason: 'Project requires more revisions than standard — you may hit limits.',
      price: 600,
      priceLabel: '600 PLN',
      timeline: 'Immediately',
      ctaLabel: 'Add rounds',
      ctaAction: 'add_service',
      priority: 'medium'
    }
  },

  // 6. Budget/Quality mismatch
  budget_quality_mismatch: {
    pl: {
      id: 'cine-look-addon',
      trigger: 'budget_quality_mismatch',
      type: 'upsell',
      title: 'Cine Look Add-on',
      description: 'Kinowy wygląd: anamorficzne soczewki + cinema camera + color grading. Premium jakość w Twoim budżecie.',
      benefit: 'Cinematic feel bez 5-cyfrowego budżetu',
      reason: 'Chcesz "cinematic" look, ale budżet nie pokrywa pełnej konfiguracji cine — mamy rozwiązanie.',
      price: 1200,
      priceLabel: '1,200 PLN',
      timeline: '+1 dzień shoot',
      ctaLabel: 'Dodaj Cine Look',
      ctaAction: 'add_service',
      priority: 'medium'
    },
    en: {
      id: 'cine-look-addon',
      trigger: 'budget_quality_mismatch',
      type: 'upsell',
      title: 'Cine Look Add-on',
      description: 'Cinema look: anamorphic lenses + cinema camera + color grading. Premium quality in your budget.',
      benefit: 'Cinematic feel without 5-figure budget',
      reason: 'You want "cinematic" look but budget doesn\'t cover full cine setup — we have a solution.',
      price: 1200,
      priceLabel: '1,200 PLN',
      timeline: '+1 shoot day',
      ctaLabel: 'Add Cine Look',
      ctaAction: 'add_service',
      priority: 'medium'
    }
  },

  // 7. Preproduction gaps
  preproduction_gaps: {
    pl: {
      id: 'brief-consultation',
      trigger: 'preproduction_gaps',
      type: 'cross_sell',
      title: 'Brief consultation',
      description: 'Wypełnimy brief razem w 30 minut. Doprecyzujemy scope i oczekiwania — zero niedomówień.',
      benefit: 'Brief w 30 minut zamiast godzin',
      reason: 'Brief jest niekompletny — to spowalnia matching i zwiększa ryzyko miss-communication.',
      price: 0,
      priceLabel: 'Gratis',
      timeline: '30 min',
      ctaLabel: 'Umów brief call',
      ctaAction: 'book_consultation',
      priority: 'high'
    },
    en: {
      id: 'brief-consultation',
      trigger: 'preproduction_gaps',
      type: 'cross_sell',
      title: 'Brief consultation',
      description: 'We\'ll fill the brief together in 30 minutes. Clarify scope and expectations — zero miscommunication.',
      benefit: 'Brief in 30 min instead of hours',
      reason: 'Brief is incomplete — this slows matching and increases miscommunication risk.',
      price: 0,
      priceLabel: 'Free',
      timeline: '30 min',
      ctaLabel: 'Book brief call',
      ctaAction: 'book_consultation',
      priority: 'high'
    }
  },

  // 8. Client decision pending
  client_decision_pending: {
    pl: {
      id: 'scope-cut-lean',
      trigger: 'client_decision_pending',
      type: 'down_sell',
      title: 'Scope Cut: Wersja "Lean"',
      description: 'Mniej deliverables, szybszy termin, niższa cena. Dostarcz minimum viable product i iterate.',
      benefit: 'Start produkcji w 48h',
      reason: 'Decyzje się przeciągają — możemy ruszyć z lean scope i dodać później.',
      price: -800,
      priceLabel: '-800 PLN',
      timeline: 'Natychmiast',
      ctaLabel: 'Zobacz Lean scope',
      ctaAction: 'reschedule',
      priority: 'medium'
    },
    en: {
      id: 'scope-cut-lean',
      trigger: 'client_decision_pending',
      type: 'down_sell',
      title: 'Scope Cut: "Lean" version',
      description: 'Fewer deliverables, faster timeline, lower price. Deliver minimum viable product and iterate.',
      benefit: 'Start production in 48h',
      reason: 'Decisions are dragging — we can start with lean scope and add later.',
      price: -800,
      priceLabel: '-800 PLN',
      timeline: 'Immediately',
      ctaLabel: 'View Lean scope',
      ctaAction: 'reschedule',
      priority: 'medium'
    }
  },

  // Additional triggers (simplified for now)
  license_complexity: {
    pl: {
      id: 'license-management',
      trigger: 'license_complexity',
      type: 'cross_sell',
      title: 'Zarządzanie licencjami',
      description: 'Znajdziemy i zakupimy licencje muzyczne + stock footage. Wszystko legalne, zero ryzyka.',
      benefit: 'Zero problemów prawnych',
      reason: 'Projekt wymaga licencji — możemy to zająć się tym za Ciebie.',
      price: 300,
      priceLabel: '300 PLN',
      timeline: '1-2 dni',
      ctaLabel: 'Dodaj zarządzanie',
      ctaAction: 'add_service',
      priority: 'low'
    },
    en: {
      id: 'license-management',
      trigger: 'license_complexity',
      type: 'cross_sell',
      title: 'License management',
      description: 'We\'ll find and purchase music licenses + stock footage. All legal, zero risk.',
      benefit: 'Zero legal issues',
      reason: 'Project requires licenses — we can handle this for you.',
      price: 300,
      priceLabel: '300 PLN',
      timeline: '1-2 days',
      ctaLabel: 'Add management',
      ctaAction: 'add_service',
      priority: 'low'
    }
  },

  scope_creep: {
    pl: {
      id: 'scope-freeze',
      trigger: 'scope_creep',
      type: 'down_sell',
      title: 'Zamrożenie scope + finalna runda',
      description: 'Zatrzymujemy zmiany, finalizujemy obecny stan. Jedna ostatnia runda poprawek.',
      benefit: 'Dostawa w planowanym terminie',
      reason: 'Scope rośnie — możemy zamrozić i dostarczyć szybciej.',
      price: 0,
      priceLabel: 'Bez zmian ceny',
      timeline: 'Natychmiast',
      ctaLabel: 'Zamroź scope',
      ctaAction: 'scope_cut',
      priority: 'medium'
    },
    en: {
      id: 'scope-freeze',
      trigger: 'scope_creep',
      type: 'down_sell',
      title: 'Scope freeze + final round',
      description: 'We stop changes, finalize current state. One last revision round.',
      benefit: 'Delivery on planned date',
      reason: 'Scope is growing — we can freeze and deliver faster.',
      price: 0,
      priceLabel: 'No price change',
      timeline: 'Immediately',
      ctaLabel: 'Freeze scope',
      ctaAction: 'scope_cut',
      priority: 'medium'
    }
  },

  tight_deadline: {
    pl: {
      id: 'rush-mode',
      trigger: 'tight_deadline',
      type: 'upsell',
      title: 'Tryb Rush',
      description: 'Skracamy timeline o 40%. Dodatkowa ekipa + overnight editing + priorytet.',
      benefit: 'Dostawa w połowie czasu',
      reason: 'Deadline jest bardzo napienty — potrzebujesz rush mode.',
      price: 1200,
      priceLabel: '1,200 PLN',
      timeline: 'Natychmiast',
      ctaLabel: 'Włącz Rush',
      ctaAction: 'add_service',
      priority: 'high'
    },
    en: {
      id: 'rush-mode',
      trigger: 'tight_deadline',
      type: 'upsell',
      title: 'Rush mode',
      description: 'Reduce timeline by 40%. Extra team + overnight editing + priority.',
      benefit: 'Delivery in half the time',
      reason: 'Deadline is very tight — you need rush mode.',
      price: 1200,
      priceLabel: '1,200 PLN',
      timeline: 'Immediately',
      ctaLabel: 'Enable Rush',
      ctaAction: 'add_service',
      priority: 'high'
    }
  },

  no_materials: {
    pl: {
      id: 'asset-creation',
      trigger: 'no_materials',
      type: 'cross_sell',
      title: 'Pakiet: Brand Assets Creation',
      description: 'Stworzymy brakujące materiały: logo variations, color palette, typography guide, image style.',
      benefit: 'Kompletny brand kit w 5 dni',
      reason: 'Brak materiałów blokuje produkcję — możemy je stworzyć.',
      price: 1500,
      priceLabel: '1,500 PLN',
      timeline: '5 dni',
      ctaLabel: 'Zamów assets',
      ctaAction: 'add_service',
      priority: 'medium'
    },
    en: {
      id: 'asset-creation',
      trigger: 'no_materials',
      type: 'cross_sell',
      title: 'Brand Assets Creation Pack',
      description: 'We\'ll create missing materials: logo variations, color palette, typography guide, image style.',
      benefit: 'Complete brand kit in 5 days',
      reason: 'Missing materials block production — we can create them.',
      price: 1500,
      priceLabel: '1,500 PLN',
      timeline: '5 days',
      ctaLabel: 'Order assets',
      ctaAction: 'add_service',
      priority: 'medium'
    }
  }
};

// ============================================
// MAIN ENGINE FUNCTION
// ============================================

/**
 * Analyze context and return relevant suggestions
 */
export function getSuggestionsForContext(context: {
  order?: Order;
  brand?: Brand;
  user?: User;
  currentScreen?: string;
  language?: 'pl' | 'en';
}): SuggestionOffer[] {
  const { order, brand, language = 'pl' } = context;
  const triggers: SuggestionTrigger[] = [];

  // Detect triggers from brand
  if (brand) {
    if (detectBrandIncomplete(brand)) {
      triggers.push('brand_incomplete');
      if (!brand.brandbook) triggers.push('no_brandbook');
      if (!brand.brandDirectory || brand.brandDirectory.length === 0) {
        triggers.push('no_materials');
      }
    }
  }

  // Detect triggers from order
  if (order) {
    if (detectProjectRush(order)) triggers.push('project_rush');
    if (detectMissingLocation(order)) triggers.push('missing_location');
    if (detectHighRevisionCount(order)) triggers.push('high_revision_count');
    if (detectBudgetQualityMismatch(order)) triggers.push('budget_quality_mismatch');
    if (detectPreproductionGaps(order)) triggers.push('preproduction_gaps');
    
    // More triggers
    if (order.status === 'needs_admin_review' && !order.clientApprovalStatus) {
      triggers.push('client_decision_pending');
    }
    if (order.licensingStatus === 'PENDING_PROPOSAL') {
      triggers.push('license_complexity');
    }
  }

  // Get offers for detected triggers
  return getOffersForTriggers(triggers, { order, brand, language });
}
