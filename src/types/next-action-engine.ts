/**
 * HITRO Smart Next Action Engine
 * 
 * "Mniej klików, więcej autonomii"
 * 
 * Warstwa orchestration pokazująca użytkownikowi dokładnie co ma zrobić dalej:
 * - 1-5 realnych akcji (nie 5 zakładek)
 * - Jasne powody blokad
 * - Jasni ownerzy
 * - 1-click actions
 * - Fair, motywujący, concierge tone
 */

/**
 * Role Scope
 */
export type RoleScope = 
  | 'CLIENT'
  | 'TALENT'
  | 'PM'
  | 'ADMIN';

/**
 * Action Type
 */
export type ActionType = 
  | 'PAYMENT'                       // Pay invoice, approve payment
  | 'APPROVAL'                      // Approve deliverable, approve change
  | 'UPLOAD'                        // Upload asset, brief, file
  | 'SCHEDULE'                      // Schedule consultation, shoot
  | 'MESSAGE'                       // Reply, send update
  | 'ASSIGN'                        // Assign talent, assign PM
  | 'LEGAL'                         // Sign contract, publish doc
  | 'BRIEF'                         // Complete brief, approve brief
  | 'FEEDBACK'                      // Give feedback, review video
  | 'RISK'                          // Handle AT RISK, fix blocker
  | 'CHANGE_ORDER'                  // Approve CO, create CO
  | 'DECISION';                     // Make decision, choose option

/**
 * Priority Level
 */
export type PriorityLevel = 
  | 'P0'                            // Blocks project (critical)
  | 'P1'                            // Risks deadline (high)
  | 'P2';                           // Optimization (medium/low)

/**
 * Action Status
 */
export type ActionStatus = 
  | 'OPEN'                          // Ready to execute
  | 'DONE'                          // Completed
  | 'BLOCKED'                       // Cannot execute (dependency)
  | 'SNOOZED';                      // User snoozed/postponed

/**
 * Blocker
 */
export interface Blocker {
  id: string;
  
  // What blocks
  reason: string;                   // "Waiting for client payment"
  type: 
    | 'PAYMENT'
    | 'APPROVAL'
    | 'ASSET'
    | 'TALENT'
    | 'SCHEDULING'
    | 'DECISION'
    | 'LEGAL'
    | 'OTHER';
  
  // Who owns unblocking
  ownerId?: string;
  ownerName?: string;
  ownerRole?: RoleScope;
  
  // When blocked
  blockedSince: string;
  
  // Impact
  impactDescription: string;        // "Delays shoot by 3 days"
  
  // How to unblock
  unblockActions: Array<{
    action: string;
    ctaLabel: string;
    oneClick: boolean;              // Can be done inline
    deepLink?: string;
  }>;
}

/**
 * Unlock Effect
 */
export interface UnlockEffect {
  effectType: 
    | 'START_PHASE'                 // "Start editing"
    | 'UNBLOCK_TASK'                // "Unblock 3 tasks"
    | 'ENABLE_DELIVERY'             // "Enable final delivery"
    | 'REDUCE_RISK'                 // "Remove AT RISK status"
    | 'OTHER';
  
  description: string;              // "Unblocks: Start of editing phase"
  tasksUnblocked?: number;
  daysGained?: number;
}

/**
 * CTA (Call To Action)
 */
export interface CTA {
  label: string;                    // "Pay Now", "Approve Cut"
  deepLink: string;                 // "/projects/123/payments"
  
  // Inline capabilities
  inlineAction?: {
    type: 
      | 'APPROVE_REJECT'
      | 'PAY_NOW'
      | 'UPLOAD_FILE'
      | 'SEND_MESSAGE'
      | 'ASSIGN_TALENT'
      | 'RESCHEDULE'
      | 'QUICK_REPLY';
    
    payload?: any;                  // Data needed for inline action
  };
  
  // Estimated time
  estimatedTime?: string;           // "15 sec", "2 min"
}

/**
 * SLA Hint
 */
export interface SLAHint {
  responseTime: string;             // "< 2h on weekdays"
  updateFrequency: string;          // "Daily updates"
  lastUpdate?: string;
  nextPlannedUpdate?: string;
}

/**
 * Smart Action (Core Model)
 */
export interface SmartAction {
  id: string;
  projectId: string;
  
  // Scope
  roleScope: RoleScope;
  
  // Type & Priority
  type: ActionType;
  priority: PriorityLevel;
  
  // Status
  status: ActionStatus;
  
  // Content
  title: string;                    // Max 6-9 words
  reason: string;                   // 1 sentence why now
  
  // Owner
  ownerId: string;
  ownerName: string;
  ownerRole: RoleScope;
  
  // Timeline
  deadline?: string;
  deadlineLabel?: string;           // "In 2 days", "Tomorrow"
  createdAt: string;
  
  // Dependencies
  blockers: Blocker[];
  
  // Impact
  unlockEffects: UnlockEffect[];
  impactSummary?: string;           // "Unblocks 3 tasks, gains 2 days"
  
  // Actions
  primaryCTA: CTA;
  secondaryCTA?: CTA;               // "Ask for help", "Propose change"
  
  // Inline capabilities
  inlineCapabilities: Array<
    | 'APPROVE'
    | 'REJECT'
    | 'ATTACH'
    | 'COMMENT'
    | 'PAY'
    | 'RESCHEDULE'
    | 'ASSIGN'
    | 'MESSAGE'
  >;
  
  // SLA
  slaHint?: SLAHint;
  
  // Audit
  completedAt?: string;
  completedBy?: string;
  
  // Metadata
  tags?: string[];
  source?: string;                  // Which module generated this
}

/**
 * Next Action Stack (1-5 actions)
 */
export interface NextActionStack {
  projectId: string;
  roleScope: RoleScope;
  
  // Hero action (always 1)
  heroAction?: SmartAction;
  
  // Other actions (0-4)
  actions: SmartAction[];
  
  // Counts
  totalActions: number;
  p0Count: number;
  p1Count: number;
  p2Count: number;
  
  // Generated
  generatedAt: string;
  ttl: number;                      // Seconds until refresh
}

/**
 * Work Queue Item
 */
export interface WorkQueueItem {
  id: string;
  projectId: string;
  projectName: string;
  
  // Task info
  taskId?: string;
  taskName: string;
  taskType?: string;
  
  // Status
  status: 
    | 'READY_TO_START'              // Green, can start now
    | 'SCHEDULED'                   // Can start early if conditions met
    | 'BLOCKED';                    // Red, cannot start
  
  // Timeline
  deadline?: string;
  scheduledStart?: string;
  
  // Blocker
  blockerReason?: Blocker;
  
  // Actions
  actions: Array<{
    type: 'START' | 'REQUEST_ASSET' | 'REQUEST_APPROVAL' | 'PROPOSE_MENTOR' | 'PROPOSE_SWAP';
    label: string;
    oneClick: boolean;
    deepLink?: string;
  }>;
  
  // Can start early?
  canStartEarly: boolean;
  earlyStartReason?: string;        // "Paid + Approved, can start now"
}

/**
 * Work Queue (for Talent & PM)
 */
export interface WorkQueue {
  userId: string;
  roleScope: RoleScope;
  
  // Queues
  readyToStart: WorkQueueItem[];
  scheduled: WorkQueueItem[];
  blocked: WorkQueueItem[];
  
  // Stats
  totalItems: number;
  readyCount: number;
  blockedCount: number;
  
  // Next up
  nextItem?: WorkQueueItem;
  
  generatedAt: string;
}

/**
 * PM Decision Queue Item
 */
export interface PMDecisionQueueItem {
  id: string;
  projectId: string;
  projectName: string;
  
  // Decision type
  type: 
    | 'APPROVE_DELIVERABLE'
    | 'ASSIGN_TALENT'
    | 'APPROVE_CHANGE_ORDER'
    | 'RESOLVE_BLOCKER'
    | 'HANDLE_RISK'
    | 'APPROVE_LEGAL'
    | 'RESPOND_CLIENT';
  
  // Content
  title: string;
  description: string;
  
  // Impact
  impact: string;                   // "Unblocks editing"
  blocking: boolean;
  
  // Priority
  priority: PriorityLevel;
  
  // Timeline
  requestedAt: string;
  requestedBy?: string;
  requestedByName?: string;
  deadline?: string;
  
  // Actions (inline)
  actions: Array<{
    action: 'APPROVE' | 'REJECT' | 'ASSIGN' | 'MESSAGE' | 'PROPOSE' | 'DELEGATE';
    label: string;
    inline: boolean;
  }>;
}

/**
 * PM Decision Queue
 */
export interface PMDecisionQueue {
  pmId: string;
  
  // Items
  items: PMDecisionQueueItem[];
  
  // Stats
  totalPending: number;
  p0Count: number;
  blockingCount: number;
  
  // Oldest
  oldestItemAge?: number;           // Days
  
  generatedAt: string;
}

/**
 * Blocker Queue (PM view)
 */
export interface BlockerQueue {
  projectId: string;
  
  // Blockers
  blockers: Array<{
    id: string;
    type: ActionType;
    reason: string;
    
    // Who owns
    ownerId?: string;
    ownerName?: string;
    ownerRole?: RoleScope;
    
    // Impact
    impactDescription: string;
    tasksBlocked: number;
    daysLost?: number;
    
    // Actions
    playbooks: Array<{
      playbook: 
        | 'TIMEBOX'
        | 'MENTOR_PAIRING'
        | 'SWAP_TALENT'
        | 'SCOPE_CUT'
        | 'REQUEST_CLIENT_DECISION'
        | 'PROCEED_WITH_ASSUMPTIONS';
      
      label: string;
      description: string;
      risk: 'LOW' | 'MEDIUM' | 'HIGH';
    }>;
  }>;
  
  // Summary
  totalBlockers: number;
  criticalBlockers: number;
  
  generatedAt: string;
}

/**
 * Risk Panel (PM view)
 */
export interface RiskPanel {
  projectId: string;
  
  // Risks
  risks: Array<{
    id: string;
    type: 
      | 'AT_RISK'
      | 'RUSH_SCHEDULE'
      | 'MISSING_TALENT'
      | 'MISSING_ASSETS'
      | 'BUDGET_OVERRUN'
      | 'SCOPE_CREEP'
      | 'CLIENT_UNRESPONSIVE';
    
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    
    // Details
    title: string;
    description: string;
    
    // Timeline
    detectedAt: string;
    resolveBy?: string;
    
    // Actions
    mitigations: Array<{
      action: string;
      label: string;
      estimatedImpact: string;
    }>;
  }>;
  
  // Summary
  totalRisks: number;
  criticalCount: number;
  
  generatedAt: string;
}

/**
 * Comms Queue (PM view)
 */
export interface CommsQueue {
  pmId: string;
  
  // Messages
  messages: Array<{
    id: string;
    projectId: string;
    projectName: string;
    
    // From
    fromId: string;
    fromName: string;
    fromRole: RoleScope;
    
    // Content
    subject: string;
    preview: string;
    
    // SLA
    receivedAt: string;
    slaDeadline?: string;           // When response due
    overdueSLA: boolean;
    
    // Priority
    priority: PriorityLevel;
    
    // Actions
    quickReplies: Array<{
      template: 
        | 'REQUEST_FEEDBACK'
        | 'PROCEED_QUESTION'
        | 'STATUS_UPDATE'
        | 'ASSET_REQUEST'
        | 'RESCHEDULE_PROPOSAL';
      
      label: string;
      prefilledMessage: string;
    }>;
  }>;
  
  // Stats
  totalMessages: number;
  overdueSLA: number;
  
  generatedAt: string;
}

/**
 * Auto Proposal
 */
export interface AutoProposal {
  id: string;
  projectId: string;
  
  // Proposal type
  type: 
    | 'RUSH_FIX'                    // Fix rush schedule
    | 'SCOPE_CUT'                   // Reduce scope
    | 'TIMELINE_EXTENSION'          // Extend deadline
    | 'BUDGET_ADJUSTMENT'           // Adjust budget
    | 'TALENT_SWAP'                 // Replace talent
    | 'MENTOR_ASSIGNMENT';          // Add mentor
  
  // Content
  title: string;
  description: string;
  reasoning: string;
  
  // Impact
  impact: {
    timelineChange?: string;        // "+2 days"
    budgetChange?: string;          // "+$500"
    qualityImpact?: string;         // "Maintained"
    riskReduction?: string;         // "Removes AT RISK"
  };
  
  // Confidence
  confidence: number;               // 0-100
  
  // Actions
  actions: Array<{
    action: 'APPROVE' | 'MODIFY' | 'REJECT';
    label: string;
  }>;
  
  generatedAt: string;
  expiresAt?: string;
}

/**
 * Smart Suggestion
 */
export interface SmartSuggestion {
  id: string;
  projectId: string;
  
  // Type
  type: 
    | 'REQUEST_ASSETS'
    | 'PROPOSE_RESCHEDULE'
    | 'REQUEST_FEEDBACK_APPROVAL'
    | 'TRIGGER_AUTO_MATCH'
    | 'SEND_BRIEF_TEMPLATE'
    | 'HANDLE_MISSED_CONSULTATION';
  
  // Content
  title: string;
  description: string;
  
  // Action
  actionLabel: string;
  oneClick: boolean;
  deepLink?: string;
  
  // Metadata
  createdAt: string;
  dismissed?: boolean;
}

/**
 * Inline Action Modal Data
 */
export interface InlineActionModalData {
  actionId: string;
  
  // Type
  type: 
    | 'APPROVE_REJECT'
    | 'PAY_NOW'
    | 'UPLOAD_FILE'
    | 'SEND_MESSAGE'
    | 'ASSIGN_TALENT'
    | 'RESCHEDULE';
  
  // Content
  title: string;
  description?: string;
  
  // Options
  options?: any;                    // Type-specific options
  
  // Callbacks
  onConfirm: (data: any) => void;
  onCancel: () => void;
}

/**
 * Playbook Action
 */
export interface PlaybookAction {
  playbook: 
    | 'TIMEBOX'
    | 'MENTOR_PAIRING'
    | 'SWAP_TALENT'
    | 'SCOPE_CUT'
    | 'REQUEST_CLIENT_DECISION'
    | 'PROCEED_WITH_ASSUMPTIONS';
  
  // Content
  label: string;
  description: string;
  
  // Impact
  timeImpact?: string;
  costImpact?: string;
  qualityImpact?: string;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  
  // Requirements
  requiresApproval: boolean;
  approvalRole?: RoleScope;
  
  // Action
  actionLabel: string;
  deepLink?: string;
}

/**
 * SLA Widget Data
 */
export interface SLAWidgetData {
  projectId: string;
  
  // Response time
  averageResponseTime: string;      // "< 2h"
  lastResponseTime?: string;
  
  // Updates
  updateFrequency: string;          // "Daily"
  lastUpdate?: string;
  nextPlannedUpdate?: string;
  
  // Overdue
  hasOverdueItems: boolean;
  overdueCount?: number;
}

/**
 * Momentum Score
 */
export interface MomentumScore {
  projectId: string;
  
  // Score
  score: number;                    // 0-100
  label: string;                    // "Excellent", "Good", "Needs Attention"
  
  // Factors
  factors: Array<{
    factor: string;
    contribution: number;           // -20 to +20
    description: string;
  }>;
  
  // Streak
  streakDays: number;
  streakLabel: string;              // "5 days without blockers"
  
  // Trend
  trend: 'UP' | 'STABLE' | 'DOWN';
  
  calculatedAt: string;
}

/**
 * Reliability Badge
 */
export interface ReliabilityBadge {
  userId: string;
  
  // Badge type
  type: 
    | 'ON_TIME_EXCELLENCE'
    | 'QUICK_RESPONDER'
    | 'CONCIERGE_SUPPORT'
    | 'DEDICATED_PM'
    | 'RELIABILITY_CHAMPION';
  
  // Display
  label: string;
  description: string;
  
  // Stats
  onTimePercentage?: number;
  averageResponseTime?: string;
  
  // Visual
  color: string;
  icon: string;
  
  earnedAt: string;
}

/**
 * Activity Feed Item (Action-driven)
 */
export interface ActivityFeedItem {
  id: string;
  projectId: string;
  
  // Action completed
  actionId?: string;
  actionType: ActionType;
  
  // Actor
  actorId: string;
  actorName: string;
  actorRole: RoleScope;
  
  // Event
  event: string;                    // "Payment completed", "Cut approved"
  description?: string;
  
  // Unlocked
  unlocked?: string[];              // What this unblocked
  
  // Timestamp
  occurredAt: string;
}

/**
 * Client Dashboard (Smart)
 */
export interface ClientSmartDashboard {
  projectId: string;
  
  // Next actions
  nextActionStack: NextActionStack;
  
  // SLA
  slaWidget: SLAWidgetData;
  
  // Activity
  recentActivity: ActivityFeedItem[];
  
  // Optional improvements (upsell)
  optionalImprovements: SmartSuggestion[];
  
  // Blocker (if any)
  currentBlocker?: Blocker;
  
  // Momentum
  momentum: MomentumScore;
  
  generatedAt: string;
}

/**
 * Talent Dashboard (Smart)
 */
export interface TalentSmartDashboard {
  talentId: string;
  
  // Next action
  nextActionStack: NextActionStack;
  
  // Work queue
  workQueue: WorkQueue;
  
  // Suggestions
  suggestions: SmartSuggestion[];
  
  // Badges
  badges: ReliabilityBadge[];
  
  // Stats
  stats: {
    activeProjects: number;
    tasksReady: number;
    tasksBlocked: number;
    onTimeRate: number;
  };
  
  generatedAt: string;
}

/**
 * PM Dashboard (Smart)
 */
export interface PMSmartDashboard {
  pmId: string;
  
  // Next action
  nextActionStack: NextActionStack;
  
  // Queues
  decisionQueue: PMDecisionQueue;
  blockerQueue: BlockerQueue;
  riskPanel: RiskPanel;
  commsQueue: CommsQueue;
  
  // Auto proposals
  autoProposals: AutoProposal[];
  
  // Stats
  stats: {
    activeProjects: number;
    decisionsNeeded: number;
    blockersActive: number;
    risksActive: number;
    messagesOverdue: number;
  };
  
  generatedAt: string;
}

/**
 * Edge Case Handler
 */
export interface EdgeCaseHandler {
  caseType: 
    | 'PROJECT_NOT_INDEXED'
    | 'WIZARD_BLOCKED_RUSH'
    | 'CONSULTATION_PAST_DATE'
    | 'TALENT_CANNOT_START'
    | 'PAYMENT_FAILED'
    | 'BRIEF_EMPTY';
  
  // Detection
  detected: boolean;
  detectedAt?: string;
  
  // Message
  messageForClient: string;
  messageForTalent: string;
  messageForPM: string;
  
  // Actions
  actionsForClient: CTA[];
  actionsForTalent: CTA[];
  actionsForPM: CTA[];
  
  // Resolution
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

/**
 * Action Generator Config
 */
export interface ActionGeneratorConfig {
  // Sources
  sources: {
    payments: boolean;
    wizard: boolean;
    brief: boolean;
    scheduling: boolean;
    tasks: boolean;
    talentsCrew: boolean;
    feedback: boolean;
    contracts: boolean;
    risks: boolean;
  };
  
  // Rules
  priorityRules: {
    p0Triggers: string[];           // What triggers P0
    p1Triggers: string[];           // What triggers P1
    p2Triggers: string[];           // What triggers P2
  };
  
  // Limits
  maxActionsPerRole: number;        // Max actions to show (1-5)
  ttlSeconds: number;               // Cache TTL
  
  // Inline
  enableInlineActions: boolean;
}

/**
 * Action Audit Log
 */
export interface ActionAuditLog {
  actionId: string;
  
  // Lifecycle
  events: Array<{
    event: 'CREATED' | 'SHOWN' | 'CLICKED' | 'COMPLETED' | 'DISMISSED' | 'EXPIRED';
    userId?: string;
    userRole?: RoleScope;
    timestamp: string;
    metadata?: any;
  }>;
  
  // Performance
  timeToComplete?: number;          // Seconds
  clicksRequired?: number;
  
  // Outcome
  successful: boolean;
  unlocked?: string[];
}
