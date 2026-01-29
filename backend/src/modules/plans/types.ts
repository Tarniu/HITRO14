/**
 * PLANS MODULE TYPES
 * 
 * Shared types for session planning, constraints, and scheduling
 */

// ============================================================================
// SESSION PLAN TYPES
// ============================================================================

export interface SessionPlan {
  id: string;
  projectId: string;
  orderId?: string;
  title: string;
  date: string;
  locationId?: string;
  locationName?: string;
  segments: Segment[];
  constraints: Constraint[];
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  currentDraftId?: string;
}

export interface Segment {
  id: string;
  sessionPlanId: string;
  type: string;
  title: string;
  description?: string;
  participants: Participant[];
  resources: Resource[];
  durationMinutes: number;
  setupBufferMinutes: number;
  teardownBufferMinutes: number;
  earliestStart?: string;
  latestEnd?: string;
  fixedStart?: string;
  priority: string;
  isFlexible: boolean;
  orderIndex: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  segmentId: string;
  userId?: string;
  talentId?: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  isRequired: boolean;
  constraints: ParticipantConstraint[];
  constraintsSubmittedAt?: string;
  portalToken?: string;
  portalSentAt?: string;
  status: string;
}

export interface ParticipantConstraint {
  id: string;
  participantId: string;
  type: string;
  priority: string;
  timeValue?: string;
  durationMinutes?: number;
  windowStart?: string;
  windowEnd?: string;
  preference?: string;
  reason?: string;
  submittedAt: string;
  submittedVia: string;
}

export interface Resource {
  id: string;
  segmentId: string;
  type: string;
  name: string;
  resourceId?: string;
  isRequired: boolean;
  quantity: number;
  notes?: string;
}

export interface Constraint {
  id: string;
  sessionPlanId: string;
  type: string;
  priority: string;
  createdBy: string;
  createdAt: string;
  reason?: string;
  data: Record<string, unknown>;
}

export interface SessionPlanEvent {
  id: string;
  sessionPlanId: string;
  type: string;
  description: string;
  details?: Record<string, unknown>;
  actorId: string;
  actorName: string;
  actorType: string;
  occurredAt: string;
}

// ============================================================================
// CONSTRAINT TYPES
// ============================================================================

export interface ConstraintValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ConflictDetectionResult {
  hasConflicts: boolean;
  conflicts: ConstraintConflict[];
}

export interface ConstraintConflict {
  id: string;
  constraintAId: string;
  constraintBId: string;
  type: 'OVERLAP' | 'DEPENDENCY_CYCLE' | 'IMPOSSIBLE' | 'INSUFFICIENT_TIME';
  severity: 'BLOCKING' | 'WARNING';
  description: string;
  resolution?: string;
}

// ============================================================================
// SCHEDULER TYPES
// ============================================================================

export interface ScheduleBlock {
  id: string;
  segmentId: string;
  segmentType: string;
  segmentTitle: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  setupStartTime?: string;
  teardownEndTime?: string;
  participantIds: string[];
  placementReason: string;
  color?: string;
}

export interface ParticipantSummary {
  participantId: string;
  participantName: string;
  arrivalTime: string;
  departureTime: string;
  totalOnSiteMinutes: number;
  segmentIds: string[];
  totalIdleMinutes: number;
  maxIdleGapMinutes: number;
  idleGaps: { start: string; end: string; minutes: number }[];
  constraintsSatisfied: boolean;
  violatedConstraints?: string[];
}

export interface SoftConstraintViolation {
  constraintId: string;
  constraintType: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  suggestion?: string;
}

export interface ScheduleWarning {
  type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  affectedSegmentIds?: string[];
  affectedParticipantIds?: string[];
  suggestion?: string;
}

export interface MissingConstraint {
  participantId: string;
  participantName: string;
  missingType: string;
  question: string;
  isBlocking: boolean;
}

export interface CostDriver {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  explanation: string;
  estimatedCost: number;
  isRange: boolean;
  costRangeMin?: number;
  costRangeMax?: number;
  canAvoid: boolean;
  avoidSuggestion?: string;
}

export interface CostImpact {
  hasImpact: boolean;
  drivers: CostDriver[];
  totalAdditionalCost: number;
  currency: 'PLN' | 'USD' | 'EUR';
  requiresClientApproval: boolean;
}

export interface ScheduleDraft {
  id: string;
  sessionPlanId: string;
  label: string;
  description: string;
  blocks: ScheduleBlock[];
  dayStartTime: string;
  dayEndTime: string;
  totalDurationMinutes: number;
  participantSummaries: ParticipantSummary[];
  hardConstraintsSatisfied: boolean;
  softConstraintsViolated: SoftConstraintViolation[];
  warnings: ScheduleWarning[];
  costImpact?: CostImpact;
  recommendations: string[];
  missingConstraints: MissingConstraint[];
  score: number;
  isRecommended: boolean;
  computedAt: string;
  computedByVersion: string;
}

export interface ScheduleOptionsResponse {
  sessionPlanId: string;
  options: ScheduleDraft[];
  recommendedOptionId: string;
  hasConflicts: boolean;
  conflictDescription?: string;
  missingConstraints: MissingConstraint[];
  computedAt: string;
}
