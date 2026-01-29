/**
 * HITRO Feedback & Approvals System
 * 
 * Complete review workflow:
 * - Timecode comments on video
 * - Clear approval flow (Approve / Request Changes / Need More Time)
 * - "Proceed Request" mechanism
 * - External reviewers
 * - Escalations & reminders
 * - Gating logic
 * - Smart upsell opportunities
 */

/**
 * Review Item Type
 */
export type ReviewItemType = 
  | 'VIDEO_CUT'                     // Edit cut
  | 'THUMBNAIL_SET'                 // Thumbnail options
  | 'SCRIPT'                        // Script version
  | 'STORYBOARD'                    // Visual storyboard
  | 'VOICE_OVER'                    // VO recording
  | 'MUSIC_SELECTION'               // Music options
  | 'COLOR_GRADE'                   // Color grading
  | 'FINAL_MASTER'                  // Final deliverable
  | 'OTHER';

/**
 * Review Status
 */
export type ReviewStatus = 
  | 'DRAFT'                         // PM preparing
  | 'SENT_FOR_REVIEW'               // Sent to client
  | 'FEEDBACK_RECEIVED'             // Client commented
  | 'APPROVED'                      // Client approved
  | 'CHANGES_REQUESTED'             // Client wants changes
  | 'STALE'                         // Overdue, no response
  | 'ARCHIVED';                     // No longer relevant

/**
 * Comment Tag
 */
export type CommentTag = 
  | 'BUG'                           // Technical issue
  | 'CREATIVE'                      // Creative feedback
  | 'LEGAL'                         // Legal/compliance
  | 'BRANDING'                      // Brand guidelines
  | 'AUDIO'                         // Audio issue
  | 'TEXT'                          // Text/copy
  | 'PACING'                        // Timing/pacing
  | 'COLOR'                         // Color/grading
  | 'GENERAL';                      // General comment

/**
 * Comment Priority
 */
export type CommentPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

/**
 * Timecode Comment
 */
export interface TimecodeComment {
  id: string;
  reviewItemId: string;
  
  // Timecode
  timecode: string;                 // "00:15" or "01:23:45"
  timecodeSeconds: number;
  
  // Comment
  text: string;
  tag: CommentTag;
  priority: CommentPriority;
  
  // Author
  authorId: string;
  authorName: string;
  authorRole: 'CLIENT' | 'EXTERNAL_REVIEWER' | 'PM' | 'TALENT';
  
  // Thread
  replies: Array<{
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  
  // Reactions
  reactions: Array<{
    emoji: string;
    userId: string;
    userName: string;
  }>;
  
  // Status
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  
  // Annotation (if draw on frame)
  hasAnnotation: boolean;
  annotationUrl?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Review Item
 */
export interface ReviewItem {
  id: string;
  projectId: string;
  
  // Type & version
  type: ReviewItemType;
  name: string;
  version: string;                  // "v1", "v2", "Draft 3"
  description?: string;
  
  // Status
  status: ReviewStatus;
  
  // Owner & approvers
  ownerId: string;                  // PM who sent
  ownerName: string;
  
  requiredApprovers: Array<{
    userId: string;
    userName: string;
    role: 'CLIENT_DECIDER' | 'CLIENT_COLLABORATOR' | 'EXTERNAL_REVIEWER';
    approved: boolean;
    approvedAt?: string;
    decision?: 'APPROVED' | 'CHANGES_REQUESTED' | 'NEED_MORE_TIME';
  }>;
  
  // Timeline
  sentAt?: string;
  dueDate?: string;
  approvedAt?: string;
  
  // Impact
  impactNote?: string;              // "Blocks start of color grade"
  blocksMilestone?: string;
  
  // Preview
  previewUrl: string;               // Video player or image
  previewType: 'VIDEO' | 'IMAGE' | 'PDF' | 'AUDIO';
  duration?: number;                // For video/audio (seconds)
  
  // Comments
  comments: TimecodeComment[];
  totalComments: number;
  unresolvedComments: number;
  
  // History
  previousVersionId?: string;
  changesSinceLastVersion?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Approval Decision
 */
export interface ApprovalDecision {
  reviewItemId: string;
  
  // Decision
  decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'NEED_MORE_TIME';
  
  // If CHANGES_REQUESTED
  changeCategories?: CommentTag[];
  changeSummary?: string;
  timecodeComments?: string[];      // Comment IDs
  
  // If NEED_MORE_TIME
  newDueDate?: string;
  reason?: string;
  
  // Metadata
  decidedBy: string;
  decidedAt: string;
}

/**
 * Proceed Request (PM wants to move forward despite pending feedback)
 */
export interface ProceedRequest {
  id: string;
  reviewItemId: string;
  projectId: string;
  
  // Context
  whatWeAreWaitingFor: string;
  whyWeNeedToProceed: string;
  risks: string[];
  
  // Options for client
  clientOptions: Array<{
    option: 'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS';
    label: string;
    description: string;
    impact: string;
  }>;
  
  // Status
  status: 'PENDING_CLIENT_DECISION' | 'APPROVED_PROCEED' | 'WAIT_EXTENDED' | 'CANCELLED';
  
  // Decision
  clientDecision?: {
    decision: 'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS';
    waitUntil?: string;
    notes?: string;
    decidedAt: string;
  };
  
  // Audit trail
  requestedBy: string;
  requestedAt: string;
  
  // Legal/billing note
  auditNote: string;                // For legal/billing reference
}

/**
 * External Reviewer
 */
export interface ExternalReviewer {
  id: string;
  reviewItemId: string;
  
  // Reviewer
  email: string;
  name?: string;
  
  // Access
  role: 'VIEWER' | 'COMMENTER' | 'COMMENTER_APPROVE';
  accessLink: string;
  accessLinkExpires?: string;
  
  // Activity
  viewed: boolean;
  viewedAt?: string;
  commented: boolean;
  lastCommentAt?: string;
  approved?: boolean;
  approvedAt?: string;
  
  // Status
  status: 'INVITED' | 'VIEWED' | 'COMMENTED' | 'NO_ACTIVITY';
  
  invitedBy: string;
  invitedAt: string;
}

/**
 * Review Reminder
 */
export interface ReviewReminder {
  reviewItemId: string;
  
  // Timing
  reminderType: 'GENTLE_REMINDER' | 'LAST_CALL' | 'STALE_ALERT';
  
  scheduledAt: string;
  sentAt?: string;
  
  // Recipients
  recipients: Array<{
    userId: string;
    userName: string;
    email: string;
  }>;
  
  // Message
  messageTemplate: string;
  tone: 'GENTLE' | 'URGENT';
  
  // Actions
  skipped: boolean;
  skipReason?: string;
}

/**
 * Escalation Playbook
 */
export interface EscalationPlaybook {
  reviewItemId: string;
  
  // Triggered because
  reason: 'OVERDUE_24H' | 'BLOCKING_MILESTONE' | 'STALE';
  
  // Available actions
  actions: Array<{
    action: 'PROCEED_REQUEST' | 'SCHEDULE_APPROVAL_CALL' | 'LOCK_VERSION_MOVE_ON' | 'EXTEND_DEADLINE';
    label: string;
    description: string;
    impact: string;
    recommended: boolean;
  }>;
  
  // PM decision
  pmAction?: {
    actionTaken: string;
    notes: string;
    takenAt: string;
  };
}

/**
 * Feedback Export
 */
export interface FeedbackExport {
  reviewItemId: string;
  
  // Format
  format: 'PDF' | 'CLIPBOARD' | 'TASKS';
  
  // Content
  includeTimecodes: boolean;
  includeAnnotations: boolean;
  includeReplies: boolean;
  
  // If TASKS format
  autoCreateTasks: boolean;
  assignTo?: string;
  
  // Output
  exportUrl?: string;               // If PDF
  clipboardContent?: string;        // If CLIPBOARD
  createdTasks?: string[];          // If TASKS
  
  exportedAt: string;
  exportedBy: string;
}

/**
 * Gating Logic
 */
export interface ReviewGatingLogic {
  reviewItemId: string;
  
  // Blocking
  isBlockingMilestone: boolean;
  blockedMilestone?: string;
  blockedActions: string[];
  
  // Impact
  projectImpact: 'AT_RISK' | 'DELAYED' | 'ON_TRACK';
  
  // Timeline
  daysOverdue?: number;
  impactOnDelivery: string;
  
  // Client visibility
  clientMessage: string;            // Calm, clear message
  clientAction: string;             // "Give feedback / Approve / Request time"
}

/**
 * Smart Upsell Opportunity
 */
export interface SmartUpsellOpportunity {
  reviewItemId: string;
  projectId: string;
  
  // Trigger
  triggeredBy: 
    | 'MANY_CHANGE_REQUESTS'        // Client requests many changes
    | 'EXTERNAL_REVIEWERS_BLOCKING'  // External people blocking
    | 'VARIANT_REQUEST'              // Client wants multiple versions
    | 'AD_CAMPAIGN_MENTIONED'        // Client mentions ads
    | 'RIGHTS_RISK_DETECTED';        // Rights/licensing issue
  
  // Opportunity
  opportunity: {
    type: 
      | 'ADDITIONAL_REVISION_ROUNDS'
      | 'STRATEGIC_WORKSHOP'
      | 'MODERATED_APPROVAL_CALL'
      | 'VARIANT_FACTORY'
      | 'OUTCOME_PLAN_TRACKING'
      | 'RIGHTS_LICENSING_AUDIT';
    
    title: string;
    description: string;
    benefit: string;
    
    // Pricing
    estimatedCost: number;
    currency: string;
    
    // CTA
    ctaLabel: string;
    ctaAction: string;
  };
  
  // Presentation
  tone: 'CONCIERGE';                // No pressure, helpful
  displayWhen: 'IMMEDIATE' | 'AFTER_DECISION' | 'NEXT_SESSION';
  
  // Status
  presented: boolean;
  presentedAt?: string;
  clientResponse?: 'INTERESTED' | 'NOT_NOW' | 'DISMISSED';
  
  detectedAt: string;
}

/**
 * Review Item Dashboard
 */
export interface ReviewItemDashboard {
  projectId: string;
  
  // Items
  reviewItems: ReviewItem[];
  
  // Summary
  totalItems: number;
  awaitingFeedback: number;
  changesRequested: number;
  approved: number;
  stale: number;
  
  // Next action
  nextAction?: {
    reviewItemId: string;
    message: string;
    ctaLabel: string;
    ctaAction: string;
    urgent: boolean;
  };
  
  // Blockers
  hasBlockers: boolean;
  blockers: Array<{
    reviewItemId: string;
    reviewItemName: string;
    blockedMilestone: string;
    daysOverdue: number;
  }>;
  
  // Upsells
  upsellOpportunities: SmartUpsellOpportunity[];
}

/**
 * External Reviewers Summary
 */
export interface ExternalReviewersSummary {
  reviewItemId: string;
  
  // Reviewers
  reviewers: ExternalReviewer[];
  
  // Activity
  totalInvited: number;
  viewed: number;
  commented: number;
  noActivity: number;
  
  // Can nudge
  canNudge: boolean;
  nudgeCount: number;
  lastNudgeAt?: string;
}

/**
 * Approval Call Data (Moderated Approval)
 */
export interface ApprovalCallData {
  id: string;
  reviewItemId: string;
  projectId: string;
  
  // Call details
  scheduledAt: string;
  duration: number;                 // Minutes
  meetingLink: string;
  
  // Participants
  participants: Array<{
    userId: string;
    userName: string;
    role: 'PM_MODERATOR' | 'CLIENT' | 'EXTERNAL_REVIEWER' | 'TALENT';
    confirmed: boolean;
  }>;
  
  // Agenda
  agenda: string[];
  decisionsNeeded: string[];
  
  // Outcome
  outcome?: {
    decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'NEEDS_ANOTHER_ROUND';
    notes: string;
    actionItems: Array<{
      action: string;
      owner: string;
      deadline: string;
    }>;
    recordedAt: string;
  };
  
  // Upsell (if offered as service)
  isUpsell: boolean;
  upsellCost?: number;
  
  createdAt: string;
}

/**
 * Variant Factory Request
 */
export interface VariantFactoryRequest {
  id: string;
  reviewItemId: string;
  projectId: string;
  
  // Original master
  masterVersionId: string;
  
  // Variants needed
  variants: Array<{
    variantId: string;
    platform: 'YOUTUBE_SHORT' | 'INSTAGRAM_REEL' | 'TIKTOK' | 'LINKEDIN' | 'FACEBOOK' | 'TWITTER' | 'TV_AD' | 'CUSTOM';
    aspectRatio: '16:9' | '9:16' | '1:1' | '4:5';
    duration: number;               // Seconds
    specificRequirements?: string;
    
    status: 'PLANNED' | 'IN_PRODUCTION' | 'DELIVERED';
  }>;
  
  // Pricing
  totalVariants: number;
  costPerVariant: number;
  totalCost: number;
  currency: string;
  
  // Timeline
  estimatedDelivery: string;
  
  // Status
  status: 'QUOTED' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED';
  
  createdAt: string;
}

/**
 * Change Task Auto-Creation
 */
export interface ChangeTaskAutoCreation {
  reviewItemId: string;
  
  // From feedback
  sourceComments: string[];         // Comment IDs
  
  // Created tasks
  tasks: Array<{
    taskId: string;
    taskName: string;
    description: string;
    
    // Assignment
    assignedTo: string;
    assignedRole: string;           // "Editor", "Motion Designer"
    
    // Priority
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    
    // Linked comment
    linkedCommentId: string;
    timecode?: string;
  }>;
  
  // Summary
  totalTasks: number;
  
  createdAt: string;
  createdBy: string;
}

/**
 * Review Player Settings
 */
export interface ReviewPlayerSettings {
  // Player features
  enableTimecodeComments: boolean;
  enableDrawOnFrame: boolean;
  enableEmojiReactions: boolean;
  enableThreadedReplies: boolean;
  
  // Playback
  defaultPlaybackSpeed: number;     // 1.0, 0.5, 1.5
  showTimecodeBar: boolean;
  
  // Comments display
  showCommentsOnTimeline: boolean;
  commentsSidebarDefault: 'OPEN' | 'CLOSED';
  
  // Export
  allowExportToPDF: boolean;
  allowExportToClipboard: boolean;
  allowAutoCreateTasks: boolean;
}

/**
 * Stale Review Action
 */
export interface StaleReviewAction {
  reviewItemId: string;
  
  // Stale since
  staleSince: string;
  daysStale: number;
  
  // PM options
  options: Array<{
    action: 'PROCEED_REQUEST' | 'SCHEDULE_15MIN_CALL' | 'LOCK_AND_MOVE_ON' | 'EXTEND_DEADLINE_AUTO';
    label: string;
    description: string;
    impact: string;
  }>;
  
  // Client dashboard
  clientDashboardMessage: string;
  clientNextAction: string;
}
