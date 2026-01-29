// ============================================
// ORDER COMMUNICATION TYPES
// Chat messages and Activity events for Orders
// ============================================

export type MessageAuthorType = 'CLIENT' | 'ADMIN' | 'TALENT' | 'SYSTEM';

export type MessageType = 'MESSAGE' | 'SYSTEM_INFO' | 'ALERT' | 'DIAGNOSTIC';

export type OrderChatMessage = {
  id: string;
  orderId: string;
  authorType: MessageAuthorType;
  authorId?: string; // userId for CLIENT/ADMIN/TALENT, undefined for SYSTEM
  authorName: string; // Display name
  createdAt: string; // ISO timestamp
  content: string;
  type: MessageType;
  // Optional metadata
  isRead?: boolean;
  attachments?: string[];
};

export type ActivityEventType = 
  | 'ORDER_CREATED'
  | 'AUTO_MATCH_STARTED'
  | 'AUTO_MATCH_SUCCESS'
  | 'AUTO_MATCH_FAILED'
  | 'TALENT_ASSIGNED'
  | 'TALENT_MANUALLY_ASSIGNED'
  | 'TALENT_REMOVED'
  | 'TIMELINE_UPDATED'
  | 'CLIENT_REQUESTED_STAFFING'
  | 'ADMIN_STARTED_MANUAL_STAFFING'
  | 'TASK_STATUS_CHANGED'
  | 'TASK_STARTED'
  | 'TASK_COMPLETED'
  | 'ORDER_STATUS_CHANGED'
  | 'DELIVERY_DATE_CHANGED'
  | 'BUDGET_UPDATED'
  | 'CLIENT_UPLOADED_BRIEF'
  | 'ADMIN_NOTE_ADDED'
  | 'CALENDAR_CONFLICT_DETECTED'
  | 'PAYMENT_RECEIVED'
  | 'CONTRACT_SIGNED';

export type ActivityEventMeta = {
  // For AUTO_MATCH_FAILED
  reasons?: string[]; // Admin-visible technical reasons
  clientMessage?: string; // Client-visible friendly message
  diagnosticDetails?: {
    noTalentsInSystem?: boolean;
    noCalendarConfigured?: boolean;
    noAvailableSlots?: boolean;
    locationTooFar?: boolean;
    budgetTooLow?: boolean;
    missingRequiredRoles?: string[];
    technicalError?: string;
  };
  
  // For TALENT_ASSIGNED/REMOVED/TALENT_MANUALLY_ASSIGNED
  talentId?: string;
  talentName?: string;
  roleName?: string;
  totalTalentsAssigned?: number;
  taskCount?: number;
  
  // For TIMELINE_UPDATED
  oldDate?: string;
  newDate?: string;
  
  // For TASK_STATUS_CHANGED
  taskId?: string;
  taskName?: string;
  oldStatus?: string;
  newStatus?: string;
  
  // For ORDER_STATUS_CHANGED
  oldStatus?: string;
  newStatus?: string;
  
  // Generic
  note?: string;
  userId?: string;
  userName?: string;
};

export type OrderActivityEvent = {
  id: string;
  orderId: string;
  type: ActivityEventType;
  createdAt: string; // ISO timestamp
  meta?: ActivityEventMeta;
  // Who triggered the event (if applicable)
  triggeredBy?: {
    userId?: string;
    userName: string;
    userType: 'CLIENT' | 'ADMIN' | 'TALENT' | 'SYSTEM';
  };
  // Visibility control
  visibleTo: ('CLIENT' | 'ADMIN' | 'TALENT')[]; // Who can see this event
};

// ============================================
// HELPER TYPES
// ============================================

export type StaffingRequestStatus = 
  | 'NOT_REQUESTED' 
  | 'REQUESTED' 
  | 'IN_PROGRESS' 
  | 'COMPLETED';

export type OrderCommunicationData = {
  messages: OrderChatMessage[];
  activities: OrderActivityEvent[];
  staffingRequestStatus: StaffingRequestStatus;
  staffingRequestedAt?: string;
};