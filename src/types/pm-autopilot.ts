/**
 * HITRO Production Manager Autopilot
 * 
 * Mission Control for PMs:
 * - Auto-assign PM
 * - Next Best Action engine
 * - Playbooks & checklists
 * - Gates system
 * - Zero guessing
 */

/**
 * PM Certification Level
 */
export type PMCertificationLevel = 
  | 'HITRO_CERTIFIED_PM'            // Full certification
  | 'JUNIOR_PM'                     // Training/supervised
  | 'ADMIN_FALLBACK';               // Admin acting as PM

/**
 * Project Gate
 */
export type ProjectGate = 
  | 'PM_ASSIGNED'
  | 'PAYMENT_RECEIVED'
  | 'BRIEF_COMPLETE'
  | 'OUTCOME_PLAN'                  // Soft gate
  | 'CREW_ASSIGNED'
  | 'LEGAL_COMPLETE'
  | 'SCHEDULE_CONFIRMED';

/**
 * Gate Status
 */
export type GateStatus = 
  | 'BLOCKED'                       // Hard blocker
  | 'INCOMPLETE'                    // Needs action
  | 'IN_PROGRESS'                   // Being worked on
  | 'COMPLETE'                      // Done
  | 'SKIPPED';                      // Intentionally skipped

/**
 * Next Action Priority
 */
export type NextActionPriority = 
  | 'CRITICAL'                      // Blocks project
  | 'HIGH'                          // Deadline soon
  | 'MEDIUM'                        // Important
  | 'LOW';                          // Nice to have

/**
 * Next Action Type
 */
export type NextActionType = 
  | 'REQUEST_BRIEF'
  | 'REQUEST_PAYMENT'
  | 'ASSIGN_CREW'
  | 'MATCH_CREW'
  | 'REQUEST_ASSETS'
  | 'REQUEST_APPROVAL'
  | 'SCHEDULE_CONSULTATION'
  | 'GENERATE_CONTRACT'
  | 'CONFIRM_LOCATION'
  | 'ORDER_GEAR'
  | 'RESOLVE_RISK'
  | 'REVIEW_FEEDBACK'
  | 'CONTACT_CLIENT'
  | 'ESCALATE';

/**
 * PM Assignment
 */
export interface PMAssignment {
  projectId: string;
  
  // PM
  pmId: string;
  pmName: string;
  pmCertification: PMCertificationLevel;
  
  // Assignment
  assignedBy: 'AUTO' | 'ADMIN' | 'CLIENT';
  assignedByUserId?: string;
  assignedAt: string;
  
  // Match reasoning
  matchScore?: number;              // 0-100
  matchReasons?: string[];          // ["free slot", "best on-time"]
  
  // SLA
  pmSLA: {
    responseTime: number;           // Hours
    checkInFrequency: string;       // e.g., "daily", "twice daily"
  };
  
  // Status
  accepted: boolean;
  acceptedAt?: string;
  declinedReason?: string;
}

/**
 * PM Availability
 */
export interface PMAvailability {
  pmId: string;
  pmName: string;
  
  // Certification
  certification: PMCertificationLevel;
  specializations: string[];        // ["Explainer", "Documentary", "Ads"]
  
  // Current load
  activeProjects: number;
  activeTasks: number;
  capacityPercentage: number;       // 0-100
  
  // Availability window
  availableFrom: string;
  availableUntil?: string;
  
  // Performance
  onTimeRate: number;               // 0-100
  communicationRating: number;      // 0-5
  reworkRate: number;               // 0-100 (lower is better)
  
  // Location (if relevant)
  location?: string;
  canTravelTo?: string[];
}

/**
 * PM Auto-Assignment Result
 */
export interface PMAutoAssignmentResult {
  projectId: string;
  
  // Suggestions (top 3)
  suggestions: Array<{
    pmId: string;
    pmName: string;
    matchScore: number;             // 0-100
    reasoning: string[];
    availability: string;
    currentLoad: string;
    pros: string[];
    cons?: string[];
    recommended: boolean;
  }>;
  
  // Fallback
  fallbackToAdmin: boolean;
  fallbackReason?: string;
  
  // Context
  projectRequirements: {
    type: string;
    deadline: string;
    rushProject: boolean;
    locationRequired: boolean;
  };
  
  generatedAt: string;
}

/**
 * Project Gates Status
 */
export interface ProjectGatesStatus {
  projectId: string;
  
  // Gates
  gates: {
    pmAssigned: GateStatusDetail;
    paymentReceived: GateStatusDetail;
    briefComplete: GateStatusDetail;
    outcomePlan: GateStatusDetail;
    crewAssigned: GateStatusDetail;
    legalComplete: GateStatusDetail;
    scheduleConfirmed: GateStatusDetail;
  };
  
  // Progress
  totalGates: number;
  completedGates: number;
  progressPercentage: number;
  
  // Blockers
  blockedBy: ProjectGate[];
  
  // Ready to start
  readyToStart: boolean;
  readyToStartMessage?: string;
  
  lastUpdated: string;
}

/**
 * Gate Status Detail
 */
export interface GateStatusDetail {
  gate: ProjectGate;
  status: GateStatus;
  
  // Progress
  completionPercentage?: number;
  
  // Details
  completedAt?: string;
  completedBy?: string;
  
  blockedReason?: string;
  blockedSince?: string;
  
  // Next action
  nextAction?: string;
  nextActionOwner?: 'PM' | 'CLIENT' | 'TALENT' | 'ADMIN';
  
  // Override
  skippedBy?: string;
  skipReason?: string;
}

/**
 * Next Best Action
 */
export interface NextBestAction {
  id: string;
  projectId: string;
  
  // Action
  type: NextActionType;
  priority: NextActionPriority;
  
  // Display
  title: string;
  description: string;
  estimatedTime: string;            // "15 sec", "5 min", "30 min"
  
  // Owner
  owner: 'PM' | 'CLIENT' | 'TALENT' | 'SYSTEM';
  
  // Deadline
  deadline?: string;
  deadlineLabel?: string;           // "ASAP", "Today", "Tomorrow"
  isOverdue: boolean;
  
  // CTA
  ctaLabel: string;
  ctaAction: string;                // URL or action identifier
  
  // Context
  context?: {
    blockedGate?: ProjectGate;
    relatedRisk?: string;
    relatedTaskId?: string;
  };
  
  // Status
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  completedAt?: string;
  
  createdAt: string;
}

/**
 * PM Mission Control
 */
export interface PMMissionControl {
  projectId: string;
  projectName: string;
  
  // PM
  pmAssignment: PMAssignment;
  
  // Next steps (max 3)
  nextSteps: NextBestAction[];
  
  // Gates
  gatesStatus: ProjectGatesStatus;
  
  // Coverage
  crewCoverage: CrewCoverage;
  gearGaps: GearGap[];
  legalDocs: LegalDocsSummary;
  scheduleSnapshot: ScheduleSnapshot;
  
  // Risks
  risks: Array<{
    riskId: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    message: string;
    actionRequired: string;
  }>;
  
  // Quick actions
  quickActions: QuickAction[];
  
  lastUpdated: string;
}

/**
 * Crew Coverage
 */
export interface CrewCoverage {
  projectId: string;
  
  // Roles
  requiredRoles: Array<{
    role: string;
    count: number;
    skillLevel: number;
    assigned: boolean;
    assignedTalent?: {
      talentId: string;
      talentName: string;
      matchScore: number;
    };
    gap?: {
      reason: string;
      suggestion: string;
    };
  }>;
  
  // Summary
  totalRoles: number;
  assignedRoles: number;
  coveragePercentage: number;
  
  // Gaps
  hasGaps: boolean;
  criticalGaps: string[];
  
  // Auto-match available
  autoMatchAvailable: boolean;
  autoMatchCount?: number;
}

/**
 * Gear Gap
 */
export interface GearGap {
  id: string;
  projectId: string;
  
  // Gear
  gearName: string;
  gearType: 'CAMERA' | 'LENS' | 'AUDIO' | 'LIGHTING' | 'GRIP' | 'OTHER';
  
  // Requirement
  requiredFor: string;              // Task/scene name
  requiredBy: string;               // Date
  
  // Coverage
  coveredBy: 'CREW' | 'RENTAL' | 'CLIENT' | 'NONE';
  
  // Rental
  rentalOption?: {
    vendorName: string;
    cost: number;
    currency: string;
    availability: string;
  };
  
  // Status
  status: 'MISSING' | 'RENTAL_PENDING' | 'CONFIRMED';
}

/**
 * Legal Docs Summary
 */
export interface LegalDocsSummary {
  projectId: string;
  
  // Required docs
  requiredDocs: Array<{
    docType: string;
    status: 'MISSING' | 'DRAFT' | 'PENDING_SIGNATURE' | 'SIGNED';
    requiredFrom: string[];         // Talent/client names
    generatedAt?: string;
    signedAt?: string;
  }>;
  
  // Summary
  totalRequired: number;
  signed: number;
  pending: number;
  missing: number;
  
  // Blockers
  blockingStart: boolean;
  blockingReason?: string;
}

/**
 * Schedule Snapshot
 */
export interface ScheduleSnapshot {
  projectId: string;
  
  // Timeline
  projectStart: string;
  projectDeadline: string;
  daysRemaining: number;
  
  // Milestones
  milestones: Array<{
    name: string;
    date: string;
    status: 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETE' | 'DELAYED';
    daysUntil: number;
  }>;
  
  // Conflicts
  hasConflicts: boolean;
  conflicts?: Array<{
    type: 'UNREALISTIC_TIMELINE' | 'CREW_UNAVAILABLE' | 'VENUE_CONFLICT';
    description: string;
    suggestedFix: string;
  }>;
}

/**
 * Quick Action
 */
export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  action: string;                   // URL or action identifier
  badge?: string;                   // e.g., "3 pending"
}

/**
 * PM Playbook
 */
export interface PMPlaybook {
  id: string;
  name: string;
  description: string;
  
  // When to use
  applicableFor: string[];          // ["Explainer", "Documentary", "All"]
  
  // Checklists
  checklists: PMChecklist[];
  
  // Metadata
  estimatedTime: string;
  lastUpdated: string;
}

/**
 * PM Checklist
 */
export interface PMChecklist {
  id: string;
  name: string;
  category: 'BRIEF' | 'PAYMENT' | 'CREW' | 'GEAR' | 'LOCATION' | 'LEGAL' | 'SCHEDULE';
  
  // Items
  items: PMChecklistItem[];
  
  // Progress
  totalItems: number;
  completedItems: number;
  progressPercentage: number;
  
  // Blockers
  hasBlockers: boolean;
}

/**
 * PM Checklist Item
 */
export interface PMChecklistItem {
  id: string;
  text: string;
  
  // Status
  checked: boolean;
  checkedAt?: string;
  checkedBy?: string;
  
  // Required
  required: boolean;
  blocksStart: boolean;
  
  // Action
  hasQuickAction: boolean;
  quickActionLabel?: string;
  quickActionUrl?: string;
  
  // Notes
  notes?: string;
}

/**
 * Crew Auto-Match Result
 */
export interface CrewAutoMatchResult {
  projectId: string;
  
  // Matches
  matches: Array<{
    role: string;
    suggestedTalents: Array<{
      talentId: string;
      talentName: string;
      
      // Match
      matchScore: number;           // 0-100
      skillFit: number;             // 0-100
      availabilityFit: number;      // 0-100
      gearFit: number;              // 0-100
      
      // Details
      reliabilityIndex: number;
      rate: number;
      currency: string;
      availability: string;
      
      // Flags
      recommended: boolean;
      hasGearGap: boolean;
      needsMentor: boolean;
    }>;
  }>;
  
  // Summary
  totalRoles: number;
  matchedRoles: number;
  perfectMatches: number;
  partialMatches: number;
  
  generatedAt: string;
}

/**
 * Communication Template
 */
export interface CommunicationTemplate {
  id: string;
  name: string;
  
  // Type
  type: 
    | 'REQUEST_BRIEF'
    | 'REQUEST_PAYMENT'
    | 'REQUEST_ASSETS'
    | 'REQUEST_APPROVAL'
    | 'PROPOSE_TIMELINE'
    | 'CONFIRM_CONSULTATION'
    | 'RESCHEDULE_CONSULTATION';
  
  // Recipient
  recipientType: 'CLIENT' | 'TALENT' | 'VENDOR';
  
  // Content
  subject: string;
  body: string;
  
  // Variables
  variables: string[];              // e.g., ["projectName", "deadline"]
  
  // Tone
  tone: 'CONCIERGE' | 'URGENT' | 'INFORMATIVE';
  
  // CTA
  ctaLabel?: string;
  ctaType?: 'BUTTON' | 'LINK' | 'CALENDAR';
}

/**
 * Consultation No-Show Handling
 */
export interface ConsultationNoShowHandling {
  consultationId: string;
  projectId: string;
  
  // No-show
  noShowType: 'CLIENT' | 'TALENT' | 'PM';
  noShowDetectedAt: string;
  
  // Original booking
  originalDuration: 30 | 60 | 120;
  originalCost: number;
  paidAt: string;
  
  // Reschedule
  rescheduleOptions: {
    // If client no-show: same duration pre-selected, others disabled
    availableDurations: Array<{
      duration: 30 | 60 | 120;
      cost: number;
      available: boolean;
      preSelected: boolean;
      disabledReason?: string;
    }>;
    
    availableSlots: Array<{
      date: string;
      time: string;
      pmAvailable: boolean;
      talentAvailable: boolean;
    }>;
  };
  
  // Alternative actions
  alternatives: Array<{
    action: 'PROCEED_WITHOUT_CONSULT' | 'ASSIGN_DIFFERENT_PM' | 'ESCALATE';
    label: string;
    description: string;
    requiresClientApproval: boolean;
  }>;
  
  // Status
  status: 'PENDING_RESCHEDULE' | 'RESCHEDULED' | 'ESCALATED' | 'PROCEEDED_WITHOUT';
  resolvedAt?: string;
}

/**
 * PM Assignment Algorithm Input
 */
export interface PMAssignmentAlgorithmInput {
  projectId: string;
  
  // Project details
  projectType: string;
  estimatedDuration: number;        // Days
  startDate: string;
  deadline: string;
  rushProject: boolean;
  
  // Requirements
  requiresOnSitePresence: boolean;
  location?: string;
  
  // Complexity
  complexityScore: number;          // 1-10
  crewSize: number;
  
  // Client
  clientId: string;
  clientTier: 'STANDARD' | 'PREMIUM' | 'ENTERPRISE';
}

/**
 * Empty State Context
 */
export interface EmptyStateContext {
  screen: string;
  
  // Context
  reason: string;
  
  // Guidance
  title: string;
  description: string;
  
  // Action
  primaryAction: {
    label: string;
    action: string;
  };
  
  secondaryAction?: {
    label: string;
    action: string;
  };
  
  // Help
  helpText?: string;
  helpLink?: string;
}

/**
 * NBA Engine Configuration
 */
export interface NBAEngineConfig {
  // Priorities (weights)
  weights: {
    hardGates: number;              // Default: 100
    deadlines: number;              // Default: 80
    blockers: number;               // Default: 90
    risks: number;                  // Default: 70
  };
  
  // Limits
  maxNextSteps: number;             // Default: 3
  
  // Refresh
  refreshInterval: number;          // Minutes
  
  // Rules
  rules: Array<{
    condition: string;
    action: NextActionType;
    priority: NextActionPriority;
  }>;
}

/**
 * PM Performance Metrics
 */
export interface PMPerformanceMetrics {
  pmId: string;
  
  // Projects
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  
  // Performance
  onTimeDeliveryRate: number;       // 0-100
  avgResponseTime: number;          // Hours
  clientSatisfaction: number;       // 0-5
  reworkRate: number;               // 0-100
  
  // Efficiency
  avgProjectDuration: number;       // Days
  avgGateClearanceTime: number;     // Hours per gate
  
  // Specializations
  strongestTypes: string[];
  certifications: string[];
  
  lastUpdated: string;
}
