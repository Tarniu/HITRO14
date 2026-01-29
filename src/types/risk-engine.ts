/**
 * HITRO AT RISK Engine & Playbooks
 * 
 * Early detection and rescue system:
 * - Detect issues before they become critical
 * - Propose solutions (playbooks)
 * - Auto-escalation
 * - Step-by-step guidance
 */

/**
 * Task Type
 */
export type TaskType = 
  | 'PRODUCTION'                    // Clear deliverable, defined scope
  | 'EXPLORATION';                  // R&D, discovery, needs timebox

/**
 * Risk State
 */
export type RiskState = 
  | 'OK'                            // On track
  | 'WATCH'                         // Minor concern
  | 'AT_RISK'                       // Significant risk to deadline
  | 'CRITICAL';                     // Deadline in jeopardy

/**
 * Risk Reason
 */
export type RiskReason = 
  | 'NO_BRIEF'
  | 'NO_ASSETS'
  | 'NO_FEEDBACK'
  | 'LOW_SKILL'
  | 'TIME_OVERRUN'
  | 'SCHEDULE_CONFLICT'
  | 'NO_SHOW'
  | 'DEPENDENCY_BLOCKED'
  | 'PAYMENT_BLOCKED'
  | 'APPROVAL_BLOCKED'
  | 'LEGAL_BLOCKED'
  | 'SCOPE_CREEP'
  | 'OTHER';

/**
 * Risk Owner
 */
export type RiskOwner = 
  | 'PM'
  | 'TALENT'
  | 'CLIENT'
  | 'SYSTEM';

/**
 * Playbook Type
 */
export type PlaybookType = 
  | 'TIMEBOX'                       // Set time limit + decision point
  | 'MENTOR'                        // Get expert help
  | 'SWAP'                          // Replace talent
  | 'PARALLELIZE'                   // Split task, work in parallel
  | 'SCOPE_CUT'                     // Reduce scope
  | 'EXTEND_DEADLINE'               // Request more time
  | 'ESCALATE';                     // Manual PM intervention

/**
 * Task Estimate
 */
export interface TaskEstimate {
  min: number;                      // Optimistic (hours)
  likely: number;                   // Most likely (hours)
  max: number;                      // Pessimistic (hours)
  confidence: 50 | 70 | 90;         // Confidence level %
}

/**
 * Task Definition
 */
export interface TaskDefinition {
  taskId: string;
  taskName: string;
  projectId: string;
  
  // Type
  taskType: TaskType;
  
  // Estimate
  estimate: TaskEstimate;
  
  // Timebox (EXPLORATION only)
  timeboxLimit?: {
    duration: number;               // Hours
    outcomeRequired: string;        // What must be decided
  };
  
  // Definition of Done
  definitionOfDone: string[];
  
  // Dependencies
  dependencies: string[];           // Task IDs
  
  // Blockers
  blockedBy?: {
    type: 'PAYMENT' | 'APPROVAL' | 'ASSETS' | 'CLIENT_FEEDBACK' | 'LEGAL' | 'OTHER';
    description: string;
    blockedSince: string;
    owner: RiskOwner;
  };
  
  // Assignment
  assignedTo?: string;
  
  // Timeline
  startedAt?: string;
  dueDate: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Risk Status
 */
export interface RiskStatus {
  taskId: string;
  projectId: string;
  
  // State
  riskState: RiskState;
  previousState?: RiskState;
  
  // Reason
  riskReason: RiskReason;
  riskReasonDetails: string;
  
  // Owner
  riskOwner: RiskOwner;
  
  // Detection
  detectedBy: 'AUTO' | 'PM' | 'TALENT' | 'CLIENT';
  detectedAt: string;
  
  // Progress
  progressPercentage?: number;      // 0-100
  hoursSpent?: number;
  hoursRemaining?: number;
  
  // Deadline proximity
  daysUntilDue: number;
  hoursUntilDue: number;
  isOverdue: boolean;
  
  // Escalation
  escalatedAt?: string;
  escalatedTo?: string;
  
  lastUpdated: string;
}

/**
 * Risk Detection Rule
 */
export interface RiskDetectionRule {
  id: string;
  name: string;
  
  // Condition
  condition: {
    taskType?: TaskType;
    progressThreshold?: number;      // e.g., 70% of estimate
    blockedDuration?: number;        // Hours
    noFeedbackDuration?: number;     // Hours
    skillGap?: number;               // Levels
  };
  
  // Result
  triggers: RiskState;
  reason: RiskReason;
  
  // Auto-actions
  autoSuggestPlaybook?: PlaybookType;
  autoNotify?: RiskOwner[];
  
  active: boolean;
}

/**
 * Playbook
 */
export interface Playbook {
  id: string;
  type: PlaybookType;
  
  // Meta
  name: string;
  description: string;
  whenToUse: string;
  
  // Steps
  steps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    owner: RiskOwner;
    estimatedTime: string;          // e.g., "30 min", "2 hours"
    actions: string[];
  }>;
  
  // Impact
  impact: {
    timeImpact: string;             // e.g., "Saves 2 days", "Adds 1 day"
    costImpact: string;             // e.g., "No cost", "+500 PLN"
    qualityImpact: string;          // e.g., "Maintains quality", "Minor reduction"
  };
  
  // Success criteria
  successCriteria: string[];
  
  // Alternatives
  alternatives?: PlaybookType[];
}

/**
 * Playbook Application
 */
export interface PlaybookApplication {
  id: string;
  
  // Playbook
  playbookId: string;
  playbookType: PlaybookType;
  
  // Task/Project
  taskId: string;
  projectId: string;
  
  // Trigger
  triggeredBy: RiskStatus;
  appliedBy: string;
  appliedByName: string;
  appliedAt: string;
  
  // Steps progress
  stepsCompleted: number[];
  currentStep: number;
  
  // Status
  status: 'PROPOSED' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  
  // Outcome
  outcome?: {
    successful: boolean;
    timeActualImpact: string;
    costActualImpact: string;
    notes: string;
  };
  
  completedAt?: string;
}

/**
 * Timebox Playbook Data
 */
export interface TimeboxPlaybookData {
  taskId: string;
  taskName: string;
  
  // Current state
  hoursSpent: number;
  originalEstimate: number;
  
  // Timebox
  proposedTimebox: number;          // Additional hours
  totalTimebox: number;             // Spent + proposed
  
  // Outcome requirement
  outcomeRequired: string;
  decisionOptions: string[];
  
  // Impact
  impact: {
    ifSucceed: string;
    ifNotSucceed: string;
  };
}

/**
 * Mentor Playbook Data
 */
export interface MentorPlaybookData {
  taskId: string;
  taskName: string;
  talentId: string;
  
  // Issue
  skillGap?: {
    skill: string;
    required: number;
    current: number;
  };
  confidenceIssue?: string;
  
  // Suggested mentors
  suggestedMentors: Array<{
    mentorId: string;
    mentorName: string;
    expertise: string[];
    availability: string;
    rating: number;
  }>;
  
  // Session
  recommendedDuration: 30 | 60;
  cost: number;
  paidFrom: 'LEARNING_BUDGET' | 'CHANGE_ORDER';
  
  // Expected outcome
  expectedOutcome: string;
}

/**
 * Swap Playbook Data
 */
export interface SwapPlaybookData {
  taskId: string;
  taskName: string;
  
  // Current talent
  currentTalentId: string;
  currentTalentName: string;
  swapReason: string;
  
  // Progress
  hoursSpent: number;
  workCompleted: string[];
  workRemaining: string[];
  
  // Replacement options
  replacementOptions: Array<{
    talentId: string;
    talentName: string;
    matchScore: number;
    reliabilityIndex: number;
    availability: string;
    rateComparison: string;         // e.g., "Same rate", "+200 PLN"
  }>;
  
  // Handover
  handoverRequired: boolean;
  handoverEstimate?: string;
  
  // Impact
  impact: {
    timeImpact: string;
    costImpact: string;
    qualityRisk: string;
  };
}

/**
 * Scope Cut Playbook Data
 */
export interface ScopeCutPlaybookData {
  projectId: string;
  taskId?: string;
  
  // Current scope
  currentScope: string;
  timePressure: string;
  
  // Cut options
  options: Array<{
    id: string;
    name: string;
    description: string;
    whatToCut: string[];
    whatToKeep: string[];
    
    // Impact
    timeSaved: string;
    costSaved: string;
    qualityImpact: 'MINIMAL' | 'MODERATE' | 'SIGNIFICANT';
    clientImpact: string;
    
    recommended: boolean;
  }>;
  
  // Requires
  requiresClientApproval: boolean;
}

/**
 * Parallelize Playbook Data
 */
export interface ParallelizePlaybookData {
  taskId: string;
  taskName: string;
  
  // Current talent
  currentTalentId: string;
  currentTalentName: string;
  
  // Split proposal
  splitProposal: {
    subtask1: {
      name: string;
      assignTo: 'CURRENT' | 'NEW';
      estimatedHours: number;
      skillsRequired: string[];
    };
    subtask2: {
      name: string;
      assignTo: 'CURRENT' | 'NEW';
      estimatedHours: number;
      skillsRequired: string[];
    };
  };
  
  // New talent needed
  suggestedTalent?: {
    talentId: string;
    talentName: string;
    matchScore: number;
  };
  
  // Impact
  impact: {
    timeImpact: string;             // e.g., "Complete 2 days earlier"
    costImpact: string;             // e.g., "+400 PLN (extra talent)"
    coordinationOverhead: string;
  };
}

/**
 * PM Risk Center
 */
export interface PMRiskCenter {
  projectId: string;
  projectName: string;
  
  // Risks by state
  risks: {
    critical: RiskStatus[];
    atRisk: RiskStatus[];
    watch: RiskStatus[];
  };
  
  // Counts
  counts: {
    total: number;
    critical: number;
    atRisk: number;
    watch: number;
  };
  
  // Playbooks
  activePlaybooks: PlaybookApplication[];
  proposedPlaybooks: PlaybookApplication[];
  
  // Timeline
  timeline: Array<{
    date: string;
    event: string;
    riskState: RiskState;
  }>;
  
  // Next actions
  nextActions: Array<{
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    action: string;
    owner: RiskOwner;
    deadline: string;
  }>;
  
  lastUpdated: string;
}

/**
 * Talent Risk Banner
 */
export interface TalentRiskBanner {
  taskId: string;
  taskName: string;
  
  // Risk
  riskState: RiskState;
  riskReason: RiskReason;
  riskMessage: string;
  
  // What to do
  nextAction: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaAction: 'REQUEST_MENTOR' | 'REPORT_BLOCKER' | 'PROPOSE_SCOPE_CUT' | 'REQUEST_PM_DECISION';
  };
  
  // Explain
  tooltip?: string;
}

/**
 * Client Decision Card
 */
export interface ClientDecisionCard {
  projectId: string;
  taskId?: string;
  
  // Decision
  decisionType: 'PROCEED_WITHOUT_ALL_FEEDBACK' | 'EXTEND_DEADLINE' | 'APPROVE_SCOPE_CUT' | 'APPROVE_EXTRA_REVISION';
  
  // Question
  question: string;
  context: string;
  
  // Options
  options: Array<{
    id: string;
    label: string;
    description: string;
    
    // Impact
    timeImpact: string;
    costImpact: string;
    qualityImpact?: string;
    
    recommended: boolean;
  }>;
  
  // Deadline
  decideBy: string;
  daysUntilDecision: number;
  whatIfNoResponse: string;
  
  // Auto-proceed
  autoProceedEnabled: boolean;
  autoProceedOption?: string;
}

/**
 * Auto Communication Message
 */
export interface AutoCommunicationMessage {
  id: string;
  
  // Recipients
  to: Array<{
    userId: string;
    role: RiskOwner;
  }>;
  
  // Content (structured)
  content: {
    whatHappening: string;
    why: string;
    whatWePropose: string;
    whatWeNeedFromYou: string;
    byWhen: string;
    whatIfNot: string;
  };
  
  // Style
  tone: 'CALM' | 'URGENT' | 'PROFESSIONAL' | 'CONCIERGE';
  
  // Metadata
  triggeredBy: RiskStatus;
  sentAt: string;
}

/**
 * Risk Escalation
 */
export interface RiskEscalation {
  id: string;
  
  // Risk
  riskStatus: RiskStatus;
  
  // Escalation path
  escalationLevel: 1 | 2 | 3;
  escalatedFrom: string;
  escalatedTo: string;
  
  // Reason
  reason: string;
  
  // Actions taken before escalation
  actionsTaken: string[];
  
  // Status
  status: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED';
  
  resolvedAt?: string;
  resolution?: string;
  
  createdAt: string;
}

/**
 * Risk Detection Thresholds
 */
export const RISK_DETECTION_THRESHOLDS = {
  // Time overrun (% of likely estimate)
  PRODUCTION_WATCH: 0.7,            // 70% of estimate
  PRODUCTION_AT_RISK: 1.0,          // 100% of estimate
  PRODUCTION_CRITICAL: 1.3,         // 130% of estimate
  
  // Blocked duration (hours)
  BLOCKED_WATCH: 24,
  BLOCKED_AT_RISK: 48,
  BLOCKED_CRITICAL: 72,
  
  // No feedback (hours)
  NO_FEEDBACK_PING: 24,
  NO_FEEDBACK_AT_RISK: 48,
  NO_FEEDBACK_CRITICAL: 72,
  
  // Deadline proximity (hours)
  DEADLINE_WARNING: 24,
  DEADLINE_CRITICAL: 12
} as const;

/**
 * Playbook Library
 */
export const PLAYBOOK_LIBRARY: Record<PlaybookType, Omit<Playbook, 'id'>> = {
  TIMEBOX: {
    type: 'TIMEBOX',
    name: 'Timebox + Decision',
    description: 'Set time limit, then make decision with available data',
    whenToUse: 'EXPLORATION tasks with uncertainty or lack of data',
    steps: [
      {
        stepNumber: 1,
        title: 'Set Timebox',
        description: 'Define time limit (60-120 min typically)',
        owner: 'PM',
        estimatedTime: '5 min',
        actions: ['Set time limit', 'Define outcome requirement']
      },
      {
        stepNumber: 2,
        title: 'Execute Within Timebox',
        description: 'Work on task within time limit',
        owner: 'TALENT',
        estimatedTime: 'As defined',
        actions: ['Research', 'Test options', 'Document findings']
      },
      {
        stepNumber: 3,
        title: 'Make Decision',
        description: 'Choose "good enough" solution',
        owner: 'PM',
        estimatedTime: '15 min',
        actions: ['Review findings', 'Choose option', 'Document decision']
      }
    ],
    impact: {
      timeImpact: 'Prevents endless R&D',
      costImpact: 'No additional cost',
      qualityImpact: '"Good enough" vs. perfect'
    },
    successCriteria: [
      'Decision made within timebox',
      'Clear next steps defined',
      'Team aligned on chosen direction'
    ],
    alternatives: ['MENTOR', 'SCOPE_CUT']
  },
  
  MENTOR: {
    type: 'MENTOR',
    name: 'Mentor / Pairing',
    description: 'Get expert help to unblock or upskill',
    whenToUse: 'Low confidence, skill gaps, or task stalled',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify Mentor',
        description: 'Find Level 5 expert in needed skill',
        owner: 'PM',
        estimatedTime: '10 min',
        actions: ['Check mentor availability', 'Schedule session']
      },
      {
        stepNumber: 2,
        title: 'Mentor Session',
        description: '30-60 min consultation',
        owner: 'TALENT',
        estimatedTime: '30-60 min',
        actions: ['Explain challenge', 'Learn approach', 'Take notes']
      },
      {
        stepNumber: 3,
        title: 'Create Deliverables',
        description: 'Checklist + template for Knowledge Base',
        owner: 'TALENT',
        estimatedTime: '15 min',
        actions: ['Write checklist', 'Create template', 'Add to KB']
      }
    ],
    impact: {
      timeImpact: 'Unblocks within hours',
      costImpact: '150-250 PLN (from learning budget)',
      qualityImpact: 'Improves quality + learning'
    },
    successCriteria: [
      'Task unblocked',
      'Talent has clear approach',
      'Knowledge documented'
    ],
    alternatives: ['SWAP', 'TIMEBOX']
  },
  
  SWAP: {
    type: 'SWAP',
    name: 'Swap Talent',
    description: 'Replace current talent with better match',
    whenToUse: 'Significant skill gap or prolonged stall',
    steps: [
      {
        stepNumber: 1,
        title: 'Assess Progress',
        description: 'Document work completed and remaining',
        owner: 'PM',
        estimatedTime: '20 min',
        actions: ['Review progress', 'List completed work', 'List remaining work']
      },
      {
        stepNumber: 2,
        title: 'Find Replacement',
        description: 'Select talent with right skills',
        owner: 'PM',
        estimatedTime: '30 min',
        actions: ['Check skill match', 'Verify availability', 'Confirm rate']
      },
      {
        stepNumber: 3,
        title: 'Handover',
        description: 'Transfer work to new talent',
        owner: 'PM',
        estimatedTime: '1-2 hours',
        actions: ['Brief new talent', 'Transfer files', 'Align on approach']
      }
    ],
    impact: {
      timeImpact: '1-2 day handover, then faster progress',
      costImpact: 'May be higher rate (+0-500 PLN)',
      qualityImpact: 'Better quality from skilled talent'
    },
    successCriteria: [
      'New talent onboarded',
      'Task progressing',
      'Original talent compensated fairly'
    ],
    alternatives: ['MENTOR', 'PARALLELIZE']
  },
  
  PARALLELIZE: {
    type: 'PARALLELIZE',
    name: 'Parallelize / Split Task',
    description: 'Divide task between two talents working simultaneously',
    whenToUse: 'Large task, tight deadline, can be split logically',
    steps: [
      {
        stepNumber: 1,
        title: 'Split Task',
        description: 'Divide into 2 logical subtasks',
        owner: 'PM',
        estimatedTime: '30 min',
        actions: ['Define subtask 1', 'Define subtask 2', 'Set dependencies']
      },
      {
        stepNumber: 2,
        title: 'Assign Second Talent',
        description: 'Find and assign additional talent',
        owner: 'PM',
        estimatedTime: '20 min',
        actions: ['Find available talent', 'Brief on subtask', 'Align timeline']
      },
      {
        stepNumber: 3,
        title: 'Coordinate',
        description: 'Ensure both parts integrate',
        owner: 'PM',
        estimatedTime: 'Ongoing',
        actions: ['Daily check-ins', 'Resolve dependencies', 'Integrate work']
      }
    ],
    impact: {
      timeImpact: 'Complete 30-50% faster',
      costImpact: '+400-800 PLN (second talent)',
      qualityImpact: 'Requires coordination overhead'
    },
    successCriteria: [
      'Both subtasks completed on time',
      'Clean integration',
      'No duplicate work'
    ],
    alternatives: ['SWAP', 'EXTEND_DEADLINE']
  },
  
  SCOPE_CUT: {
    type: 'SCOPE_CUT',
    name: 'Scope Cut',
    description: 'Reduce deliverables to meet deadline',
    whenToUse: 'Timeline at risk, some elements are "nice to have"',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify Cut Options',
        description: 'List 2-3 scope reduction options',
        owner: 'PM',
        estimatedTime: '30 min',
        actions: ['List nice-to-haves', 'Estimate time savings', 'Assess impact']
      },
      {
        stepNumber: 2,
        title: 'Present to Client',
        description: 'Show options with impact analysis',
        owner: 'PM',
        estimatedTime: '15 min',
        actions: ['Create decision card', 'Send to client', 'Explain trade-offs']
      },
      {
        stepNumber: 3,
        title: 'Execute Cut',
        description: 'Remove approved elements from scope',
        owner: 'PM',
        estimatedTime: '20 min',
        actions: ['Update tasks', 'Adjust timeline', 'Communicate to team']
      }
    ],
    impact: {
      timeImpact: 'Saves 1-5 days typically',
      costImpact: 'Reduces cost (less work)',
      qualityImpact: 'Simplified deliverable'
    },
    successCriteria: [
      'Client approved cut',
      'Deadline now achievable',
      'Team clear on new scope'
    ],
    alternatives: ['EXTEND_DEADLINE']
  },
  
  EXTEND_DEADLINE: {
    type: 'EXTEND_DEADLINE',
    name: 'Extend Deadline',
    description: 'Request more time from client',
    whenToUse: 'Scope cannot be reduced, quality at risk',
    steps: [
      {
        stepNumber: 1,
        title: 'Calculate New Timeline',
        description: 'Determine realistic new deadline',
        owner: 'PM',
        estimatedTime: '20 min',
        actions: ['Assess remaining work', 'Calculate time needed', 'Add buffer']
      },
      {
        stepNumber: 2,
        title: 'Prepare Request',
        description: 'Explain reason and impact',
        owner: 'PM',
        estimatedTime: '15 min',
        actions: ['Write clear explanation', 'Show alternatives tried', 'Propose new date']
      },
      {
        stepNumber: 3,
        title: 'Get Client Approval',
        description: 'Present decision to client',
        owner: 'PM',
        estimatedTime: '1 day',
        actions: ['Send request', 'Discuss options', 'Update timeline']
      }
    ],
    impact: {
      timeImpact: '+3-7 days typically',
      costImpact: 'No additional cost (usually)',
      qualityImpact: 'Maintains quality'
    },
    successCriteria: [
      'Client approved extension',
      'New deadline realistic',
      'Team informed'
    ],
    alternatives: ['SCOPE_CUT']
  },
  
  ESCALATE: {
    type: 'ESCALATE',
    name: 'Escalate to Admin',
    description: 'Manual intervention needed',
    whenToUse: 'Other playbooks failed or situation complex',
    steps: [
      {
        stepNumber: 1,
        title: 'Document Situation',
        description: 'Gather all context and actions taken',
        owner: 'PM',
        estimatedTime: '30 min',
        actions: ['List issue details', 'Document attempts', 'Explain blockers']
      },
      {
        stepNumber: 2,
        title: 'Escalate',
        description: 'Send to admin with recommendations',
        owner: 'PM',
        estimatedTime: '10 min',
        actions: ['Create escalation ticket', 'Tag admin', 'Provide recommendations']
      },
      {
        stepNumber: 3,
        title: 'Admin Decision',
        description: 'Admin reviews and decides',
        owner: 'SYSTEM',
        estimatedTime: '4-24 hours',
        actions: ['Review context', 'Make decision', 'Communicate to team']
      }
    ],
    impact: {
      timeImpact: 'Depends on admin decision',
      costImpact: 'Depends on admin decision',
      qualityImpact: 'Depends on admin decision'
    },
    successCriteria: [
      'Admin acknowledged',
      'Decision made',
      'Clear path forward'
    ]
  }
};
