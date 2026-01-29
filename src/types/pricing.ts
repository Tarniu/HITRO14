/**
 * HITRO Talent Rates & Dynamic Pricing Engine
 * 
 * Uber-like dynamic pricing, but fair and transparent:
 * - Dual pricing: Talent Pay vs Client Price
 * - Dynamic multipliers: difficulty, urgency, confidence, reliability
 * - Bonuses instead of penalties
 * - Holdback for quality assurance
 * - Full margin transparency (controlled by role)
 */

export type TaskType = 'PRODUCTION' | 'EXPLORATION';

export type UrgencyLevel = 'NORMAL' | 'RUSH' | 'SUPER_RUSH';

export type ConfidenceLevel = 50 | 70 | 90;

export type ExperienceLevel = 1 | 2 | 3 | 4 | 5;

export type MarginTier = 'STANDARD' | 'PREMIUM';

/**
 * Role-based Rate Card
 */
export interface RoleRateCard {
  role: string;
  baseRatePerHour: number;     // PLN/h
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Experience level multipliers
  levelMultipliers: {
    L1: number;                 // Junior: 0.80
    L2: number;                 // Mid-Junior: 0.90
    L3: number;                 // Mid: 1.00
    L4: number;                 // Senior: 1.20
    L5: number;                 // Expert: 1.45
  };
  
  // Special rates
  mentorRate?: number;          // Usually baseRate * 1.5
  mentorMinDuration?: number;   // Minutes (usually 30)
  
  // Metadata
  lastUpdated: string;
  updatedBy?: string;
}

/**
 * System-wide Pricing Multipliers
 */
export interface PricingMultipliers {
  // Difficulty (1-5)
  difficulty: {
    D1: number;                 // 0.95
    D2: number;                 // 1.00
    D3: number;                 // 1.10
    D4: number;                 // 1.25
    D5: number;                 // 1.45
  };
  
  // Urgency
  urgency: {
    NORMAL: number;             // 1.00
    RUSH: number;               // 1.35
    SUPER_RUSH: number;         // 1.60
  };
  
  // Confidence/Risk
  confidence: {
    C90: number;                // 1.00
    C70: number;                // 1.08
    C50: number;                // 1.18
  };
  
  // Reliability adjustment (motivation, not punishment)
  reliability: {
    excellent: {                // 90-100
      min: number;
      max: number;
      multiplier: number;       // 1.05
    };
    good: {                     // 75-89
      min: number;
      max: number;
      multiplier: number;       // 1.00
    };
    fair: {                     // 60-74
      min: number;
      max: number;
      multiplier: number;       // 0.97
    };
    concerning: {               // <60
      min: number;
      max: number;
      multiplier: number;       // 0.93
    };
  };
}

/**
 * HITRO Margin & Overhead Settings
 */
export interface MarginSettings {
  // Base margin by tier
  margins: {
    STANDARD: number;           // 0.35 (35%)
    PREMIUM: number;            // 0.55 (55%)
  };
  
  // PM/Coordination overhead
  pmOverhead: {
    percentage: number;         // 0.08 (8%)
    minimum: number;            // 300 PLN per project
  };
  
  // Risk buffer (transparent)
  riskBuffer: {
    NORMAL: number;             // 0.00
    RUSH: number;               // 0.08
    SUPER_RUSH: number;         // 0.15
    LOW_CONFIDENCE: number;     // 0.06 (confidence 50%)
    MULTI_ROLE: number;         // 0.05 (5+ roles)
  };
}

/**
 * Talent Pay Calculation
 */
export interface TalentPayCalculation {
  talentId: string;
  talentName: string;
  taskId: string;
  taskName: string;
  
  // Base
  role: string;
  experienceLevel: ExperienceLevel;
  baseRatePerHour: number;
  levelMultiplier: number;
  talentBaseRate: number;       // baseRate * levelMultiplier
  
  // Task attributes
  taskType: TaskType;
  estimatedHours?: number;      // For PRODUCTION
  timeboxHours?: number;        // For EXPLORATION
  difficulty: number;           // 1-5
  urgency: UrgencyLevel;
  confidence: ConfidenceLevel;
  
  // Multipliers applied
  difficultyMultiplier: number;
  urgencyMultiplier: number;
  confidenceMultiplier: number;
  reliabilityScore: number;     // 0-100
  reliabilityMultiplier: number;
  
  // Final talent pay rate
  talentPayRate: number;        // talentBaseRate * all multipliers
  
  // Total pay
  basePay: number;              // talentPayRate * hours
  fixedTaskBonus?: number;      // Optional bonus for specific deliverable
  totalPay: number;             // basePay + fixedTaskBonus
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Metadata
  calculatedAt: string;
}

/**
 * Client Price Calculation
 */
export interface ClientPriceCalculation {
  orderId: string;
  orderName: string;
  
  // Talent costs (aggregate)
  talentCosts: TalentPayCalculation[];
  totalTalentPay: number;
  
  // PM Overhead
  pmOverhead: number;
  pmOverheadPercentage: number;
  pmOverheadMinimum: number;
  
  // HITRO Margin
  marginTier: MarginTier;
  marginPercentage: number;
  marginAmount: number;
  
  // Risk Buffer
  riskBufferReasons: Array<{
    reason: 'RUSH' | 'SUPER_RUSH' | 'LOW_CONFIDENCE' | 'MULTI_ROLE';
    percentage: number;
  }>;
  totalRiskBufferPercentage: number;
  riskBufferAmount: number;
  
  // Final client price
  subtotal: number;             // totalTalentPay + pmOverhead
  marginApplied: number;        // subtotal * margin
  riskBufferApplied: number;    // (subtotal + margin) * riskBuffer
  clientPrice: number;          // Final total
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Breakdown for transparency
  breakdown: {
    label: string;
    amount: number;
    percentage?: number;
  }[];
  
  // Metadata
  calculatedAt: string;
  lockedAt?: string;            // When quote was locked
  lockedBy?: string;
}

/**
 * Bonuses
 */
export type BonusType = 
  | 'ON_TIME'           // +5% for on-time, no AT RISK
  | 'QUALITY'           // +7% for ≤1 revision
  | 'OVERDELIVERY'      // +3% or fixed 150/300/600 PLN
  | 'MENTOR'            // +10% if resolved AT RISK
  | 'EARLY_DELIVERY';   // Custom % for early delivery

export interface Bonus {
  id: string;
  type: BonusType;
  amount: number;
  percentage?: number;
  reason: string;
  earnedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  paidAt?: string;
}

export interface OverdeliveryProposal {
  id: string;
  taskId: string;
  talentId: string;
  
  proposal: string;
  expectedValue: string;
  requestedBonus: number | 'PERCENTAGE';
  
  status: 'PENDING' | 'APPROVED' | 'DENIED';
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  
  submittedAt: string;
}

/**
 * Holdback (10% for quality assurance)
 */
export interface Holdback {
  id: string;
  talentId: string;
  orderId: string;
  
  totalEarnings: number;
  holdbackPercentage: number;   // Usually 0.10 (10%)
  holdbackAmount: number;
  
  status: 'HELD' | 'RELEASED' | 'PARTIALLY_RELEASED';
  
  releaseCondition: 'CLIENT_APPROVED' | 'AUTO_APPROVE_7_DAYS' | 'MANUAL_RELEASE';
  releaseDate?: string;
  releasedAmount?: number;
  
  createdAt: string;
  releasedAt?: string;
}

/**
 * Change Order Impact on Pricing
 */
export interface ChangeOrderPricing {
  changeOrderId: string;
  orderId: string;
  
  // New scope
  additionalTasks: TalentPayCalculation[];
  additionalTalentPay: number;
  
  // Additional overhead
  additionalPMOverhead: number;
  
  // Margin on change
  marginPercentage: number;
  marginAmount: number;
  
  // Risk buffer (if change is urgent)
  riskBufferPercentage: number;
  riskBufferAmount: number;
  
  // Total change order price
  changeOrderTotal: number;
  
  // Updated project totals
  newProjectTotal: number;
  deltaFromOriginal: number;
  deltaPercentage: number;
  
  // Approval
  requiresClientApproval: boolean;
  approvalDeadline?: string;    // Auto-accept timer
  approvedAt?: string;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  calculatedAt: string;
}

/**
 * Talent Earnings Summary
 */
export interface TalentEarnings {
  talentId: string;
  talentName: string;
  orderId: string;
  orderName: string;
  
  // Base earnings
  tasks: Array<{
    taskId: string;
    taskName: string;
    basePay: number;
    hours: number;
    rate: number;
  }>;
  totalBasePay: number;
  
  // Bonuses
  bonuses: Bonus[];
  totalBonuses: number;
  
  // Holdback
  holdback?: Holdback;
  
  // Final
  totalEarnings: number;
  amountAvailable: number;      // totalEarnings - holdback
  amountPaid: number;
  amountPending: number;
  
  // How to increase rate
  suggestions?: Array<{
    type: 'IMPROVE_RELIABILITY' | 'REDUCE_REWORK' | 'LEVEL_UP' | 'QUALITY_BONUS';
    currentValue: number;
    targetValue: number;
    potentialIncrease: number;  // PLN or %
    description: string;
  }>;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Metadata
  periodStart?: string;
  periodEnd?: string;
  lastUpdated: string;
}

/**
 * Quote Builder State (for PM)
 */
export interface QuoteBuilderState {
  orderId: string;
  orderName: string;
  
  // Client budget (if provided)
  clientBudget?: number;
  clientBudgetCurrency?: 'PLN' | 'USD' | 'EUR';
  
  // Tasks and talent assignments
  tasks: Array<{
    taskId: string;
    taskName: string;
    taskType: TaskType;
    difficulty: number;
    urgency: UrgencyLevel;
    confidence: ConfidenceLevel;
    estimatedHours?: number;
    timeboxHours?: number;
    
    // Assigned talent
    assignedTalentId?: string;
    assignedTalentName?: string;
    talentPayCalculation?: TalentPayCalculation;
    
    // Warnings
    warnings: Array<{
      type: 'SKILL_MISMATCH' | 'LOW_CONFIDENCE' | 'OVER_BUDGET' | 'NO_TALENT_AVAILABLE';
      severity: 'INFO' | 'WARNING' | 'ERROR';
      message: string;
      suggestedAction?: string;
    }>;
  }>;
  
  // Pricing
  marginTier: MarginTier;
  clientPriceCalculation?: ClientPriceCalculation;
  
  // State
  status: 'DRAFT' | 'CALCULATING' | 'READY' | 'LOCKED' | 'SENT_TO_CLIENT';
  
  // Actions available
  canLock: boolean;
  canSend: boolean;
  budgetStatus?: 'UNDER' | 'ON_TARGET' | 'OVER';
  budgetDelta?: number;
  
  // Metadata
  createdAt: string;
  lastUpdated: string;
  lockedAt?: string;
  sentAt?: string;
}

/**
 * Automatic Pricing Rules
 */
export interface AutoPricingRule {
  id: string;
  name: string;
  condition: 
    | 'CLIENT_PRICE_OVER_BUDGET'
    | 'TALENT_SHORTAGE'
    | 'LOW_CONFIDENCE_HIGH_DIFFICULTY'
    | 'MULTI_AT_RISK';
  
  action: 
    | 'SUGGEST_DOWN_SELL'
    | 'INCREASE_URGENCY_MULT'
    | 'SUGGEST_EXPLORATION_SPIKE'
    | 'ALERT_PM';
  
  params?: {
    threshold?: number;
    multiplier?: number;
    message?: string;
  };
  
  enabled: boolean;
  priority: number;
}

/**
 * Down-Sell Suggestions (when over budget)
 */
export interface DownSellSuggestion {
  type: 'REDUCE_VARIANTS' | 'REDUCE_SCOPE' | 'REDUCE_ROLES' | 'REDUCE_QUALITY';
  description: string;
  estimatedSavings: number;
  impact: string;
  recommendation: 'LOW' | 'MEDIUM' | 'HIGH';
}

/**
 * Quote Transparency Settings (role-based)
 */
export interface QuoteTransparencySettings {
  // What client sees
  client: {
    showTotalPrice: boolean;
    showBreakdownByCategory: boolean;    // e.g., "Production", "Post", etc.
    showTalentNames: boolean;
    showIndividualRates: boolean;        // Usually false
    showMargin: boolean;                 // Usually false
    showPMOverhead: boolean;             // Usually as "Project Management"
    showRiskBuffer: boolean;             // Usually as "Contingency"
  };
  
  // What talent sees
  talent: {
    showOwnRate: boolean;
    showOwnBonuses: boolean;
    showHoldback: boolean;
    showProjectTotal: boolean;           // Usually false
    showClientPrice: boolean;            // Usually false
    showSuggestions: boolean;            // How to increase rate
  };
  
  // What PM sees
  pm: {
    showAll: boolean;                    // Full transparency
  };
  
  // What admin sees
  admin: {
    showAll: boolean;                    // Full transparency
  };
}

/**
 * Rate Increase Path (for talent motivation)
 */
export interface RateIncreasePath {
  talentId: string;
  currentRate: number;
  currentLevel: ExperienceLevel;
  currentReliability: number;
  
  // Pathways to increase
  pathways: Array<{
    type: 'RELIABILITY' | 'LEVEL_UP' | 'QUALITY' | 'SPECIALIZATION';
    currentValue: number;
    targetValue: number;
    potentialIncrease: number;    // PLN/h or %
    timeframe: string;            // "2-3 months", "Next 10 projects"
    steps: string[];
  }>;
  
  // Next milestone
  nextMilestone?: {
    description: string;
    increase: number;
    deadline?: string;
  };
}

/**
 * Order Pricing Breakdown (with Rush Premium)
 */
export interface OrderPricingBreakdown {
  orderId: string;
  calculatedAt: string;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Base pricing
  baseTalentPay: number; // Sum of all talent base rates
  baseClientPrice: number; // Before rush, PM overhead, margin
  
  // Rush premium (NEW - system-calculated)
  rushPremium?: {
    isRush: boolean;
    orderDeadlineHours: number; // Hours until deadline
    urgencyLevel: 'NORMAL' | 'RUSH' | 'HIGH_RUSH' | 'ULTRA_RUSH';
    
    // Client side
    clientRushMultiplier: number; // e.g., 1.4 (40% premium)
    clientRushAmount: number; // Absolute amount in currency
    
    // Talent side
    talentRushMultiplier: number; // e.g., 1.35 (35% premium)
    talentRushAmount: number; // Absolute amount in currency
    
    // Reason
    reason: string; // "High Rush (<24h) - talent prefers 48h+ notice"
  };
  
  // PM Overhead
  pmOverhead: {
    percentage: number;
    amount: number;
    minimum: number;
  };
  
  // HITRO Margin
  margin: {
    tier: MarginTier;
    percentage: number;
    amount: number;
  };
  
  // Risk Buffer
  riskBuffer?: {
    reasons: Array<{
      type: 'RUSH' | 'SUPER_RUSH' | 'LOW_CONFIDENCE' | 'MULTI_ROLE';
      percentage: number;
    }>;
    totalPercentage: number;
    amount: number;
  };
  
  // Final totals
  totals: {
    // Talent receives
    talentPayBeforeRush: number;
    talentRushPremium: number;
    talentPayTotal: number; // Including rush premium
    
    // Client pays
    clientPriceBeforeRush: number;
    clientRushPremium: number;
    pmOverhead: number;
    margin: number;
    riskBuffer: number;
    clientPriceTotal: number; // Final price
  };
  
  // Transparency (for display)
  breakdown: Array<{
    label: string; // e.g., "Base Rate", "Rush Premium", "PM Overhead"
    amount: number;
    percentage?: number;
    description?: string;
  }>;
}

/**
 * Talent Rush Preference (stored in profile)
 */
export interface TalentRushPreference {
  talentId: string;
  
  // Minimum notice preference
  minimumNoticeHours: 12 | 24 | 48 | null; // null = no preference (accepts all)
  
  // Availability
  acceptsRushOrders: boolean; // Can accept rush at all
  maxRushOrdersPerWeek?: number; // Optional limit
  
  // Metadata
  updatedAt: string;
  notes?: string; // Internal notes
}

