/**
 * OUTCOME PLAN MAPPING SERVICE
 * 
 * Serwis mapujący Outcome Plan na Brief, Tasks, Deliverables i Upsells
 * To jest "game changer" - Outcome Plan zasila cały system automatycznie
 */

import {
  OutcomePlan,
  Order,
  ProjectBrief,
  OrderTask,
  BusinessGoalType,
  DistributionChannel,
  KPIType
} from '../types/core';
import { BUSINESS_GOAL_LABELS, KPI_LABELS, CHANNEL_LABELS, CTA_LABELS } from './outcomePlanService';

// ============================================================================
// BRIEF AUTO-POPULATE
// ============================================================================

/**
 * Autopopulate Brief fields z Outcome Plan
 */
export function autopopulateBriefFromOutcomePlan(
  existingBrief: ProjectBrief | undefined,
  outcomePlan: OutcomePlan,
  lang: 'pl' | 'en' = 'pl'
): Partial<ProjectBrief> {
  const updates: Partial<ProjectBrief> = {};

  // 1. Project Goal
  if (!existingBrief?.projectGoal || existingBrief.projectGoal.length < 20) {
    const goalLabel = BUSINESS_GOAL_LABELS[outcomePlan.businessGoal][lang];
    const goalDescription = outcomePlan.businessGoalDescription || '';
    
    updates.projectGoal = lang === 'pl'
      ? `Film ma generować ${goalLabel.toLowerCase()}. ${goalDescription}`
      : `Video should generate ${goalLabel.toLowerCase()}. ${goalDescription}`;
  }

  // 2. Target Audience
  if (!existingBrief?.targetAudience && outcomePlan.audience) {
    updates.targetAudience = outcomePlan.audience;
  }

  // 3. Key Message - z business goal + CTA
  if (!existingBrief?.keyMessage) {
    const ctaLabel = outcomePlan.primaryCTA 
      ? (outcomePlan.primaryCTA === 'CUSTOM' && outcomePlan.primaryCTACustom
          ? outcomePlan.primaryCTACustom
          : CTA_LABELS[outcomePlan.primaryCTA][lang])
      : '';
    
    const primaryKPI = outcomePlan.primaryKPI 
      ? KPI_LABELS[outcomePlan.primaryKPI][lang]
      : '';

    updates.keyMessage = lang === 'pl'
      ? `Główne przesłanie: zachęcić do "${ctaLabel}". Kluczowy wskaźnik: ${primaryKPI}.`
      : `Key message: encourage to "${ctaLabel}". Key metric: ${primaryKPI}.`;
  }

  // 4. Call to Action
  if (!existingBrief?.callToAction) {
    updates.callToAction = outcomePlan.primaryCTA === 'CUSTOM' && outcomePlan.primaryCTACustom
      ? outcomePlan.primaryCTACustom
      : CTA_LABELS[outcomePlan.primaryCTA || 'CONTACT'][lang];
  }

  // 5. Distribution Channels (jako context)
  if (!existingBrief?.distributionChannels && outcomePlan.channels && outcomePlan.channels.length > 0) {
    const channelLabels = outcomePlan.channels.map(ch => CHANNEL_LABELS[ch][lang]);
    updates.distributionChannels = channelLabels.join(', ');
  }

  // 6. Constraints / Special requirements
  if (!existingBrief?.constraints && outcomePlan.constraints) {
    updates.constraints = outcomePlan.constraints;
  }

  return updates;
}

// ============================================================================
// DELIVERABLES SUGGESTIONS
// ============================================================================

interface DeliverableSuggestion {
  name: string;
  description: string;
  reason: string; // Dlaczego to jest potrzebne
  format?: string;
  estimatedDuration?: string;
}

/**
 * Sugeruje deliverables na podstawie kanałów dystrybucji
 */
export function suggestDeliverablesFromChannels(
  channels: DistributionChannel[],
  businessGoal: BusinessGoalType,
  lang: 'pl' | 'en' = 'pl'
): DeliverableSuggestion[] {
  const suggestions: DeliverableSuggestion[] = [];

  // LinkedIn → 3 cutdowny + 1 hook variant
  if (channels.includes('LINKEDIN')) {
    suggestions.push({
      name: lang === 'pl' ? 'LinkedIn cutdown (60s)' : 'LinkedIn cutdown (60s)',
      description: lang === 'pl' 
        ? 'Wersja 60s zoptymalizowana pod LinkedIn (napisy, format 1:1 lub 16:9)'
        : '60s version optimized for LinkedIn (captions, 1:1 or 16:9 format)',
      reason: lang === 'pl'
        ? 'LinkedIn preferuje krótsze formy z napisami'
        : 'LinkedIn prefers shorter forms with captions',
      format: '60s, 1:1 lub 16:9, napisy',
      estimatedDuration: '60s'
    });
    
    suggestions.push({
      name: lang === 'pl' ? 'LinkedIn hook variant' : 'LinkedIn hook variant',
      description: lang === 'pl'
        ? 'Alternatywny hook do testowania (pierwsze 3 sekundy)'
        : 'Alternative hook for testing (first 3 seconds)',
      reason: lang === 'pl'
        ? 'Hook testowanie zwiększa CTR o 20-40%'
        : 'Hook testing increases CTR by 20-40%',
      estimatedDuration: '3s variant'
    });
  }

  // Paid Ads → 15s, 30s variants + napisowe
  if (channels.includes('PAID_ADS')) {
    suggestions.push({
      name: lang === 'pl' ? 'Ads 15s' : 'Ads 15s',
      description: lang === 'pl'
        ? 'Ultra-krótka wersja 15s do testowania w reklamach'
        : 'Ultra-short 15s version for ad testing',
      reason: lang === 'pl'
        ? 'Najlepszy stosunek kosztu do efektu w paid ads'
        : 'Best cost-to-effect ratio in paid ads',
      format: '15s, 1:1 lub 9:16',
      estimatedDuration: '15s'
    });

    suggestions.push({
      name: lang === 'pl' ? 'Ads 30s' : 'Ads 30s',
      description: lang === 'pl'
        ? 'Wersja 30s z pełnym przekazem'
        : '30s version with full message',
      reason: lang === 'pl'
        ? 'Standard dla większości platform reklamowych'
        : 'Standard for most ad platforms',
      format: '30s, 1:1 lub 9:16',
      estimatedDuration: '30s'
    });

    suggestions.push({
      name: lang === 'pl' ? 'Wersja napisowa (captions)' : 'Captions version',
      description: lang === 'pl'
        ? 'Wersja z wypalonymi napisami (85% użytkowników ogląda bez dźwięku)'
        : 'Version with burned-in captions (85% users watch without sound)',
      reason: lang === 'pl'
        ? 'Większość mobile userów ogląda na mute'
        : 'Most mobile users watch on mute',
      format: 'Jak główna wersja + napisy'
    });
  }

  // TikTok / Instagram → vertical 9:16
  if (channels.includes('TIKTOK') || channels.includes('INSTAGRAM')) {
    suggestions.push({
      name: lang === 'pl' ? 'Social vertical (9:16)' : 'Social vertical (9:16)',
      description: lang === 'pl'
        ? 'Wersja pionowa 9:16 dla Stories/Reels/TikTok'
        : 'Vertical 9:16 version for Stories/Reels/TikTok',
      reason: lang === 'pl'
        ? 'Pionowy format daje 9x więcej engagementu na mobile'
        : 'Vertical format gets 9x more engagement on mobile',
      format: '9:16, 30-60s',
      estimatedDuration: '30-60s'
    });
  }

  // YouTube → dłuższa forma
  if (channels.includes('YOUTUBE')) {
    suggestions.push({
      name: lang === 'pl' ? 'YouTube long-form' : 'YouTube long-form',
      description: lang === 'pl'
        ? 'Pełna wersja 2-5 min dla YouTube (storytelling + szczegóły)'
        : 'Full 2-5 min version for YouTube (storytelling + details)',
      reason: lang === 'pl'
        ? 'YouTube nagradza dłuższy watch time'
        : 'YouTube rewards longer watch time',
      format: '16:9, 2-5 min',
      estimatedDuration: '2-5 min'
    });
  }

  // Landing Page → hero video
  if (channels.includes('LANDING_PAGE')) {
    suggestions.push({
      name: lang === 'pl' ? 'Landing hero video (30-45s)' : 'Landing hero video (30-45s)',
      description: lang === 'pl'
        ? 'Krótka, konkretna wersja do osadzenia na landing page'
        : 'Short, focused version to embed on landing page',
      reason: lang === 'pl'
        ? 'Landing z video konwertuje o 80% lepiej'
        : 'Landing with video converts 80% better',
      format: '16:9, 30-45s, autoplay-friendly',
      estimatedDuration: '30-45s'
    });
  }

  // Event → teaser + recap
  if (channels.includes('EVENT')) {
    suggestions.push({
      name: lang === 'pl' ? 'Event teaser (15-30s)' : 'Event teaser (15-30s)',
      description: lang === 'pl'
        ? 'Krótki teaser promujący wydarzenie'
        : 'Short teaser promoting the event',
      reason: lang === 'pl'
        ? 'Szybki teaser generuje hype przed eventem'
        : 'Quick teaser generates hype before event',
      format: '15-30s, dynamic',
      estimatedDuration: '15-30s'
    });
  }

  return suggestions;
}

// ============================================================================
// TASK TEMPLATES
// ============================================================================

/**
 * Generuje dodatkowe taski na podstawie Outcome Plan
 */
export function generateTasksFromOutcomePlan(
  outcomePlan: OutcomePlan,
  projectId: string,
  lang: 'pl' | 'en' = 'pl'
): Partial<OrderTask>[] {
  const tasks: Partial<OrderTask>[] = [];

  // 1. Jeśli tracking items wymagane → task "Verify tracking"
  const trackingRequired = outcomePlan.trackingItems.some(item => item.required && !item.completed);
  
  if (trackingRequired) {
    tasks.push({
      name: lang === 'pl' ? 'Weryfikacja tracking setup' : 'Verify tracking setup',
      description: lang === 'pl'
        ? 'Upewnij się, że UTM, pixel i event tracking są poprawnie skonfigurowane przed publikacją.'
        : 'Ensure UTM, pixel and event tracking are properly configured before publishing.',
      type: 'verification',
      ownerType: 'ADMIN', // PM responsibility
      stage: 'delivery',
      criticalForTimeline: true,
      status: 'not_started'
    });
  }

  // 2. Jeśli landing page w kanałach → task "Landing page review"
  if (outcomePlan.channels.includes('LANDING_PAGE')) {
    const landingReady = outcomePlan.trackingItems.find(item => item.type === 'LANDING_READY')?.completed;
    
    if (!landingReady) {
      tasks.push({
        name: lang === 'pl' ? 'Przegląd landing page' : 'Landing page review',
        description: lang === 'pl'
          ? 'Sprawdź zgodność landing page z filmem (CTA, messaging, design).'
          : 'Review landing page alignment with video (CTA, messaging, design).',
        type: 'client_review',
        ownerType: 'CLIENT',
        stage: 'preprod',
        criticalForTimeline: false,
        status: 'not_started'
      });
    }
  }

  // 3. Jeśli channels includes PAID_ADS → task "Ad creative variants"
  if (outcomePlan.channels.includes('PAID_ADS')) {
    tasks.push({
      name: lang === 'pl' ? 'Przygotuj warianty reklamowe' : 'Prepare ad variants',
      description: lang === 'pl'
        ? 'Stwórz cutdowny 15s/30s i wersje z napisami do testowania w reklamach.'
        : 'Create 15s/30s cutdowns and captions versions for ad testing.',
      type: 'editing',
      ownerType: 'TALENT',
      role: 'Editor',
      stage: 'postprod',
      criticalForTimeline: false,
      status: 'not_started'
    });
  }

  // 4. Jeśli business goal = DEMO_CALLS → task "CTA verification"
  if (outcomePlan.businessGoal === 'DEMO_CALLS' || outcomePlan.businessGoal === 'LEAD_GEN') {
    tasks.push({
      name: lang === 'pl' ? 'Weryfikacja CTA i linków' : 'Verify CTA and links',
      description: lang === 'pl'
        ? `Sprawdź czy wszystkie linki CTA ("${outcomePlan.primaryCTACustom || CTA_LABELS[outcomePlan.primaryCTA || 'CONTACT'][lang]}") prowadzą do właściwych stron.`
        : `Check all CTA links ("${outcomePlan.primaryCTACustom || CTA_LABELS[outcomePlan.primaryCTA || 'CONTACT'][lang]}") point to correct pages.`,
      type: 'verification',
      ownerType: 'CLIENT',
      stage: 'delivery',
      criticalForTimeline: true,
      status: 'not_started'
    });
  }

  return tasks;
}

// ============================================================================
// NEXT ACTION INTEGRATION
// ============================================================================

/**
 * Generuje NextAction dla Client Mission Control na podstawie Outcome Plan status
 */
export function generateNextActionFromOutcomePlan(
  outcomePlan: OutcomePlan | undefined,
  order: Order,
  lang: 'pl' | 'en' = 'pl'
): {
  title: string;
  description: string;
  ctaLabel: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  benefit?: string;
} | null {
  // Brak planu
  if (!outcomePlan || outcomePlan.status === 'MISSING') {
    return {
      title: lang === 'pl' ? 'Zdefiniuj Outcome Plan' : 'Define Outcome Plan',
      description: lang === 'pl'
        ? 'Określ cel filmu, KPI i dystrybucję (2 min) — wtedy produkcja idzie szybciej i bez nieporozumień.'
        : 'Define video goal, KPIs and distribution (2 min) — production will be faster and smoother.',
      ctaLabel: lang === 'pl' ? 'Wypełnij plan' : 'Fill out plan',
      priority: 'HIGH',
      benefit: lang === 'pl'
        ? 'Film dostarczy konkretny wynik, nie tylko ładne obrazki.'
        : 'Video will deliver concrete results, not just pretty visuals.'
    };
  }

  // Plan draft/partial
  if (outcomePlan.status === 'DRAFT' || outcomePlan.status === 'PARTIAL') {
    const missing = outcomePlan.missingFields || [];
    return {
      title: lang === 'pl' ? 'Uzupełnij Outcome Plan' : 'Complete Outcome Plan',
      description: lang === 'pl'
        ? `Brakuje: ${missing.join(', ')}. Uzupełnij teraz żeby produkcja mogła wystartować.`
        : `Missing: ${missing.join(', ')}. Complete now so production can start.`,
      ctaLabel: lang === 'pl' ? 'Uzupełnij teraz' : 'Complete now',
      priority: 'HIGH',
      benefit: lang === 'pl'
        ? 'Kompletny plan = szybszy start i lepsza jakość.'
        : 'Complete plan = faster start and better quality.'
    };
  }

  // Plan needs review
  if (outcomePlan.status === 'NEEDS_REVIEW') {
    return {
      title: lang === 'pl' ? 'Zatwierdź Outcome Plan' : 'Approve Outcome Plan',
      description: lang === 'pl'
        ? 'Plan gotowy do zatwierdzenia. Sprawdź czy wszystko się zgadza i zatwierdź.'
        : 'Plan ready for approval. Check if everything looks good and approve.',
      ctaLabel: lang === 'pl' ? 'Zatwierdź plan' : 'Approve plan',
      priority: 'CRITICAL',
      benefit: lang === 'pl'
        ? 'Zatwierdzenie planu = zielone światło dla produkcji.'
        : 'Plan approval = green light for production.'
    };
  }

  // Plan approved - no action needed (unless tracking missing)
  if (outcomePlan.status === 'APPROVED') {
    const trackingMissing = outcomePlan.trackingItems.some(item => item.required && !item.completed);
    
    if (trackingMissing) {
      return {
        title: lang === 'pl' ? 'Uzupełnij tracking' : 'Complete tracking setup',
        description: lang === 'pl'
          ? 'Plan zatwierdzony, ale brakuje tracking setup. Dodaj UTM/pixel żeby móc zmierzyć wyniki.'
          : 'Plan approved, but tracking setup missing. Add UTM/pixel to measure results.',
        ctaLabel: lang === 'pl' ? 'Dodaj tracking' : 'Add tracking',
        priority: 'MEDIUM',
        benefit: lang === 'pl'
          ? 'Bez trackingu nie zmierzysz ROI filmu.'
          : 'Without tracking you can\'t measure video ROI.'
      };
    }
  }

  // No action needed
  return null;
}

// ============================================================================
// EXPORTS
// ============================================================================

export const OutcomePlanMappingService = {
  autopopulateBriefFromOutcomePlan,
  suggestDeliverablesFromChannels,
  generateTasksFromOutcomePlan,
  generateNextActionFromOutcomePlan
};

export default OutcomePlanMappingService;
