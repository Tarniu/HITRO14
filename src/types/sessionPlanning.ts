/**
 * SESSION PLANNING TYPES
 * 
 * Constraint-Based Scheduling & Dependency Planner
 * For multi-segment shoot days with participant constraints
 */

// ============================================================================
// SESSION PLAN (Day Plan)
// ============================================================================

export interface SessionPlan {
  id: string;
  projectId: string;
  orderId?: string;
  
  // Basic info
  title: string;
  date: string; // ISO date "2026-01-26"
  locationId?: string;
  locationName?: string;
  
  // Segments (blocks of work)
  segments: Segment[];
  
  // All constraints for this day
  constraints: Constraint[];
  
  // Computed schedules
  currentDraft?: ScheduleDraft;
  alternativeDrafts?: ScheduleDraft[];
  selectedDraftId?: string;
  
  // Status
  status: SessionPlanStatus;
  
  // Metadata
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  
  // PM notes
  notes?: string;
}

export type SessionPlanStatus = 
  | 'DRAFT'              // PM is building the plan
  | 'AWAITING_CONSTRAINTS' // Waiting for participant input
  | 'CONFLICT'           // Has unsolvable conflicts
  | 'READY'              // Schedule computed, ready to confirm
  | 'CONFIRMED'          // Locked, participants notified
  | 'IN_PROGRESS'        // Shoot day in progress
  | 'COMPLETED';         // Done

// ============================================================================
// SEGMENT (Block of Work)
// ============================================================================

export interface Segment {
  id: string;
  sessionPlanId: string;
  
  // Type & naming
  type: SegmentType;
  title: string;
  description?: string;
  
  // Participants
  participants: SegmentParticipant[];
  
  // Resources needed
  resources: SegmentResource[];
  
  // Timing
  durationMinutes: number;
  setupBufferMinutes: number;   // Time before segment for setup
  teardownBufferMinutes: number; // Time after for cleanup
  
  // Scheduling constraints (optional overrides)
  earliestStart?: string;  // "08:00"
  latestEnd?: string;      // "18:00"
  fixedStart?: string;     // "11:00" - must start exactly at this time
  
  // Priority
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  isFlexible: boolean;     // Can be moved to another day if needed
  
  // Order
  orderIndex: number;
  
  // Computed (filled by scheduler)
  scheduledStart?: string;
  scheduledEnd?: string;
  
  // Status
  status: SegmentStatus;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

export type SegmentType = 
  | 'PODCAST'           // Multi-person podcast/interview
  | 'SOLO_QA'           // Individual camera recording
  | 'INTERVIEW'         // 1-on-1 interview
  | 'BROLL'             // B-roll / cutaway shots
  | 'SETUP'             // Technical setup time
  | 'BREAK'             // Lunch/coffee break
  | 'TRAVEL_BUFFER'     // Time between locations
  | 'REHEARSAL'         // Rehearsal / run-through
  | 'PHOTO_SESSION'     // Photo shoot
  | 'OTHER';

export type SegmentStatus = 
  | 'PLANNED'
  | 'SCHEDULED'    // Has computed time
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

// ============================================================================
// SEGMENT PARTICIPANT
// ============================================================================

export interface SegmentParticipant {
  id: string;
  segmentId: string;
  
  // Person
  userId?: string;        // If registered user
  talentId?: string;      // If talent profile
  name: string;
  email?: string;
  phone?: string;
  
  // Role in segment
  role: ParticipantRole;
  isRequired: boolean;    // Segment cannot proceed without them
  
  // Their constraints (collected via portal)
  constraints: ParticipantConstraint[];
  constraintsSubmittedAt?: string;
  
  // Portal access
  portalToken?: string;   // Unique token for constraint portal
  portalSentAt?: string;
  
  // Computed
  scheduledArrival?: string;
  scheduledDeparture?: string;
  totalIdleMinutes?: number;
  
  // Status
  status: ParticipantStatus;
}

export type ParticipantRole = 
  | 'GUEST'           // Podcast guest, interviewee
  | 'HOST'            // Podcast host
  | 'TALENT'          // On-camera talent
  | 'DIRECTOR'        // Director
  | 'CAMERA_OP'       // Camera operator
  | 'SOUND_OP'        // Sound operator
  | 'PRODUCER'        // Producer/PM
  | 'CLIENT'          // Client representative
  | 'CREW'            // General crew
  | 'OTHER';

export type ParticipantStatus = 
  | 'INVITED'         // Portal link sent
  | 'PENDING'         // Awaiting their constraints
  | 'CONFIRMED'       // Constraints received
  | 'CONFLICT'        // Their constraints cause conflict
  | 'CANCELLED';

// ============================================================================
// PARTICIPANT CONSTRAINT (from Portal)
// ============================================================================

export interface ParticipantConstraint {
  id: string;
  participantId: string;
  type: ParticipantConstraintType;
  
  // Values (depending on type)
  timeValue?: string;      // "10:30" for arrival/departure
  durationMinutes?: number; // For max idle time
  windowStart?: string;    // "08:00" for availability window
  windowEnd?: string;      // "12:00"
  preference?: 'MORNING' | 'AFTERNOON' | 'EVENING';
  
  // Priority
  priority: 'HARD' | 'SOFT';
  
  // Reason (optional explanation)
  reason?: string;
  
  // Source
  submittedAt: string;
  submittedVia: 'PORTAL' | 'PM' | 'SYSTEM';
}

export type ParticipantConstraintType = 
  | 'ARRIVAL_TIME'        // "I arrive at 10:30"
  | 'DEPARTURE_TIME'      // "I must leave by 14:00"
  | 'AVAILABILITY_WINDOW' // "I can only do 08:00-12:00"
  | 'MAX_IDLE_TIME'       // "I can't wait more than 30 min"
  | 'PREFER_MORNING'      // Soft preference
  | 'PREFER_AFTERNOON'
  | 'PREFER_EVENING'
  | 'CANNOT_SAME_DAY_AS'  // "I can't be there same day as person X"
  | 'MUST_SAME_DAY_AS';   // "I must be there same day as person X"

// ============================================================================
// SEGMENT RESOURCE
// ============================================================================

export interface SegmentResource {
  id: string;
  segmentId: string;
  
  type: ResourceType;
  name: string;
  resourceId?: string;  // Reference to resource catalog
  
  isRequired: boolean;
  quantity: number;
  
  // Scheduling note
  notes?: string;
}

export type ResourceType = 
  | 'STUDIO_ROOM'
  | 'CAMERA_KIT'
  | 'AUDIO_KIT'
  | 'LIGHTING_KIT'
  | 'TELEPROMPTER'
  | 'BACKDROP'
  | 'PROPS'
  | 'VEHICLE'
  | 'OTHER';

// ============================================================================
// CONSTRAINT (Global / Segment-level)
// ============================================================================

export type Constraint = 
  | FixedStartConstraint
  | DependencyConstraint
  | ResourceConflictConstraint
  | ParticipantArrivalConstraint
  | ParticipantDepartureConstraint
  | MaxIdleTimeConstraint
  | AvailabilityWindowConstraint
  | PreferenceConstraint
  | BufferConstraint
  | SameDayConstraint;

export interface BaseConstraint {
  id: string;
  sessionPlanId: string;
  priority: 'HARD' | 'SOFT';
  createdBy: string;
  createdAt: string;
  reason?: string;
}

export interface FixedStartConstraint extends BaseConstraint {
  type: 'FIXED_START';
  segmentId: string;
  fixedTime: string; // "11:00"
}

export interface DependencyConstraint extends BaseConstraint {
  type: 'DEPENDENCY';
  segmentId: string;      // This segment...
  dependsOnSegmentId: string; // ...must come after this one
  relation: 'AFTER' | 'IMMEDIATELY_AFTER';
  bufferMinutes?: number; // Min time between them
}

export interface ResourceConflictConstraint extends BaseConstraint {
  type: 'RESOURCE_CONFLICT';
  resourceId: string;
  resourceName: string;
  affectedSegmentIds: string[];
}

export interface ParticipantArrivalConstraint extends BaseConstraint {
  type: 'PARTICIPANT_ARRIVAL';
  participantId: string;
  participantName: string;
  arrivalTime: string; // "10:30"
  affectedSegmentIds: string[];
}

export interface ParticipantDepartureConstraint extends BaseConstraint {
  type: 'PARTICIPANT_DEPARTURE';
  participantId: string;
  participantName: string;
  departureTime: string; // "14:00"
  affectedSegmentIds: string[];
}

export interface MaxIdleTimeConstraint extends BaseConstraint {
  type: 'MAX_IDLE_TIME';
  participantId: string;
  participantName: string;
  maxIdleMinutes: number;
}

export interface AvailabilityWindowConstraint extends BaseConstraint {
  type: 'AVAILABILITY_WINDOW';
  participantId: string;
  participantName: string;
  windowStart: string; // "08:00"
  windowEnd: string;   // "12:00"
  affectedSegmentIds: string[];
}

export interface PreferenceConstraint extends BaseConstraint {
  type: 'PREFERENCE';
  participantId?: string;
  segmentId?: string;
  preference: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'EARLY' | 'LATE';
}

export interface BufferConstraint extends BaseConstraint {
  type: 'BUFFER';
  segmentId: string;
  bufferType: 'SETUP' | 'TEARDOWN' | 'TRAVEL';
  durationMinutes: number;
}

export interface SameDayConstraint extends BaseConstraint {
  type: 'SAME_DAY';
  participantIds: string[];
  mustBeSameDay: boolean; // true = must, false = cannot
}

// ============================================================================
// SCHEDULE DRAFT (Computed Schedule Option)
// ============================================================================

export interface ScheduleDraft {
  id: string;
  sessionPlanId: string;
  
  // Option label
  label: string; // "Option A - Best Fit", "Option B - Longer Day"
  description: string;
  
  // Computed timeline
  blocks: ScheduleBlock[];
  
  // Day summary
  dayStartTime: string;    // "07:30"
  dayEndTime: string;      // "18:00"
  totalDurationMinutes: number;
  
  // Participant summary
  participantSummaries: ParticipantScheduleSummary[];
  
  // Constraint satisfaction
  hardConstraintsSatisfied: boolean;
  softConstraintsViolated: SoftConstraintViolation[];
  
  // Warnings
  warnings: ScheduleWarning[];
  
  // Cost impact
  costImpact?: CostImpact;
  
  // Recommendations
  recommendations: string[];
  missingConstraints: MissingConstraint[];
  
  // Scoring
  score: number; // 0-100, higher is better
  isRecommended: boolean;
  
  // Metadata
  computedAt: string;
  computedByVersion: string;
}

export interface ScheduleBlock {
  id: string;
  segmentId: string;
  segmentType: SegmentType;
  segmentTitle: string;
  
  // Timing
  startTime: string;  // "11:00"
  endTime: string;    // "12:30"
  durationMinutes: number;
  
  // Buffers (included in block)
  setupStartTime?: string;
  teardownEndTime?: string;
  
  // Participants in this block
  participantIds: string[];
  
  // Reasoning
  placementReason: string; // "Fixed start due to Norbert arrival at 10:30"
  
  // Visual
  color?: string;
}

export interface ParticipantScheduleSummary {
  participantId: string;
  participantName: string;
  
  // Their day
  arrivalTime: string;
  departureTime: string;
  totalOnSiteMinutes: number;
  
  // Segments
  segmentIds: string[];
  
  // Idle time
  totalIdleMinutes: number;
  maxIdleGapMinutes: number;
  idleGaps: { start: string; end: string; minutes: number }[];
  
  // Constraint satisfaction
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
  type: ScheduleWarningType;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  affectedSegmentIds?: string[];
  affectedParticipantIds?: string[];
  suggestion?: string;
}

export type ScheduleWarningType = 
  | 'LONG_DAY'              // Day exceeds 10 hours
  | 'EARLY_CALL'            // Day starts before 07:00
  | 'LATE_FINISH'           // Day ends after 20:00
  | 'HIGH_IDLE_TIME'        // Participant waits > 60 min
  | 'TIGHT_TRANSITION'      // < 15 min between segments
  | 'OVERTIME_RISK'         // May trigger overtime costs
  | 'MISSING_BREAK'         // No lunch break scheduled
  | 'RESOURCE_OVERLAP'      // Resource used in parallel (might be ok)
  | 'TRAVEL_TIME_TIGHT';    // Travel buffer may be insufficient

export interface MissingConstraint {
  participantId: string;
  participantName: string;
  missingType: ParticipantConstraintType;
  question: string; // "At what time will Norbert arrive?"
  isBlocking: boolean; // Cannot compute valid schedule without it
}

// ============================================================================
// COST IMPACT (Schedule-driven)
// ============================================================================

export interface CostImpact {
  hasImpact: boolean;
  
  // Detected drivers
  drivers: CostDriver[];
  
  // Total impact
  totalAdditionalCost: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Comparison
  baselineCost?: number;
  percentageIncrease?: number;
  
  // Requires approval?
  requiresClientApproval: boolean;
  
  // Change order (if needed)
  changeOrderDraftId?: string;
}

export interface CostDriver {
  type: CostDriverType;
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

export type CostDriverType = 
  | 'EXTRA_DAY_REQUIRED'
  | 'EXTENDED_DAY'         // > 8h, overtime
  | 'EARLY_CALL_TIME'      // Before 07:00
  | 'LATE_WRAP'            // After 20:00
  | 'SECOND_LOCATION'
  | 'ADDITIONAL_CREW'
  | 'RUSH_BOOKING'
  | 'WEEKEND_WORK'
  | 'HOLIDAY_WORK';

// ============================================================================
// SCHEDULE DECISION
// ============================================================================

export interface ScheduleDecision {
  id: string;
  sessionPlanId: string;
  
  // What was selected
  selectedDraftId: string;
  selectedDraftLabel: string;
  
  // By whom
  decidedBy: string;
  decidedByRole: 'PM' | 'ADMIN' | 'CLIENT';
  decidedAt: string;
  
  // Reasoning
  reason?: string;
  
  // Cost approval (if needed)
  costApprovalRequired: boolean;
  costApprovalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  costApprovalBy?: string;
  costApprovalAt?: string;
}

// ============================================================================
// SCHEDULE DIFF (Why Changed)
// ============================================================================

export interface ScheduleDiff {
  id: string;
  sessionPlanId: string;
  
  // Trigger
  triggeredBy: 'CONSTRAINT_ADDED' | 'CONSTRAINT_REMOVED' | 'SEGMENT_ADDED' | 'SEGMENT_REMOVED' | 'MANUAL_OVERRIDE' | 'RECOMPUTE';
  triggerDescription: string;
  triggerConstraintId?: string;
  
  // Before/After
  previousDraftId?: string;
  newDraftId: string;
  
  // Changes
  changes: ScheduleChange[];
  
  // Impact summary
  impactSummary: string;
  
  // Timestamp
  occurredAt: string;
}

export interface ScheduleChange {
  type: 'SEGMENT_MOVED' | 'SEGMENT_ADDED' | 'SEGMENT_REMOVED' | 'TIME_CHANGED' | 'ORDER_CHANGED';
  segmentId?: string;
  segmentTitle?: string;
  
  description: string;
  reason: string;
  
  // Time change details
  previousStart?: string;
  newStart?: string;
  previousEnd?: string;
  newEnd?: string;
}

// ============================================================================
// EVENTS
// ============================================================================

export type SessionPlanEventType = 
  | 'SESSION_PLAN_CREATED'
  | 'SEGMENT_ADDED'
  | 'SEGMENT_UPDATED'
  | 'SEGMENT_REMOVED'
  | 'CONSTRAINT_ADDED'
  | 'CONSTRAINT_REMOVED'
  | 'PARTICIPANT_INVITED'
  | 'PARTICIPANT_CONSTRAINTS_SUBMITTED'
  | 'SCHEDULE_RECOMPUTED'
  | 'SCHEDULE_CONFLICT_DETECTED'
  | 'SCHEDULE_OPTION_SELECTED'
  | 'SESSION_PLAN_CONFIRMED'
  | 'SESSION_PLAN_LOCKED'
  | 'COST_IMPACT_DETECTED'
  | 'CHANGE_ORDER_CREATED';

export interface SessionPlanEvent {
  id: string;
  sessionPlanId: string;
  type: SessionPlanEventType;
  
  description: string;
  details?: Record<string, unknown>;
  
  // Actor
  actorId: string;
  actorName: string;
  actorType: 'PM' | 'ADMIN' | 'PARTICIPANT' | 'SYSTEM';
  
  // Timestamp
  occurredAt: string;
}

// ============================================================================
// API PAYLOADS
// ============================================================================

export interface CreateSessionPlanRequest {
  projectId: string;
  orderId?: string;
  title: string;
  date: string;
  locationId?: string;
  locationName?: string;
  notes?: string;
}

export interface AddSegmentRequest {
  type: SegmentType;
  title: string;
  description?: string;
  durationMinutes: number;
  setupBufferMinutes?: number;
  teardownBufferMinutes?: number;
  participants?: Omit<SegmentParticipant, 'id' | 'segmentId' | 'constraints' | 'status'>[];
  resources?: Omit<SegmentResource, 'id' | 'segmentId'>[];
  priority?: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  isFlexible?: boolean;
  earliestStart?: string;
  latestEnd?: string;
  fixedStart?: string;
}

export interface AddConstraintRequest {
  type: Constraint['type'];
  priority: 'HARD' | 'SOFT';
  reason?: string;
  
  // Type-specific fields
  segmentId?: string;
  dependsOnSegmentId?: string;
  participantId?: string;
  participantName?: string;
  timeValue?: string;
  durationMinutes?: number;
  windowStart?: string;
  windowEnd?: string;
  preference?: string;
  resourceId?: string;
  resourceName?: string;
  affectedSegmentIds?: string[];
  participantIds?: string[];
  mustBeSameDay?: boolean;
  relation?: 'AFTER' | 'IMMEDIATELY_AFTER';
  bufferMinutes?: number;
  bufferType?: 'SETUP' | 'TEARDOWN' | 'TRAVEL';
}

export interface SubmitParticipantConstraintsRequest {
  participantId: string;
  token: string;
  constraints: {
    type: ParticipantConstraintType;
    priority: 'HARD' | 'SOFT';
    timeValue?: string;
    durationMinutes?: number;
    windowStart?: string;
    windowEnd?: string;
    preference?: 'MORNING' | 'AFTERNOON' | 'EVENING';
    reason?: string;
  }[];
}

export interface SelectScheduleOptionRequest {
  draftId: string;
  reason?: string;
}

export interface RecomputeScheduleRequest {
  force?: boolean;
}

// ============================================================================
// API RESPONSES
// ============================================================================

export interface ScheduleOptionsResponse {
  sessionPlanId: string;
  options: ScheduleDraft[];
  recommendedOptionId: string;
  hasConflicts: boolean;
  conflictDescription?: string;
  missingConstraints: MissingConstraint[];
  computedAt: string;
}

export interface ScheduleDiffResponse {
  sessionPlanId: string;
  diffs: ScheduleDiff[];
  currentDraftId?: string;
}

export interface ParticipantPortalData {
  sessionPlanId: string;
  sessionTitle: string;
  sessionDate: string;
  locationName?: string;
  
  participant: {
    id: string;
    name: string;
    role: ParticipantRole;
  };
  
  segments: {
    id: string;
    title: string;
    type: SegmentType;
    durationMinutes: number;
    otherParticipants: string[];
  }[];
  
  existingConstraints: ParticipantConstraint[];
  
  questions: {
    type: ParticipantConstraintType;
    question: string;
    isRequired: boolean;
  }[];
}
