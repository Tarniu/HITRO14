/**
 * AUTO-QUOTE TYPES
 * 
 * Types for automatic quote generation
 */

// ============================================================================
// QUOTE DRAFT
// ============================================================================

export interface QuoteDraft {
  id: string;
  intentId: string;  // Links to EstimationIntent
  
  // Variant type
  variant: 'A' | 'B' | 'C';
  variantLabel: string;  // "Budget", "Recommended", "Premium"
  variantDescription: {
    pl: string;
    en: string;
  };
  
  // Pricing
  lineItems: QuoteLineItem[];
  subtotal: number;
  discounts: QuoteDiscount[];
  totalPrice: number;
  priceRange?: { min: number; max: number };  // If uncertainty exists
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Time estimate
  timeEstimate: {
    min: number;
    likely: number;
    max: number;
  };
  deliveryDays: number;
  
  // Assumptions
  assumptions: QuoteAssumption[];
  costDrivers: CostDriver[];
  
  // Confidence
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  confidenceScore: number;
  
  // Flags
  isRecommended: boolean;
  requiresPMApproval: boolean;
  
  // Meta
  createdAt: string;
  expiresAt: string;
}

export interface QuoteLineItem {
  id: string;
  category: 'labor' | 'logistics' | 'addon' | 'equipment' | 'rush' | 'discount';
  label: {
    pl: string;
    en: string;
  };
  description?: {
    pl: string;
    en: string;
  };
  
  // Calculation details
  unitType: 'person' | 'hour' | 'day' | 'km' | 'flat' | 'percent';
  quantity: number;
  unitPrice: number;
  
  // Multipliers applied
  multipliers?: {
    type: string;
    value: number;
    reason: string;
  }[];
  
  // Final
  totalPrice: number;
  
  // Optional range
  priceRange?: { min: number; max: number };
  
  // Transparency
  showToClient: boolean;
  breakdown?: string;  // Human-readable calculation
}

export interface QuoteDiscount {
  id: string;
  type: 'volume' | 'loyalty' | 'promo' | 'bundle';
  label: {
    pl: string;
    en: string;
  };
  amount: number;
  isPercentage: boolean;
}

export interface QuoteAssumption {
  key: string;
  value: string;
  label: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  isCritical: boolean;  // If false, quote may change
}

export interface CostDriver {
  id: string;
  type: 'rush' | 'weekend' | 'night' | 'travel' | 'extra_location' | 'special_equipment' | 'overtime';
  label: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  impact: {
    amount: number;
    isRange: boolean;
    rangeMin?: number;
    rangeMax?: number;
  };
  canAvoid: boolean;
  avoidSuggestion?: {
    pl: string;
    en: string;
  };
}

// ============================================================================
// AUTO-QUOTE SESSION
// ============================================================================

export interface AutoQuoteSession {
  id: string;
  
  // Client input
  clientId?: string;
  brandId?: string;
  projectName: string;
  
  // Estimation link
  estimationIntentId: string;
  
  // Generated drafts
  drafts: QuoteDraft[];
  recommendedDraftId: string;
  
  // Questions
  pendingQuestions: SmartQuestion[];
  answeredQuestions: AnsweredQuestion[];
  
  // Status
  status: 'draft' | 'pending_approval' | 'approved' | 'sent' | 'expired';
  
  // Approval
  approvedByPMId?: string;
  approvedAt?: string;
  
  // Meta
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface SmartQuestion {
  id: string;
  questionKey: string;
  questionText: {
    pl: string;
    en: string;
  };
  answerType: 'single_choice' | 'multi_choice' | 'time' | 'number' | 'text' | 'date';
  options?: QuestionOption[];
  impactScore: number;  // 0-100
  affectsField: string;
  isRequired: boolean;
  
  // Impact preview
  priceImpact?: {
    description: string;
    direction: 'increase' | 'decrease' | 'both';
  };
}

export interface QuestionOption {
  value: string;
  label: {
    pl: string;
    en: string;
  };
  priceModifier?: number;  // Optional price preview
}

export interface AnsweredQuestion {
  questionId: string;
  questionKey: string;
  answer: string | string[] | number;
  answeredAt: string;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreateAutoQuoteDto {
  // Client info
  clientId?: string;
  brandId?: string;
  projectName: string;
  
  // Job details (used to create EstimationIntent)
  jobType: string;
  participantCount: number;
  segmentTypes: string[];
  
  // Location
  locationType?: 'studio' | 'client_location' | 'outdoor' | 'tbd';
  travelDistanceKm?: number;
  
  // Schedule
  preferredDate?: string;
  isRush?: boolean;
  isWeekend?: boolean;
  
  // Add-ons
  addOns?: string[];
}

export interface AnswerQuestionDto {
  questionId: string;
  answer: string | string[] | number;
}

export interface ApproveQuoteDto {
  draftId: string;
  pmId: string;
  notes?: string;
}

export interface AutoQuoteResponseDto {
  sessionId: string;
  status: AutoQuoteSession['status'];
  
  // Drafts
  drafts: QuoteDraftSummary[];
  recommendedDraftId: string;
  
  // Questions
  pendingQuestions: SmartQuestion[];
  answeredQuestions: AnsweredQuestion[];
  
  // Confidence
  overallConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  
  // Meta
  canSendToClient: boolean;
  requiresMoreInfo: boolean;
}

export interface QuoteDraftSummary {
  id: string;
  variant: 'A' | 'B' | 'C';
  variantLabel: string;
  
  // Quick summary
  totalPrice: number;
  priceRange?: { min: number; max: number };
  deliveryDays: number;
  
  // Confidence
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  isRecommended: boolean;
  
  // Key differentiators
  highlights: string[];
}

// ============================================================================
// RATE CARD (stored in DB)
// ============================================================================

export interface RateCard {
  id: string;
  version: number;
  effectiveFrom: string;
  effectiveUntil?: string;
  
  // Base rates by job type
  baseRates: {
    [jobType: string]: {
      perPerson: number;
      perHour: number;
      perDay: number;
      currency: 'PLN' | 'USD' | 'EUR';
    };
  };
  
  // Multipliers
  multipliers: {
    rush: { level1: number; level2: number; level3: number };
    weekend: number;
    night: number;
    holiday: number;
  };
  
  // Travel
  travelRates: {
    perKm: number;
    perHour: number;
    dailyAllowance: number;
    overnightAllowance: number;
  };
  
  // Add-on prices
  addOnPrices: {
    [addOnKey: string]: {
      price: number;
      isPerPerson: boolean;
      description: string;
    };
  };
  
  // Meta
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

// ============================================================================
// COST DRIVER DETECTION
// ============================================================================

export interface DetectedCostDriver {
  type: CostDriver['type'];
  source: string;  // What triggered it
  amount: number;
  canBeAvoided: boolean;
  avoidanceAction?: string;
}
