/**
 * ACTIVITY FEED TYPES
 * 
 * Model danych dla Activity Feed System
 */

export type EventType =
  // 1) Lifecycle zamówienia/projektu
  | 'ORDER_CREATED'
  | 'ORDER_SUBMITTED'
  | 'ORDER_CONFIRMED_BY_CLIENT'
  | 'PM_REQUIRED'
  | 'PM_ASSIGNED'
  | 'PM_ACCEPTED'
  | 'PROJECT_READY_TO_START'
  | 'PROJECT_STARTED'
  | 'PROJECT_PAUSED'
  | 'PROJECT_RESUMED'
  | 'PROJECT_COMPLETED'
  | 'PROJECT_ARCHIVED'
  // 2) Płatności, koszty, zwroty
  | 'PAYMENT_REQUIRED'
  | 'PAYMENT_LINK_SENT'
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_FAILED'
  | 'INVOICE_ISSUED'
  | 'PAYMENT_DUE_SOON'
  | 'PAYMENT_OVERDUE'
  | 'ADDITIONAL_COST_PROPOSED'
  | 'ADDITIONAL_COST_APPROVED'
  | 'ADDITIONAL_COST_REJECTED'
  | 'REFUND_REQUESTED'
  | 'REFUND_INITIATED'
  | 'REFUND_COMPLETED'
  | 'CANCELLATION_REQUESTED'
  | 'ORDER_CANCELLED_BEFORE_START'
  | 'ORDER_CANCELLED_AFTER_START_PARTIAL'
  // 3) Harmonogram, RUSH, konsultacje
  | 'DATE_RANGE_EXTENDED_AVAILABLE'
  | 'RUSH_DETECTED'
  | 'RUSH_OPTION_SELECTED'
  | 'SCHEDULE_UPDATED'
  | 'MILESTONE_STARTED'
  | 'MILESTONE_COMPLETED'
  | 'CONSULTATION_OFFERED'
  | 'CONSULTATION_BOOKED'
  | 'CONSULTATION_REMINDER_24H'
  | 'CONSULTATION_NO_SHOW_CLIENT'
  | 'CONSULTATION_RESCHEDULED'
  | 'CONSULTATION_COMPLETED'
  // 4) Brief, pliki, assety, komentarze
  | 'BRIEF_REQUIRED'
  | 'BRIEF_SUBMITTED'
  | 'BRIEF_REVIEW_REQUESTED'
  | 'BRIEF_CHANGES_PROPOSED'
  | 'ASSET_REQUESTED'
  | 'ASSET_UPLOADED'
  | 'ASSET_MISSING_BLOCKER'
  | 'TIMECODE_COMMENT_ADDED'
  | 'REVISION_REQUESTED'
  | 'REVISION_ACCEPTED'
  // 5) Taski, odpowiedzialność, ryzyko
  | 'TASK_READY_TO_START'
  | 'TASK_STARTED'
  | 'TASK_BLOCKED'
  | 'TASK_AT_RISK_70PCT'
  | 'TASK_COMPLETED'
  | 'TASK_APPROVAL_REQUIRED'
  | 'CLIENT_FEEDBACK_OVERDUE'
  | 'SCOPE_CUT_PROPOSED'
  | 'MENTORING_SUGGESTED'
  | 'TALENT_SWAP_PROPOSED'
  // 6) Crew, talenty, sprzęt, logistyka
  | 'CREW_PROPOSED'
  | 'CREW_CONFIRMED'
  | 'TALENT_INVITED'
  | 'TALENT_ACCEPTED_PROJECT'
  | 'TALENT_DECLINED_PROJECT'
  | 'GEAR_MISSING_RENTAL_PLANNED'
  | 'RENTAL_CONFIRMED'
  | 'LOGISTICS_ASSIGNED'
  // 7) Legal & Rights
  | 'LEGAL_DOC_REQUIRED'
  | 'LEGAL_DOC_SHARED_WITH_CLIENT'
  | 'LEGAL_DOC_SHARE_CONFIRMATION'
  | 'RIGHTS_LICENSE_COST_ESTIMATE_SENT'
  | 'RIGHTS_LICENSE_APPROVED'
  | 'RIGHTS_LICENSE_PAYMENT_REQUIRED'
  | 'RIGHTS_RISK_DETECTED'
  | 'INVITE_COLLABORATORS_SUGGESTED'
  // 8) System
  | 'HEARTBEAT_UPDATE';

export type ActorType = 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN' | 'SYSTEM';

export type Severity = 'INFO' | 'SUCCESS' | 'ACTION_REQUIRED' | 'RISK';

export type Visibility = 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';

export type FeedFilter = 
  | 'all' 
  | 'important' 
  | 'payments' 
  | 'approvals' 
  | 'files' 
  | 'crew' 
  | 'legal';

export type ActivityEvent = {
  id: string;
  eventType: EventType;
  timestamp: string;
  projectId: string;
  orderNumber: string;
  actorType: ActorType;
  actorName: string;
  actorAvatar?: string;
  severity: Severity;
  visibility: Visibility[];
  groupingKey?: string;
  dedupeWindowMinutes?: number;
  summaryPL: string;
  summaryEN: string;
  detailsPL?: string;
  detailsEN?: string;
  ctaLabelPL?: string;
  ctaLabelEN?: string;
  ctaDeepLink?: string;
  metadata?: Record<string, any>;
  isPinned?: boolean;
  isRead?: boolean;
  batchedEventsCount?: number; // For grouped events
};

export type ActivityFeedConfig = {
  maxEventsPerDay: number;
  deduplicationEnabled: boolean;
  batchingEnabled: boolean;
  quietHoursStart: number; // 0-23
  quietHoursEnd: number; // 0-23
  heartbeatIntervalHours: number;
  maxNotificationsPerDay: number;
};

export type EventCopyTemplate = {
  eventType: EventType;
  summaryPL: string;
  summaryEN: string;
  detailsPL?: string;
  detailsEN?: string;
  ctaLabelPL?: string;
  ctaLabelEN?: string;
  severity: Severity;
  visibility: Visibility[];
  dedupeWindowMinutes?: number;
  filterCategory?: FeedFilter;
};