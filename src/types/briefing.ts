import { OrderTask } from '../App';

// Quick Brief (Etap 1)
export type QuickBrief = {
  // Główny cel filmu
  mainGoal:
    | 'sales' // Sprzedaż
    | 'education' // Edukacja
    | 'recruitment' // Rekrutacja
    | 'awareness' // Świadomość marki
    | 'event' // Relacja z eventu
    | 'product_launch' // Premiera produktu
    | 'other';

  // Gdzie będzie używany
  platforms: Array<
    | 'youtube'
    | 'linkedin'
    | 'facebook'
    | 'instagram'
    | 'tiktok'
    | 'website'
    | 'ads'
    | 'event'
    | 'tv'
    | 'internal'
  >;

  // Jakość vs Budżet (0-100, gdzie 0=budżet, 100=jakość)
  qualityVsBudget: number;

  // Orientacyjny budżet
  budgetRange:
    | 'under_5k' // < 5k PLN
    | '5k_10k' // 5-10k PLN
    | '10k_20k' // 10-20k PLN
    | '20k_50k' // 20-50k PLN
    | '50k_plus' // > 50k PLN
    | 'flexible'; // Elastyczny

  // Deadline
  deadline:
    | 'asap' // Jak najszybciej (< 2 tygodnie)
    | 'one_month' // ~1 miesiąc
    | 'two_months' // ~2 miesiące
    | 'three_months_plus' // > 3 miesiące
    | 'flexible'; // Elastyczny

  // Tryb "nie znam się"
  assistanceMode?: boolean;
  freeDescription?: string; // Wolny opis klienta (2-3 zdania)
};

// Advanced Brief (Etap 2)
export type AdvancedBrief = {
  // Brand & Style
  brandName?: string;
  brandColors?: string[]; // Hex colors
  brandTone:
    | 'professional' // Profesjonalny
    | 'casual' // Luźny
    | 'epic' // Epicko
    | 'playful' // Zabawny
    | 'serious' // Poważny
    | 'emotional' // Emocjonalny
    | 'energetic'; // Energetyczny

  // Referencje wizualne
  visualReferences?: Array<{
    url: string;
    description?: string;
  }>;

  // Struktura treści
  contentStructure:
    | 'product_focused' // Produkt w centrum
    | 'case_study' // Case study
    | 'storytelling' // Storytelling
    | 'testimonials' // Referencje klientów
    | 'explainer' // Wyjaśnienie koncepcji
    | 'behind_the_scenes'; // Za kulisami

  // Ton komunikacji (dodatkowe szczegóły)
  targetAudience?: string; // Grupa docelowa
  keyMessage?: string; // Główny przekaz
  callToAction?: string; // CTA

  // Edycja tasków
  customizedTasks?: {
    removed: string[]; // IDs tasków usuniętych przez klienta
    added: Array<{
      name: string;
      description: string;
      type: string;
    }>;
  };
};

// Kompletny brief
export type ProjectBrief = {
  quickBrief: QuickBrief;
  advancedBrief?: AdvancedBrief;
  suggestedPackages?: SuggestedPackage[];
  selectedPackageId?: string;
  completedAt?: string;
};

// Sugerowany pakiet (AI/system)
export type SuggestedPackage = {
  id: string;
  name: string;
  description: string;
  duration: string; // np. "1:30"
  price: number;
  currency: string;
  matchScore: number; // 0-100 (jak dobrze pasuje do quick brief)
  reasoning: string; // Dlaczego proponujemy ten pakiet
  includedTasks: string[]; // IDs tasków
};

// Odpowiedzialność za element projektu
export type Responsibility = {
  element: string; // Nazwa elementu (np. "Script writing")
  elementId?: string; // ID taska
  owner: 'HITRO' | 'CLIENT';
  description: string;
  assignedAt: string;
  reason?: string; // Dlaczego client wziął odpowiedzialność
};

// Podsumowanie odpowiedzialności
export type ResponsibilitySummary = {
  hitroResponsibilities: Responsibility[];
  clientResponsibilities: Responsibility[];
};

// Overlay przy usuwaniu taska
export type TaskRemovalWarning = {
  taskId: string;
  taskName: string;
  warningTitle: string;
  warningMessage: string;
  implications: string[]; // Lista konsekwencji
  acceptanceRequired: boolean;
};

// Labels dla celów
export const GOAL_LABELS: Record<QuickBrief['mainGoal'], { pl: string; en: string }> = {
  sales: { pl: 'Sprzedaż', en: 'Sales' },
  education: { pl: 'Edukacja', en: 'Education' },
  recruitment: { pl: 'Rekrutacja', en: 'Recruitment' },
  awareness: { pl: 'Świadomość marki', en: 'Brand Awareness' },
  event: { pl: 'Relacja z eventu', en: 'Event Coverage' },
  product_launch: { pl: 'Premiera produktu', en: 'Product Launch' },
  other: { pl: 'Inne', en: 'Other' },
};

// Labels dla platform
export const PLATFORM_LABELS: Record<string, { pl: string; en: string; icon: string }> = {
  youtube: { pl: 'YouTube', en: 'YouTube', icon: '📺' },
  linkedin: { pl: 'LinkedIn', en: 'LinkedIn', icon: '💼' },
  facebook: { pl: 'Facebook', en: 'Facebook', icon: '👥' },
  instagram: { pl: 'Instagram', en: 'Instagram', icon: '📸' },
  tiktok: { pl: 'TikTok', en: 'TikTok', icon: '🎵' },
  website: { pl: 'Strona WWW', en: 'Website', icon: '🌐' },
  ads: { pl: 'Reklamy', en: 'Ads', icon: '📢' },
  event: { pl: 'Event', en: 'Event', icon: '🎪' },
  tv: { pl: 'Telewizja', en: 'TV', icon: '📺' },
  internal: { pl: 'Użytek wewnętrzny', en: 'Internal Use', icon: '🏢' },
};

// Labels dla budżetu
export const BUDGET_LABELS: Record<
  QuickBrief['budgetRange'],
  { pl: string; en: string; value: number }
> = {
  under_5k: { pl: 'Do 5k PLN', en: 'Under 5k PLN', value: 3000 },
  '5k_10k': { pl: '5-10k PLN', en: '5-10k PLN', value: 7500 },
  '10k_20k': { pl: '10-20k PLN', en: '10-20k PLN', value: 15000 },
  '20k_50k': { pl: '20-50k PLN', en: '20-50k PLN', value: 35000 },
  '50k_plus': { pl: 'Powyżej 50k PLN', en: 'Over 50k PLN', value: 75000 },
  flexible: { pl: 'Elastyczny', en: 'Flexible', value: 20000 },
};

// Labels dla deadline
export const DEADLINE_LABELS: Record<
  QuickBrief['deadline'],
  { pl: string; en: string; days: number }
> = {
  asap: { pl: 'Jak najszybciej (< 2 tyg)', en: 'ASAP (< 2 weeks)', days: 10 },
  one_month: { pl: '~1 miesiąc', en: '~1 month', days: 30 },
  two_months: { pl: '~2 miesiące', en: '~2 months', days: 60 },
  three_months_plus: { pl: '> 3 miesiące', en: '> 3 months', days: 90 },
  flexible: { pl: 'Elastyczny', en: 'Flexible', days: 45 },
};

// Labels dla tonu
export const TONE_LABELS: Record<
  AdvancedBrief['brandTone'],
  { pl: string; en: string; emoji: string }
> = {
  professional: { pl: 'Profesjonalny', en: 'Professional', emoji: '💼' },
  casual: { pl: 'Luźny', en: 'Casual', emoji: '😊' },
  epic: { pl: 'Epicko', en: 'Epic', emoji: '🎬' },
  playful: { pl: 'Zabawny', en: 'Playful', emoji: '🎉' },
  serious: { pl: 'Poważny', en: 'Serious', emoji: '🎯' },
  emotional: { pl: 'Emocjonalny', en: 'Emotional', emoji: '💖' },
  energetic: { pl: 'Energetyczny', en: 'Energetic', emoji: '⚡' },
};

// Funkcja do generowania sugerowanych pakietów na podstawie quick brief
export function generateSuggestedPackages(
  quickBrief: QuickBrief,
  language: 'pl' | 'en' = 'pl'
): SuggestedPackage[] {
  const packages: SuggestedPackage[] = [];

  // Logika dopasowania pakietów
  const budgetValue = BUDGET_LABELS[quickBrief.budgetRange].value;
  const isQualityFocused = quickBrief.qualityVsBudget > 60;
  const isSocialMedia = quickBrief.platforms.some((p) =>
    ['instagram', 'tiktok', 'facebook'].includes(p)
  );

  // Pakiet 1: Explainer Video
  if (
    quickBrief.mainGoal === 'education' ||
    quickBrief.mainGoal === 'product_launch' ||
    quickBrief.mainGoal === 'awareness'
  ) {
    packages.push({
      id: 'explainer_1_30',
      name: language === 'pl' ? 'Explainer Video 1:30' : 'Explainer Video 1:30',
      description:
        language === 'pl'
          ? 'Profesjonalny film wyjaśniający produkt/usługę. Idealny do edukacji klientów.'
          : 'Professional explainer video for product/service. Perfect for customer education.',
      duration: '1:30',
      price: 12000,
      currency: 'PLN',
      matchScore: 85,
      reasoning:
        language === 'pl'
          ? 'Doskonale pasuje do celu edukacyjnego i platformy YouTube/LinkedIn.'
          : 'Perfect match for educational goal and YouTube/LinkedIn platform.',
      includedTasks: ['script', 'storyboard', 'animation', 'voiceover', 'editing'],
    });
  }

  // Pakiet 2: Social Media Pack
  if (isSocialMedia) {
    packages.push({
      id: 'social_pack',
      name: language === 'pl' ? 'Social Media Pack' : 'Social Media Pack',
      description:
        language === 'pl'
          ? '10x krótkie filmy (15-60s) zoptymalizowane pod social media.'
          : '10x short videos (15-60s) optimized for social media.',
      duration: '15-60s x10',
      price: 8000,
      currency: 'PLN',
      matchScore: 90,
      reasoning:
        language === 'pl'
          ? 'Idealny dla platform społecznościowych. Duża ilość contentu w rozsądnej cenie.'
          : 'Perfect for social media platforms. High volume of content at reasonable price.',
      includedTasks: ['concept', 'shooting', 'editing', 'formats'],
    });
  }

  // Pakiet 3: Premium Promo
  if (isQualityFocused && budgetValue >= 15000) {
    packages.push({
      id: 'premium_promo',
      name: language === 'pl' ? 'Premium Promo' : 'Premium Promo',
      description:
        language === 'pl'
          ? 'High-end film promocyjny z profesjonalnym ekipą i postprodukcją.'
          : 'High-end promotional video with professional crew and post-production.',
      duration: '2:00',
      price: 25000,
      currency: 'PLN',
      matchScore: 75,
      reasoning:
        language === 'pl'
          ? 'Wysoka jakość produkcji odpowiada Twoim wymaganiom.'
          : 'High production quality matches your requirements.',
      includedTasks: [
        'script',
        'storyboard',
        'shooting_day',
        'editing',
        'color_grading',
        'sound_design',
      ],
    });
  }

  // Pakiet 4: Quick Promo (dla małych budżetów)
  if (budgetValue < 10000 && quickBrief.deadline === 'asap') {
    packages.push({
      id: 'quick_promo',
      name: language === 'pl' ? 'Quick Promo' : 'Quick Promo',
      description:
        language === 'pl'
          ? 'Szybki film promocyjny z materiałów stockowych i grafiki.'
          : 'Quick promotional video with stock footage and graphics.',
      duration: '0:45',
      price: 4500,
      currency: 'PLN',
      matchScore: 70,
      reasoning:
        language === 'pl'
          ? 'Szybka realizacja w ramach budżetu.'
          : 'Fast delivery within budget.',
      includedTasks: ['script', 'stock_footage', 'editing', 'music'],
    });
  }

  // Sortuj według match score
  return packages.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
}
