/**
 * DAY PLAN TYPES
 * 
 * Auto Day Plan Generator - data model for production scheduling
 * with przestawki, coverage, crew scaling, and non-linear complexity.
 */

// ============================================================================
// CORE ENTITIES
// ============================================================================

export interface DayPlan {
  id: string;
  projectId: string;
  quoteId?: string;
  orderId?: string;
  
  // Schedule
  date: string;
  timezone: string;
  callTime: string; // When crew arrives
  wrapTime?: string; // Estimated end
  
  // Location
  locationId?: string;
  locationName: string;
  locationType: LocationType;
  
  // Content
  sceneBlocks: SceneBlock[];
  
  // Computed
  timeline: TimelineBlock[];
  complexityProfile: ComplexityProfile;
  crewModel: CrewModel;
  gearModel: GearModel;
  
  // Time estimates
  totalDuration: TimeRange;
  confidence: number;
  
  // Cost
  costDrivers: CostDriver[];
  estimatedCost?: CostEstimate;
  
  // Assumptions & risks
  assumptions: DayPlanAssumption[];
  risks: DayPlanRisk[];
  
  // Variant
  variant: 'A' | 'B' | 'C';
  variantLabel: string;
  variantDescription: string;
  
  // Status
  status: DayPlanStatus;
  
  // Meta
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export type DayPlanStatus = 
  | 'draft'
  | 'generated'
  | 'pm_review'
  | 'client_review'
  | 'approved'
  | 'locked'
  | 'completed';

export type LocationType = 'studio' | 'client_location' | 'outdoor' | 'multi_location' | 'tbd';

// ============================================================================
// SCENE BLOCKS
// ============================================================================

export interface SceneBlock {
  id: string;
  dayPlanId: string;
  orderIndex: number;
  
  // Content
  type: SceneType;
  title: string;
  description?: string;
  
  // Participants
  participants: SceneParticipant[];
  totalPeopleOnSet: number;
  
  // Technical
  setups: Setup[];
  desiredCoverage: CoverageLevel;
  
  // Timing
  recordingDuration: TimeRange;
  totalDuration: TimeRange; // Including setups, przestawki
  
  // Meta
  notes?: string;
  priority: 'high' | 'medium' | 'low';
  isFlexible: boolean;
}

export type SceneType = 
  | 'PODCAST'
  | 'INTERVIEW'
  | 'SOLO_QA'
  | 'PANEL'
  | 'BROLL'
  | 'PRODUCT_DEMO'
  | 'TESTIMONIAL'
  | 'TALKING_HEAD'
  | 'SOCIAL_CONTENT'
  | 'PHOTO_SESSION'
  | 'CUSTOM';

export type CoverageLevel = 'basic' | 'standard' | 'premium' | 'cinematic';

export interface SceneParticipant {
  id: string;
  name: string;
  role: ParticipantRole;
  isOnCamera: boolean;
  requiresMakeup: boolean;
  requiresMic: boolean;
}

export type ParticipantRole = 
  | 'HOST'
  | 'GUEST'
  | 'INTERVIEWEE'
  | 'PRESENTER'
  | 'TALENT'
  | 'CLIENT_STAKEHOLDER'
  | 'EXTRA'
  | 'OBSERVER';

// ============================================================================
// SETUPS & PRZESTAWKI
// ============================================================================

export interface Setup {
  id: string;
  sceneBlockId: string;
  orderIndex: number;
  
  name: string;
  description?: string;
  
  // Gear configuration
  cameraCount: number;
  cameraAngles: string[]; // e.g., ['wide', 'close-up', 'side']
  lightingConfig: LightingConfig;
  audioConfig: AudioConfig;
  
  // Time
  setupDuration: TimeRange;
  recordingDuration: TimeRange;
  
  // Następna przestawka (if not last)
  przestawkaToNext?: Przestawka;
}

export interface Przestawka {
  id: string;
  fromSetupId: string;
  toSetupId: string;
  
  type: PrzestawkaType;
  description: string;
  
  // What changes
  cameraReposition: boolean;
  lightingChange: boolean;
  audioChange: boolean;
  locationChange: boolean;
  
  // Time
  duration: TimeRange;
  
  // Complexity factors
  gearComplexityMultiplier: number;
  peopleOverheadMultiplier: number;
}

export type PrzestawkaType = 
  | 'MINOR' // Just camera reposition
  | 'STANDARD' // Camera + some lights
  | 'MAJOR' // Full re-light
  | 'LOCATION_CHANGE'; // Move to different area

export interface LightingConfig {
  type: 'natural' | 'basic' | 'standard' | 'complex';
  keyLightCount: number;
  fillLightCount: number;
  practicalLights: boolean;
}

export interface AudioConfig {
  type: 'boom_only' | 'lavs' | 'mixed' | 'multichannel';
  micCount: number;
  requiresSoundOperator: boolean;
}

// ============================================================================
// TIMELINE BLOCKS
// ============================================================================

export interface TimelineBlock {
  id: string;
  dayPlanId: string;
  orderIndex: number;
  
  type: TimelineBlockType;
  label: string;
  description?: string;
  
  // Time
  startTime: string;
  endTime: string;
  duration: number; // minutes
  
  // Reference
  sceneBlockId?: string;
  setupId?: string;
  przestawkaId?: string;
  
  // Status
  status: 'scheduled' | 'in_progress' | 'completed' | 'skipped';
  actualDuration?: number;
}

export type TimelineBlockType = 
  | 'CALL_TIME'
  | 'BRIEFING'
  | 'SETUP'
  | 'RECORD'
  | 'PRZESTAWKA'
  | 'BREAK'
  | 'LUNCH'
  | 'BUFFER'
  | 'TEARDOWN'
  | 'WRAP';

// ============================================================================
// COMPLEXITY PROFILE
// ============================================================================

export interface ComplexityProfile {
  // Input factors
  sceneCount: number;
  setupCount: number;
  przestawkaCount: number;
  cameraCount: number; // Max cameras in any setup
  
  // People
  talentCount: number;
  crewCount: number;
  clientCount: number;
  extrasCount: number;
  totalPeopleOnSet: number;
  
  // Computed
  coordinationOverhead: number; // 1.0 - 2.0+
  gearComplexity: number; // 1.0 - 2.0
  coverageScore: number; // 0.0 - 1.0
  
  // Risk factors
  overtimeRisk: 'low' | 'medium' | 'high';
  bufferAdequacy: 'insufficient' | 'adequate' | 'comfortable';
}

// ============================================================================
// CREW & GEAR MODELS
// ============================================================================

export interface CrewModel {
  recommended: CrewMember[];
  minimum: CrewMember[];
  premium: CrewMember[];
  
  totalCrewCount: number;
  totalCost: number;
}

export interface CrewMember {
  role: CrewRole;
  count: number;
  isRequired: boolean;
  hourlyRate?: number;
  notes?: string;
}

export type CrewRole = 
  | 'DIRECTOR'
  | 'CAMERA_OP'
  | 'GAFFER'
  | 'SOUND_OP'
  | 'GRIP'
  | 'MAKEUP'
  | 'PRODUCTION_ASSISTANT'
  | 'DIT'
  | 'TELEPROMPTER_OP'
  | 'DRONE_OP';

export interface GearModel {
  cameras: GearItem[];
  lighting: GearItem[];
  audio: GearItem[];
  grip: GearItem[];
  special: GearItem[];
  
  totalItems: number;
  totalCost: number;
}

export interface GearItem {
  type: string;
  name: string;
  quantity: number;
  isRequired: boolean;
  dailyRate?: number;
}

// ============================================================================
// COST DRIVERS
// ============================================================================

export interface CostDriver {
  id: string;
  type: CostDriverType;
  label: string;
  description: string;
  
  impact: 'low' | 'medium' | 'high';
  amount?: number;
  
  isAvoidable: boolean;
  alternativeDescription?: string;
}

export type CostDriverType = 
  | 'EXTRA_CAMERA'
  | 'EXTRA_CREW'
  | 'OVERTIME_RISK'
  | 'EXTRA_PRZESTAWKI'
  | 'SECOND_LOCATION'
  | 'WEEKEND_RATE'
  | 'RUSH_FEE'
  | 'SPECIAL_EQUIPMENT'
  | 'EXTRA_DAY_RISK'
  | 'PEOPLE_OVERHEAD';

export interface CostEstimate {
  min: number;
  likely: number;
  max: number;
  currency: string;
  
  breakdown: CostBreakdownItem[];
}

export interface CostBreakdownItem {
  category: string;
  label: string;
  amount: number;
  isVariable: boolean;
}

// ============================================================================
// ASSUMPTIONS & RISKS
// ============================================================================

export interface DayPlanAssumption {
  id: string;
  category: 'timing' | 'crew' | 'gear' | 'location' | 'participants';
  description: string;
  impact: 'low' | 'medium' | 'high';
  canOverride: boolean;
}

export interface DayPlanRisk {
  id: string;
  type: string;
  description: string;
  probability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  mitigation?: string;
}

// ============================================================================
// TIME RANGE (min/likely/max)
// ============================================================================

export interface TimeRange {
  min: number; // minutes
  likely: number;
  max: number;
}

// ============================================================================
// DTOs
// ============================================================================

export interface GenerateDayPlanDto {
  projectId: string;
  quoteId?: string;
  
  // Basic info
  date: string;
  callTime?: string;
  locationName?: string;
  locationType?: LocationType;
  
  // Content intent
  intentDescription: string;
  sceneTypes: SceneType[];
  
  // Participants
  participants: Array<{
    name: string;
    role: ParticipantRole;
    isOnCamera: boolean;
  }>;
  
  // Preferences (optional)
  preferredCameraCount?: number;
  coveragePreference?: 'budget' | 'balanced' | 'premium';
  estimatedPeopleOnSet?: number;
  
  // Constraints
  mustEndBy?: string;
  lunchRequired?: boolean;
  breakFrequencyMinutes?: number;

  // If true, indicates a preset was applied on the client and low-impact smart questions
  // should be suppressed unless a conflict or high-impact change is detected.
  presetApplied?: boolean;
  // Optional key of the preset applied (e.g., 'podcast-2p')
  presetKey?: string;
}

export interface DayPlanSmartQuestion {
  id: string;
  question: string;
  questionPl: string;
  
  type: 'single_choice' | 'multi_choice' | 'number' | 'text';
  options?: Array<{
    value: string;
    label: string;
    labelPl: string;
    priceImpact?: 'cheaper' | 'neutral' | 'premium';
  }>;
  
  impactScore: number; // 0-100
  affectsFields: string[];
  
  defaultValue?: string;
}

export interface DayPlanOptionsResponse {
  sessionId: string;
  
  options: DayPlanOption[];
  
  smartQuestions?: DayPlanSmartQuestion[];
  
  // Optional prefilled answers when preset provides defaults (keyed by question id)
  prefilledAnswers?: Record<string, string>;
  
  comparisonMatrix: ComparisonMatrix;
}

export interface DayPlanOption {
  variant: 'A' | 'B' | 'C';
  label: string;
  labelPl: string;
  description: string;
  descriptionPl: string;
  
  dayPlan: DayPlan;
  
  isRecommended: boolean;
  
  highlights: string[];
  tradeoffs: string[];
}

export interface ComparisonMatrix {
  variants: Array<{
    variant: 'A' | 'B' | 'C';
    totalDuration: number;
    setupCount: number;
    przestawkaCount: number;
    cameraCount: number;
    crewCount: number;
    estimatedCost: number;
    coverageScore: number;
    overtimeRisk: string;
  }>;
}

// ============================================================================
// EVENTS
// ============================================================================

export interface DayPlanEvent {
  id: string;
  dayPlanId: string;
  correlationId: string;
  
  type: DayPlanEventType;
  description: string;
  
  actorId: string;
  actorType: 'system' | 'pm' | 'client';
  
  data?: Record<string, unknown>;
  
  occurredAt: string;
}

export type DayPlanEventType = 
  | 'dayplan_generation_started'
  | 'dayplan_generated'
  | 'dayplan_option_selected'
  | 'dayplan_parameter_changed'
  | 'przestawka_count_estimated'
  | 'crew_model_recommended'
  | 'cost_driver_detected'
  | 'dayplan_approved'
  | 'dayplan_locked'
  | 'dayplan_updated';

// ============================================================================
// HEURISTICS CONFIG
// ============================================================================

export interface DayPlanHeuristics {
  // Przestawka times (minutes)
  przestawka: {
    minor: TimeRange;
    standard: TimeRange;
    major: TimeRange;
    locationChange: TimeRange;
  };
  
  // Overhead factors (multipliers)
  coordinationOverhead: {
    upTo10: number;
    upTo20: number;
    upTo35: number;
    upTo50: number;
    over50: number;
  };
  
  // Camera coverage defaults
  cameraCoverage: Record<SceneType, {
    budget: number;
    standard: number;
    premium: number;
  }>;
  
  // Setup counts by scene type
  setupCounts: Record<SceneType, {
    static: number;
    dynamic: number;
  }>;
  
  // Buffer times
  buffers: {
    callBriefing: TimeRange;
    breakFrequencyMinutes: number;
    breakDuration: TimeRange;
    lunchDuration: TimeRange;
    safetyBuffer: TimeRange;
    teardown: TimeRange;
  };
}
