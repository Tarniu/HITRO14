/**
 * DAY PLAN TYPES (Frontend)
 * 
 * TypeScript types mirroring backend dayplan.types.ts
 */

// ============================================================================
// CORE TYPES
// ============================================================================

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

export type ParticipantRole =
  | 'HOST'
  | 'GUEST'
  | 'TALENT'
  | 'EXTRA'
  | 'CLIENT_STAKEHOLDER'
  | 'OBSERVER';

export type DayPlanStatus =
  | 'draft'
  | 'generated'
  | 'pm_review'
  | 'client_review'
  | 'approved'
  | 'locked';

export type PrzestawkaType = 'MINOR' | 'STANDARD' | 'MAJOR' | 'LOCATION_CHANGE';

export type TimelineBlockType =
  | 'CALL_TIME'
  | 'SETUP'
  | 'RECORD'
  | 'PRZESTAWKA'
  | 'BREAK'
  | 'LUNCH'
  | 'BUFFER'
  | 'TEARDOWN'
  | 'WRAP';

// ============================================================================
// TIME RANGE
// ============================================================================

export interface TimeRange {
  min: number;
  likely: number;
  max: number;
}

// ============================================================================
// PARTICIPANT
// ============================================================================

export interface DayPlanParticipant {
  id: string;
  name: string;
  role: ParticipantRole;
  isOnCamera: boolean;
  requiresMakeup?: boolean;
  requiresMic?: boolean;
}

// ============================================================================
// SCENE BLOCK
// ============================================================================

export interface SceneBlock {
  id: string;
  dayPlanId: string;
  orderIndex: number;
  type: SceneType;
  title: string;
  participants: DayPlanParticipant[];
  totalPeopleOnSet: number;
  setups: Setup[];
  desiredCoverage: CoverageLevel;
  recordingDuration: TimeRange;
  totalDuration: TimeRange;
  priority: 'low' | 'medium' | 'high';
  isFlexible: boolean;
}

// ============================================================================
// SETUP & PRZESTAWKA
// ============================================================================

export interface Setup {
  id: string;
  sceneBlockId: string;
  orderIndex: number;
  name: string;
  description?: string;
  cameraCount: number;
  cameraAngles: string[];
  lightingConfig: {
    type: 'natural' | 'basic' | 'standard' | 'complex';
    keyLightCount: number;
    fillLightCount: number;
    practicalLights: boolean;
  };
  audioConfig: {
    type: 'boom_only' | 'lavs' | 'mixed' | 'multichannel';
    micCount: number;
    requiresSoundOperator: boolean;
  };
  setupDuration: TimeRange;
  recordingDuration: TimeRange;
  przestawkaToNext?: Przestawka;
}

export interface Przestawka {
  id: string;
  fromSetupId: string;
  toSetupId: string;
  type: PrzestawkaType;
  description: string;
  cameraReposition: boolean;
  lightingChange: boolean;
  audioChange: boolean;
  locationChange: boolean;
  duration: TimeRange;
  gearComplexityMultiplier: number;
  peopleOverheadMultiplier: number;
}

// ============================================================================
// TIMELINE
// ============================================================================

export interface TimelineBlock {
  id: string;
  dayPlanId: string;
  orderIndex: number;
  type: TimelineBlockType;
  label: string;
  description?: string;
  startTime: string;
  endTime: string;
  duration: number;
  sceneBlockId?: string;
  setupId?: string;
  przestawkaId?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'skipped';
}

// ============================================================================
// COMPLEXITY & MODELS
// ============================================================================

export interface ComplexityProfile {
  sceneCount: number;
  setupCount: number;
  przestawkaCount: number;
  cameraCount: number;
  talentCount: number;
  crewCount: number;
  clientCount: number;
  extrasCount: number;
  totalPeopleOnSet: number;
  coordinationOverhead: number;
  gearComplexity: number;
  coverageScore: number;
  overtimeRisk: 'low' | 'medium' | 'high';
  bufferAdequacy: 'insufficient' | 'adequate' | 'comfortable';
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

export interface CrewMember {
  role: CrewRole;
  count: number;
  isRequired: boolean;
}

export interface CrewModel {
  recommended: CrewMember[];
  minimum: CrewMember[];
  premium: CrewMember[];
  totalCrewCount: number;
  totalCost: number;
}

export interface GearItem {
  type: string;
  name: string;
  quantity: number;
  isRequired: boolean;
  dailyRate?: number;
}

export interface GearModel {
  cameras: GearItem[];
  lighting: GearItem[];
  audio: GearItem[];
  grip: GearItem[];
  special: GearItem[];
  totalItems: number;
  totalCost: number;
}

// ============================================================================
// COST
// ============================================================================

export interface CostDriver {
  id: string;
  type: string;
  label: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  amount?: number;
  isAvoidable: boolean;
  alternativeDescription?: string;
}

export interface CostEstimate {
  min: number;
  likely: number;
  max: number;
  currency: string;
  breakdown: Array<{
    category: string;
    label: string;
    amount: number;
    isVariable: boolean;
  }>;
}

// ============================================================================
// ASSUMPTIONS & RISKS
// ============================================================================

export interface DayPlanAssumption {
  id: string;
  category: string;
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
// DAY PLAN
// ============================================================================

export interface DayPlan {
  id: string;
  projectId: string;
  quoteId?: string;
  date: string;
  timezone: string;
  callTime: string;
  wrapTime: string;
  locationName?: string;
  locationType: 'studio' | 'client_office' | 'outdoor' | 'mixed' | 'tbd';
  sceneBlocks: SceneBlock[];
  timeline: TimelineBlock[];
  complexityProfile: ComplexityProfile;
  crewModel: CrewModel;
  gearModel: GearModel;
  totalDuration: TimeRange;
  confidence: number;
  costDrivers: CostDriver[];
  estimatedCost?: CostEstimate;
  assumptions: DayPlanAssumption[];
  risks: DayPlanRisk[];
  variant: 'A' | 'B' | 'C';
  variantLabel: string;
  variantDescription: string;
  status: DayPlanStatus;
  approvedBy?: string;
  approvedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// REQUEST/RESPONSE
// ============================================================================

export interface GenerateDayPlanInput {
  projectId: string;
  quoteId?: string;
  date: string;
  callTime?: string;
  locationName?: string;
  locationType?: DayPlan['locationType'];
  sceneTypes: SceneType[];
  participants: Array<{
    name: string;
    role: ParticipantRole;
    isOnCamera: boolean;
  }>;
  estimatedPeopleOnSet?: number;
  coveragePreference?: 'budget' | 'balanced' | 'premium';
  preferredCameraCount?: number;
  notes?: string;
  // If true, backend should avoid emitting low-impact smart questions
  presetApplied?: boolean;
  // Optional key of the applied preset (e.g., 'podcast-2p')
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
  impactScore: number;
  affectsFields: string[];
  defaultValue?: string;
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
    overtimeRisk: 'low' | 'medium' | 'high';
  }>;
}

export interface DayPlanOptionsResponse {
  sessionId: string;
  options: DayPlanOption[];
  smartQuestions?: DayPlanSmartQuestion[];
  // Optional prefilled answers from preset defaults
  prefilledAnswers?: Record<string, string>;
  comparisonMatrix: ComparisonMatrix;
}

// ============================================================================
// HELPERS
// ============================================================================

export const SCENE_TYPE_LABELS: Record<SceneType, { en: string; pl: string }> = {
  PODCAST: { en: 'Podcast', pl: 'Podcast' },
  INTERVIEW: { en: 'Interview', pl: 'Wywiad' },
  SOLO_QA: { en: 'Solo Q&A', pl: 'Q&A Solo' },
  PANEL: { en: 'Panel Discussion', pl: 'Panel dyskusyjny' },
  BROLL: { en: 'B-Roll', pl: 'B-Roll' },
  PRODUCT_DEMO: { en: 'Product Demo', pl: 'Demo produktu' },
  TESTIMONIAL: { en: 'Testimonial', pl: 'Testimonial' },
  TALKING_HEAD: { en: 'Talking Head', pl: 'Talking Head' },
  SOCIAL_CONTENT: { en: 'Social Content', pl: 'Content Social' },
  PHOTO_SESSION: { en: 'Photo Session', pl: 'Sesja foto' },
  CUSTOM: { en: 'Custom', pl: 'Własny' },
};

export const PRZESTAWKA_LABELS: Record<PrzestawkaType, { en: string; pl: string }> = {
  MINOR: { en: 'Minor Reposition', pl: 'Drobna zmiana' },
  STANDARD: { en: 'Standard Setup Change', pl: 'Standardowa przestawka' },
  MAJOR: { en: 'Major Rebuild', pl: 'Pełna przebudowa' },
  LOCATION_CHANGE: { en: 'Location Change', pl: 'Zmiana lokacji' },
};

export const TIMELINE_BLOCK_COLORS: Record<TimelineBlockType, string> = {
  CALL_TIME: '#6B7280',
  SETUP: '#3B82F6',
  RECORD: '#10B981',
  PRZESTAWKA: '#F59E0B',
  BREAK: '#8B5CF6',
  LUNCH: '#EC4899',
  BUFFER: '#9CA3AF',
  TEARDOWN: '#6B7280',
  WRAP: '#374151',
};

export const CREW_ROLE_LABELS: Record<CrewRole, { en: string; pl: string }> = {
  DIRECTOR: { en: 'Director', pl: 'Reżyser' },
  CAMERA_OP: { en: 'Camera Operator', pl: 'Operator kamery' },
  GAFFER: { en: 'Gaffer', pl: 'Gaffer' },
  SOUND_OP: { en: 'Sound Operator', pl: 'Dźwiękowiec' },
  GRIP: { en: 'Grip', pl: 'Grip' },
  MAKEUP: { en: 'Makeup Artist', pl: 'Makijażysta' },
  PRODUCTION_ASSISTANT: { en: 'Production Assistant', pl: 'Asystent produkcji' },
  DIT: { en: 'DIT', pl: 'DIT' },
  TELEPROMPTER_OP: { en: 'Teleprompter Operator', pl: 'Operator promptera' },
  DRONE_OP: { en: 'Drone Operator', pl: 'Operator drona' },
};
