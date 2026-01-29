/**
 * HITRO Talent Commitment & Swap/Mentor Engine
 * 
 * Professional responsibility system without punishment:
 * - Clear commitment rules
 * - Project safety via swap/mentor
 * - Bonuses instead of penalties
 * - Full audit trail
 */

export type CommitmentStatus = 
  | 'PROPOSED'              // System proposed assignment
  | 'ACCEPTED'              // Talent accepted commitment
  | 'ACTIVE'                // Currently working
  | 'AT_RISK'               // Triggered risk flags
  | 'EXCEPTION_REQUESTED'   // Talent requested to withdraw
  | 'REPLACEMENT_ASSIGNED'  // Swap in progress
  | 'COMPLETED'             // Successfully delivered
  | 'NO_SHOW';              // Failed to deliver

export type ExceptionReason = 
  | 'ILLNESS'
  | 'EMERGENCY'
  | 'SCHEDULING_CONFLICT'
  | 'EQUIPMENT_FAILURE'
  | 'SKILL_MISMATCH'
  | 'OTHER';

export type AtRiskReason =
  | 'BEHIND_SCHEDULE'       // 70%+ estimate used
  | 'LOW_CONFIDENCE'        // Confidence ≤ 70%
  | 'NO_ACTIVITY'           // No update in 24h
  | 'SKILL_GAP'             // Skill match < 70%
  | 'MISSING_ASSETS'        // Blocked by client/PM
  | 'TOOL_UNFAMILIARITY'    // New tool/technique
  | 'SCOPE_CREEP';          // Requirements changed

export interface TalentCommitment {
  id: string;
  orderId: string;
  orderName: string;
  talentId: string;
  talentName: string;
  taskIds: string[];
  
  // Status & timeline
  status: CommitmentStatus;
  proposedAt: string;
  acceptedAt?: string;
  activatedAt?: string;
  completedAt?: string;
  
  // Priority (old > new)
  commitmentSequence: number;  // Lower = higher priority
  
  // Skill fit
  skillMatchScore: number;      // 0-100
  requiredSkills: Array<{
    skill: string;
    requiredLevel: number;      // 1-5
    talentLevel: number;        // 1-5
    gap: number;                // requiredLevel - talentLevel
  }>;
  
  // Confidence
  initialConfidence: number;    // 50/70/90
  currentConfidence?: number;   // Updated during work
  
  // Risk tracking
  riskFlags: Array<{
    reason: AtRiskReason;
    detectedAt: string;
    resolvedAt?: string;
    resolution?: 'MENTOR_ADDED' | 'SWAP' | 'TIMELINE_ADJUSTED' | 'RESOLVED_BY_TALENT';
  }>;
  
  // Exception handling
  exceptionRequest?: {
    requestedAt: string;
    reason: ExceptionReason;
    details: string;
    canCompletePartial: boolean;
    returnDate?: string;
    needsImmediateReplacement: boolean;
    approvedAt?: string;
    approvedBy?: string;
  };
  
  // Replacement tracking
  replacementInfo?: {
    originalTalentId: string;
    replacementTalentId: string;
    replacedAt: string;
    reason: string;
    handoffNotes?: string;
  };
  
  // Mentor pairing
  mentorSessions: MentorSession[];
  
  // Next action (for dashboard)
  nextAction?: {
    type: 'ACCEPT' | 'UPDATE_STATUS' | 'COMPLETE_TASK' | 'RESPOND_TO_RISK' | 'DELIVER';
    description: string;
    deadline?: string;
  };
}

export interface SkillFit {
  taskId: string;
  taskName: string;
  difficulty: number;           // 1-5
  
  requiredSkills: Array<{
    skill: string;
    minLevel: number;           // 1-5
  }>;
  
  requiredTools: string[];
  
  // Talent evaluation
  talentId: string;
  matchScore: number;           // 0-100
  skillGaps: Array<{
    skill: string;
    required: number;
    current: number;
    gap: number;
  }>;
  
  toolGaps: string[];           // Missing tools
  
  // Recommendations
  canDoPrimary: boolean;        // Score >= 70 and no critical gaps
  needsMentor: boolean;         // Score 50-70 or tool gaps
  shouldSwap: boolean;          // Score < 50 or critical skill gaps
}

export interface MentorSession {
  id: string;
  orderId: string;
  taskId?: string;
  
  mentorId: string;
  mentorName: string;
  menteeId: string;
  menteeName: string;
  
  // Session details
  scheduledAt: string;
  duration: 30 | 60 | 90;       // minutes
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  
  // Financial
  rate: number;                 // per hour
  totalCost: number;
  billableToClient: boolean;
  
  // Purpose
  purpose: string;              // "Color grading in DaVinci"
  skillsAddressed: string[];
  
  // Deliverables (required after session)
  outcome?: {
    notes: string;
    checklist: Array<{
      item: string;
      completed: boolean;
    }>;
    templateCreated?: string;   // Link or ID to template
    presetsShared?: string[];   // Preset files
    knowledgeCardId?: string;   // Auto-generated KB article
  };
  
  completedAt?: string;
}

export interface SwapCandidate {
  talentId: string;
  talentName: string;
  
  // Fit
  skillMatchScore: number;
  reliability: number;          // 0-100
  
  // Availability
  isAvailable: boolean;
  availableFrom?: string;
  availableUntil?: string;
  conflictingProjects?: string[];
  
  // Cost
  estimatedRate: number;
  estimatedTotal: number;
  costDelta: number;            // vs original talent
  
  // History
  pastProjectsCount: number;
  avgRating: number;
  onTimeRate: number;
  
  // Preference
  isPreferred: boolean;         // PM/admin marked as preferred
  previouslyWorkedWith: boolean;
}

export interface ReliabilityMetrics {
  talentId: string;
  
  // Scores
  reliabilityScore: number;     // 0-100 (weighted trend)
  trend30d: 'IMPROVING' | 'STABLE' | 'DECLINING';
  trend90d: 'IMPROVING' | 'STABLE' | 'DECLINING';
  
  // Performance
  noShowCount30d: number;
  noShowCount90d: number;
  onTimeRate: number;           // %
  reworkRate: number;           // %
  avgRevisionCount: number;
  
  // Escalations
  atRiskEvents: Array<{
    date: string;
    reason: AtRiskReason;
    resolved: boolean;
    resolutionTime?: number;    // hours
  }>;
  
  // Responsiveness
  avgResponseTime: number;      // hours
  communicationScore: number;   // 0-100
  
  // Quality
  qualityScore: number;         // 0-100 (based on reviews)
  clientSatisfaction: number;   // 0-100
  
  // Last updated
  lastUpdated: string;
}

export interface ExceptionRequest {
  id: string;
  commitmentId: string;
  talentId: string;
  orderId: string;
  
  reason: ExceptionReason;
  details: string;
  requestedAt: string;
  
  // Scope of exception
  canCompletePartial: boolean;
  partialScope?: string;        // Which tasks can finish
  returnDate?: string;          // When back available
  needsImmediateReplacement: boolean;
  
  // PM review
  status: 'PENDING' | 'APPROVED' | 'DENIED' | 'PARTIAL_APPROVED';
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  
  // Replacement
  replacementAssigned?: boolean;
  replacementTalentId?: string;
  
  // Client communication
  clientNotified: boolean;
  clientImpact: 'NONE' | 'MINOR_DELAY' | 'SCHEDULE_CHANGE' | 'SCOPE_CHANGE';
}

export interface AtRiskReport {
  id: string;
  commitmentId: string;
  taskId: string;
  talentId: string;
  
  reason: AtRiskReason;
  detectedAt: string;
  detectedBy: 'SYSTEM' | 'TALENT' | 'PM';
  
  // Talent input
  blockers?: string;
  needsMentor?: boolean;
  needsAssets?: boolean;
  needsClarification?: boolean;
  toolUnfamiliar?: string;
  
  // PM response
  action?: 'MENTOR_ASSIGNED' | 'SWAP_INITIATED' | 'TIMELINE_ADJUSTED' | 'ASSETS_PROVIDED' | 'MONITORING';
  actionNotes?: string;
  actionTakenAt?: string;
  
  // Resolution
  resolvedAt?: string;
  resolution?: string;
}

export interface TalentIncentives {
  talentId: string;
  orderId: string;
  
  // Bonuses earned
  bonuses: Array<{
    type: 'ON_TIME' | 'QUALITY' | 'MENTOR' | 'EARLY_DELIVERY' | 'ZERO_REVISIONS';
    amount: number;
    earnedAt: string;
    reason: string;
  }>;
  
  totalBonusEarned: number;
  
  // Badges (prestige, not childish)
  badges: Array<{
    type: 'VERIFIED_MENTOR' | 'ZERO_REWORK_STREAK' | 'EARLY_BIRD' | 'RELIABLE_PARTNER';
    earnedAt: string;
    level?: number;             // e.g., 5-streak, 10-streak
  }>;
}

export interface CommitmentAcceptance {
  commitmentId: string;
  talentId: string;
  
  // Acceptance
  acceptedAt: string;
  
  // Checkboxes (must all be true)
  understandsPriority: boolean;       // Old projects > new
  willReportIssues: boolean;          // AT RISK reporting
  confirmsCapacity: boolean;          // Has capacity
  
  // Confirmation (irreversible)
  confirmed: boolean;
  confirmedAt?: string;
  
  // IP address (audit)
  ipAddress?: string;
}

export interface KnowledgeCard {
  id: string;
  title: string;
  category: string;
  
  // Source
  createdFrom: 'MENTOR_SESSION' | 'AT_RISK_RESOLUTION' | 'MANUAL';
  sourceId?: string;            // mentorSessionId or reportId
  
  // Content
  summary: string;
  detailedNotes: string;
  checklist?: Array<{
    item: string;
    description?: string;
  }>;
  
  // Attachments
  templates?: Array<{
    name: string;
    url: string;
    type: 'PRESET' | 'TEMPLATE' | 'SOP' | 'SCRIPT';
  }>;
  
  // Tags
  skills: string[];
  tools: string[];
  difficulty: number;           // 1-5
  
  // Author
  authorId: string;
  authorName: string;
  createdAt: string;
  
  // Usage
  viewCount: number;
  usefulCount: number;
  
  // Visibility
  visibility: 'PUBLIC' | 'TEAM' | 'PRIVATE';
}

/**
 * Utility types for UI
 */

export interface CommitmentDashboardState {
  commitments: TalentCommitment[];
  priorityOrder: string[];      // Commitment IDs sorted by sequence
  nextActions: TalentCommitment['nextAction'][];
  atRiskCount: number;
  activeCount: number;
}

export interface SwapRecommendation {
  candidates: SwapCandidate[];
  reason: string;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedImpact: {
    timeline: string;           // "+2 days" / "No change"
    cost: string;               // "+$500" / "-$200"
    quality: string;            // "Better match" / "Similar"
  };
}

export interface MentorRecommendation {
  mentors: Array<{
    mentorId: string;
    mentorName: string;
    expertise: string[];
    rate: number;
    availability: string;
    pastSessionsCount: number;
    avgRating: number;
    estimatedCost30: number;
    estimatedCost60: number;
    estimatedCost90: number;
  }>;
  suggestedDuration: 30 | 60 | 90;
  suggestedTopics: string[];
}
