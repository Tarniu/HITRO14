/**
 * HITRO Payroll & Payouts System
 * 
 * Complete payout management:
 * - Escrow protection
 * - Holdback quality assurance
 * - Invoice management
 * - Dispute resolution
 * - Automatic payroll runs
 * - No-show policies
 */

/**
 * Financial Status Hierarchy
 */

// Client-side (project level)
export type ClientPaymentStatus = 
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PARTIALLY_PAID'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'OVERDUE';

// Talent-side (payout level)
export type PayoutStatus = 
  | 'NOT_ELIGIBLE'      // Task not done/approved
  | 'IN_ESCROW'         // Client paid, waiting for task completion
  | 'ELIGIBLE'          // Ready for payout, waiting for schedule
  | 'SCHEDULED'         // In next payroll run
  | 'PAID'              // Successfully paid
  | 'FAILED'            // Payment failed (retry needed)
  | 'ON_HOLD'           // Manual hold by PM/Admin
  | 'DISPUTED';         // Dispute active

// Task-level gates
export type TaskPaymentGate = 
  | 'LOCKED'            // Client hasn't paid
  | 'UNLOCKED';         // Client paid, funds in escrow

export type TaskPayoutGate = 
  | 'BLOCKED'           // Not done/approved
  | 'RELEASE_READY'     // Done, approved, can release
  | 'RELEASED';         // Payout eligible/scheduled/paid

/**
 * Escrow System
 */

export interface ProjectEscrow {
  id: string;
  orderId: string;
  orderName: string;
  
  // Total amounts
  totalClientPayment: number;
  totalEscrowHeld: number;
  totalReleased: number;
  totalRemaining: number;
  
  // Task allocation
  taskAllocations: Array<{
    taskId: string;
    taskName: string;
    allocatedAmount: number;
    releasedAmount: number;
    status: 'LOCKED' | 'ALLOCATED' | 'PARTIALLY_RELEASED' | 'FULLY_RELEASED';
  }>;
  
  // Escrow events
  events: Array<{
    type: 'FUNDS_RECEIVED' | 'ALLOCATED_TO_TASK' | 'RELEASED_TO_TALENT' | 'REFUNDED';
    amount: number;
    taskId?: string;
    talentId?: string;
    timestamp: string;
    note?: string;
  }>;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Metadata
  createdAt: string;
  lastUpdated: string;
}

/**
 * Payout Configuration
 */

export type PayoutMethod = 'BANK_TRANSFER' | 'CARD' | 'WALLET';

export type PayoutFrequency = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

export interface TalentPayoutSettings {
  talentId: string;
  
  // Method
  payoutMethod: PayoutMethod;
  bankDetails?: {
    accountNumber: string;
    bankName: string;
    swiftCode?: string;
  };
  
  // Schedule
  frequency: PayoutFrequency;
  minimumThreshold: number;      // PLN - minimum to trigger payout
  autoPayoutEnabled: boolean;    // Auto-schedule when eligible
  
  // Preferences
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Last updated
  lastUpdated: string;
}

export interface SystemPayrollSettings {
  // Schedule
  payrollRunDay: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';
  payrollRunTime: string;         // HH:mm format
  
  // Defaults
  defaultMinimumThreshold: number;
  defaultFrequency: PayoutFrequency;
  
  // Processing
  processingTimeBusinessDays: number; // e.g., 2-3 days
  
  // Notifications
  notifyTalentBeforeHours: number;
}

/**
 * Billing Profile & Invoices
 */

export type BillingEntityType = 'INDIVIDUAL' | 'COMPANY';

export interface BillingProfile {
  talentId: string;
  
  // Entity
  entityType: BillingEntityType;
  fullName: string;
  companyName?: string;
  
  // Tax
  country: string;
  vatNumber?: string;           // NIP in Poland
  taxId?: string;
  
  // Invoice requirements
  requiresInvoice: boolean;
  invoiceGenerationMethod: 'UPLOAD_PDF' | 'SYSTEM_GENERATED' | 'NOT_REQUIRED';
  
  // Address
  address?: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  
  // KSeF (Polish e-invoicing)
  ksefReady: boolean;
  ksefEnabled?: boolean;
  
  // Status
  documentStatus: 'MISSING' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  
  // Metadata
  createdAt: string;
  lastUpdated: string;
}

export interface Invoice {
  id: string;
  talentId: string;
  orderId: string;
  payoutId: string;
  
  // Invoice details
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  
  // Amounts
  netAmount: number;
  vatAmount?: number;
  grossAmount: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Items
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    vatRate?: number;
  }>;
  
  // Files
  pdfUrl?: string;
  uploadedPdfUrl?: string;
  
  // KSeF
  ksefNumber?: string;
  ksefStatus?: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  
  // Status
  status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID';
  
  // Review
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  
  // Metadata
  createdAt: string;
}

/**
 * Payout Record
 */

export interface Payout {
  id: string;
  talentId: string;
  talentName: string;
  
  // Scope
  orderId?: string;              // If project-specific
  orderName?: string;
  taskIds: string[];             // Tasks included in payout
  
  // Amounts
  baseAmount: number;            // Sum of task pays
  bonusAmount: number;           // Sum of bonuses
  holdbackAmount: number;        // Amount held back (if applicable)
  deductions: number;            // Any deductions
  totalAmount: number;           // Final payout amount
  
  // Status
  status: PayoutStatus;
  
  // Gates
  eligibleAt?: string;           // When became eligible
  scheduledAt?: string;          // When scheduled in payroll run
  paidAt?: string;               // When actually paid
  failedAt?: string;             // If payment failed
  
  // Payment details
  payoutMethod: PayoutMethod;
  transactionId?: string;
  paymentReference?: string;
  
  // Invoice
  invoiceRequired: boolean;
  invoiceId?: string;
  invoiceStatus?: Invoice['status'];
  
  // Blocks/holds
  blockedReasons: Array<{
    type: 'MISSING_INVOICE' | 'DISPUTED' | 'CLIENT_NOT_PAID' | 'HOLDBACK_NOT_RELEASED' | 'MANUAL_HOLD';
    description: string;
    addedAt: string;
    resolvedAt?: string;
  }>;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Metadata
  payrollRunId?: string;
  createdAt: string;
  lastUpdated: string;
  
  // Failure handling
  failureReason?: string;
  retryCount?: number;
  nextRetryAt?: string;
}

/**
 * Payroll Run (Admin)
 */

export interface PayrollRun {
  id: string;
  
  // Schedule
  scheduledDate: string;
  executedAt?: string;
  
  // Status
  status: 'DRAFT' | 'PREVIEW' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  
  // Included payouts
  payoutIds: string[];
  payouts: Payout[];
  
  // Summary
  totalTalents: number;
  totalAmount: number;
  successCount: number;
  failureCount: number;
  blockedCount: number;
  
  // Exceptions
  exceptions: Array<{
    payoutId: string;
    talentId: string;
    talentName: string;
    reason: string;
    severity: 'INFO' | 'WARNING' | 'ERROR';
    action?: string;
  }>;
  
  // Execution
  executedBy?: string;
  
  // Export
  exportedAt?: string;
  exportFormat?: 'CSV' | 'XLSX' | 'ACCOUNTING_SYSTEM';
  exportUrl?: string;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Metadata
  createdAt: string;
}

/**
 * No-Show Policies
 */

export type MeetingStatus = 
  | 'SCHEDULED'
  | 'STARTED'
  | 'COMPLETED'
  | 'NO_SHOW_CLIENT'
  | 'NO_SHOW_TALENT'
  | 'RESCHEDULED'
  | 'CANCELLED';

export interface NoShowEvent {
  id: string;
  meetingId: string;
  meetingType: 'BRAND_CONSULTATION' | 'BRIEF_CONSULTATION' | 'MENTOR_SESSION' | 'CLIENT_REVIEW';
  
  // Who missed
  noShowParty: 'CLIENT' | 'TALENT';
  noShowUserId: string;
  noShowUserName: string;
  
  // Details
  scheduledAt: string;
  noShowDetectedAt: string;
  
  // Impact
  impact: {
    // For talent
    reliabilityPenalty?: number;  // Points deducted from ReliabilityScore
    newAssignmentsBlocked?: boolean;
    blockedUntil?: string;
    
    // For client
    rescheduleOffered: boolean;
    rescheduleDeadline?: string;
    noShowCount?: number;         // For client tracking
  };
  
  // Resolution
  resolution?: {
    type: 'RESCHEDULED' | 'CONVERTED_TO_ASYNC' | 'REFUNDED' | 'FORGIVEN';
    newMeetingId?: string;
    resolvedAt: string;
    resolvedBy: string;
    notes?: string;
  };
  
  // Communication
  clientNotified: boolean;
  talentNotified: boolean;
  pmNotified: boolean;
  
  createdAt: string;
}

export interface AttendanceSLA {
  // Allowed no-shows before escalation
  maxNoShowsPerMonth: number;
  
  // Penalties
  firstNoShow: {
    reliabilityPenalty: number;
    blockDuration: string;       // e.g., "7 days"
  };
  
  secondNoShow: {
    reliabilityPenalty: number;
    blockDuration: string;
  };
  
  thirdNoShow: {
    reliabilityPenalty: number;
    requiresAdminReview: boolean;
  };
  
  // Grace period
  gracePeriodMinutes: number;    // e.g., 15 min late = still ok
}

/**
 * Dispute System
 */

export type DisputeType = 
  | 'QUALITY_ISSUE'
  | 'MISSING_ASSETS'
  | 'CLIENT_BLOCKED'
  | 'SCOPE_CREEP'
  | 'DEADLINE_RISK'
  | 'RUSH_CHANGE'
  | 'PAYMENT_ISSUE';

export interface Dispute {
  id: string;
  
  // Scope
  orderId: string;
  taskId?: string;
  deliverableId?: string;
  
  // Parties
  openedBy: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  openedByUserId: string;
  openedByUserName: string;
  
  // Type & details
  type: DisputeType;
  title: string;
  description: string;
  
  // Evidence
  attachments: Array<{
    url: string;
    filename: string;
    uploadedAt: string;
  }>;
  
  // Impact
  blockedPayoutIds: string[];
  blockedAmount: number;
  
  // Status
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'ESCALATED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  
  // Resolution timer
  resolutionDeadline: string;
  resolutionTimerStarted: string;
  
  // Resolution
  resolution?: {
    type: 'ACCEPT_DELIVERABLE' | 'PARTIAL_PAYOUT' | 'REWORK_REQUIRED' | 'SWAP_TALENT' | 'REFUND_PARTIAL' | 'REFUND_FULL';
    decision: string;
    decidedBy: string;
    decidedAt: string;
    
    // Financial impact
    payoutAdjustment?: number;
    refundAmount?: number;
    
    // Next steps
    nextSteps?: string[];
  };
  
  // Communication
  messages: Array<{
    fromUserId: string;
    fromUserName: string;
    fromRole: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
    message: string;
    timestamp: string;
  }>;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
}

/**
 * Talent Balance (real-time view)
 */

export interface TalentBalance {
  talentId: string;
  
  // Current balance
  availableBalance: number;      // Ready for payout (if threshold met)
  inEscrow: number;              // Client paid, task not done
  holdbackAmount: number;        // Held for quality assurance
  scheduledPayout: number;       // In next payroll run
  
  // Totals
  totalEarnings: number;         // All time
  totalPaidOut: number;          // All time
  totalPending: number;          // availableBalance + inEscrow + holdback
  
  // Next payout
  nextPayoutDate?: string;
  nextPayoutAmount?: number;
  
  // Thresholds
  minimumThreshold: number;
  meetsThreshold: boolean;
  
  // Currency
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Last updated
  lastUpdated: string;
}

/**
 * Payout Timeline Item (for talent UI)
 */

export interface PayoutTimelineItem {
  id: string;
  type: 'TASK_COMPLETED' | 'BONUS_EARNED' | 'HOLDBACK_RELEASED' | 'PAYOUT_SCHEDULED' | 'PAYOUT_PAID' | 'DISPUTE_OPENED';
  
  // Display
  title: string;
  description: string;
  amount?: number;
  
  // Status
  status: 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  
  // Links
  orderId?: string;
  taskId?: string;
  payoutId?: string;
  
  // Timestamp
  timestamp: string;
}

/**
 * Admin Exceptions
 */

export interface PayrollException {
  type: 'MISSING_INVOICE' | 'DISPUTE_ACTIVE' | 'HOLDBACK_NOT_RELEASED' | 'CLIENT_NOT_PAID' | 'BANK_DETAILS_MISSING' | 'PAYMENT_FAILED';
  
  payoutId: string;
  talentId: string;
  talentName: string;
  
  amount: number;
  
  description: string;
  severity: 'INFO' | 'WARNING' | 'ERROR';
  
  // Suggested action
  action?: string;
  actionUrl?: string;
  
  // Can override?
  canOverride: boolean;
  
  createdAt: string;
}
