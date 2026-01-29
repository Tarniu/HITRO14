/**
 * HITRO Talent Reliability & Rewards System
 * 
 * Fair accountability system:
 * - Rewards over penalties
 * - Commitment to projects
 * - No-show handling
 * - Bonuses + holdback (no fines)
 * - Mentor marketplace
 * - Gamification with prestige
 */

/**
 * Commitment Status
 */
export type CommitmentStatus = 
  | 'INVITED'                       // Talent received invitation
  | 'ACCEPTED'                      // Talent accepted commitment
  | 'DECLINED'                      // Talent declined (no penalty if in time)
  | 'EXPIRED'                       // No response within 12h
  | 'ACTIVE'                        // Working on tasks
  | 'COMPLETED'                     // All tasks done
  | 'WITHDRAW_REQUESTED'            // Talent requested withdrawal
  | 'WITHDRAW_APPROVED'             // PM approved withdrawal
  | 'WITHDRAW_DENIED'               // PM denied withdrawal
  | 'REPLACED';                     // Talent was replaced (swap)

/**
 * Withdrawal Reason
 */
export type WithdrawalReason = 
  | 'ILLNESS'
  | 'PERSONAL_EMERGENCY'
  | 'SCHEDULING_CONFLICT'
  | 'SKILL_MISMATCH'
  | 'CLIENT_VIOLATION'
  | 'OTHER';

/**
 * Complexity Tier
 */
export type ComplexityTier = 'S' | 'M' | 'L' | 'XL';

/**
 * Rush Level
 */
export type RushLevel = 'NONE' | 'R1' | 'R2' | 'R3';

/**
 * Crew Reliability Level
 */
export type CrewReliabilityLevel = 'HIGH' | 'STANDARD' | 'UNDER_REVIEW';

/**
 * Project Commitment
 */
export interface ProjectCommitment {
  id: string;
  
  // Project & Talent
  projectId: string;
  projectName: string;
  talentId: string;
  talentName: string;
  
  // Role
  role: string;                     // e.g., "Editor", "Operator", "Motion Designer"
  tasksIncluded: string[];          // Task IDs
  
  // Timeline
  startWindow: string;              // Earliest start date
  endWindow: string;                // Latest end date
  estimatedHours: number;
  
  // Status
  status: CommitmentStatus;
  
  // Acceptance
  invitedAt: string;
  acceptanceDeadline: string;       // 12h from invite
  acceptedAt?: string;
  declinedAt?: string;
  
  // Withdrawal
  withdrawalRequested?: {
    requestedAt: string;
    reason: WithdrawalReason;
    reasonDetails: string;
    canCompletePartial: boolean;
    proposedReturnDate?: string;
  };
  withdrawalDecision?: {
    decidedAt: string;
    decidedBy: string;
    approved: boolean;
    pmNotes?: string;
  };
  
  // Replacement
  replacementNeeded: boolean;
  replacedBy?: string;
  replacedAt?: string;
  
  // Earnings
  estimatedEarnings: {
    basePay: number;
    holdback: number;               // 10% of base
    potentialBonus: number;         // Up to 20% of base
    total: number;
    currency: 'PLN' | 'USD' | 'EUR';
  };
  
  // Audit trail
  auditTrail: Array<{
    timestamp: string;
    actor: string;
    action: string;
    details: string;
  }>;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Task Skill Requirements
 */
export interface TaskSkillRequirements {
  taskId: string;
  taskName: string;
  
  // Skills
  requiredSkills: Array<{
    skill: string;                  // e.g., "DaVinci Resolve", "Color Grading"
    level: 1 | 2 | 3 | 4 | 5;
  }>;
  
  // Complexity
  complexityTier: ComplexityTier;
  
  // Gear (if applicable)
  requiredGear?: string[];
}

/**
 * Talent Skill Profile
 */
export interface TalentSkillProfile {
  talentId: string;
  
  // Skills
  skills: Array<{
    skill: string;
    level: 1 | 2 | 3 | 4 | 5;
    verified: boolean;              // Verified by HITRO
    verifiedAt?: string;
  }>;
  
  // Gear
  gear: string[];
  
  // Reliability
  reliabilityIndex: number;         // 0-100
}

/**
 * Skill Match Result
 */
export interface SkillMatchResult {
  taskId: string;
  talentId: string;
  
  // Match
  matchScore: number;               // 0-100
  meetsMinimum: boolean;
  
  // Gaps
  skillGaps: Array<{
    skill: string;
    required: number;
    current: number;
    gap: number;
  }>;
  
  gearGaps?: string[];
  
  // Recommendation
  recommendation: 'ASSIGN' | 'ASSIGN_WITH_MENTOR' | 'SWAP_NEEDED';
  mentorSuggested?: boolean;
  
  reasoning: string;
}

/**
 * Reliability Index
 */
export interface ReliabilityIndex {
  talentId: string;
  
  // Score
  currentScore: number;             // 0-100
  previousScore?: number;
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  
  // Breakdown
  breakdown: {
    onTimeDelivery: number;         // 0-40 pts
    responseTime: number;           // 0-20 pts
    qualityScore: number;           // 0-25 pts
    proactivity: number;            // 0-15 pts
  };
  
  // Recent incidents
  recentIncidents: Array<{
    type: 'NO_SHOW' | 'LATE_RESPONSE' | 'LATE_DELIVERY' | 'QUALITY_ISSUE';
    date: string;
    impact: number;                 // Points lost
    description: string;
  }>;
  
  // Recovery plan
  recoveryPlan?: {
    targetScore: number;
    actionsNeeded: Array<{
      action: string;
      pointsGain: number;
      timeframe: string;
    }>;
  };
  
  lastUpdated: string;
}

/**
 * Reliability Multiplier
 */
export interface ReliabilityMultiplier {
  reliabilityIndex: number;
  
  // Multiplier
  multiplier: number;               // 0.95 - 1.10
  
  // Explanation
  tier: 'EXCELLENT' | 'GOOD' | 'STANDARD' | 'NEEDS_IMPROVEMENT';
  description: string;
  
  // Applied to
  appliesTo: 'NEW_INVITES_ONLY';
}

/**
 * Bonus Calculation
 */
export interface BonusCalculation {
  taskId: string;
  talentId: string;
  
  // Base
  basePay: number;
  
  // Bonuses (max 20% of base)
  bonuses: {
    onTime: {
      eligible: boolean;
      percentage: 8;
      amount: number;
      reason: string;
    };
    quality: {
      eligible: boolean;
      percentage: 8;
      amount: number;
      reason: string;
    };
    proactivity: {
      eligible: boolean;
      percentage: 4;
      amount: number;
      reason: string;
    };
  };
  
  // Total
  totalBonus: number;
  totalBonusPercentage: number;
  
  // Holdback
  holdback: number;                 // 10% of base
  holdbackReleased: boolean;
  
  // Final payout
  finalPayout: number;
  
  currency: 'PLN' | 'USD' | 'EUR';
  
  calculatedAt: string;
}

/**
 * Complexity Multiplier
 */
export const COMPLEXITY_MULTIPLIERS: Record<ComplexityTier, number> = {
  S: 0.9,
  M: 1.0,
  L: 1.2,
  XL: 1.5
};

/**
 * Rush Multiplier
 */
export const RUSH_MULTIPLIERS: Record<RushLevel, number> = {
  NONE: 1.0,
  R1: 1.2,                          // Mild rush
  R2: 1.35,                         // Hard rush
  R3: 1.5                           // Extreme rush
};

/**
 * Incident Impact
 */
export const INCIDENT_IMPACTS: Record<string, number> = {
  NO_SHOW_CALL: -15,                // No-show on consultation/call
  NO_RESPONSE_24H: -5,              // No response to PM ping (max 1/day)
  WITHDRAW_APPROVED_NOTICE: 0,      // Withdraw with 12h+ notice
  WITHDRAW_LAST_MINUTE: -10,        // Withdraw <6h before
  LATE_DELIVERY_MINOR: -3,          // 1-2 days late
  LATE_DELIVERY_MAJOR: -8,          // 3+ days late
  QUALITY_ISSUE_MINOR: -2,          // Minor rework needed
  QUALITY_ISSUE_MAJOR: -7           // Major rework needed
};

/**
 * Recovery Actions
 */
export const RECOVERY_ACTIONS: Array<{
  action: string;
  pointsGain: number;
  description: string;
}> = [
  {
    action: '5_ON_TIME_TASKS',
    pointsGain: 10,
    description: '5 tasks delivered on-time in a row'
  },
  {
    action: '3_PROJECTS_NO_INCIDENT',
    pointsGain: 10,
    description: '3 projects completed without incidents'
  },
  {
    action: 'MENTOR_SESSION',
    pointsGain: 5,
    description: 'Mentor a junior talent (approved by PM)'
  },
  {
    action: 'PROACTIVE_RISK_DETECTION',
    pointsGain: 3,
    description: 'Detect and report project risk early'
  }
];

/**
 * Gamification: Talent Badge
 */
export interface TalentBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  
  // Requirements
  requirements: {
    reliabilityMin?: number;
    onTimeStreak?: number;
    projectsCompleted?: number;
    mentorSessions?: number;
    zeroReworkStreak?: number;
  };
  
  // Prestige
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  
  earnedAt?: string;
}

/**
 * Talent Stats (Gamification)
 */
export interface TalentStats {
  talentId: string;
  
  // Reliability
  reliabilityIndex: number;
  
  // Streaks
  streaks: {
    onTime: number;                 // Projects delivered on-time
    zeroRework: number;             // Projects with no rework
    noIncidents: number;            // Projects without incidents
  };
  
  // Impact
  impact: {
    projectsRescued: number;        // AT_RISK → OK
    earlyWarnings: number;          // Proactive risk detection
    mentorSessions: number;
  };
  
  // Badges
  badges: TalentBadge[];
  
  // Totals
  totals: {
    projectsCompleted: number;
    tasksCompleted: number;
    totalEarned: number;
    averageBonus: number;           // Average bonus %
  };
  
  lastUpdated: string;
}

/**
 * Priority Queue Item
 */
export interface PriorityQueueItem {
  taskId: string;
  taskName: string;
  projectId: string;
  projectName: string;
  
  // Priority
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  priorityReason: string;
  
  // Timeline
  dueDate: string;
  daysUntilDue: number;
  isOverdue: boolean;
  
  // Status
  status: 'READY' | 'BLOCKED' | 'IN_PROGRESS' | 'REVIEW';
  blockReason?: string;
  
  // Earnings
  estimatedPay: number;
  potentialBonus: number;
  
  // Actions
  canStart: boolean;
  nextAction: string;
}

/**
 * My Commitments Dashboard
 */
export interface MyCommitmentsDashboard {
  talentId: string;
  
  // Top action
  topNextAction?: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaAction: string;
    urgent: boolean;
  };
  
  // Priority queue
  priorityQueue: PriorityQueueItem[];
  
  // Active commitments
  activeCommitments: ProjectCommitment[];
  
  // Reliability & rewards
  reliabilityIndex: ReliabilityIndex;
  stats: TalentStats;
  
  // Earnings forecast
  earningsForecast: {
    thisMonth: {
      confirmed: number;
      potential: number;              // Including bonuses
      holdback: number;
    };
    nextMonth: {
      confirmed: number;
      potential: number;
    };
    currency: 'PLN' | 'USD' | 'EUR';
  };
  
  // Mentor suggestions
  mentorSuggestions: Array<{
    taskId: string;
    taskName: string;
    reason: string;
    suggestedMentors: Array<{
      mentorId: string;
      mentorName: string;
      availability: string;
    }>;
  }>;
  
  lastUpdated: string;
}

/**
 * Accept Commitment Data
 */
export interface AcceptCommitmentData {
  commitment: ProjectCommitment;
  
  // Conflicts
  hasConflicts: boolean;
  conflicts?: Array<{
    type: 'SCHEDULE' | 'SKILL' | 'CAPACITY';
    description: string;
    severity: 'WARNING' | 'ERROR';
    suggestion?: string;
  }>;
  
  // Terms
  terms: {
    tasksCount: number;
    estimatedHours: number;
    timeline: string;
    estimatedEarnings: number;
    bonusPotential: number;
  };
  
  // Commitment statement
  statementText: string;
  requiresCheckbox: boolean;
  checkboxText: string;
}

/**
 * Withdraw Request Data
 */
export interface WithdrawRequestData {
  commitmentId: string;
  
  // Current state
  projectName: string;
  role: string;
  tasksCount: number;
  tasksCompleted: number;
  
  // Reason options
  reasonOptions: Array<{
    value: WithdrawalReason;
    label: string;
    requiresDetails: boolean;
  }>;
  
  // Impact
  impact: {
    onProject: string;
    onEarnings: string;
    onReliability: string;
  };
  
  // Partial completion
  canCompletePartial: boolean;
  partialTasks?: string[];
}

/**
 * Mentor Request
 */
export interface MentorRequest {
  id: string;
  
  // Task
  taskId: string;
  taskName: string;
  talentId: string;
  
  // Skill gap
  skillGap: {
    skill: string;
    requiredLevel: number;
    currentLevel: number;
  };
  
  // Mentor
  mentorId?: string;
  mentorName?: string;
  
  // Session
  duration: 30 | 60;                // Minutes
  scheduledAt?: string;
  
  // Payment
  cost: number;
  paidFrom: 'LEARNING_BUDGET' | 'CHANGE_ORDER' | 'TALENT';
  
  // Status
  status: 'REQUESTED' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  
  // Deliverables
  deliverables?: {
    notes: string;
    checklist: string[];
    templateUrl?: string;
    addedToKnowledgeBase: boolean;
  };
  
  createdAt: string;
  completedAt?: string;
}

/**
 * Crew Control (PM View)
 */
export interface CrewControl {
  projectId: string;
  
  // Gaps
  gaps: Array<{
    role: string;
    tasksAffected: string[];
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    suggestedTalents: Array<{
      talentId: string;
      talentName: string;
      matchScore: number;
      availability: string;
    }>;
  }>;
  
  // Current crew
  crew: Array<{
    commitment: ProjectCommitment;
    skillMatch: SkillMatchResult;
    reliabilityIndex: number;
    recentIncidents: number;
  }>;
  
  // Auto-swap suggestions
  swapSuggestions: Array<{
    currentTalentId: string;
    reason: 'SKILL_MISMATCH' | 'LOW_RELIABILITY' | 'AVAILABILITY';
    suggestedReplacements: Array<{
      talentId: string;
      talentName: string;
      matchScore: number;
      reliabilityIndex: number;
    }>;
  }>;
  
  // Mentor suggestions
  mentorSuggestions: Array<{
    taskId: string;
    talentId: string;
    reason: string;
    recommendedMentors: string[];
  }>;
  
  // Incidents
  incidents: Array<{
    date: string;
    talentId: string;
    type: string;
    description: string;
    resolved: boolean;
  }>;
  
  // Lock status
  crewLocked: boolean;
  lockedAt?: string;
  canLock: boolean;
  
  lastUpdated: string;
}

/**
 * No-Show Handling (PM)
 */
export interface NoShowHandlingData {
  commitmentId: string;
  talentId: string;
  talentName: string;
  
  // Incident
  incidentType: 'CALL_NO_SHOW' | 'TASK_ABANDONED' | 'UNRESPONSIVE';
  incidentDate: string;
  
  // Impact
  projectImpact: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  clientAffected: boolean;
  
  // Options
  options: Array<{
    action: 'RESCHEDULE' | 'SWAP' | 'ESCALATE' | 'RESOLVE';
    label: string;
    description: string;
    reliabilityImpact: number;
    recommended: boolean;
  }>;
  
  // Reliability impact preview
  currentRI: number;
  projectedRI: number;
  impactPoints: number;
}

/**
 * Crew Reliability Summary (Client View)
 */
export interface CrewReliabilitySummary {
  projectId: string;
  
  // Overall
  overallLevel: CrewReliabilityLevel;
  description: string;
  
  // Crew members
  crewCount: number;
  verifiedCount: number;
  
  // Indicators
  indicators: {
    allOnTime: boolean;
    zeroIncidents: boolean;
    experiencedCrew: boolean;
  };
  
  // Message
  clientMessage: string;            // e.g., "Your project is in trusted hands"
}
