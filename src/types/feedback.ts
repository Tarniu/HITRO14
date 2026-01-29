/**
 * HITRO Client Feedback Orchestrator
 * 
 * Complete feedback collection system:
 * - Timecode review with video player
 * - Multi-stakeholder feedback (internal + external guests)
 * - Review windows with timebox logic
 * - "Proceed with current feedback" (no infinite blocking)
 * - Automatic change order detection
 * - AI summary & conflict resolution
 */

/**
 * Review Version Status
 */
export type ReviewStatus = 
  | 'DRAFT'                         // PM preparing
  | 'IN_REVIEW'                     // Active review window
  | 'WAITING_APPROVAL'              // Comments collected, awaiting decision
  | 'AT_RISK'                       // 70% time passed, no key responses
  | 'APPROVED'                      // Client approved
  | 'CHANGES_REQUESTED'             // Client requested changes
  | 'LOCKED'                        // No more changes allowed
  | 'PROCEEDED'                     // Proceeded without full feedback
  | 'EXTENDED';                     // Review window extended

/**
 * Stakeholder Role
 */
export type StakeholderRole = 
  | 'VIEWER'                        // Can only view
  | 'COMMENTER'                     // Can view + comment
  | 'APPROVER'                      // Can view + comment + approve
  | 'FINAL_DECIDER'                 // Makes final decision + change orders
  | 'EXTERNAL_GUEST';               // Client's client (magic link)

/**
 * Stakeholder Invite Status
 */
export type InviteStatus = 
  | 'NOT_INVITED'
  | 'INVITED'
  | 'OPENED'                        // Clicked link
  | 'VIEWED'                        // Watched video
  | 'COMMENTED'
  | 'APPROVED'
  | 'NEEDS_CHANGES';

/**
 * Proceed Mode
 */
export type ProceedMode = 
  | 'PM_DECISION'                   // PM can decide to proceed
  | 'FINAL_DECIDER_ONLY'            // Only final decider can proceed
  | 'AUTO_AFTER_DUE';               // Auto-proceed after deadline

/**
 * Review Version
 */
export interface ReviewVersion {
  id: string;
  reviewId: string;                 // Parent review (can have multiple versions)
  projectId: string;
  
  // Version info
  versionNumber: number;            // 1, 2, 3...
  versionLabel: string;             // "V1", "V2 - After Client Feedback"
  
  // Files
  fileUrl: string;                  // Video file URL
  thumbnailUrl?: string;
  duration: number;                 // Seconds
  
  // Metadata
  createdBy: string;
  createdByName: string;
  createdAt: string;
  
  // Status
  status: ReviewStatus;
  
  // Review window (timebox)
  reviewWindow: {
    startAt: string;
    dueAt: string;
    timeboxHours: number;           // e.g., 24, 48, 72
    currentlyElapsed: number;       // Percentage 0-100
  };
  
  // Rules
  rules: {
    allowNewCommentsUntilDue: boolean;
    proceedIfNoResponse: boolean;   // Default: true
    proceedMode: ProceedMode;
    autoReminders: boolean;
    reminderAt70Percent: boolean;   // Send reminder at 70% elapsed
  };
  
  // Stats
  stats: {
    totalStakeholders: number;
    totalResponded: number;
    totalComments: number;
    totalMustChanges: number;
    totalShouldChanges: number;
    totalNiceToHave: number;
    averageResponseTime: number;    // Hours
  };
  
  // Decisions
  finalDecision?: {
    decision: 'APPROVED' | 'NEEDS_CHANGES' | 'PROCEEDED' | 'EXTENDED';
    madeBy: string;
    madeByName: string;
    madeAt: string;
    note?: string;
  };
  
  // Change order
  triggersChangeOrder: boolean;
  changeOrderId?: string;
  
  updatedAt: string;
}

/**
 * Review Stakeholder
 */
export interface ReviewStakeholder {
  id: string;
  reviewId: string;
  projectId: string;
  
  // Person
  userId?: string;                  // If registered user
  email: string;
  name: string;
  company?: string;
  
  // Role & permissions
  role: StakeholderRole;
  isBlocking: boolean;              // Does their lack of response block project?
  
  // Invite
  inviteStatus: InviteStatus;
  invitedAt?: string;
  inviteLink?: string;              // Magic link for external guests
  inviteLinkExpiresAt?: string;
  
  // Activity
  lastOpenedAt?: string;
  lastViewedAt?: string;
  lastCommentedAt?: string;
  lastActionAt?: string;
  
  // Reminders
  remindersSentCount: number;
  lastReminderAt?: string;
  
  // Response
  hasApproved: boolean;
  hasRequestedChanges: boolean;
  responseNote?: string;
  respondedAt?: string;
  
  // Metadata
  createdAt: string;
  createdBy: string;
}

/**
 * Timecode Comment Category
 */
export type CommentCategory = 
  | 'BUG'                           // Technical issue
  | 'STYLE'                         // Visual/design
  | 'COPY'                          // Text/script
  | 'TIMING'                        // Pacing/duration
  | 'AUDIO'                         // Sound/music/voice
  | 'LEGAL'                         // Legal/compliance
  | 'BRAND'                         // Brand guidelines
  | 'OTHER';

/**
 * Comment Severity
 */
export type CommentSeverity = 
  | 'NICE_TO_HAVE'                  // Optional improvement
  | 'SHOULD'                        // Recommended change
  | 'MUST';                         // Critical change

/**
 * Comment Status
 */
export type CommentStatus = 
  | 'OPEN'
  | 'RESOLVED'
  | 'REJECTED'
  | 'NEEDS_CLARIFICATION';

/**
 * Timecode Comment
 */
export interface TimecodeComment {
  id: string;
  reviewId: string;
  versionId: string;
  projectId: string;
  
  // Author
  authorId?: string;                // User ID if logged in
  authorName: string;
  authorEmail: string;
  authorRole: StakeholderRole;
  isExternalGuest: boolean;
  
  // Timecode
  timecode: number;                 // Seconds
  timecodeFormatted: string;        // "01:23"
  
  // Comment
  category: CommentCategory;
  severity: CommentSeverity;
  text: string;
  
  // Status & resolution
  status: CommentStatus;
  assignedTo?: string;
  assignedToName?: string;
  
  resolutionNote?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  
  // Flags
  isConflicting: boolean;           // AI detected conflict with other comment
  conflictsWith?: string[];         // IDs of conflicting comments
}

/**
 * Feedback Decision Type
 */
export type FeedbackDecisionType = 
  | 'APPROVED'                      // Version approved as-is
  | 'NEEDS_CHANGES'                 // Changes required
  | 'PROCEED_WITH_CURRENT'          // Proceed despite incomplete feedback
  | 'EXTEND_WINDOW'                 // Extend review deadline
  | 'PAUSE_PROJECT';                // Stop project

/**
 * Feedback Decision
 */
export interface FeedbackDecision {
  id: string;
  reviewId: string;
  versionId: string;
  projectId: string;
  
  // Decision
  decision: FeedbackDecisionType;
  
  // Who decided
  madeBy: string;
  madeByName: string;
  madeByRole: StakeholderRole;
  
  // When
  madeAt: string;
  
  // Context
  decisionNote?: string;
  
  // Missing stakeholders (if PROCEED_WITH_CURRENT)
  missingStakeholders?: Array<{
    name: string;
    email: string;
    role: StakeholderRole;
  }>;
  
  // Extension (if EXTEND_WINDOW)
  extendByHours?: number;
  newDueAt?: string;
  
  // Impact
  affectsScope: boolean;
  affectsTimeline: boolean;
  affectsBudget: boolean;
  
  // Change order
  triggersChangeOrder: boolean;
  changeOrderDraftId?: string;
  
  // Metadata
  automated: boolean;               // System auto-decided vs. human
}

/**
 * AI Feedback Summary
 */
export interface AIFeedbackSummary {
  reviewId: string;
  versionId: string;
  
  // Top changes
  mustChanges: Array<{
    category: CommentCategory;
    description: string;
    timecode?: number;
    mentionedBy: number;            // How many people mentioned this
  }>;
  
  shouldChanges: Array<{
    category: CommentCategory;
    description: string;
    timecode?: number;
    mentionedBy: number;
  }>;
  
  niceToHave: Array<{
    category: CommentCategory;
    description: string;
    timecode?: number;
  }>;
  
  // Conflicts detected
  conflicts: Array<{
    conflict: string;
    commentIds: string[];
    stakeholders: string[];
    recommendation: string;
  }>;
  
  // Scope change detection
  scopeChanges: Array<{
    type: 'NEW_SCENE' | 'NEW_TALENT' | 'NEW_LANGUAGE' | 'NEW_FORMAT' | 'ADDITIONAL_ROUNDS' | 'PAID_USAGE' | 'OTHER';
    description: string;
    estimatedImpact: {
      days?: number;
      cost?: number;
      complexity: 'LOW' | 'MEDIUM' | 'HIGH';
    };
  }>;
  
  // Overall sentiment
  overallSentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  readyToApprove: boolean;
  
  // Recommendations
  recommendations: Array<{
    action: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    assignTo: 'CLIENT' | 'PM' | 'TALENT';
  }>;
  
  generatedAt: string;
}

/**
 * Change Order Draft (from feedback)
 */
export interface ChangeOrderDraft {
  id: string;
  reviewId: string;
  versionId: string;
  projectId: string;
  
  // What changed
  title: string;
  description: string;
  
  // Detected from
  detectedFrom: 'AI_SUMMARY' | 'PM_MANUAL' | 'CLIENT_REQUEST';
  relatedCommentIds: string[];
  
  // Impact
  impact: {
    timeline: {
      additionalDays: number;
      newDeliveryDate: string;
    };
    budget: {
      additionalCost: number;
      currency: 'PLN' | 'USD' | 'EUR';
      breakdown: Array<{
        item: string;
        cost: number;
      }>;
    };
    scope: {
      newDeliverables: string[];
      modifiedDeliverables: string[];
    };
  };
  
  // Status
  status: 'DRAFT' | 'SENT_TO_CLIENT' | 'APPROVED' | 'REJECTED' | 'NEGOTIATING';
  
  // Client response
  clientResponse?: {
    decision: 'APPROVED' | 'REJECTED' | 'COUNTER_PROPOSAL';
    note?: string;
    respondedAt: string;
  };
  
  createdAt: string;
  createdBy: string;
}

/**
 * Review Risk Alert
 */
export interface ReviewRiskAlert {
  id: string;
  reviewId: string;
  versionId: string;
  
  type: 
    | 'APPROACHING_DEADLINE'        // 70% time elapsed
    | 'MISSING_KEY_APPROVER'        // Final decider hasn't responded
    | 'CONFLICTING_FEEDBACK'        // Major conflicts in comments
    | 'SCOPE_CREEP_DETECTED'        // Comments suggest scope change
    | 'NO_RESPONSE'                 // Nobody responded
    | 'DEADLINE_PASSED';            // Past due
  
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  
  title: string;
  description: string;
  impact: string;
  
  // Suggested actions
  suggestedActions: Array<{
    action: string;
    assignTo: 'CLIENT' | 'PM';
    automated: boolean;             // Can system do this automatically?
    ctaLabel?: string;
  }>;
  
  // Status
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  
  createdAt: string;
}

/**
 * Review Activity Event
 */
export interface ReviewActivityEvent {
  id: string;
  reviewId: string;
  versionId: string;
  
  eventType: 
    | 'VERSION_CREATED'
    | 'STAKEHOLDER_INVITED'
    | 'STAKEHOLDER_OPENED'
    | 'STAKEHOLDER_VIEWED'
    | 'COMMENT_ADDED'
    | 'COMMENT_RESOLVED'
    | 'REMINDER_SENT'
    | 'DECISION_MADE'
    | 'WINDOW_EXTENDED'
    | 'PROCEEDED_WITHOUT_FULL_FEEDBACK'
    | 'CHANGE_ORDER_CREATED'
    | 'RISK_DETECTED';
  
  performedBy?: string;
  performedByName?: string;
  
  details: string;
  metadata?: any;
  
  timestamp: string;
}

/**
 * Client Feedback Dashboard
 */
export interface ClientFeedbackDashboard {
  projectId: string;
  
  // Current active review
  activeReview?: {
    versionId: string;
    versionNumber: number;
    status: ReviewStatus;
    dueAt: string;
    hoursRemaining: number;
    percentElapsed: number;
  };
  
  // Next action
  nextAction: {
    type: 'ADD_FEEDBACK' | 'APPROVE_VERSION' | 'MAKE_DECISION' | 'REVIEW_CHANGE_ORDER' | 'NONE';
    title: string;
    description: string;
    estimatedTime: string;          // e.g., "2-5 min"
    ctaLabel: string;
    urgent: boolean;
  };
  
  // Stakeholders summary
  stakeholdersSummary: {
    total: number;
    responded: number;
    pending: number;
    blocked: number;                // Blocking stakeholders who haven't responded
  };
  
  // Comments summary
  commentsSummary: {
    total: number;
    must: number;
    should: number;
    niceToHave: number;
    resolved: number;
  };
  
  // AI summary available
  aiSummaryAvailable: boolean;
  
  lastUpdated: string;
}

/**
 * PM Feedback Dashboard
 */
export interface PMFeedbackDashboard {
  projectId: string;
  
  // All reviews
  allReviews: ReviewVersion[];
  
  // Active risks
  activeRisks: ReviewRiskAlert[];
  
  // Stakeholders
  allStakeholders: ReviewStakeholder[];
  
  // All comments
  allComments: TimecodeComment[];
  
  // AI summary
  aiSummary?: AIFeedbackSummary;
  
  // Change orders
  changeOrderDrafts: ChangeOrderDraft[];
  
  // Next actions for PM
  nextActions: Array<{
    action: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    deadline?: string;
  }>;
  
  // Timeline impact
  timelineImpact: {
    onTrack: boolean;
    daysAtRisk: number;
    reason?: string;
  };
  
  lastUpdated: string;
}

/**
 * Review Invitation Data
 */
export interface ReviewInvitation {
  reviewId: string;
  versionId: string;
  
  // Recipient
  email: string;
  name: string;
  company?: string;
  
  // Role & permissions
  role: StakeholderRole;
  isBlocking: boolean;
  
  // External guest
  isExternalGuest: boolean;
  generateMagicLink: boolean;
  
  // Deadline
  requestResponseBy: string;
  
  // Message
  personalMessage?: string;
  
  // Settings
  allowComments: boolean;
  allowApproval: boolean;
  
  createdBy: string;
}

/**
 * Proceed Decision Options
 */
export interface ProceedDecisionOptions {
  reviewId: string;
  versionId: string;
  
  // Context
  totalStakeholders: number;
  respondedStakeholders: number;
  missingStakeholders: Array<{
    name: string;
    email: string;
    role: StakeholderRole;
    isBlocking: boolean;
  }>;
  
  // Current comments
  totalComments: number;
  mustChanges: number;
  shouldChanges: number;
  
  // Options available
  options: Array<{
    type: 'PROCEED' | 'EXTEND' | 'PAUSE';
    label: string;
    description: string;
    impact: string;
    recommended: boolean;
  }>;
  
  // Deadline info
  currentDueAt: string;
  hoursRemaining: number;
}
