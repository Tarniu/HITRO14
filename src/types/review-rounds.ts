/**
 * HITRO Review Rounds & Approval Orchestration
 * 
 * Complete feedback collection system:
 * - Multi-stakeholder reviews
 * - External reviewers (magic links)
 * - "Proceed anyway" mechanism
 * - Revision budget tracking
 * - Timecode comments
 * - Upsell opportunities
 */

/**
 * Review Round Status
 */
export type ReviewRoundStatus = 
  | 'PENDING'                       // Not yet started
  | 'IN_REVIEW'                     // Active, collecting feedback
  | 'LOCKED'                        // Review period ended
  | 'APPROVED'                      // Decision maker approved
  | 'CHANGES_REQUESTED'             // Revisions needed
  | 'EXPIRED';                      // Deadline passed

/**
 * Reviewer Role
 */
export type ReviewerRole = 
  | 'VIEW_ONLY'                     // Can view
  | 'COMMENT'                       // Can comment
  | 'SUGGEST'                       // Can comment + suggest changes
  | 'DECISION_MAKER';               // Can approve/reject

/**
 * Comment Priority
 */
export type CommentPriority = 
  | 'MUST'                          // Must fix
  | 'SHOULD'                        // Should fix
  | 'NICE';                         // Nice to have

/**
 * Proceed Policy
 */
export type ProceedPolicy = 
  | 'WAIT_FOR_ALL'                  // Wait for all reviewers
  | 'PROCEED_IF_NO_RESPONSE'        // Auto-proceed after timeout
  | 'MANUAL_DECISION';              // PM decides each time

/**
 * Review Round
 */
export interface ReviewRound {
  id: string;
  
  // Project & Asset
  projectId: string;
  projectName: string;
  assetId: string;
  assetName: string;
  assetType: 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'IMAGE';
  assetUrl: string;
  assetDuration?: number;           // Seconds (if video/audio)
  
  // Round info
  roundNumber: number;
  roundName: string;                // e.g., "Draft v1", "Final Review"
  
  // Status
  status: ReviewRoundStatus;
  
  // Reviewers
  reviewers: ReviewerInvite[];
  decisionMakerId: string;          // User who can approve/reject
  
  // Rules
  rules: {
    minResponsesRequired: number;   // e.g., 1, 2, or all
    proceedPolicy: ProceedPolicy;
    proceedIfNoResponseAfter?: number; // Hours
    autoProceedEnabled: boolean;
  };
  
  // Timeline
  startedAt?: string;
  dueDate: string;
  lockedAt?: string;
  approvedAt?: string;
  
  // Comments
  comments: TimecodeComment[];
  
  // Revision budget
  isExtraRevision: boolean;         // Beyond included revisions?
  extraRevisionCost?: number;
  
  // Proceed request
  proceedRequest?: ProceedRequest;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Reviewer Invite
 */
export interface ReviewerInvite {
  id: string;
  
  // Reviewer
  userId?: string;                  // If registered user
  guestId?: string;                 // If external guest
  email: string;
  name: string;
  company?: string;
  
  // Role
  role: ReviewerRole;
  
  // Status
  status: 'INVITED' | 'VIEWED' | 'COMMENTED' | 'COMPLETED';
  
  // Magic link (for guests)
  magicLinkToken?: string;
  magicLinkExpires?: string;
  
  // Activity
  invitedAt: string;
  viewedAt?: string;
  lastCommentAt?: string;
  completedAt?: string;
  
  // Reminder
  lastReminderAt?: string;
  reminderCount: number;
}

/**
 * Timecode Comment
 */
export interface TimecodeComment {
  id: string;
  
  // Review round
  roundId: string;
  assetId: string;
  
  // Timecode (for video/audio)
  timecode?: number;                // Seconds
  timecodeLabel?: string;           // e.g., "01:23"
  
  // Comment
  text: string;
  priority: CommentPriority;
  
  // Author
  authorId: string;
  authorName: string;
  authorRole: ReviewerRole;
  
  // Assignment
  assignedTo?: string;              // Talent who will fix
  
  // Status
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'WONT_FIX';
  resolvedAt?: string;
  resolvedBy?: string;
  resolution?: string;
  
  // Thread
  replies: Array<{
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Proceed Request
 */
export interface ProceedRequest {
  id: string;
  roundId: string;
  
  // Request
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  
  // Context
  responsesReceived: number;
  responsesTotal: number;
  missingReviewers: string[];       // Names
  
  // Reason
  reason: string;
  urgency: 'MODERATE' | 'HIGH' | 'CRITICAL';
  
  // Decision
  decidedBy?: string;
  decidedAt?: string;
  decision?: 'APPROVED' | 'DENIED';
  
  // Impact
  impactIfProceed: {
    timeline: string;
    quality: string;
  };
  
  impactIfWait: {
    timeline: string;
    delayDays: number;
  };
  
  // Auto-proceed
  autoProceedAt?: string;           // If enabled
  autoProceedTriggered?: boolean;
}

/**
 * Revision Budget
 */
export interface RevisionBudget {
  projectId: string;
  
  // Budget
  includedRevisions: number;        // e.g., 2
  extraRevisionCost: number;        // Per round
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Usage
  revisionsUsed: number;
  revisionsRemaining: number;
  
  // Overflow
  extraRevisionsUsed: number;
  totalExtraCost: number;
  
  // Status
  isOverBudget: boolean;
  
  // Change order
  changeOrderId?: string;
  changeOrderApproved?: boolean;
  
  lastUpdated: string;
}

/**
 * Review Hub
 */
export interface ReviewHub {
  projectId: string;
  projectName: string;
  
  // Assets
  assets: Array<{
    assetId: string;
    assetName: string;
    assetType: string;
    currentVersion: number;
    status: ReviewRoundStatus;
    lastReviewRound?: ReviewRound;
  }>;
  
  // Active rounds
  activeRounds: ReviewRound[];
  
  // Timeline
  timeline: Array<{
    date: string;
    roundId: string;
    roundName: string;
    event: string;
  }>;
  
  // Revision budget
  revisionBudget: RevisionBudget;
  
  // Pending decisions
  pendingDecisions: Array<{
    roundId: string;
    assetName: string;
    dueDate: string;
    urgency: 'MODERATE' | 'HIGH' | 'CRITICAL';
  }>;
  
  lastUpdated: string;
}

/**
 * Timecode Player State
 */
export interface TimecodePlayerState {
  assetId: string;
  roundId: string;
  
  // Playback
  currentTime: number;              // Seconds
  duration: number;
  playing: boolean;
  
  // Comments
  comments: TimecodeComment[];
  activeCommentId?: string;
  
  // Filters
  filters: {
    priority?: CommentPriority;
    status?: TimecodeComment['status'];
    author?: string;
  };
  
  // UI
  showResolved: boolean;
  showTimeline: boolean;
}

/**
 * Auto Reminder Schedule
 */
export interface AutoReminderSchedule {
  roundId: string;
  
  // Reminders
  reminders: Array<{
    recipientId: string;
    recipientName: string;
    scheduledAt: string;
    type: 'INITIAL' | 'FOLLOW_UP' | 'FINAL';
    sent: boolean;
    sentAt?: string;
  }>;
  
  // Rules
  maxRemindersPerDay: 1;
  finalReminderHoursBefore: 2;
  
  // Status
  allSent: boolean;
}

/**
 * Upsell Opportunity (Post-Review)
 */
export interface ReviewUpsellOpportunity {
  projectId: string;
  roundId: string;
  
  // Trigger
  triggeredBy: 'APPROVAL' | 'DELAY' | 'SCOPE_EXPANSION';
  
  // Opportunity
  type: 
    | 'FEEDBACK_WORKSHOP'           // 2h workshop on feedback process
    | 'MODERATED_FEEDBACK'          // PM moderates feedback collection
    | 'EXPRESS_REVISION'            // Rush revision lane
    | 'LOCALIZATION'                // Subtitles/dubbing
    | 'VARIANT_FACTORY';            // Shorts/Ads from long-form
  
  // Offer
  name: string;
  description: string;
  
  // Value prop
  valueProp: string;
  whenRelevant: string;
  
  // Pricing
  price: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Timing
  suggestedAt: string;
  relevantUntil: string;
  
  // Status
  status: 'SUGGESTED' | 'VIEWED' | 'ACCEPTED' | 'DISMISSED';
}

/**
 * Client Decision (Proceed/Wait)
 */
export interface ClientProceedDecision {
  proceedRequestId: string;
  roundId: string;
  assetName: string;
  
  // Question
  question: string;
  context: string;
  
  // Options
  options: {
    proceed: {
      label: string;
      description: string;
      timelineImpact: string;       // "On schedule"
      qualityImpact: string;         // "Uses current feedback"
      recommended: boolean;
    };
    wait: {
      label: string;
      description: string;
      timelineImpact: string;       // "+3 days"
      qualityImpact: string;         // "All feedback incorporated"
      recommended: boolean;
    };
  };
  
  // Deadline
  decideBy: string;
  daysUntilDecision: number;
  hoursUntilDecision: number;
  
  // Auto-proceed
  autoProceedEnabled: boolean;
  autoProceedMessage?: string;
  
  // Missing reviewers
  missingReviewers: Array<{
    name: string;
    role: ReviewerRole;
  }>;
}

/**
 * Review Analytics
 */
export interface ReviewAnalytics {
  projectId: string;
  
  // Rounds
  totalRounds: number;
  averageRoundDuration: number;     // Hours
  
  // Feedback
  totalComments: number;
  commentsByPriority: {
    must: number;
    should: number;
    nice: number;
  };
  
  // Response rates
  averageResponseTime: number;      // Hours
  reviewersOnTime: number;
  reviewersLate: number;
  reviewersNoResponse: number;
  
  // Revisions
  revisionsUsed: number;
  revisionsIncluded: number;
  extraRevisionsCount: number;
  
  // Proceed requests
  proceedRequestsTotal: number;
  proceedApproved: number;
  proceedDenied: number;
  proceedAuto: number;
}

/**
 * External Reviewer Summary
 */
export interface ExternalReviewerSummary {
  roundId: string;
  
  // Total external reviewers
  totalExternal: number;
  
  // By status
  invited: number;
  viewed: number;
  commented: number;
  completed: number;
  
  // Magic links
  activeMagicLinks: number;
  expiredMagicLinks: number;
  
  // Activity
  totalComments: number;
  averageCommentsPerReviewer: number;
}

/**
 * Revision Change Order
 */
export interface RevisionChangeOrder {
  id: string;
  projectId: string;
  
  // Trigger
  triggeredBy: 'EXTRA_REVISION';
  revisionBudgetExceeded: boolean;
  
  // Revision details
  currentRevision: number;
  includedRevisions: number;
  extraRevisionCost: number;
  
  // Change order
  changeOrderAmount: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Description
  description: string;
  justification: string;
  
  // Status
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  
  // Approval
  approvedBy?: string;
  approvedAt?: string;
  
  createdAt: string;
}

/**
 * Comment Assignment
 */
export interface CommentAssignment {
  commentId: string;
  
  // Task
  taskId?: string;                  // If converted to task
  assignedTo: string;
  assignedBy: string;
  assignedAt: string;
  
  // Estimate
  estimatedHours?: number;
  
  // Status
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  
  completedAt?: string;
}

/**
 * Review Communication
 */
export interface ReviewCommunication {
  id: string;
  roundId: string;
  
  // Type
  type: 
    | 'INITIAL_INVITE'
    | 'REMINDER'
    | 'FINAL_REMINDER'
    | 'PROCEED_REQUEST'
    | 'APPROVAL_CONFIRMATION'
    | 'CHANGES_REQUESTED';
  
  // Recipients
  recipients: Array<{
    userId: string;
    email: string;
    name: string;
  }>;
  
  // Content
  subject: string;
  body: string;
  
  // Tone
  tone: 'CONCIERGE' | 'URGENT' | 'INFORMATIVE';
  
  // Sent
  sentAt: string;
  deliveryStatus: 'SENT' | 'DELIVERED' | 'FAILED';
}
