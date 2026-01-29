/**
 * HITRO Momentum Engine — Approval Escalation & Nudges System
 * 
 * Premium-grade nudging system that:
 * - Increases responsiveness without being annoying
 * - Provides gentle escalation with clear next steps
 * - Maintains "concierge + autopilot" feel
 * - Zero spam, maximum respect for user time
 */

export type NudgeSource = 
  | 'APPROVAL_PAYMENT'
  | 'APPROVAL_CHANGE_ORDER'
  | 'APPROVAL_LICENSING'
  | 'APPROVAL_OUTCOME'
  | 'APPROVAL_LEGAL'
  | 'FEEDBACK_VIDEO_REVIEW'
  | 'FEEDBACK_BRIEF_CONFIRMATION'
  | 'TALENT_ACCEPTANCE'
  | 'TALENT_TASK_ACCEPTANCE'
  | 'MISSING_AVAILABILITY'
  | 'MISSING_PHONE'
  | 'MISSING_BRAND_DIRECTORY'
  | 'MISSING_ASSETS'
  | 'NO_SHOW_CONSULTATION'
  | 'NO_SHOW_MEETING'
  | 'AT_RISK_TASK';

export type NudgeChannel = 'IN_APP' | 'EMAIL' | 'PUSH' | 'SMS';

export type NudgePriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type NudgeStatus = 
  | 'IDLE'              // Not yet time to nudge
  | 'PENDING'           // Active, waiting for response
  | 'ESCALATED'         // Moved to higher level
  | 'RESOLVED'          // User took action
  | 'SNOOZED'           // User clicked "working on it"
  | 'EXPIRED'           // Passed deadline without resolution
  | 'AUTO_RESOLVED';    // System applied default

export type EscalationStage = 
  | 'T0_INITIAL'        // Immediately when created
  | 'T6_SOFT_REMINDER'  // 6h after creation
  | 'T24_ONE_TAP'       // 24h - add one-tap options
  | 'T48_SOFT_ESCALATE' // 48h - show impact, suggest default
  | 'T72_HUMAN'         // 72h - PM/admin intervention
  | 'RESOLVED';         // Completed

export type OneTapAction = 
  | 'APPROVE'
  | 'REJECT'
  | 'ASK_PM'
  | 'DELEGATE'
  | 'SNOOZE_12H'
  | 'SNOOZE_24H'
  | 'CUSTOM';

export interface OneTapReply {
  id: string;
  label: string;
  icon: string;
  action: OneTapAction;
  requiresInput?: boolean;  // e.g., "Ask PM" needs a message
  delegateTo?: string;      // User ID if delegating
}

export interface ImpactChip {
  type: 'COST' | 'TIME' | 'RISK' | 'QUALITY';
  value: string;            // e.g., "+$500", "-2 days", "High risk"
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
}

export interface Nudge {
  id: string;
  source: NudgeSource;
  targetUserId: string;
  targetUserName: string;
  targetUserRole: 'client' | 'talent' | 'pm' | 'admin';
  
  // Context
  contextId: string;        // approvalId, orderId, taskId, etc.
  contextType: 'APPROVAL' | 'ORDER' | 'TASK' | 'CONSULTATION' | 'ASSET';
  contextName: string;      // Human-readable context
  
  // Status & timing
  status: NudgeStatus;
  priority: NudgePriority;
  createdAt: string;
  lastNudgedAt?: string;
  resolvedAt?: string;
  expiresAt?: string;       // Hard deadline
  
  // Escalation
  currentStage: EscalationStage;
  stageHistory: Array<{
    stage: EscalationStage;
    timestamp: string;
    channel: NudgeChannel;
    sent: boolean;
  }>;
  
  // Content
  title: string;            // "1 payment approval needed"
  message: string;          // "To keep timeline, we need quick decision"
  suggestedAction: string;  // "Review and approve payment"
  
  // One-tap replies
  oneTapReplies: OneTapReply[];
  
  // Impact (shown at T+24h)
  impactChips?: ImpactChip[];
  
  // Snooze
  snoozedUntil?: string;
  snoozeCount: number;
  
  // Escalation
  escalatedTo?: string;     // PM/admin user ID
  escalationReason?: string;
  
  // Default decision (if applicable)
  hasDefaultDecision: boolean;
  defaultDecision?: string;
  defaultAppliedAt?: string;
}

export interface FrequencyCap {
  userId: string;
  
  // Daily caps
  nudgesToday: number;
  maxNudgesPerDay: number;  // Default: 2
  
  emailsThisWeek: number;
  maxEmailsPerWeek: number; // Default: 2
  
  pushesToday: number;
  maxPushesPerDay: number;  // Default: 1
  
  // Quiet hours
  quietHoursStart: string;  // "20:00"
  quietHoursEnd: string;    // "08:00"
  timezone: string;         // "Europe/Warsaw"
  
  // Last activity
  lastNudgeAt?: string;
  lastEmailAt?: string;
  lastPushAt?: string;
}

export interface MomentumScore {
  userId: string;
  userType: 'client' | 'talent';
  
  // Response metrics
  responseReliability: number;      // 0-100% (how often responds on time)
  avgResponseTime: number;          // in hours
  onTimeConfirmations: number;      // count
  totalConfirmations: number;       // count
  
  // Delivery metrics (talent only)
  deliveryMomentum?: 'GREEN' | 'YELLOW' | 'RED';
  onTimeDeliveries?: number;
  lateDeliveries?: number;
  noShows?: number;
  
  // Kudos
  kudosReceived: Array<{
    id: string;
    type: 'FAST_RESPONSE' | 'EXCELLENT_DELIVERY' | 'HELPFUL_FEEDBACK' | 'RELIABLE_PARTNER';
    message: string;
    earnedAt: string;
    fromRole: 'system' | 'pm' | 'admin';
  }>;
  
  // Current status
  currentStreak: number;            // consecutive on-time actions
  lastUpdated: string;
}

export interface NoShowReschedule {
  id: string;
  originalConsultationId: string;
  noShowParty: 'CLIENT' | 'TALENT';
  noShowAt: string;
  
  // Original consultation details
  originalDate: string;
  duration: number;
  price: number;
  currency: string;
  isPaid: boolean;
  
  // Reschedule options
  availableSlots: Array<{
    date: string;
    time: string;
    specialistId: string;
    specialistName: string;
  }>;
  
  // Alternative options (if client no-show after 72h)
  asynchronousAuditAvailable?: boolean;
  asynchronousAuditDetails?: {
    format: 'VIDEO_NOTES' | 'WRITTEN_REPORT';
    deliveryTime: string;
    price: number;
  };
  
  // Status
  status: 'PENDING' | 'RESCHEDULED' | 'CONVERTED_TO_ASYNC' | 'EXPIRED';
  rescheduleDeadline?: string;
  
  // Nudge tracking
  nudgesSent: number;
  lastNudgeAt?: string;
}

export interface EscalationPolicy {
  projectId?: string;       // If null, applies globally
  clientId?: string;        // If null, applies to all clients
  
  // Timing
  t6_enabled: boolean;
  t24_enabled: boolean;
  t48_enabled: boolean;
  t72_enabled: boolean;
  
  // Channels by stage
  t6_channels: NudgeChannel[];
  t24_channels: NudgeChannel[];
  t48_channels: NudgeChannel[];
  t72_channels: NudgeChannel[];
  
  // Auto-accept policy
  autoAcceptEnabled: boolean;
  autoAcceptAfterHours?: number;  // If enabled, how many hours
  autoAcceptScope?: NudgeSource[];  // Which types can auto-accept
  
  // Human escalation
  humanEscalationRole: 'PM' | 'ADMIN';
  humanEscalationUserId?: string;
  
  // Critical gates (never auto-accept, always escalate)
  criticalGates: NudgeSource[];
}

export interface NudgePreferences {
  userId: string;
  
  // Channel preferences
  enableInApp: boolean;
  enableEmail: boolean;
  enablePush: boolean;
  enableSms: boolean;
  
  // Frequency
  maxNudgesPerDay: number;
  maxEmailsPerWeek: number;
  
  // Quiet hours
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
  
  // Special
  pauseAllNudgesUntil?: string;  // Vacation mode
}

export interface KudosEvent {
  id: string;
  userId: string;
  userName: string;
  
  type: 'FAST_RESPONSE' | 'EXCELLENT_DELIVERY' | 'HELPFUL_FEEDBACK' | 'RELIABLE_PARTNER' | 'STREAK_MILESTONE';
  
  message: string;
  
  // Impact shown to user
  impact?: string;          // "Przyspieszyło projekt o ~1 dzień"
  
  // Metadata
  contextId?: string;
  contextType?: 'ORDER' | 'APPROVAL' | 'TASK' | 'CONSULTATION';
  
  earnedAt: string;
  shownToUser: boolean;
  dismissedAt?: string;
}

/**
 * Utility types for UI components
 */

export interface NudgeCenterState {
  activeNudges: Nudge[];
  resolvedToday: number;
  avgResponseTime: number;
  currentStreak: number;
}

export interface EscalationTimelineEvent {
  timestamp: string;
  stage: EscalationStage;
  channel: NudgeChannel;
  sent: boolean;
  userAction?: string;      // What user did (if any)
  systemAction?: string;    // What system did
}
