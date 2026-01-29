/**
 * HITRO Talent Commitments Extended
 * 
 * Extensions to Talent Reliability System:
 * - Priority weight (old projects first)
 * - Acceptance SLA (12h standard, 60min rush)
 * - Capacity & WIP limits
 * - Conflict detection
 * - Enhanced withdraw flow
 * - Bonus rules (concrete numbers)
 */

import { CommitmentStatus, WithdrawalReason } from './talent-reliability';

/**
 * Project Priority (Old Projects First)
 */
export type ProjectPriority = 
  | 'LEGACY'                        // Oldest, highest priority
  | 'ACTIVE_SENIOR'                 // Started earlier
  | 'ACTIVE_JUNIOR'                 // Started recently
  | 'NEW';                          // Not yet started

/**
 * Acceptance SLA Type
 */
export type AcceptanceSLAType = 
  | 'STANDARD'                      // 12 hours
  | 'RUSH';                         // 60 minutes

/**
 * Commitment Extended (with priority & SLA)
 */
export interface CommitmentExtended {
  commitmentId: string;
  projectId: string;
  projectName: string;
  talentId: string;
  
  // Role & Tasks
  role: string;
  taskIds: string[];
  
  // Status
  status: CommitmentStatus;
  
  // Acceptance SLA
  slaType: AcceptanceSLAType;
  acceptBy: string;                 // Deadline (12h or 60min from invite)
  acceptedAt?: string;
  declinedAt?: string;
  expiredAt?: string;
  
  // Priority (Old Projects First)
  priorityWeight: number;           // 0-100, higher = older/more urgent
  projectPriority: ProjectPriority;
  projectStartDate: string;
  
  // Withdrawal
  withdrawalRequested?: {
    requestedAt: string;
    reason: WithdrawalReason;
    reasonDetails: string;
    
    // Options
    canCompleteAfterDate?: string;  // "I can finish after X days"
    needsReplacement: boolean;      // "I need replacement" vs "just delay"
    
    // Partial completion
    canCompletePartialTasks: boolean;
    partialTaskIds?: string[];
  };
  
  withdrawalDecision?: {
    decidedAt: string;
    decidedBy: string;
    approved: boolean;
    pmNotes?: string;
    
    // Action taken
    actionTaken: 'RESCHEDULE' | 'ASSIGN_REPLACEMENT' | 'MENTOR_PAIRING' | 'NONE';
  };
  
  // Exception tracking
  exceptionReason?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Talent Capacity
 */
export interface TalentCapacity {
  talentId: string;
  
  // Capacity limits
  hoursPerWeek: number;             // Default: 40
  wipLimit: number;                 // Default: 2 active projects
  
  // Current usage
  currentHoursThisWeek: number;
  activeProjects: number;
  
  // Availability
  availableHoursThisWeek: number;
  canTakeNewProject: boolean;
  
  // Override (PM can increase)
  wipLimitOverridden: boolean;
  wipLimitOverriddenBy?: string;
  wipLimitOverrideReason?: string;
}

/**
 * Conflict Detection Result
 */
export interface ConflictDetectionResult {
  hasConflict: boolean;
  
  // Conflicts
  conflicts: Array<{
    type: 'CAPACITY' | 'WIP_LIMIT' | 'OLDER_PROJECT_AT_RISK' | 'DEADLINE_OVERLAP';
    severity: 'BLOCKING' | 'WARNING';
    description: string;
    
    // Affected project
    affectedProjectId: string;
    affectedProjectName: string;
    
    // Recommendation
    recommendation: string;
  }>;
  
  // Can override
  canOverride: boolean;
  overrideRequiresApproval: boolean;
  
  // Message to talent
  talentMessage: string;
}

/**
 * Old Projects First Rule
 */
export interface OldProjectsFirstRule {
  // Current projects by priority
  projects: Array<{
    projectId: string;
    projectName: string;
    priority: ProjectPriority;
    priorityWeight: number;
    
    // Status
    hasAtRiskTasks: boolean;
    daysUntilDeadline: number;
    
    // Tasks
    totalTasks: number;
    completedTasks: number;
    remainingTasks: number;
  }>;
  
  // Recommendation for new project
  canAcceptNewProject: boolean;
  blockingReason?: string;
  
  // If can accept
  recommendedAction?: 'ACCEPT_FULL' | 'ACCEPT_REDUCED_SCOPE' | 'DECLINE_FOR_NOW';
  
  message: string;
}

/**
 * No-Show Extended Rules
 */
export interface NoShowExtendedRules {
  // Timing rules
  standardNoticeHours: 6;           // Must cancel 6h before
  rushNoticeHours: 2;               // Must cancel 2h before for rush
  
  // No-show types
  noShowType: 
    | 'CONSULTATION'
    | 'SHOOT_CALL'
    | 'REVIEW_SLOT'
    | 'MEETING';
  
  // Detection
  scheduledAt: string;
  actualNoShowAt: string;
  noticeGivenAt?: string;
  
  // Is it a no-show?
  isNoShow: boolean;
  noticeGivenHours?: number;
  
  // Consequences
  consequences: {
    pmAlert: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    autoSwapTriggered: boolean;
    reliabilityImpact: number;      // Points lost
    
    // Client messaging
    clientMessage: string;          // Calm, concierge tone
    clientVisibleDetails: string;   // "Team optimized to maintain timeline"
  };
}

/**
 * Bonus Calculation Extended (Concrete Rules)
 */
export interface BonusCalculationExtended {
  taskId: string;
  talentId: string;
  
  // Base
  basePay: number;
  
  // Bonuses (max +10% total per project)
  bonuses: {
    earlyFinish: {
      eligible: boolean;
      percentage: 5;                // +5%
      amount: number;
      reason: string;               // "Delivered ≥24h early, 0 rework"
    };
    zeroRework: {
      eligible: boolean;
      percentage: 3;                // +3%
      amount: number;
      reason: string;               // "No corrections needed"
    };
    greatCollaboration: {
      eligible: boolean;
      percentage: 2;                // +2%
      amount: number;
      reason: string;               // "PM marked 'Above & Beyond'"
    };
  };
  
  // Total
  totalBonusPercentage: number;     // Max 10%
  totalBonusAmount: number;
  bonusCapped: boolean;             // True if hit 10% cap
  
  // Final
  finalPayout: number;
  
  currency: 'PLN' | 'USD' | 'EUR';
  
  calculatedAt: string;
}

/**
 * Project-Level Bonus Cap
 */
export interface ProjectBonusCap {
  projectId: string;
  talentId: string;
  
  // Tasks in project
  taskCount: number;
  
  // Bonuses per task
  taskBonuses: Array<{
    taskId: string;
    bonusPercentage: number;
    bonusAmount: number;
  }>;
  
  // Total
  totalBonusPercentage: number;
  totalBonusAmount: number;
  
  // Cap (10% max)
  cappedAt: 10;
  cappedAmount: number;
  
  // If exceeded
  exceededCap: boolean;
  excessAmount?: number;
}

/**
 * Gamification Ranks (Premium Branding)
 */
export type TalentRank = 
  | 'VERIFIED'                      // Base level
  | 'CERTIFIED'                     // Proven track record
  | 'ELITE_CREW'                    // Top performer
  | 'TRUSTED_PARTNER';              // Long-term excellence

/**
 * Talent Rank Requirements
 */
export interface TalentRankRequirements {
  rank: TalentRank;
  
  // Requirements
  requirements: {
    reliabilityScoreMin: number;
    projectsCompletedMin: number;
    onTimeRateMin: number;          // Percentage
    zeroReworkRateMin?: number;     // Percentage
    monthsActive?: number;
  };
  
  // Benefits
  benefits: string[];
  
  // Display
  displayName: string;
  description: string;
  icon: string;
}

/**
 * Talent Rank System
 */
export const TALENT_RANK_SYSTEM: Record<TalentRank, TalentRankRequirements> = {
  VERIFIED: {
    rank: 'VERIFIED',
    requirements: {
      reliabilityScoreMin: 60,
      projectsCompletedMin: 1,
      onTimeRateMin: 70
    },
    benefits: [
      'Access to project invitations',
      'Profile visible to clients'
    ],
    displayName: 'Verified',
    description: 'Completed first project successfully',
    icon: '✓'
  },
  
  CERTIFIED: {
    rank: 'CERTIFIED',
    requirements: {
      reliabilityScoreMin: 75,
      projectsCompletedMin: 5,
      onTimeRateMin: 85
    },
    benefits: [
      'Priority consideration for projects',
      'Access to premium clients',
      'Higher visibility in talent directory'
    ],
    displayName: 'Certified',
    description: 'Proven track record of quality delivery',
    icon: '🏅'
  },
  
  ELITE_CREW: {
    rank: 'ELITE_CREW',
    requirements: {
      reliabilityScoreMin: 90,
      projectsCompletedMin: 15,
      onTimeRateMin: 95,
      zeroReworkRateMin: 80
    },
    benefits: [
      'First access to high-value projects',
      'Rate premium recommendations',
      'Featured in client proposals',
      'Mentor opportunities'
    ],
    displayName: 'Elite Crew',
    description: 'Top-tier performance and reliability',
    icon: '⭐'
  },
  
  TRUSTED_PARTNER: {
    rank: 'TRUSTED_PARTNER',
    requirements: {
      reliabilityScoreMin: 95,
      projectsCompletedMin: 30,
      onTimeRateMin: 98,
      zeroReworkRateMin: 90,
      monthsActive: 12
    },
    benefits: [
      'Exclusive project access',
      'Premium rate tier',
      'Long-term partnerships',
      'Input on platform features',
      'Personal account manager'
    ],
    displayName: 'Trusted Partner',
    description: 'Long-term excellence and partnership',
    icon: '👑'
  }
};

/**
 * Acceptance Confirmation Data
 */
export interface AcceptanceConfirmationData {
  commitment: CommitmentExtended;
  
  // Project context
  projectType: string;
  estimatedHours: number;
  keyDates: string[];
  
  // SLA
  slaType: AcceptanceSLAType;
  slaResponseTime: string;          // "24 hours for feedback"
  
  // Conflicts (if any)
  conflicts?: ConflictDetectionResult;
  
  // Statement
  statementText: string;
  requiresCheckbox: boolean;
  checkboxText: string;
  
  // Consequences of accepting
  consequences: {
    youCommitTo: string[];
    youCannotWithdrawWithout: string;
  };
}

/**
 * Withdraw Request Extended
 */
export interface WithdrawRequestExtended {
  commitmentId: string;
  projectId: string;
  talentId: string;
  
  // Current state
  projectName: string;
  role: string;
  tasksTotal: number;
  tasksCompleted: number;
  
  // Reason
  reason: WithdrawalReason;
  reasonDetails: string;
  
  // Options
  canCompleteAfterDate?: string;
  needsReplacement: boolean;
  canCompletePartialTasks: boolean;
  partialTaskIds?: string[];
  
  // Impact preview
  impact: {
    onProject: string;
    onTimeline: string;
    onEarnings: string;
    onReliability: string;
  };
  
  // PM actions (shown to PM)
  pmActions: Array<{
    action: 'APPROVE_WITHDRAW_REPLACE' | 'RESCHEDULE_TASKS' | 'ASSIGN_MENTOR' | 'DENY';
    label: string;
    description: string;
    impact: string;
  }>;
  
  createdAt: string;
}

/**
 * Skill Gap Auto-Detection
 */
export interface SkillGapAutoDetection {
  taskId: string;
  talentId: string;
  
  // Task requirements
  taskType: 'PRODUCTION' | 'EXPLORATION';
  requiredSkills: Array<{
    skill: string;
    levelRequired: 1 | 2 | 3 | 4 | 5;
  }>;
  taskConfidence: number;           // 0-100
  
  // Talent skills
  talentSkills: Array<{
    skill: string;
    levelCurrent: 1 | 2 | 3 | 4 | 5;
  }>;
  
  // Gaps
  skillGaps: Array<{
    skill: string;
    required: number;
    current: number;
    gap: number;
  }>;
  
  // Auto-suggestion
  autoSuggestion: 'ASSIGN' | 'SUGGEST_MENTOR' | 'SUGGEST_SWAP' | 'REQUIRE_TIMEBOX';
  
  // Reasoning
  reasoning: string;
  
  // Actions
  suggestedActions: Array<{
    action: 'ASSIGN_MENTOR' | 'SWAP_TALENT' | 'ADD_TIMEBOX';
    description: string;
    estimatedCost: number;
    estimatedTime: string;
  }>;
}

/**
 * Capacity Warning
 */
export interface CapacityWarning {
  talentId: string;
  
  // Warning type
  type: 'WIP_LIMIT_REACHED' | 'HOURS_EXCEEDED' | 'OLDER_PROJECT_AT_RISK';
  severity: 'BLOCKING' | 'WARNING';
  
  // Message
  message: string;
  recommendation: string;
  
  // Can override
  canOverride: boolean;
  overrideRequiresApproval: boolean;
  
  // Context
  currentState: {
    activeProjects: number;
    wipLimit: number;
    hoursThisWeek: number;
    hoursLimit: number;
    
    // Older projects
    olderProjectsAtRisk: Array<{
      projectId: string;
      projectName: string;
      daysUntilDeadline: number;
      hasAtRiskTasks: boolean;
    }>;
  };
}
