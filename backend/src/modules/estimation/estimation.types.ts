/**
 * ESTIMATION TYPES
 * 
 * Time estimation with confidence scoring
 */

// ============================================================================
// INPUT TYPES
// ============================================================================

export interface EstimationIntent {
  id: string;
  
  // What we're estimating
  jobType: JobType;
  templateId?: string;  // If mapping to specific SOP
  
  // Scope
  participantCount: number;
  segmentTypes: string[];  // e.g., ['podcast', 'photo_session']
  
  // Location
  locationType: 'studio' | 'client_location' | 'outdoor' | 'tbd';
  travelDistanceKm?: number;
  
  // Schedule
  preferredDate?: string;
  isRush?: boolean;
  isSplitDay?: boolean;  // Multiple locations/sessions
  isWeekend?: boolean;
  
  // Add-ons
  addOns: string[];  // e.g., ['shorts_pack_10', 'raw_files']
  
  // Client constraints
  clientConstraints?: ClientConstraint[];
  
  // Meta
  createdAt: string;
  updatedAt: string;
}

export type JobType = 
  | 'qa_4k'
  | 'podcast'
  | 'photo_session'
  | 'video_production'
  | 'event_coverage'
  | 'corporate_interview'
  | 'custom';

export interface ClientConstraint {
  type: 'arrival_time' | 'departure_time' | 'break_required' | 'specific_setup';
  value: string;
  priority: 'hard' | 'soft';
}

// ============================================================================
// OUTPUT TYPES
// ============================================================================

export interface TimeEstimate {
  min: number;       // minutes - optimistic
  likely: number;    // minutes - most probable (P50)
  max: number;       // minutes - pessimistic (P95)
  confidence: number; // 0-1
  
  // Breakdown
  breakdown: StepEstimate[];
  
  // What affects confidence
  uncertaintySources: UncertaintySource[];
  
  // Assumptions made
  assumptions: EstimationAssumption[];
}

export interface StepEstimate {
  stepId: string;
  stepName: string;
  stepType: string;
  
  min: number;
  likely: number;
  max: number;
  
  // Historical data quality
  sampleSize: number;
  variance: number;
}

export interface UncertaintySource {
  source: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  canResolve: boolean;
  resolutionQuestion?: string;
}

export interface EstimationAssumption {
  key: string;
  value: string;
  description: string;
  affectsTime: boolean;
  affectsCost: boolean;
}

// ============================================================================
// HISTORICAL METRICS (for learning)
// ============================================================================

export interface StepMetricsRecord {
  id: string;
  templateId: string;
  stepId: string;
  stepType: string;
  
  // Actual execution data
  actualDurationMinutes: number;
  estimatedDurationMinutes: number;
  
  // Context
  jobType: JobType;
  participantCount: number;
  locationType: string;
  talentId?: string;
  talentLevel?: string;
  
  // Outcomes
  hadBlocker: boolean;
  blockerType?: string;
  revisionCount: number;
  
  // Meta
  runId: string;
  completedAt: string;
  createdAt: string;
}

export interface JobTypeMetrics {
  jobType: JobType;
  sampleSize: number;
  
  // Duration percentiles (minutes)
  durationP50: number;
  durationP80: number;
  durationP95: number;
  
  // Variance
  standardDeviation: number;
  coefficientOfVariation: number;  // CV = std/mean
  
  // Success metrics
  onTimeRate: number;
  blockerRate: number;
  avgRevisions: number;
  
  // Last updated
  calculatedAt: string;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreateEstimationIntentDto {
  jobType: JobType;
  templateId?: string;
  participantCount: number;
  segmentTypes: string[];
  locationType: 'studio' | 'client_location' | 'outdoor' | 'tbd';
  travelDistanceKm?: number;
  preferredDate?: string;
  isRush?: boolean;
  isSplitDay?: boolean;
  isWeekend?: boolean;
  addOns?: string[];
  clientConstraints?: ClientConstraint[];
}

export interface EstimationResultDto {
  intentId: string;
  timeEstimate: TimeEstimate;
  
  // Follow-up questions to reduce uncertainty
  followUpQuestions: FollowUpQuestion[];
  
  // Is this estimate reliable enough?
  isActionable: boolean;
  actionableThreshold: number;  // confidence threshold used
}

export interface FollowUpQuestion {
  id: string;
  questionKey: string;
  questionText: {
    pl: string;
    en: string;
  };
  answerType: 'single_choice' | 'multi_choice' | 'time' | 'number' | 'text';
  options?: { value: string; label: { pl: string; en: string } }[];
  impactScore: number;  // How much answering reduces uncertainty (0-100)
  affectsField: string;  // Which intent field this updates
}

export interface AnswerFollowUpDto {
  questionId: string;
  answer: string | string[] | number;
}

// ============================================================================
// CALIBRATION
// ============================================================================

export interface CalibrationRecord {
  id: string;
  intentId: string;
  runId: string;
  
  // What we predicted
  estimatedMin: number;
  estimatedLikely: number;
  estimatedMax: number;
  estimatedConfidence: number;
  
  // What actually happened
  actualDuration: number;
  actualBlockers: number;
  actualRevisions: number;
  
  // Accuracy metrics
  absoluteError: number;      // |actual - likely|
  percentageError: number;    // |actual - likely| / actual
  wasWithinRange: boolean;    // actual between min and max?
  
  // Meta
  jobType: JobType;
  participantCount: number;
  createdAt: string;
}
