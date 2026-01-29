/**
 * HITRO Video Proposals System
 * 
 * "Filmowy proof-of-clarity" przed dużym zakupem:
 * - 3 koncepcje (A/B/C) z pełną strukturą filmową
 * - Budget vs Premium variants
 * - Hook/Struktura/Shotlist/Look&Feel
 * - Porównywarka i mix request
 * - Integracje z Wizard, Brief, Payments, Consultations
 */

/**
 * Proposal Status
 */
export type ProposalStatus = 
  | 'NOT_CREATED'                   // No proposals yet
  | 'DRAFT'                         // PM creating/editing
  | 'PUBLISHED'                     // Visible to client
  | 'SELECTED'                      // Client chose one
  | 'MIX_REQUESTED'                 // Client wants mix
  | 'PRODUCER_DECIDES'              // Client trusts PM
  | 'LOCKED';                       // Production started

/**
 * Variant Type
 */
export type VariantType = 'BUDGET' | 'PREMIUM';

/**
 * Shot Type
 */
export type ShotType = 
  | 'PRODUCT'                       // Product shot
  | 'HUMAN'                         // People/talent
  | 'BROLL'                         // B-roll/cutaway
  | 'SCREEN'                        // Screen capture
  | 'MACRO'                         // Macro/detail
  | 'AERIAL'                        // Drone/aerial
  | 'OTHER';

/**
 * Camera Movement
 */
export type CameraMovement = 
  | 'STATIC'                        // Tripod/locked
  | 'HANDHELD'                      // Handheld
  | 'GIMBAL'                        // Stabilized
  | 'SLIDER'                        // Slider/dolly
  | 'CRANE'                         // Crane/jib
  | 'DRONE';                        // Drone

/**
 * Shot Difficulty
 */
export type ShotDifficulty = 
  | 'EASY'                          // Simple, quick
  | 'MEDIUM'                        // Standard complexity
  | 'HARD';                         // Complex, risky

/**
 * Lens Type
 */
export type LensType = 
  | 'ANAMORPHIC'                    // Cinematic, flares, wider
  | 'SPHERICAL';                    // Clean, corporate

/**
 * Camera Tier
 */
export type CameraTier = 
  | 'CINEMA_CAMERA'                 // High-end cinema
  | 'MIRRORLESS_PRO'                // Professional mirrorless
  | 'STANDARD';                     // Standard pro

/**
 * Hook Variant
 */
export interface HookVariant {
  id: string;
  type: 'SAFE' | 'BOLD';
  text: string;                     // 1-2 sentences
  tooltip: string;                  // "Why this hook works"
}

/**
 * Act Structure (3-act)
 */
export interface ActStructure {
  act1: {
    name: string;                   // "Problem / Tension"
    description: string;
    timecode: string;               // "0:00-0:15"
    icon: string;
  };
  act2: {
    name: string;                   // "Discovery / Solution"
    description: string;
    timecode: string;               // "0:15-1:05"
    icon: string;
  };
  act3: {
    name: string;                   // "Payoff / CTA"
    description: string;
    timecode: string;               // "1:05-1:30"
    icon: string;
  };
}

/**
 * Shot Item
 */
export interface ShotItem {
  id: string;
  order: number;
  
  // Description
  name: string;                     // "Hero shot of product"
  description: string;
  
  // Type & movement
  type: ShotType;
  movement: CameraMovement;
  difficulty: ShotDifficulty;
  
  // Client requirements
  clientNeeds: string[];            // ["Logo file", "Product sample", "1 person"]
  
  // Duration estimate
  estimatedDuration: string;        // "5 seconds"
  
  // Notes
  notes?: string;
}

/**
 * Look & Feel
 */
export interface LookAndFeel {
  // Description
  description: string;              // Max 2-3 sentences
  vibe: string;                     // "Cinema feel" / "Clean corporate"
  
  // Lens
  lensType: LensType;
  lensDescription: string;
  
  // Camera
  cameraTier: CameraTier;
  cameraDescription: string;        // Client-friendly
  
  // Cost impact
  costImpact: {
    min: number;                    // Percentage (e.g., 10)
    max: number;                    // Percentage (e.g., 25)
    reason: string;
  };
  
  // Visual references (optional)
  referenceImages?: string[];
}

/**
 * Budget vs Premium Comparison
 */
export interface BudgetPremiumComparison {
  budget: {
    whatYouGet: string[];
    whatYouDontGet: string[];
    timelineImpact: string;
    costImpact: string;
  };
  premium: {
    whatYouGet: string[];
    extraBenefits: string[];
    timelineImpact: string;
    costImpact: string;
  };
}

/**
 * Risks & Dependencies
 */
export interface RisksAndDependencies {
  risks: Array<{
    risk: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    mitigation?: string;
  }>;
  
  dependencies: Array<{
    dependency: string;
    type: 'TALENT' | 'LOCATION' | 'CLIENT_ASSET' | 'LICENSING' | 'WEATHER' | 'OTHER';
    critical: boolean;
  }>;
  
  requiresLicensing: boolean;
  licensingTypes?: string[];        // ["Actor", "Voiceover", "Music"]
}

/**
 * Video Concept (A, B, or C)
 */
export interface VideoConcept {
  id: string;
  conceptLetter: 'A' | 'B' | 'C';
  name: string;                     // "The Problem Solver"
  
  // Variant
  variant: VariantType;
  
  // Hook (2 variants)
  hooks: {
    safe: HookVariant;
    bold: HookVariant;
  };
  selectedHook: 'safe' | 'bold';
  
  // Structure (3 acts)
  structure: ActStructure;
  
  // Shotlist (6-10 shots)
  shotlist: ShotItem[];
  
  // Look & Feel
  lookAndFeel: LookAndFeel;
  
  // Budget vs Premium
  budgetPremiumComparison: BudgetPremiumComparison;
  
  // Risks & Dependencies
  risksAndDependencies: RisksAndDependencies;
  
  // Metadata
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

/**
 * Video Proposal (contains 3 concepts)
 */
export interface VideoProposal {
  id: string;
  projectId: string;
  
  // Status
  status: ProposalStatus;
  
  // Concepts (A, B, C)
  concepts: {
    conceptA: VideoConcept;
    conceptB: VideoConcept;
    conceptC: VideoConcept;
  };
  
  // Client selection
  selectedConceptId?: string;
  selectedVariant?: VariantType;
  
  // Mix request
  mixRequest?: {
    requestedAt: string;
    elements: {
      hook: 'A' | 'B' | 'C';
      structure: 'A' | 'B' | 'C';
      shotlist: 'A' | 'B' | 'C';
      lookAndFeel: 'A' | 'B' | 'C';
    };
    notes?: string;
  };
  
  // Producer decides
  producerDecision?: {
    decidedAt: string;
    decidedBy: string;
    selectedConceptId: string;
    selectedVariant: VariantType;
    reasoning: string;
  };
  
  // AI generation (if used)
  aiGenerated: boolean;
  aiGeneratedAt?: string;
  pmReviewed: boolean;
  pmReviewedAt?: string;
  
  // Publication
  publishedAt?: string;
  publishedBy?: string;
  
  // Lock (production started)
  lockedAt?: string;
  lockedReason?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Comparison View Data
 */
export interface ComparisonViewData {
  proposalId: string;
  
  // Comparison matrix
  comparison: {
    conceptA: ConceptComparisonRow;
    conceptB: ConceptComparisonRow;
    conceptC: ConceptComparisonRow;
  };
}

/**
 * Concept Comparison Row
 */
export interface ConceptComparisonRow {
  conceptId: string;
  conceptName: string;
  
  // Key attributes
  vibe: string;
  tempo: 'SLOW' | 'MEDIUM' | 'FAST';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  shotCount: number;
  clientRequirements: string[];     // Short list
  budgetRange: string;              // "$5k-$7k"
  timelineRange: string;            // "2-3 weeks"
  
  // Highlights
  bestFor: string[];                // ["Brand awareness", "Product demo"]
}

/**
 * Mix Request Data
 */
export interface MixRequestData {
  proposalId: string;
  
  // Available elements from each concept
  availableElements: {
    hooks: Array<{
      conceptLetter: 'A' | 'B' | 'C';
      safe: string;
      bold: string;
    }>;
    structures: Array<{
      conceptLetter: 'A' | 'B' | 'C';
      description: string;
    }>;
    shotlists: Array<{
      conceptLetter: 'A' | 'B' | 'C';
      shotCount: number;
      summary: string;
    }>;
    looksAndFeels: Array<{
      conceptLetter: 'A' | 'B' | 'C';
      vibe: string;
      lensType: LensType;
    }>;
  };
  
  // Selected mix
  selectedMix: {
    hook: 'A' | 'B' | 'C';
    structure: 'A' | 'B' | 'C';
    shotlist: 'A' | 'B' | 'C';
    lookAndFeel: 'A' | 'B' | 'C';
  };
  
  // Impact
  mixImpact: {
    costChange: string;             // "+10-15%"
    timelineChange: string;         // "+2 days"
    feasibility: 'EASY' | 'MEDIUM' | 'COMPLEX';
    requiresChangeOrder: boolean;
  };
}

/**
 * Client Action
 */
export type ClientAction = 
  | 'SELECT_CONCEPT'
  | 'REQUEST_MIX'
  | 'SCHEDULE_CONSULTATION'
  | 'TRUST_PRODUCER'
  | 'ASK_PRODUCER';

/**
 * Client Decision
 */
export interface ClientDecision {
  proposalId: string;
  action: ClientAction;
  
  // If SELECT_CONCEPT
  selectedConceptId?: string;
  selectedVariant?: VariantType;
  
  // If REQUEST_MIX
  mixRequest?: {
    hook: 'A' | 'B' | 'C';
    structure: 'A' | 'B' | 'C';
    shotlist: 'A' | 'B' | 'C';
    lookAndFeel: 'A' | 'B' | 'C';
    notes?: string;
  };
  
  // If SCHEDULE_CONSULTATION
  consultationRequest?: {
    preferredDate?: string;
    notes?: string;
  };
  
  // If ASK_PRODUCER
  question?: string;
  
  // Metadata
  decidedAt: string;
  decidedBy: string;
}

/**
 * Proposal Widget (for Mission Control)
 */
export interface ProposalWidget {
  proposalId: string;
  status: ProposalStatus;
  
  // Message
  message: string;
  ctaLabel: string;
  ctaAction: string;
  
  // Urgency
  urgent: boolean;
  
  // Preview
  conceptCount: number;
  hasSelection: boolean;
}

/**
 * AI Draft Generation Input
 */
export interface AIDraftGenerationInput {
  projectId: string;
  
  // Source data
  clientWebsite?: string;
  socialLinks?: string[];
  briefText?: string;
  
  // Project context
  projectType: string;
  targetAudience?: string;
  goals?: string[];
  
  // Constraints
  budget?: number;
  timeline?: string;
  
  // Preferences
  preferredStyle?: string;
  referencesLinks?: string[];
}

/**
 * AI Draft Generation Output
 */
export interface AIDraftGenerationOutput {
  proposalId: string;
  
  // Generated concepts
  concepts: {
    conceptA: Partial<VideoConcept>;
    conceptB: Partial<VideoConcept>;
    conceptC: Partial<VideoConcept>;
  };
  
  // AI confidence
  confidenceScore: number;          // 0-100
  
  // Reasoning
  reasoning: string;
  
  // Status
  status: 'DRAFT_BY_AI' | 'REVIEWED_BY_PM' | 'PUBLISHED';
  
  // Review
  pmReviewNotes?: string;
  pmEdits?: string[];
  
  generatedAt: string;
}

/**
 * Proposal Integration Points
 */
export interface ProposalIntegrationPoints {
  proposalId: string;
  
  // Brief & Docs
  briefIntegration: {
    creativeDirectionPopulated: boolean;
    briefUrl: string;
  };
  
  // Payments & Costs
  paymentsIntegration: {
    changeOrderCreated: boolean;
    changeOrderId?: string;
    changeOrderAmount?: number;
    changeOrderReason?: string;
  };
  
  // Outcome Plan
  outcomePlanIntegration: {
    goalAlignment: string;          // "Best for demo calls"
    outcomePlanUrl: string;
  };
  
  // Mission Control
  missionControlIntegration: {
    showInNextActions: boolean;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  
  // Consultations
  consultationsIntegration: {
    consultationScheduled: boolean;
    consultationId?: string;
    consultationDate?: string;
  };
}

/**
 * Proposal Empty State
 */
export interface ProposalEmptyState {
  message: string;
  description: string;
  
  // Actions
  primaryAction: {
    label: string;
    action: 'GENERATE_AI' | 'MANUAL_CREATE' | 'SCHEDULE_CONSULTATION';
  };
  
  secondaryAction?: {
    label: string;
    action: string;
  };
}

/**
 * Proposal Error State
 */
export interface ProposalErrorState {
  errorType: 
    | 'CANNOT_PUBLISH_INCOMPLETE'
    | 'ALREADY_LOCKED'
    | 'MISSING_DATA';
  
  message: string;
  missingFields?: string[];
  
  // Fix actions
  fixActions: Array<{
    label: string;
    action: string;
  }>;
}

/**
 * Wizard Integration
 */
export interface ProposalWizardIntegration {
  // Step in wizard
  stepNumber: number;
  stepName: string;
  
  // When to show
  showAfter: 'BRIEF_COMPLETE' | 'PACKAGE_SELECTED';
  
  // Optional but recommended
  optional: boolean;
  recommended: boolean;
  
  // Skip option
  canSkip: boolean;
  skipMessage?: string;
}

/**
 * Post-Creation Integration
 */
export interface ProposalPostCreationIntegration {
  projectId: string;
  
  // Proposal status in project
  hasProposal: boolean;
  proposalStatus: ProposalStatus;
  
  // Actions
  canCreateProposal: boolean;
  canEditProposal: boolean;
  canPublishProposal: boolean;
  
  // Blocking
  blocksProduction: boolean;
  blockReason?: string;
}

/**
 * Proposal Dashboard (PM View)
 */
export interface ProposalDashboard {
  // Proposals by status
  draft: VideoProposal[];
  published: VideoProposal[];
  selected: VideoProposal[];
  locked: VideoProposal[];
  
  // Stats
  totalProposals: number;
  awaitingClientDecision: number;
  needsPMReview: number;
  
  // Next actions
  nextActions: Array<{
    proposalId: string;
    projectName: string;
    action: string;
    urgent: boolean;
  }>;
}

/**
 * Concept Template
 */
export interface ConceptTemplate {
  templateId: string;
  name: string;
  description: string;
  
  // Category
  category: 'EXPLAINER' | 'PRODUCT_DEMO' | 'BRAND_STORY' | 'TESTIMONIAL' | 'SOCIAL' | 'OTHER';
  
  // Template data
  templateData: Partial<VideoConcept>;
  
  // Usage
  usageCount: number;
  lastUsed?: string;
}
