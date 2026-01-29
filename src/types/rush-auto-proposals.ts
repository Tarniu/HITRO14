/**
 * HITRO Rush Auto-Proposals System
 * 
 * "System proponuje terminy zamiast straszyć"
 * 
 * Core philosophy:
 * - Zero straszenia, tylko rozwiązania
 * - 2-3 konkretne propozycje (zawsze z datami)
 * - Jedna decyzja naraz
 * - Automatyczne aktualizacje po wyborze
 * - PM verification (soft gate, nie blokuje)
 */

/**
 * Rush Severity Level
 */
export type RushSeverity = 
  | 'GREEN'                         // OK, realistic
  | 'AMBER'                         // Tight but possible
  | 'RED';                          // Unrealistic without changes

/**
 * Rush Severity Assessment
 */
export interface RushSeverityAssessment {
  projectId: string;
  
  // Assessment
  severity: RushSeverity;
  confidence: number;               // 0-100 (50/70/90)
  
  // Input data
  requestedDeadline: string;
  requestedStartDate?: string;
  packageType: string;
  
  // Analysis
  analysis: {
    totalDaysNeeded: number;        // Realistic minimum
    totalDaysAvailable: number;     // Client's requested timeline
    gapDays: number;                // Negative = too tight
    
    // Breakdown
    briefingDays: number;
    preProductionDays: number;
    shootingDays: number;
    editingDays: number;
    feedbackRounds: number;
    feedbackDaysPerRound: number;
    bufferDays: number;
  };
  
  // Blockers
  blockers: Array<{
    type: 
      | 'PAST_DEADLINE'             // Already passed
      | 'IMPOSSIBLE_TIMELINE'       // Physically impossible
      | 'NO_TALENT_AVAILABLE'       // No one available in window
      | 'MISSING_GATES'             // Payment/Brief/Assets missing
      | 'WEEKEND_REQUIRED'          // Would need weekend work
      | 'HOLIDAY_CONFLICT';         // Falls on holiday
    
    description: string;
    impactDays: number;
  }>;
  
  // Risk factors
  riskFactors: Array<{
    factor: string;
    risk: 'LOW' | 'MEDIUM' | 'HIGH';
    mitigation?: string;
  }>;
  
  // Generated at
  calculatedAt: string;
  validUntil: string;               // Expires after 24h
}

/**
 * Rush Proposal Type
 */
export type RushProposalType = 
  | 'STANDARD_REALISTIC'            // Nearest realistic standard
  | 'EXPRESS_RUSH'                  // Faster with rush fee
  | 'PHASED_DELIVERY';              // V1 fast, V2 polished

/**
 * Rush Proposal
 */
export interface RushProposal {
  id: string;
  projectId: string;
  
  // Type
  type: RushProposalType;
  
  // Dates
  startDate: string;
  deliveryDate: string;
  
  // Timeline
  timeline: {
    briefing: { start: string; end: string; };
    preProduction: { start: string; end: string; };
    shooting: { start: string; end: string; };
    editing: { start: string; end: string; };
    feedback: { start: string; end: string; rounds: number; };
    final: { start: string; end: string; };
  };
  
  // Cost impact
  costImpact: {
    basePrice: number;
    rushFee: number;                // +15% or +30%
    weekendFee?: number;            // +10% if weekend needed
    backupTalentFee?: number;       // Fixed or role-based
    totalPrice: number;
    currency: string;
  };
  
  // Changes
  changes: string[];                // "Delivery moved to Jan 15", "Weekend work required"
  
  // Requirements
  requirements: string[];           // "Assets by Jan 10", "PM confirmation in 2h"
  
  // Benefits
  benefits: string[];               // "Minimizes risk", "No publication block"
  
  // Confidence
  confidence: number;               // 0-100
  recommended: boolean;
  
  // Phased details (if PHASED_DELIVERY)
  phasedDetails?: {
    v1: {
      deliveryDate: string;
      scope: string;                // "60s cut / rough cut / internal version"
      description: string;
    };
    v2: {
      deliveryDate: string;
      scope: string;                // "Final with revisions / color / sound"
      description: string;
    };
  };
  
  // Generated
  generatedAt: string;
}

/**
 * Rush Auto-Proposals Result
 */
export interface RushAutoProposalsResult {
  projectId: string;
  
  // Severity
  severity: RushSeverity;
  assessment: RushSeverityAssessment;
  
  // Proposals (2-3)
  proposals: RushProposal[];
  
  // Selected
  selectedProposalId?: string;
  selectedAt?: string;
  selectedBy?: string;
  
  // Status
  status: 
    | 'AWAITING_SELECTION'          // Client needs to choose
    | 'SELECTED_PENDING_PM'         // Selected, awaiting PM confirm
    | 'CONFIRMED'                   // PM confirmed
    | 'REJECTED_BY_PM'              // PM rejected, fallback needed
    | 'APPLIED';                    // Applied to project
  
  // PM confirmation (if needed)
  pmConfirmation?: {
    required: boolean;
    deadline: string;               // 2h from selection
    status: 'PENDING' | 'CONFIRMED' | 'REJECTED';
    confirmedBy?: string;
    confirmedAt?: string;
    rejectionReason?: string;
  };
  
  // Fallback (if PM rejects)
  fallbackProposal?: RushProposal;
  
  generatedAt: string;
}

/**
 * Rush Decision
 */
export interface RushDecision {
  projectId: string;
  
  // Decision
  selectedProposalId: string;
  selectedProposalType: RushProposalType;
  
  // Client
  selectedBy: string;
  selectedByName: string;
  selectedAt: string;
  
  // Impact
  oldDeadline: string;
  newDeadline: string;
  oldStartDate?: string;
  newStartDate: string;
  
  costImpact: {
    additionalCost: number;
    reason: string;                 // "Rush fee + weekend work"
    currency: string;
  };
  
  // Schedule updates
  scheduleUpdates: Array<{
    taskId: string;
    taskName: string;
    oldStart?: string;
    newStart: string;
    oldEnd?: string;
    newEnd: string;
  }>;
  
  // Change Order (if rush fee)
  changeOrderId?: string;
  changeOrderStatus?: 'CREATED' | 'PENDING' | 'APPROVED';
  
  // Activity
  activityFeedEntry: {
    event: string;
    description: string;
  };
  
  // Confirmation
  requiresPMConfirmation: boolean;
  pmConfirmationDeadline?: string;
}

/**
 * Rush Fee Calculation
 */
export interface RushFeeCalculation {
  // Base
  basePrice: number;
  
  // Rush fee
  rushPercentage: number;           // 15% (AMBER) or 30% (RED)
  rushFee: number;
  
  // Weekend/Holiday fee
  requiresWeekend: boolean;
  weekendPercentage?: number;       // 10%
  weekendFee?: number;
  
  // Backup talent fee
  requiresBackupTalent: boolean;
  backupTalentFee?: number;
  
  // Total
  totalAdditionalCost: number;
  totalPrice: number;
  currency: string;
  
  // Explanation
  explanation: string;              // "Rush fee (30%) + Weekend work (10%)"
  breakdown: Array<{
    item: string;
    amount: number;
    percentage?: number;
  }>;
}

/**
 * Rush Explanation Banner Data
 */
export interface RushExplanationBannerData {
  projectId: string;
  
  // Severity
  severity: RushSeverity;
  
  // Message
  headline: string;                 // "This deadline is ambitious — but we have a plan"
  subheadline: string;              // "Choose one option, we'll update the schedule"
  
  // Tone
  tone: 'CALM' | 'URGENT' | 'IMPOSSIBLE';
  
  // Icon
  icon: string;
  color: string;
}

/**
 * Rush Proposal Card Data
 */
export interface RushProposalCardData {
  proposal: RushProposal;
  
  // Visual
  icon: string;
  iconColor: string;
  
  // Highlight
  recommended: boolean;
  recommendedLabel?: string;        // "Most realistic"
  
  // CTA
  ctaLabel: string;                 // "Choose Standard", "Choose Express"
  ctaAction: string;
  
  // Details link
  showDetailsLink: boolean;
  detailsDrawerId: string;
}

/**
 * Schedule Impact Drawer Data
 */
export interface ScheduleImpactDrawerData {
  proposalId: string;
  proposalType: RushProposalType;
  
  // Timeline visualization
  timeline: Array<{
    phase: string;
    startDate: string;
    endDate: string;
    duration: number;               // Days
    
    // Visual
    color: string;
    icon: string;
    
    // Critical
    critical: boolean;
    criticalReason?: string;
  }>;
  
  // Milestones
  milestones: Array<{
    date: string;
    label: string;
    description: string;
    type: 'GATE' | 'DELIVERY' | 'FEEDBACK' | 'OTHER';
  }>;
  
  // Comparison (if changed from original)
  comparison?: {
    originalDeadline: string;
    newDeadline: string;
    daysDifference: number;
    
    phasesChanged: string[];
  };
}

/**
 * Continue Blocker State
 */
export interface ContinueBlockerState {
  projectId: string;
  
  // Blocked
  blocked: boolean;
  
  // Reason
  reason: 
    | 'NO_PROPOSAL_SELECTED'
    | 'AWAITING_PM_CONFIRMATION'
    | 'SEVERITY_RED_NO_CHOICE';
  
  // Message
  blockerMessage: string;
  ctaLabel?: string;
  ctaAction?: string;
  
  // Can override
  canOverride: boolean;
  overrideRole?: 'PM' | 'ADMIN';
}

/**
 * PM Confirmation Status
 */
export interface PMConfirmationStatus {
  required: boolean;
  
  // Status
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'EXPIRED';
  
  // Timeline
  requestedAt: string;
  deadline: string;                 // 2h from request
  confirmedAt?: string;
  
  // PM
  pmId?: string;
  pmName?: string;
  
  // Details
  proposalType: RushProposalType;
  additionalCost: number;
  newDeadline: string;
  
  // Rejection (if REJECTED)
  rejectionReason?: string;
  fallbackProposal?: RushProposal;
  
  // Display
  chipLabel: string;
  chipColor: string;
  chipIcon: string;
}

/**
 * PM Rush Confirmation Action
 */
export interface PMRushConfirmationAction {
  id: string;
  projectId: string;
  
  // Proposal
  proposalId: string;
  proposalType: RushProposalType;
  
  // Client request
  clientId: string;
  clientName: string;
  requestedAt: string;
  
  // Details
  details: {
    currentDeadline: string;
    newDeadline: string;
    rushFee: number;
    requiresWeekend: boolean;
    requiresBackupTalent: boolean;
  };
  
  // Feasibility check
  feasibilityCheck: {
    talentsAvailable: boolean;
    talentsList?: string[];
    
    locationsAvailable: boolean;
    locationsList?: string[];
    
    gatesCleared: boolean;
    gatesMissing?: string[];
    
    confidence: number;             // 0-100
  };
  
  // PM decision
  decision?: 'CONFIRM' | 'REJECT';
  decisionAt?: string;
  decisionBy?: string;
  decisionNotes?: string;
  
  // Actions
  actions: Array<{
    action: 'CONFIRM' | 'REJECT' | 'REQUEST_INFO' | 'PROPOSE_ALTERNATIVE';
    label: string;
    description?: string;
  }>;
  
  // Priority
  priority: 'P0' | 'P1';
  deadline: string;
}

/**
 * Rush Fallback Proposal (after PM rejection)
 */
export interface RushFallbackProposal {
  originalProposalId: string;
  
  // Fallback
  fallbackProposal: RushProposal;
  
  // Reason
  reason: string;                   // "PM confirmed talent unavailable on weekends"
  
  // Auto-generated
  autoGenerated: boolean;
  generatedAt: string;
  
  // Message to client
  messageToClient: string;
}

/**
 * Talent Availability Check (Rush Context)
 */
export interface TalentAvailabilityCheckRush {
  projectId: string;
  
  // Window
  requiredWindow: {
    start: string;
    end: string;
  };
  
  // Talents
  requiredTalents: Array<{
    role: string;
    requiredSkills: string[];
    quantity: number;
  }>;
  
  // Availability
  available: boolean;
  
  // Details
  details: Array<{
    role: string;
    
    assigned: boolean;
    assignedTalentId?: string;
    assignedTalentName?: string;
    
    confirmed: boolean;             // KEY: Accepted by talent
    availableInWindow: boolean;
    
    backupAvailable: boolean;
    backupTalentIds?: string[];
  }>;
  
  // Blockers
  blockers: string[];
  
  // Actions
  requiredActions: Array<{
    action: 'CONFIRM_TALENT' | 'ASSIGN_BACKUP' | 'REQUEST_AVAILABILITY';
    targetTalentId?: string;
    description: string;
    oneClick: boolean;
  }>;
}

/**
 * Rush Auto-Proposal Generator Config
 */
export interface RushAutoProposalGeneratorConfig {
  // Lead times (days)
  leadTimes: {
    briefing: number;               // 1-2 days
    preProduction: number;          // 2-3 days
    shooting: number;               // 1 day
    editing: number;                // 3-5 days
    feedbackPerRound: number;       // 2 days
    buffer: number;                 // 2 days
  };
  
  // Rush multipliers
  rushMultipliers: {
    amber: number;                  // 0.7 (reduce by 30%)
    red: number;                    // 0.5 (reduce by 50%)
  };
  
  // Rush fees
  rushFees: {
    amberPercentage: number;        // 15%
    redPercentage: number;          // 30%
    weekendPercentage: number;      // 10%
    holidayPercentage: number;      // 20%
  };
  
  // Phasing rules
  phasingRules: {
    v1MinimumDays: number;          // 50% of timeline
    v2AdditionalDays: number;       // +50%
  };
  
  // Confidence thresholds
  confidenceThresholds: {
    green: number;                  // > 90%
    amber: number;                  // 70-90%
    red: number;                    // < 70%
  };
}

/**
 * Wizard Rush State
 */
export interface WizardRushState {
  projectId: string;
  
  // Current step
  currentStep: number;              // e.g., 9 (delivery date)
  
  // Rush detected
  rushDetected: boolean;
  severity: RushSeverity;
  
  // Proposals shown
  proposalsShown: boolean;
  proposalsResult?: RushAutoProposalsResult;
  
  // Decision made
  decisionMade: boolean;
  decision?: RushDecision;
  
  // Continue blocked
  continueBlocked: boolean;
  continueBlocker?: ContinueBlockerState;
  
  // Toast shown
  toastShown: boolean;
  toastMessage?: string;
}

/**
 * Rush Timeline Update
 */
export interface RushTimelineUpdate {
  projectId: string;
  
  // Trigger
  triggeredBy: 'PROPOSAL_SELECTION' | 'PM_CONFIRMATION' | 'MANUAL_OVERRIDE';
  triggeredAt: string;
  
  // Old vs New
  changes: Array<{
    entity: 'PROJECT' | 'TASK' | 'MILESTONE';
    entityId: string;
    entityName: string;
    
    field: 'START_DATE' | 'END_DATE' | 'DEADLINE' | 'DURATION';
    oldValue: string | number;
    newValue: string | number;
  }>;
  
  // Impact
  tasksAffected: number;
  milestonesAffected: number;
  
  // Activity
  activityFeedEntries: Array<{
    event: string;
    description: string;
  }>;
}

/**
 * Rush Error State
 */
export interface RushErrorState {
  errorType: 
    | 'CANNOT_CALCULATE'            // Insufficient data
    | 'PAST_DEADLINE'               // Deadline already passed
    | 'IMPOSSIBLE_TIMELINE'         // Physically impossible
    | 'NO_TALENT_AVAILABLE';        // No one can do it
  
  // Message
  errorMessage: string;
  
  // Recovery
  recoveryActions: Array<{
    action: 'CONTACT_PM' | 'CHANGE_DEADLINE' | 'CHANGE_PACKAGE';
    label: string;
    description: string;
  }>;
}

/**
 * Rush Empty State
 */
export interface RushEmptyState {
  message: string;                  // "We need more data..."
  description: string;
  
  // CTA
  ctaLabel: string;                 // "Request PM proposal"
  ctaAction: string;
  
  // Timeline
  expectedResponseTime: string;     // "2h on weekdays"
}

/**
 * Rush Three Buttons Bug Fix
 */
export interface RushThreeButtonsBugFix {
  // Old state (buggy)
  oldButtons: Array<{
    label: 'CHANGE_DEADLINE' | 'SUBMIT_RUSH' | 'CONTINUE';
    enabled: boolean;
  }>;
  
  // New state (fixed)
  newButtons: Array<{
    label: string;
    action: string;
    enabled: boolean;
    
    // Logic
    enabledWhen: string;            // "Proposal selected"
  }>;
  
  // Rules
  rules: {
    continueDisabledUntil: 'PROPOSAL_SELECTED' | 'PM_CONFIRMED';
    
    tooltipWhenDisabled: string;    // "Choose one option to continue"
  };
}

/**
 * Rush Override (PM/Admin)
 */
export interface RushOverride {
  projectId: string;
  
  // Override
  overriddenBy: string;
  overriddenByName: string;
  overriddenByRole: 'PM' | 'ADMIN';
  overriddenAt: string;
  
  // Reason
  reason: string;
  notes?: string;
  
  // Old vs New
  oldSeverity: RushSeverity;
  newSeverity?: RushSeverity;
  
  oldDeadline: string;
  newDeadline?: string;
  
  // Impact
  overrideType: 
    | 'APPROVE_RED'                 // Approve red deadline anyway
    | 'CHANGE_SEVERITY'             // Change severity assessment
    | 'CUSTOM_TIMELINE';            // Custom timeline
  
  // Audit
  auditTrail: boolean;
  visible ToClient: boolean;
}

/**
 * Rush Smart Toast
 */
export interface RushSmartToast {
  type: 
    | 'PROPOSAL_SELECTED'
    | 'SCHEDULE_UPDATED'
    | 'PM_CONFIRMED'
    | 'PM_REJECTED'
    | 'FALLBACK_PROPOSED';
  
  // Message
  message: string;
  
  // Duration
  duration: number;                 // ms
  
  // Action
  action?: {
    label: string;
    onClick: string;
  };
  
  // Visual
  icon: string;
  color: string;
}

/**
 * Rush Analytics Event
 */
export interface RushAnalyticsEvent {
  eventType: 
    | 'RUSH_DETECTED'
    | 'PROPOSALS_SHOWN'
    | 'PROPOSAL_SELECTED'
    | 'PM_CONFIRMED'
    | 'PM_REJECTED'
    | 'OVERRIDE_USED'
    | 'FALLBACK_ACCEPTED';
  
  // Context
  projectId: string;
  severity: RushSeverity;
  
  // Data
  data: {
    originalDeadline?: string;
    selectedProposalType?: RushProposalType;
    additionalCost?: number;
    timeToDecision?: number;        // Seconds
  };
  
  // Timestamp
  timestamp: string;
}
