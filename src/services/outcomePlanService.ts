/**
 * OUTCOME PLAN SERVICE
 * 
 * Serwis zarządzający Outcome Plan - strategicznym kręgosłupem projektów
 */

import {
  OutcomePlan,
  OutcomePlanStatus,
  OutcomePlanStrength,
  OutcomePlanSignature,
  OutcomePlanChangeLog,
  OutcomePlanDiff,
  OutcomePlanOverrideReason,
  BusinessGoalType,
  KPIType,
  DistributionChannel,
  CTAType,
  TrackingItem,
  TrackingItemType,
  OutcomeSnapshot,
  OutcomePlanUpsell
} from '../types/core';

// ============================================================================
// CONSTANTS & CONFIGS
// ============================================================================

// Wymagane pola dla każdego statusu
const REQUIRED_FIELDS_BY_STATUS: Record<OutcomePlanStatus, string[]> = {
  MISSING: [],
  DRAFT: [],
  PARTIAL: ['businessGoal', 'primaryKPI'],
  NEEDS_REVIEW: ['businessGoal', 'primaryKPI', 'channels', 'primaryCTA', 'trackingItems'],
  APPROVED: ['businessGoal', 'primaryKPI', 'channels', 'primaryCTA', 'trackingItems'],
  OVERRIDDEN: [],
  ARCHIVED: []
};

// Labels dla business goals
export const BUSINESS_GOAL_LABELS: Record<BusinessGoalType, { pl: string; en: string; description: { pl: string; en: string } }> = {
  DEMO_CALLS: {
    pl: 'Umówienia na demo',
    en: 'Demo calls',
    description: {
      pl: 'Generowanie umówień na prezentacje produktu',
      en: 'Generate product demo meetings'
    }
  },
  LEAD_GEN: {
    pl: 'Generowanie leadów',
    en: 'Lead generation',
    description: {
      pl: 'Zbieranie kontaktów potencjalnych klientów',
      en: 'Collect potential customer contacts'
    }
  },
  SALES: {
    pl: 'Sprzedaż',
    en: 'Sales',
    description: {
      pl: 'Bezpośrednia sprzedaż produktu lub usługi',
      en: 'Direct product or service sales'
    }
  },
  RECRUITMENT: {
    pl: 'Rekrutacja',
    en: 'Recruitment',
    description: {
      pl: 'Pozyskiwanie kandydatów do pracy',
      en: 'Acquire job candidates'
    }
  },
  BRAND_AWARENESS: {
    pl: 'Budowanie marki',
    en: 'Brand awareness',
    description: {
      pl: 'Zwiększenie rozpoznawalności marki',
      en: 'Increase brand recognition'
    }
  },
  EVENT: {
    pl: 'Promocja eventu',
    en: 'Event promotion',
    description: {
      pl: 'Promowanie wydarzenia i pozyskiwanie uczestników',
      en: 'Promote event and acquire attendees'
    }
  },
  APP_INSTALLS: {
    pl: 'Instalacje aplikacji',
    en: 'App installs',
    description: {
      pl: 'Zwiększenie liczby instalacji aplikacji mobilnej',
      en: 'Increase mobile app installs'
    }
  },
  OTHER: {
    pl: 'Inny cel',
    en: 'Other goal',
    description: {
      pl: 'Własny, niestandardowy cel biznesowy',
      en: 'Custom business goal'
    }
  }
};

// Labels dla KPI
export const KPI_LABELS: Record<KPIType, { pl: string; en: string; description: { pl: string; en: string } }> = {
  CTR: {
    pl: 'CTR (Click-through rate)',
    en: 'CTR (Click-through rate)',
    description: {
      pl: 'Procent osób, które klikną w link/CTA',
      en: 'Percentage of people who click the link/CTA'
    }
  },
  CVR: {
    pl: 'CVR (Conversion rate)',
    en: 'CVR (Conversion rate)',
    description: {
      pl: 'Procent osób, które wykonają pożądaną akcję',
      en: 'Percentage of people who complete desired action'
    }
  },
  CPL: {
    pl: 'CPL (Cost per lead)',
    en: 'CPL (Cost per lead)',
    description: {
      pl: 'Koszt pozyskania jednego leada',
      en: 'Cost to acquire one lead'
    }
  },
  CPA: {
    pl: 'CPA (Cost per acquisition)',
    en: 'CPA (Cost per acquisition)',
    description: {
      pl: 'Koszt pozyskania jednego klienta',
      en: 'Cost to acquire one customer'
    }
  },
  WATCH_TIME: {
    pl: 'Czas oglądania',
    en: 'Watch time',
    description: {
      pl: 'Średni czas oglądania filmu',
      en: 'Average video watch time'
    }
  },
  RETENTION: {
    pl: 'Retention rate',
    en: 'Retention rate',
    description: {
      pl: 'Procent osób, które obejrzą całe wideo',
      en: 'Percentage who watch full video'
    }
  },
  VIEW_THROUGH: {
    pl: 'View-through rate',
    en: 'View-through rate',
    description: {
      pl: 'Procent konwersji po obejrzeniu filmu',
      en: 'Percentage of conversions after watching'
    }
  },
  MQL_RATE: {
    pl: 'MQL rate',
    en: 'MQL rate',
    description: {
      pl: 'Procent leadów zakwalifikowanych jako wartościowe',
      en: 'Percentage of marketing qualified leads'
    }
  },
  ENGAGEMENT: {
    pl: 'Engagement rate',
    en: 'Engagement rate',
    description: {
      pl: 'Procent interakcji (like, komentarze, share)',
      en: 'Percentage of interactions (likes, comments, shares)'
    }
  },
  SHARES: {
    pl: 'Udostępnienia',
    en: 'Shares',
    description: {
      pl: 'Liczba udostępnień treści',
      en: 'Number of content shares'
    }
  },
  SAVES: {
    pl: 'Zapisania',
    en: 'Saves',
    description: {
      pl: 'Liczba zapisań treści',
      en: 'Number of content saves'
    }
  },
  COMMENTS: {
    pl: 'Komentarze',
    en: 'Comments',
    description: {
      pl: 'Liczba komentarzy',
      en: 'Number of comments'
    }
  }
};

// Labels dla kanałów dystrybucji
export const CHANNEL_LABELS: Record<DistributionChannel, { pl: string; en: string; icon: string }> = {
  LINKEDIN: { pl: 'LinkedIn', en: 'LinkedIn', icon: '💼' },
  YOUTUBE: { pl: 'YouTube', en: 'YouTube', icon: '📺' },
  PAID_ADS: { pl: 'Reklamy płatne', en: 'Paid Ads', icon: '🎯' },
  LANDING_PAGE: { pl: 'Landing page', en: 'Landing page', icon: '🌐' },
  EVENT: { pl: 'Event', en: 'Event', icon: '🎪' },
  EMAIL: { pl: 'Email', en: 'Email', icon: '📧' },
  TIKTOK: { pl: 'TikTok', en: 'TikTok', icon: '🎵' },
  INSTAGRAM: { pl: 'Instagram', en: 'Instagram', icon: '📸' },
  FACEBOOK: { pl: 'Facebook', en: 'Facebook', icon: '👥' },
  WEBSITE: { pl: 'Strona www', en: 'Website', icon: '🌍' }
};

// Labels dla CTA
export const CTA_LABELS: Record<CTAType, { pl: string; en: string }> = {
  BOOK_DEMO: { pl: 'Umów demo', en: 'Book a demo' },
  SIGN_UP: { pl: 'Zarejestruj się', en: 'Sign up' },
  DOWNLOAD: { pl: 'Pobierz', en: 'Download' },
  CONTACT: { pl: 'Skontaktuj się', en: 'Contact us' },
  APPLY: { pl: 'Aplikuj', en: 'Apply now' },
  BUY_NOW: { pl: 'Kup teraz', en: 'Buy now' },
  LEARN_MORE: { pl: 'Dowiedz się więcej', en: 'Learn more' },
  WATCH_VIDEO: { pl: 'Zobacz wideo', en: 'Watch video' },
  GET_QUOTE: { pl: 'Otrzymaj wycenę', en: 'Get a quote' },
  CUSTOM: { pl: 'Własne CTA', en: 'Custom CTA' }
};

// Labels dla tracking items
export const TRACKING_ITEM_LABELS: Record<TrackingItemType, { pl: string; en: string; description: { pl: string; en: string } }> = {
  UTM_READY: {
    pl: 'Parametry UTM gotowe',
    en: 'UTM parameters ready',
    description: {
      pl: 'Parametry śledzenia kampanii (utm_source, utm_medium, utm_campaign)',
      en: 'Campaign tracking parameters (utm_source, utm_medium, utm_campaign)'
    }
  },
  PIXEL_INSTALLED: {
    pl: 'Pixel zainstalowany',
    en: 'Tracking pixel installed',
    description: {
      pl: 'Meta Pixel, Google Analytics lub inny pixel śledzący',
      en: 'Meta Pixel, Google Analytics or other tracking pixel'
    }
  },
  EVENT_TRACKING: {
    pl: 'Event tracking',
    en: 'Event tracking',
    description: {
      pl: 'Śledzenie konkretnych akcji użytkownika (kliknięcia, konwersje)',
      en: 'Track specific user actions (clicks, conversions)'
    }
  },
  LANDING_READY: {
    pl: 'Landing page gotowy',
    en: 'Landing page ready',
    description: {
      pl: 'Strona docelowa przygotowana i przetestowana',
      en: 'Destination page prepared and tested'
    }
  },
  CRM_TRACKING: {
    pl: 'Integracja z CRM',
    en: 'CRM integration',
    description: {
      pl: 'Leady trafiają automatycznie do CRM (HubSpot, Salesforce, etc.)',
      en: 'Leads automatically flow to CRM (HubSpot, Salesforce, etc.)'
    }
  }
};

// ============================================================================
// PLAN STRENGTH ASSESSMENT
// ============================================================================

/**
 * Ocenia siłę (kompletność) Outcome Plan
 */
export function assessPlanStrength(plan: Partial<OutcomePlan>, lang: 'pl' | 'en' = 'pl'): {
  strength: OutcomePlanStrength;
  score: number; // 0-100
  reasons: string[];
  missingFields: string[];
} {
  const missing: string[] = [];
  const reasons: string[] = [];
  let score = 0;

  // 1. Business Goal (20 points)
  if (plan.businessGoal) {
    score += 20;
    if (plan.businessGoalDescription && plan.businessGoalDescription.length > 20) {
      score += 5;
      reasons.push(lang === 'pl' ? 'Cel biznesowy dobrze opisany' : 'Business goal well described');
    }
  } else {
    missing.push(lang === 'pl' ? 'Cel biznesowy' : 'Business goal');
  }

  // 2. Primary KPI (20 points)
  if (plan.primaryKPI) {
    score += 20;
    if (plan.secondaryKPIs && plan.secondaryKPIs.length > 0) {
      score += 5;
      reasons.push(lang === 'pl' 
        ? `${plan.secondaryKPIs.length} dodatkowe KPI` 
        : `${plan.secondaryKPIs.length} secondary KPIs`
      );
    }
  } else {
    missing.push(lang === 'pl' ? 'Główny KPI' : 'Primary KPI');
  }

  // 3. Channels (15 points)
  if (plan.channels && plan.channels.length > 0) {
    score += 15;
    if (plan.channels.length >= 2) {
      score += 5;
      reasons.push(lang === 'pl' ? 'Multi-kanałowa dystrybucja' : 'Multi-channel distribution');
    }
  } else {
    missing.push(lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels');
  }

  // 4. Primary CTA (15 points)
  if (plan.primaryCTA) {
    score += 15;
    if (plan.primaryCTA === 'CUSTOM' && plan.primaryCTACustom) {
      score += 5;
      reasons.push(lang === 'pl' ? 'Własne CTA zdefiniowane' : 'Custom CTA defined');
    }
  } else {
    missing.push(lang === 'pl' ? 'Główne CTA' : 'Primary CTA');
  }

  // 5. Tracking Setup (15 points)
  if (plan.trackingItems && plan.trackingItems.length > 0) {
    const completedCount = plan.trackingItems.filter(item => item.completed).length;
    const requiredCount = plan.trackingItems.filter(item => item.required).length;
    
    score += Math.min(15, (completedCount / Math.max(requiredCount, 1)) * 15);
    
    if (completedCount === plan.trackingItems.length) {
      score += 10;
      reasons.push(lang === 'pl' ? 'Pełny tracking gotowy' : 'Full tracking ready');
    } else if (completedCount > 0) {
      reasons.push(lang === 'pl' 
        ? `${completedCount}/${plan.trackingItems.length} elementów tracking gotowych`
        : `${completedCount}/${plan.trackingItems.length} tracking items ready`
      );
    }
  } else {
    missing.push(lang === 'pl' ? 'Tracking' : 'Tracking setup');
  }

  // 6. Advanced fields (bonus points, max +10)
  if (plan.audience) {
    score += 3;
    reasons.push(lang === 'pl' ? 'Audience zdefiniowane' : 'Audience defined');
  }
  if (plan.targetGeo) {
    score += 2;
    reasons.push(lang === 'pl' ? 'Geografia określona' : 'Geography specified');
  }
  if (plan.offerAngle) {
    score += 3;
    reasons.push(lang === 'pl' ? 'Offer angle określony' : 'Offer angle specified');
  }
  if (plan.distributionBudget) {
    score += 2;
    reasons.push(lang === 'pl' ? 'Budżet dystrybucji określony' : 'Distribution budget specified');
  }

  // Clamp score to 0-100
  score = Math.min(100, Math.max(0, score));

  // Determine strength
  let strength: OutcomePlanStrength;
  if (score < 50) {
    strength = 'WEAK';
  } else if (score < 80) {
    strength = 'GOOD';
  } else {
    strength = 'STRONG';
  }

  return {
    strength,
    score,
    reasons,
    missingFields: missing
  };
}

// ============================================================================
// PLAN STATUS LOGIC
// ============================================================================

/**
 * Określa odpowiedni status dla planu na podstawie wypełnionych pól
 */
export function determinePlanStatus(plan: Partial<OutcomePlan>): OutcomePlanStatus {
  // Jeśli ma override, status = OVERRIDDEN
  if (plan.override) {
    return 'OVERRIDDEN';
  }

  // Jeśli jest zatwierdzony
  if (plan.approvedAt && plan.signatures && plan.signatures.length >= 2) {
    return 'APPROVED';
  }

  // Sprawdź czy ma wszystkie wymagane pola dla NEEDS_REVIEW
  const hasRequiredFields = 
    plan.businessGoal &&
    plan.primaryKPI &&
    plan.channels && plan.channels.length > 0 &&
    plan.primaryCTA &&
    plan.trackingItems && plan.trackingItems.length > 0;

  if (hasRequiredFields) {
    return 'NEEDS_REVIEW';
  }

  // Sprawdź czy ma przynajmniej podstawowe pola
  const hasBasicFields = plan.businessGoal || plan.primaryKPI;

  if (hasBasicFields) {
    return 'PARTIAL';
  }

  // Jeśli plan w ogóle istnieje ale jest pusty
  if (plan.id) {
    return 'DRAFT';
  }

  return 'MISSING';
}

// ============================================================================
// TRACKING HELPERS
// ============================================================================

/**
 * Generuje początkową checklist tracking items na podstawie business goal
 */
export function generateTrackingChecklist(
  businessGoal: BusinessGoalType,
  channels: DistributionChannel[],
  lang: 'pl' | 'en' = 'pl'
): TrackingItem[] {
  const items: TrackingItem[] = [];

  // UTM - zawsze wymagane dla goal-oriented projektów
  if (['DEMO_CALLS', 'LEAD_GEN', 'SALES', 'EVENT', 'APP_INSTALLS'].includes(businessGoal)) {
    items.push({
      type: 'UTM_READY',
      label: TRACKING_ITEM_LABELS.UTM_READY[lang],
      completed: false,
      required: true
    });
  }

  // Pixel - wymagany dla paid ads i conversion tracking
  if (channels.includes('PAID_ADS') || ['DEMO_CALLS', 'LEAD_GEN', 'SALES'].includes(businessGoal)) {
    items.push({
      type: 'PIXEL_INSTALLED',
      label: TRACKING_ITEM_LABELS.PIXEL_INSTALLED[lang],
      completed: false,
      required: true
    });
  }

  // Event tracking - dla wszystkich goal-oriented
  if (['DEMO_CALLS', 'LEAD_GEN', 'SALES', 'APP_INSTALLS'].includes(businessGoal)) {
    items.push({
      type: 'EVENT_TRACKING',
      label: TRACKING_ITEM_LABELS.EVENT_TRACKING[lang],
      completed: false,
      required: true
    });
  }

  // Landing page - dla projektów z conversion goal
  if (channels.includes('LANDING_PAGE') || ['DEMO_CALLS', 'LEAD_GEN', 'SALES'].includes(businessGoal)) {
    items.push({
      type: 'LANDING_READY',
      label: TRACKING_ITEM_LABELS.LANDING_READY[lang],
      completed: false,
      required: businessGoal === 'DEMO_CALLS' || businessGoal === 'LEAD_GEN'
    });
  }

  // CRM - dla B2B lead gen i sales
  if (['DEMO_CALLS', 'LEAD_GEN', 'SALES'].includes(businessGoal)) {
    items.push({
      type: 'CRM_TRACKING',
      label: TRACKING_ITEM_LABELS.CRM_TRACKING[lang],
      completed: false,
      required: false // Nice to have
    });
  }

  return items;
}

// ============================================================================
// PLAN DIFF / VERSIONING
// ============================================================================

/**
 * Porównuje dwie wersje planu i zwraca różnice
 */
export function comparePlanVersions(
  oldPlan: OutcomePlan,
  newPlan: OutcomePlan,
  lang: 'pl' | 'en' = 'pl'
): OutcomePlanDiff[] {
  const diffs: OutcomePlanDiff[] = [];

  // Helper function to add diff
  const addDiff = (field: string, label: string, oldValue: any, newValue: any) => {
    const changed = JSON.stringify(oldValue) !== JSON.stringify(newValue);
    diffs.push({
      field,
      label,
      oldValue: oldValue !== undefined && oldValue !== null ? oldValue : null,
      newValue: newValue !== undefined && newValue !== null ? newValue : null,
      changed
    });
  };

  // Compare fields
  addDiff('businessGoal', lang === 'pl' ? 'Cel biznesowy' : 'Business goal', 
    oldPlan.businessGoal, newPlan.businessGoal);
  
  addDiff('primaryKPI', lang === 'pl' ? 'Główny KPI' : 'Primary KPI',
    oldPlan.primaryKPI, newPlan.primaryKPI);
  
  addDiff('secondaryKPIs', lang === 'pl' ? 'Dodatkowe KPI' : 'Secondary KPIs',
    oldPlan.secondaryKPIs, newPlan.secondaryKPIs);
  
  addDiff('channels', lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels',
    oldPlan.channels, newPlan.channels);
  
  addDiff('primaryCTA', lang === 'pl' ? 'Główne CTA' : 'Primary CTA',
    oldPlan.primaryCTA, newPlan.primaryCTA);
  
  addDiff('audience', lang === 'pl' ? 'Audience' : 'Audience',
    oldPlan.audience, newPlan.audience);
  
  addDiff('targetGeo', lang === 'pl' ? 'Geografia' : 'Geography',
    oldPlan.targetGeo, newPlan.targetGeo);

  return diffs;
}

// ============================================================================
// OUTCOME SNAPSHOT (dla Talentów)
// ============================================================================

/**
 * Generuje uproszczony snapshot planu dla talentów
 */
export function generateOutcomeSnapshot(
  plan: OutcomePlan,
  lang: 'pl' | 'en' = 'pl'
): OutcomeSnapshot {
  // Goal description
  let goal = '';
  if (plan.businessGoal) {
    const goalLabel = BUSINESS_GOAL_LABELS[plan.businessGoal][lang];
    goal = plan.businessGoalDescription || goalLabel;
  }

  // Primary KPI
  const primaryKPI = plan.primaryKPI 
    ? KPI_LABELS[plan.primaryKPI][lang]
    : '';

  // Primary CTA
  const primaryCTA = plan.primaryCTA
    ? (plan.primaryCTA === 'CUSTOM' && plan.primaryCTACustom 
        ? plan.primaryCTACustom 
        : CTA_LABELS[plan.primaryCTA][lang])
    : '';

  // Channels
  const channels = plan.channels
    ? plan.channels.map(ch => CHANNEL_LABELS[ch][lang])
    : [];

  // Style constraints
  const styleConstraints = plan.constraints || undefined;

  return {
    goal,
    primaryKPI,
    primaryCTA,
    channels,
    styleConstraints,
    approvedAt: plan.approvedAt,
    version: plan.version
  };
}

// ============================================================================
// UPSELL SUGGESTIONS
// ============================================================================

/**
 * Generuje upsell suggestions na podstawie Outcome Plan
 */
export function generateUpsellSuggestions(
  plan: OutcomePlan,
  projectId: string,
  lang: 'pl' | 'en' = 'pl'
): OutcomePlanUpsell[] {
  const suggestions: OutcomePlanUpsell[] = [];

  // 1. Tracking Setup - jeśli brakuje tracking
  const trackingComplete = plan.trackingItems?.every(item => item.completed);
  if (!trackingComplete && plan.businessGoal && ['DEMO_CALLS', 'LEAD_GEN', 'SALES'].includes(plan.businessGoal)) {
    suggestions.push({
      id: `upsell-tracking-${projectId}`,
      projectId,
      title: lang === 'pl' ? 'Setup tracking & UTM' : 'Tracking & UTM Setup',
      description: lang === 'pl' 
        ? 'Skonfigurujemy pełny tracking (UTM, pixel, events) żebyś mógł zmierzyć wyniki kampanii.'
        : 'We\'ll set up full tracking (UTM, pixel, events) so you can measure campaign results.',
      reason: lang === 'pl'
        ? 'Bez trackingu nie zmierzysz skuteczności filmu.'
        : 'Without tracking you can\'t measure video effectiveness.',
      serviceType: 'TRACKING_SETUP',
      price: 499,
      currency: 'PLN',
      ctaLabel: lang === 'pl' ? 'Dodaj tracking setup' : 'Add tracking setup',
      priority: 'HIGH',
      showWhen: {
        missingTracking: true,
        hasGoal: ['DEMO_CALLS', 'LEAD_GEN', 'SALES']
      }
    });
  }

  // 2. Landing Page Optimization - jeśli kanał = landing ale brak landing_ready
  const hasLandingChannel = plan.channels?.includes('LANDING_PAGE');
  const landingReady = plan.trackingItems?.find(item => item.type === 'LANDING_READY')?.completed;
  
  if (hasLandingChannel && !landingReady) {
    suggestions.push({
      id: `upsell-landing-${projectId}`,
      projectId,
      title: lang === 'pl' ? 'Landing page optimization' : 'Landing page optimization',
      description: lang === 'pl'
        ? 'Zoptymalizujemy landing page pod kątem konwersji z filmu.'
        : 'We\'ll optimize your landing page for video-driven conversions.',
      reason: lang === 'pl'
        ? 'Film kieruje na landing - dobry landing = wyższe CVR.'
        : 'Video drives to landing - good landing = higher CVR.',
      serviceType: 'LANDING_OPTIMIZATION',
      price: 799,
      currency: 'PLN',
      ctaLabel: lang === 'pl' ? 'Zoptymalizuj landing' : 'Optimize landing',
      priority: 'MEDIUM',
      showWhen: {
        hasGoal: ['DEMO_CALLS', 'LEAD_GEN', 'SALES']
      }
    });
  }

  // 3. Ad Creative Variants - jeśli kanał = paid ads
  const hasPaidAds = plan.channels?.includes('PAID_ADS');
  
  if (hasPaidAds) {
    suggestions.push({
      id: `upsell-variants-${projectId}`,
      projectId,
      title: lang === 'pl' ? 'Warianty reklamowe (15s/30s)' : 'Ad variants (15s/30s)',
      description: lang === 'pl'
        ? 'Dodatkowe cutdowny (15s, 30s, napisy, hook variants) do testowania w reklamach.'
        : 'Additional cutdowns (15s, 30s, captions, hook variants) for ad testing.',
      reason: lang === 'pl'
        ? 'Testy A/B zwiększają CTR o 30-50%.'
        : 'A/B testing increases CTR by 30-50%.',
      serviceType: 'AD_CREATIVE_VARIANTS',
      price: 399,
      currency: 'PLN',
      ctaLabel: lang === 'pl' ? 'Dodaj warianty' : 'Add variants',
      priority: 'MEDIUM',
      showWhen: {
        hasGoal: ['DEMO_CALLS', 'LEAD_GEN', 'SALES', 'APP_INSTALLS']
      }
    });
  }

  // 4. Outcome Workshop - jeśli plan słaby lub AI confidence = LOW
  const { strength } = assessPlanStrength(plan, lang);
  const aiConfidenceLow = plan.aiDraft?.confidence === 'LOW';

  if (strength === 'WEAK' || aiConfidenceLow) {
    suggestions.push({
      id: `upsell-workshop-${projectId}`,
      projectId,
      title: lang === 'pl' ? 'Outcome Strategy Workshop (60 min)' : 'Outcome Strategy Workshop (60 min)',
      description: lang === 'pl'
        ? 'Wspólnie zdefiniujemy precyzyjny plan outcome, KPI i dystrybucję.'
        : 'We\'ll define precise outcome plan, KPIs and distribution together.',
      reason: lang === 'pl'
        ? 'Dobra strategia to podstawa skutecznego filmu.'
        : 'Good strategy is the foundation of effective video.',
      serviceType: 'OUTCOME_WORKSHOP',
      price: 499,
      currency: 'PLN',
      ctaLabel: lang === 'pl' ? 'Umów workshop' : 'Book workshop',
      priority: 'LOW',
      showWhen: {
        planStatus: ['WEAK', 'PARTIAL']
      }
    });
  }

  return suggestions;
}

// ============================================================================
// SOFT GATE LOGIC
// ============================================================================

/**
 * Sprawdza czy można rozpocząć produkcję bez Outcome Plan
 * Zwraca warning message jeśli plan brakuje/słaby
 */
export function checkProductionGate(
  plan: OutcomePlan | undefined,
  lang: 'pl' | 'en' = 'pl'
): {
  canStart: boolean;
  requiresOverride: boolean;
  warningMessage?: string;
  suggestion?: string;
} {
  // Brak planu
  if (!plan || plan.status === 'MISSING') {
    return {
      canStart: false,
      requiresOverride: true,
      warningMessage: lang === 'pl'
        ? 'Start bez Outcome Plan zwiększa ryzyko niezgodności oczekiwań i korekt.'
        : 'Starting without Outcome Plan increases risk of misaligned expectations and revisions.',
      suggestion: lang === 'pl'
        ? 'Wypełnij Outcome Plan (2 min) lub wybierz powód override.'
        : 'Fill out Outcome Plan (2 min) or select override reason.'
    };
  }

  // Plan draft/partial
  if (plan.status === 'DRAFT' || plan.status === 'PARTIAL') {
    return {
      canStart: false,
      requiresOverride: true,
      warningMessage: lang === 'pl'
        ? 'Plan niekompletny - brakuje kluczowych informacji o celu i KPI.'
        : 'Plan incomplete - missing key information about goal and KPIs.',
      suggestion: lang === 'pl'
        ? 'Uzupełnij brakujące pola lub wybierz powód override.'
        : 'Complete missing fields or select override reason.'
    };
  }

  // Plan needs review
  if (plan.status === 'NEEDS_REVIEW') {
    return {
      canStart: false,
      requiresOverride: false, // Nie wymaga override, tylko zatwierdzenia
      warningMessage: lang === 'pl'
        ? 'Plan gotowy, ale czeka na zatwierdzenie.'
        : 'Plan ready but pending approval.',
      suggestion: lang === 'pl'
        ? 'Zatwierdź plan żeby wystartować.'
        : 'Approve plan to start production.'
    };
  }

  // Plan approved lub overridden - OK
  if (plan.status === 'APPROVED' || plan.status === 'OVERRIDDEN') {
    return {
      canStart: true,
      requiresOverride: false
    };
  }

  // Default - wymagaj override
  return {
    canStart: false,
    requiresOverride: true,
    warningMessage: lang === 'pl'
      ? 'Outcome Plan ma nieoczekiwany status.'
      : 'Outcome Plan has unexpected status.'
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export const OutcomePlanService = {
  assessPlanStrength,
  determinePlanStatus,
  generateTrackingChecklist,
  comparePlanVersions,
  generateOutcomeSnapshot,
  generateUpsellSuggestions,
  checkProductionGate
};

export default OutcomePlanService;
