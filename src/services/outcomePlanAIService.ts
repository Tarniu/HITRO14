/**
 * OUTCOME PLAN AI DRAFT SERVICE
 * 
 * Serwis generujący AI Draft dla Outcome Plan na podstawie linków i danych wejściowych
 */

import {
  AIDraftInput,
  AIDraftOutput,
  AIDraftConfidence,
  BusinessGoalType,
  KPIType,
  DistributionChannel,
  CTAType,
  TrackingItemType
} from '../types/core';

// AI provider selection (Vite exposes env variables as `import.meta.env` in the frontend)
const AI_PROVIDER = ((import.meta as any)?.env?.VITE_AI_PROVIDER) || 'claude-sonnet-4.5';

// ============================================================================
// AI DRAFT GENERATOR
// ============================================================================

/**
 * Generuje AI Draft na podstawie danych wejściowych (linki, branża, target market)
 * 
 * NOTE: To jest mock/placeholder - w produkcji użyłbyś prawdziwego AI (OpenAI, Claude, etc.)
 * do analizy linków i generowania rekomendacji.
 */
export async function generateAIDraft(
  input: AIDraftInput,
  lang: 'pl' | 'en' = 'pl'
): Promise<AIDraftOutput> {
  // Log which AI provider is being used (env-controlled)
  try {
    // eslint-disable-next-line no-console
    console.info(`OutcomePlanAIService: using AI provider ${AI_PROVIDER}`);
  } catch (e) {}

  // Symuluj delay API call
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Podstawowa analiza inputu
  const analysis = analyzeInput(input);

  // Generuj draft na podstawie analizy
  const draft: AIDraftOutput = {
    businessGoal: analysis.suggestedGoal,
    businessGoalReason: getGoalReason(analysis, lang),
    
    primaryKPI: analysis.suggestedPrimaryKPI,
    secondaryKPIs: analysis.suggestedSecondaryKPIs,
    kpiReason: getKPIReason(analysis, lang),
    
    channels: analysis.suggestedChannels,
    channelsReason: getChannelsReason(analysis, lang),
    
    primaryCTA: analysis.suggestedCTA,
    alternativeCTAs: analysis.alternativeCTAs,
    ctaReason: getCTAReason(analysis, lang),
    
    trackingItems: analysis.requiredTracking,
    
    assumptions: getAssumptions(analysis, lang),
    
    confidence: analysis.confidence,
    confidenceReason: getConfidenceReason(analysis, lang),
    generatedAt: new Date().toISOString()
  };

  return draft;
}

// ============================================================================
// INPUT ANALYSIS
// ============================================================================

interface InputAnalysis {
  hasWebsite: boolean;
  hasProduct: boolean;
  hasSocial: boolean;
  targetMarket: 'PL' | 'EU' | 'US' | 'GLOBAL' | undefined;
  industry: string | undefined;
  
  // Sugestie
  suggestedGoal: BusinessGoalType;
  suggestedPrimaryKPI: KPIType;
  suggestedSecondaryKPIs: KPIType[];
  suggestedChannels: DistributionChannel[];
  suggestedCTA: CTAType;
  alternativeCTAs: CTAType[];
  requiredTracking: TrackingItemType[];
  
  confidence: AIDraftConfidence;
  confidenceFactors: string[];
}

function analyzeInput(input: AIDraftInput): InputAnalysis {
  const analysis: InputAnalysis = {
    hasWebsite: !!input.websiteUrl,
    hasProduct: !!input.productUrl,
    hasSocial: !!(input.linkedInUrl || input.youtubeUrl || input.instagramUrl || input.tiktokUrl),
    targetMarket: input.targetMarket,
    industry: input.industry,
    
    suggestedGoal: 'LEAD_GEN',
    suggestedPrimaryKPI: 'CVR',
    suggestedSecondaryKPIs: [],
    suggestedChannels: [],
    suggestedCTA: 'CONTACT',
    alternativeCTAs: [],
    requiredTracking: [],
    
    confidence: 'MEDIUM',
    confidenceFactors: []
  };

  // === GOAL DETECTION ===
  
  // Jeśli ma pricing URL → prawdopodobnie SALES lub DEMO_CALLS
  if (input.pricingUrl) {
    if (input.industry && ['saas', 'software', 'b2b'].some(kw => input.industry!.toLowerCase().includes(kw))) {
      analysis.suggestedGoal = 'DEMO_CALLS';
      analysis.confidenceFactors.push('Pricing page + B2B/SaaS → Demo calls');
    } else {
      analysis.suggestedGoal = 'SALES';
      analysis.confidenceFactors.push('Pricing page → Direct sales');
    }
  }
  
  // Jeśli ma LinkedIn ale nie Instagram/TikTok → prawdopodobnie B2B → LEAD_GEN lub DEMO_CALLS
  if (input.linkedInUrl && !input.instagramUrl && !input.tiktokUrl) {
    analysis.suggestedGoal = analysis.suggestedGoal === 'SALES' ? 'DEMO_CALLS' : 'LEAD_GEN';
    analysis.confidenceFactors.push('LinkedIn focus → B2B lead gen');
  }
  
  // Jeśli ma Instagram/TikTok → prawdopodobnie BRAND_AWARENESS lub E-COMMERCE
  if ((input.instagramUrl || input.tiktokUrl) && !input.linkedInUrl) {
    if (input.pricingUrl || input.productUrl) {
      analysis.suggestedGoal = 'SALES';
      analysis.confidenceFactors.push('Social + product → E-commerce sales');
    } else {
      analysis.suggestedGoal = 'BRAND_AWARENESS';
      analysis.confidenceFactors.push('Social focus → Brand awareness');
    }
  }

  // === KPI DETECTION ===
  
  switch (analysis.suggestedGoal) {
    case 'DEMO_CALLS':
      analysis.suggestedPrimaryKPI = 'CVR';
      analysis.suggestedSecondaryKPIs = ['CTR', 'CPL', 'MQL_RATE'];
      break;
    case 'LEAD_GEN':
      analysis.suggestedPrimaryKPI = 'CPL';
      analysis.suggestedSecondaryKPIs = ['CVR', 'CTR', 'MQL_RATE'];
      break;
    case 'SALES':
      analysis.suggestedPrimaryKPI = 'CPA';
      analysis.suggestedSecondaryKPIs = ['CVR', 'CTR'];
      break;
    case 'BRAND_AWARENESS':
      analysis.suggestedPrimaryKPI = 'ENGAGEMENT';
      analysis.suggestedSecondaryKPIs = ['SHARES', 'SAVES', 'WATCH_TIME'];
      break;
    case 'APP_INSTALLS':
      analysis.suggestedPrimaryKPI = 'CPA';
      analysis.suggestedSecondaryKPIs = ['CTR', 'CVR'];
      break;
    default:
      analysis.suggestedPrimaryKPI = 'CVR';
      analysis.suggestedSecondaryKPIs = ['CTR'];
  }

  // === CHANNELS DETECTION ===
  
  // LinkedIn URL → LinkedIn channel
  if (input.linkedInUrl) {
    analysis.suggestedChannels.push('LINKEDIN');
  }
  
  // YouTube URL → YouTube channel
  if (input.youtubeUrl) {
    analysis.suggestedChannels.push('YOUTUBE');
  }
  
  // Instagram/TikTok → dodaj te kanały
  if (input.instagramUrl) {
    analysis.suggestedChannels.push('INSTAGRAM');
  }
  if (input.tiktokUrl) {
    analysis.suggestedChannels.push('TIKTOK');
  }
  
  // Jeśli B2B goal → sugeruj LinkedIn + Paid Ads
  if (['DEMO_CALLS', 'LEAD_GEN'].includes(analysis.suggestedGoal)) {
    if (!analysis.suggestedChannels.includes('LINKEDIN')) {
      analysis.suggestedChannels.push('LINKEDIN');
    }
    analysis.suggestedChannels.push('PAID_ADS');
    analysis.suggestedChannels.push('LANDING_PAGE');
  }
  
  // Jeśli E-commerce/Brand → sugeruj Social + Paid
  if (['SALES', 'BRAND_AWARENESS'].includes(analysis.suggestedGoal) && analysis.hasSocial) {
    analysis.suggestedChannels.push('PAID_ADS');
  }
  
  // Usuń duplikaty
  analysis.suggestedChannels = Array.from(new Set(analysis.suggestedChannels));

  // === CTA DETECTION ===
  
  switch (analysis.suggestedGoal) {
    case 'DEMO_CALLS':
      analysis.suggestedCTA = 'BOOK_DEMO';
      analysis.alternativeCTAs = ['SIGN_UP', 'CONTACT', 'GET_QUOTE'];
      break;
    case 'LEAD_GEN':
      analysis.suggestedCTA = 'DOWNLOAD';
      analysis.alternativeCTAs = ['SIGN_UP', 'CONTACT', 'LEARN_MORE'];
      break;
    case 'SALES':
      analysis.suggestedCTA = 'BUY_NOW';
      analysis.alternativeCTAs = ['GET_QUOTE', 'CONTACT', 'SIGN_UP'];
      break;
    case 'BRAND_AWARENESS':
      analysis.suggestedCTA = 'LEARN_MORE';
      analysis.alternativeCTAs = ['WATCH_VIDEO', 'CONTACT'];
      break;
    case 'APP_INSTALLS':
      analysis.suggestedCTA = 'DOWNLOAD';
      analysis.alternativeCTAs = ['SIGN_UP'];
      break;
    case 'RECRUITMENT':
      analysis.suggestedCTA = 'APPLY';
      analysis.alternativeCTAs = ['CONTACT', 'LEARN_MORE'];
      break;
    case 'EVENT':
      analysis.suggestedCTA = 'SIGN_UP';
      analysis.alternativeCTAs = ['LEARN_MORE', 'CONTACT'];
      break;
    default:
      analysis.suggestedCTA = 'CONTACT';
      analysis.alternativeCTAs = ['LEARN_MORE', 'SIGN_UP'];
  }

  // === TRACKING DETECTION ===
  
  // Dla goal-oriented projektów → zawsze UTM + events
  if (['DEMO_CALLS', 'LEAD_GEN', 'SALES', 'APP_INSTALLS'].includes(analysis.suggestedGoal)) {
    analysis.requiredTracking.push('UTM_READY', 'EVENT_TRACKING');
  }
  
  // Jeśli landing page w kanałach → landing required
  if (analysis.suggestedChannels.includes('LANDING_PAGE')) {
    analysis.requiredTracking.push('LANDING_READY');
  }
  
  // Jeśli paid ads → pixel required
  if (analysis.suggestedChannels.includes('PAID_ADS')) {
    analysis.requiredTracking.push('PIXEL_INSTALLED');
  }
  
  // Jeśli B2B → CRM nice to have
  if (['DEMO_CALLS', 'LEAD_GEN'].includes(analysis.suggestedGoal)) {
    analysis.requiredTracking.push('CRM_TRACKING');
  }
  
  // Usuń duplikaty
  analysis.requiredTracking = Array.from(new Set(analysis.requiredTracking));

  // === CONFIDENCE ASSESSMENT ===
  
  let confidenceScore = 50; // Start z medium
  
  // +10 za każdy wypełniony URL
  if (input.websiteUrl) confidenceScore += 10;
  if (input.productUrl) confidenceScore += 10;
  if (input.pricingUrl) confidenceScore += 15;
  if (input.linkedInUrl) confidenceScore += 5;
  if (input.youtubeUrl) confidenceScore += 5;
  
  // +10 za określoną branżę
  if (input.industry) confidenceScore += 10;
  
  // +10 za target market
  if (input.targetMarket) confidenceScore += 10;
  
  // -20 jeśli brak podstawowych URL
  if (!input.websiteUrl && !input.productUrl && !input.pricingUrl) {
    confidenceScore -= 20;
    analysis.confidenceFactors.push('Missing website/product URLs');
  }
  
  // Determine confidence level
  if (confidenceScore < 40) {
    analysis.confidence = 'LOW';
  } else if (confidenceScore < 70) {
    analysis.confidence = 'MEDIUM';
  } else {
    analysis.confidence = 'HIGH';
  }

  return analysis;
}

// ============================================================================
// REASONING GENERATORS
// ============================================================================

function getGoalReason(analysis: InputAnalysis, lang: 'pl' | 'en'): string {
  const goal = analysis.suggestedGoal;
  
  const reasons: Record<BusinessGoalType, { pl: string; en: string }> = {
    DEMO_CALLS: {
      pl: 'Twój profil biznesowy wskazuje na model B2B/SaaS - umówienia na demo to najlepsza ścieżka konwersji.',
      en: 'Your business profile suggests B2B/SaaS model - demo bookings are the best conversion path.'
    },
    LEAD_GEN: {
      pl: 'Lead generation pasuje do twojej branży i obecności online.',
      en: 'Lead generation fits your industry and online presence.'
    },
    SALES: {
      pl: 'Strona produktowa i pricing wskazują na bezpośredni model sprzedaży.',
      en: 'Product page and pricing suggest direct sales model.'
    },
    RECRUITMENT: {
      pl: 'Film rekrutacyjny pomoże przyciągnąć najlepszych kandydatów.',
      en: 'Recruitment video will help attract top candidates.'
    },
    BRAND_AWARENESS: {
      pl: 'Obecność w social media sugeruje cel budowania świadomości marki.',
      en: 'Social media presence suggests brand awareness goal.'
    },
    EVENT: {
      pl: 'Promocja eventu zwiększy zasięg i liczbę uczestników.',
      en: 'Event promotion will increase reach and attendance.'
    },
    APP_INSTALLS: {
      pl: 'Zwiększenie instalacji aplikacji poprzez efektowne wideo.',
      en: 'Increase app installs through compelling video.'
    },
    OTHER: {
      pl: 'Niestandardowy cel biznesowy dopasowany do twoich potrzeb.',
      en: 'Custom business goal tailored to your needs.'
    }
  };
  
  return reasons[goal][lang];
}

function getKPIReason(analysis: InputAnalysis, lang: 'pl' | 'en'): string {
  const primaryKPI = analysis.suggestedPrimaryKPI;
  
  if (lang === 'pl') {
    switch (primaryKPI) {
      case 'CVR': return 'Conversion rate to najlepszy wskaźnik skuteczności dla tego typu celu.';
      case 'CPL': return 'Cost per lead pozwoli zmierzyć efektywność ekonomiczną kampanii.';
      case 'CPA': return 'Cost per acquisition to kluczowy wskaźnik ROI dla sprzedaży.';
      case 'ENGAGEMENT': return 'Engagement rate najlepiej odzwierciedla skuteczność w budowaniu marki.';
      case 'WATCH_TIME': return 'Czas oglądania pokazuje jak angażujący jest twój content.';
      default: return 'Te KPI najlepiej pasują do twojego celu biznesowego.';
    }
  } else {
    switch (primaryKPI) {
      case 'CVR': return 'Conversion rate is the best effectiveness metric for this goal type.';
      case 'CPL': return 'Cost per lead will measure campaign economic efficiency.';
      case 'CPA': return 'Cost per acquisition is the key ROI metric for sales.';
      case 'ENGAGEMENT': return 'Engagement rate best reflects brand-building effectiveness.';
      case 'WATCH_TIME': return 'Watch time shows how engaging your content is.';
      default: return 'These KPIs best match your business goal.';
    }
  }
}

function getChannelsReason(analysis: InputAnalysis, lang: 'pl' | 'en'): string {
  const channels = analysis.suggestedChannels;
  
  if (lang === 'pl') {
    const parts: string[] = [];
    if (channels.includes('LINKEDIN')) parts.push('LinkedIn dla B2B audience');
    if (channels.includes('PAID_ADS')) parts.push('Paid Ads dla skalowania');
    if (channels.includes('LANDING_PAGE')) parts.push('Landing page jako hub konwersji');
    if (channels.includes('YOUTUBE')) parts.push('YouTube dla długiego content');
    if (channels.includes('INSTAGRAM') || channels.includes('TIKTOK')) parts.push('Social dla szerokiego zasięgu');
    
    return parts.length > 0 
      ? `Rekomendujemy: ${parts.join(', ')}.`
      : 'Te kanały najlepiej pasują do twojego celu.';
  } else {
    const parts: string[] = [];
    if (channels.includes('LINKEDIN')) parts.push('LinkedIn for B2B audience');
    if (channels.includes('PAID_ADS')) parts.push('Paid Ads for scaling');
    if (channels.includes('LANDING_PAGE')) parts.push('Landing page as conversion hub');
    if (channels.includes('YOUTUBE')) parts.push('YouTube for long-form content');
    if (channels.includes('INSTAGRAM') || channels.includes('TIKTOK')) parts.push('Social for broad reach');
    
    return parts.length > 0
      ? `We recommend: ${parts.join(', ')}.`
      : 'These channels best fit your goal.';
  }
}

function getCTAReason(analysis: InputAnalysis, lang: 'pl' | 'en'): string {
  const cta = analysis.suggestedCTA;
  
  if (lang === 'pl') {
    switch (cta) {
      case 'BOOK_DEMO': return 'Umówienie demo to najskuteczniejsze CTA dla B2B SaaS.';
      case 'DOWNLOAD': return 'Download lead magneta to sprawdzony sposób na pozyskanie kontaktu.';
      case 'BUY_NOW': return 'Bezpośrednie CTA sprzedażowe dla e-commerce.';
      case 'SIGN_UP': return 'Rejestracja to naturalny pierwszy krok w lejku konwersji.';
      case 'CONTACT': return 'Uniwersalne CTA dla rozpoczęcia rozmowy.';
      default: return 'To CTA najlepiej pasuje do twojego celu.';
    }
  } else {
    switch (cta) {
      case 'BOOK_DEMO': return 'Book demo is the most effective CTA for B2B SaaS.';
      case 'DOWNLOAD': return 'Download lead magnet is proven way to capture contacts.';
      case 'BUY_NOW': return 'Direct sales CTA for e-commerce.';
      case 'SIGN_UP': return 'Sign up is natural first step in conversion funnel.';
      case 'CONTACT': return 'Universal CTA to start conversation.';
      default: return 'This CTA best fits your goal.';
    }
  }
}

function getAssumptions(analysis: InputAnalysis, lang: 'pl' | 'en'): string[] {
  const assumptions: string[] = [];
  
  if (lang === 'pl') {
    // Assumption 1: Lejek konwersji
    if (analysis.suggestedGoal === 'DEMO_CALLS') {
      assumptions.push('Lejek oparty o umówienie demo (wideo → landing → kalendarz)');
    } else if (analysis.suggestedGoal === 'LEAD_GEN') {
      assumptions.push('Lejek oparty o lead magnet (wideo → landing → formularz)');
    } else if (analysis.suggestedGoal === 'SALES') {
      assumptions.push('Lejek sprzedażowy (wideo → landing → koszyk)');
    }
    
    // Assumption 2: Targeting
    if (analysis.targetMarket === 'PL') {
      assumptions.push('Target: rynek polski, język PL');
    } else if (analysis.targetMarket === 'EU') {
      assumptions.push('Target: rynek europejski, multi-język');
    } else if (analysis.targetMarket) {
      assumptions.push(`Target: rynek ${analysis.targetMarket}`);
    }
    
    // Assumption 3: Tracking/tech
    if (analysis.requiredTracking.includes('PIXEL_INSTALLED')) {
      assumptions.push('Tracking pixel i analytics już zainstalowane');
    }
  } else {
    // English versions
    if (analysis.suggestedGoal === 'DEMO_CALLS') {
      assumptions.push('Funnel based on demo booking (video → landing → calendar)');
    } else if (analysis.suggestedGoal === 'LEAD_GEN') {
      assumptions.push('Funnel based on lead magnet (video → landing → form)');
    } else if (analysis.suggestedGoal === 'SALES') {
      assumptions.push('Sales funnel (video → landing → checkout)');
    }
    
    if (analysis.targetMarket === 'PL') {
      assumptions.push('Target: Polish market, PL language');
    } else if (analysis.targetMarket === 'EU') {
      assumptions.push('Target: European market, multi-language');
    } else if (analysis.targetMarket) {
      assumptions.push(`Target: ${analysis.targetMarket} market`);
    }
    
    if (analysis.requiredTracking.includes('PIXEL_INSTALLED')) {
      assumptions.push('Tracking pixel and analytics already installed');
    }
  }
  
  // Limit to 3 assumptions max
  return assumptions.slice(0, 3);
}

function getConfidenceReason(analysis: InputAnalysis, lang: 'pl' | 'en'): string {
  const confidence = analysis.confidence;
  
  if (confidence === 'LOW') {
    return lang === 'pl'
      ? 'Brak kluczowych informacji (strona www, produkt). Polecamy 30-min konsultację Outcome.'
      : 'Missing key information (website, product). We recommend 30-min Outcome consultation.';
  } else if (confidence === 'MEDIUM') {
    return lang === 'pl'
      ? 'Mamy wystarczające dane do stworzenia planu. Możesz edytować wszystkie pola.'
      : 'We have sufficient data to create plan. You can edit all fields.';
  } else {
    return lang === 'pl'
      ? 'Pełne dane biznesowe - plan oparty o solidną analizę.'
      : 'Complete business data - plan based on solid analysis.';
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const OutcomePlanAIService = {
  generateAIDraft
};

export default OutcomePlanAIService;
