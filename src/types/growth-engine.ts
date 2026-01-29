/**
 * HITRO Concierge Growth Engine
 * 
 * Context-aware upsell/cross-sell/down-sell system:
 * - Smart offer recommendations
 * - No spam (max 1 banner per screen)
 * - Concierge tone (no "premium badge")
 * - Auto-suppression after "Not now"
 * - Schedule → Payment → Calendar flow
 * - Paid reschedule (locked duration)
 * - No-show recovery
 */

/**
 * Offer Type
 */
export type OfferType = 
  | 'UPSELL'                        // Higher-tier service
  | 'CROSS_SELL'                    // Complementary service
  | 'DOWN_SELL';                    // Accessible alternative

/**
 * Offer Scope
 */
export type OfferScope = 
  | 'BRAND'
  | 'PROJECT'
  | 'REVIEW'
  | 'PAYMENTS'
  | 'TALENT'
  | 'GLOBAL';

/**
 * Pricing Model
 */
export type PricingModel = 
  | 'FIXED'                         // Single price
  | 'TIERED'                        // Multiple tiers (30/60/120 min)
  | 'QUOTE_REQUIRED';               // Custom pricing

/**
 * Offer State
 */
export type OfferState = 
  | 'SUGGESTED'                     // Shown to user
  | 'VIEWED'                        // User saw it
  | 'CLICKED'                       // User clicked CTA
  | 'SCHEDULED'                     // Time slot selected
  | 'PAID'                          // Payment completed
  | 'FULFILLED'                     // Service delivered
  | 'EXPIRED'                       // Offer expired
  | 'DISMISSED';                    // User clicked "Not now"

/**
 * Pricing Tier
 */
export interface PricingTier {
  id: string;
  duration: number;                 // Minutes
  durationLabel: string;            // "30 min", "60 min", "2h"
  price: number;
  currency: 'PLN' | 'USD' | 'EUR';
  recommended?: boolean;
  savings?: string;                 // e.g., "Save 20%"
  includes: string[];
  excludes?: string[];
}

/**
 * Offer Catalog Item
 */
export interface OfferCatalogItem {
  id: string;
  
  // Basic info
  name: string;                     // "Brand Consultation 90 min"
  slug: string;
  shortDescription: string;
  longDescription: string;
  
  // Type & scope
  type: OfferType;
  scope: OfferScope;
  
  // Pricing
  pricingModel: PricingModel;
  tiers?: PricingTier[];            // If tiered
  fixedPrice?: number;              // If fixed
  currency?: 'PLN' | 'USD' | 'EUR';
  
  // What's included
  includes: string[];
  excludes?: string[];
  
  // Logistics
  leadTime: {
    min: number;                    // Hours
    max: number;
    typical: number;
    urgent?: boolean;               // Rush available?
  };
  
  // Prerequisites
  prerequisites?: Array<{
    type: 'BRAND_DIRECTORY' | 'OUTCOME_PLAN' | 'BRIEF' | 'PROJECT_ACTIVE' | 'PAYMENT_METHOD';
    required: boolean;
    fallback?: string;              // What to do if missing
  }>;
  
  // Eligibility rules
  eligibilityRules: {
    minProjectValue?: number;
    requiresActiveProject?: boolean;
    brandRequired?: boolean;
    clientTypeAllowed?: string[];
    talentLevelRequired?: string;
    excludeIfAlreadyHas?: string[]; // e.g., ["brand_consultation_scheduled"]
  };
  
  // Suppression rules
  suppressionRules: {
    suppressAfterDismiss: number;   // Days
    suppressIfScheduled: boolean;
    suppressIfPaid: boolean;
    maxShowsPerWeek: number;
  };
  
  // Fulfillment
  fulfillmentFlowId: string;        // Which flow to trigger
  
  // Tone & copy guidelines
  toneGuidelines: {
    style: 'CONCIERGE' | 'URGENT' | 'HELPFUL' | 'EDUCATIONAL';
    avoid: string[];                // e.g., ["premium", "exclusive"]
    emphasize: string[];            // e.g., ["value", "time-saving"]
  };
  
  // Copy template
  copyTemplate: {
    what: string;                   // "We can refine your brief in 60 minutes..."
    why: string;                    // "...so the film delivers on KPIs without revision rounds."
    when: string;                   // "Next available: Tomorrow 11:00 AM"
    ctaPrimary: string;
    ctaSecondary?: string;
  };
  
  // Metadata
  category: string;
  tags: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Offer Instance
 */
export interface OfferInstance {
  id: string;
  
  // Offer
  offerId: string;
  offerName: string;
  
  // Scope
  scopeType: OfferScope;
  scopeId: string;
  scopeName: string;
  
  // State
  state: OfferState;
  
  // Selected tier (if tiered)
  selectedTierId?: string;
  lockedTier?: string;              // If paid, tier is locked
  
  // Pricing
  finalPrice?: number;
  currency?: 'PLN' | 'USD' | 'EUR';
  
  // Schedule
  scheduledAt?: string;
  scheduledSlot?: {
    date: string;
    time: string;
    timezone: string;
    duration: number;
  };
  
  // Assignment
  assignedTo?: string;              // Talent/PM ID
  assignedToName?: string;
  
  // Payment
  paymentId?: string;
  paidAt?: string;
  
  // Fulfillment
  fulfilledAt?: string;
  fulfillmentNotes?: string;
  
  // Completion
  completionStatus?: 'COMPLETED' | 'CLIENT_NO_SHOW' | 'TALENT_NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';
  
  // Owner
  owner: 'SYSTEM' | 'PM' | 'ADMIN' | 'CLIENT';
  
  // Next action
  nextAction?: {
    title: string;
    description: string;
    ctaLabel: string;
    urgent: boolean;
  };
  
  // Suppression
  dismissedAt?: string;
  suppressedUntil?: string;
  
  // Activity
  viewedAt?: string;
  clickedAt?: string;
  
  // Dates
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

/**
 * Offer Score (for recommendations)
 */
export interface OfferScore {
  offerId: string;
  
  // Score components
  impactOnDelivery: number;         // 0-100
  clientPainMatch: number;          // 0-100
  timeCriticality: number;          // 0-100
  revenuePotential: number;         // 0-100
  
  // Final score
  totalScore: number;               // Weighted average
  
  // Reasoning
  reasoning: string;
  
  calculatedAt: string;
}

/**
 * Offer Trigger Context
 */
export interface OfferTriggerContext {
  // Location
  page: 'BRAND_OVERVIEW' | 'PROJECT_BRIEF' | 'PROJECT_REVIEW' | 'PAYMENTS' | 'OUTCOME_PLAN' | 'DASHBOARD';
  
  // Detected issues
  issues: Array<{
    type: 'BRIEF_EMPTY' | 'BRIEF_POOR' | 'NO_OUTCOME_PLAN' | 'TOO_MANY_REVISIONS' | 'PAYMENT_PENDING' | 'NO_KPI' | 'AT_RISK';
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
  }>;
  
  // Project state
  projectState?: {
    isAtRisk: boolean;
    daysUntilDeadline: number;
    revisionsUsed: number;
    revisionsIncluded: number;
  };
  
  // Brand state
  brandState?: {
    hasDirectory: boolean;
    hasBrandbook: boolean;
    dataCompleteness: number;       // 0-100
  };
  
  // Client context
  clientContext: {
    hasActiveProjects: number;
    totalSpent: number;
    memberSince: string;
    hasPaymentMethod: boolean;
  };
}

/**
 * Offer Recommendation
 */
export interface OfferRecommendation {
  offer: OfferCatalogItem;
  instance: OfferInstance;
  score: OfferScore;
  
  // Presentation
  displayAs: 'BANNER' | 'CARD' | 'SIDEBAR' | 'MODAL';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  
  // Copy (personalized)
  personalizedCopy: {
    headline: string;
    what: string;
    why: string;
    when: string;
    ctaPrimary: string;
    ctaSecondary?: string;
  };
  
  // Suppression
  canDismiss: boolean;
  dismissLabel: string;             // "Not now", "Maybe later"
  
  recommendedAt: string;
}

/**
 * Schedule Offer Flow Data
 */
export interface ScheduleOfferFlowData {
  offerId: string;
  instanceId: string;
  
  // Step 1: Duration (if not paid)
  availableTiers: PricingTier[];
  selectedTierId?: string;
  isPaid: boolean;                  // If true, skip tier selection
  
  // Step 2: Time slot
  availableSlots: Array<{
    date: string;
    time: string;
    timezone: string;
    available: boolean;
    assignedTo?: string;
    assignedToName?: string;
  }>;
  selectedSlot?: {
    date: string;
    time: string;
    timezone: string;
  };
  
  // Step 3: Confirmation
  summary: {
    serviceName: string;
    duration: number;
    slot: string;
    assignedTo: string;
    price: number;
    currency: string;
    includes: string[];
  };
  
  // Step 4: Payment (if required)
  requiresPayment: boolean;
  paymentMethods: Array<{
    id: string;
    type: 'CARD' | 'TRANSFER' | 'INVOICE';
    label: string;
  }>;
}

/**
 * Paid Reschedule Data
 */
export interface PaidRescheduleData {
  instanceId: string;
  
  // Locked tier
  lockedTier: PricingTier;
  paidAt: string;
  paidAmount: number;
  
  // Current schedule
  currentSchedule: {
    date: string;
    time: string;
    timezone: string;
  };
  
  // Available new slots
  availableSlots: Array<{
    date: string;
    time: string;
    timezone: string;
    available: boolean;
  }>;
  
  // Message
  message: string;                  // "This consultation is already paid (60 min / 500 PLN)"
  
  rescheduleReason?: string;
  rescheduleCount: number;          // How many times rescheduled
}

/**
 * No-Show Recovery
 */
export interface NoShowRecovery {
  instanceId: string;
  
  // No-show details
  noShowType: 'CLIENT' | 'TALENT';
  scheduledAt: string;
  
  // Recovery options
  options: Array<{
    type: 'RESCHEDULE_SAME_TALENT' | 'RESCHEDULE_NEW_TALENT' | 'REFUND' | 'CALL_BACK';
    label: string;
    description: string;
    available: boolean;
    priority: boolean;
  }>;
  
  // Locked tier (already paid)
  lockedTier?: PricingTier;
  
  // Message
  clientMessage: string;
  pmMessage?: string;
  
  // Next slots (priority)
  prioritySlots?: Array<{
    date: string;
    time: string;
    label: string;                  // "Next available" or "Urgent callback"
  }>;
}

/**
 * Talent Participation Confirmation
 */
export interface TalentParticipationConfirmation {
  instanceId: string;
  
  // Consultation details
  consultationName: string;
  clientName: string;
  scheduledAt: string;
  duration: number;
  
  // Warning
  warnings: string[];
  
  // Checkbox
  requiresCheckbox: boolean;
  checkboxText: string;
  
  // Actions
  confirmLabel: string;
  declineLabel: string;
  
  // Consequences
  declineConsequences: string;
}

/**
 * Offer Suppression Record
 */
export interface OfferSuppressionRecord {
  offerId: string;
  scopeId: string;
  
  reason: 'DISMISSED' | 'SCHEDULED' | 'PAID' | 'FULFILLED' | 'MAX_SHOWS_REACHED';
  suppressedAt: string;
  suppressedUntil: string;
  
  canOverride: boolean;
  overrideConditions?: string[];    // e.g., "AT_RISK", "PAYMENT_OVERDUE"
}

/**
 * Offer Audit Event
 */
export interface OfferAuditEvent {
  id: string;
  
  instanceId: string;
  offerId: string;
  
  eventType: 
    | 'SUGGESTED'
    | 'VIEWED'
    | 'CLICKED'
    | 'DISMISSED'
    | 'SCHEDULED'
    | 'PAID'
    | 'FULFILLED'
    | 'RESCHEDULED'
    | 'NO_SHOW'
    | 'CANCELLED';
  
  actor: {
    id: string;
    name: string;
    type: 'CLIENT' | 'PM' | 'TALENT' | 'ADMIN' | 'SYSTEM';
  };
  
  metadata?: any;
  
  timestamp: string;
}

/**
 * Client Offer Dashboard
 */
export interface ClientOfferDashboard {
  // Active offers
  activeOffers: OfferRecommendation[];
  
  // Scheduled services
  scheduledServices: Array<{
    instanceId: string;
    serviceName: string;
    scheduledAt: string;
    duration: number;
    assignedTo: string;
    canReschedule: boolean;
    isPaid: boolean;
  }>;
  
  // Completed services
  completedServices: Array<{
    instanceId: string;
    serviceName: string;
    completedAt: string;
    followUpAvailable: boolean;
  }>;
  
  // Suppressed offers count
  suppressedOffersCount: number;
  
  lastUpdated: string;
}

/**
 * PM Offer Dashboard
 */
export interface PMOfferDashboard {
  // All instances
  allInstances: OfferInstance[];
  
  // By state
  byState: {
    suggested: number;
    scheduled: number;
    paid: number;
    fulfilled: number;
  };
  
  // Revenue
  revenue: {
    thisMonth: number;
    potential: number;               // Suggested but not yet purchased
  };
  
  // No-shows
  noShows: {
    client: number;
    talent: number;
  };
  
  // Top performing offers
  topOffers: Array<{
    offerId: string;
    offerName: string;
    conversionRate: number;
    revenue: number;
  }>;
  
  lastUpdated: string;
}
