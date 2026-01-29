// ============================================
// PAYMENTS & COSTS CENTER - TYPE DEFINITIONS
// ============================================

export type PaymentStatus = 
  | 'PAID' 
  | 'PENDING' 
  | 'OVERDUE' 
  | 'REFUND_PENDING'
  | 'PARTIAL';

export type PaymentMethod = 
  | 'CARD' 
  | 'TRANSFER' 
  | 'INVOICE_14_DAYS';

export type TransactionType = 
  | 'BASE_PAYMENT'
  | 'CHANGE_ORDER'
  | 'LICENSING_FEE'
  | 'REFUND'
  | 'PARTIAL_PAYMENT';

export type TransactionStatus = 
  | 'INITIATED'
  | 'PENDING'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'REFUNDED';

export type ChangeOrderStatus =
  | 'DRAFT' // Only visible to PM
  | 'PENDING_APPROVAL' // Waiting for client decision
  | 'ACCEPTED' // Client accepted, waiting for payment
  | 'REJECTED' // Client rejected
  | 'AUTO_ACCEPTED' // Timer expired, auto-accepted
  | 'PAID'; // Payment completed

export type LicensingFeeStatus =
  | 'PENDING_APPROVAL'
  | 'ACCEPTED'
  | 'PAID'
  | 'REJECTED'
  | 'ON_HOLD';

export type RefundStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED';

// ============================================
// CORE ENTITIES
// ============================================

export type ProjectGate = {
  type: 'BASE_PAYMENT' | 'OUTCOME_PLAN' | 'PM_VERIFICATION' | 'LICENSING' | 'CHANGE_ORDER';
  label: string;
  description: string;
  isBlocking: boolean;
  actionRequired?: string;
};

export type PaymentTransaction = {
  id: string;
  orderId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  status: TransactionStatus;
  method?: PaymentMethod;
  timestamp: string;
  invoiceUrl?: string;
  paymentReference?: string;
  description: string;
  relatedEntityId?: string; // ID of Change Order / Licensing Fee / etc.
};

export type Invoice = {
  id: string;
  orderId: string;
  number: string; // e.g., "INV-2025-001"
  issueDate: string;
  dueDate: string;
  amount: number;
  currency: string;
  status: 'DRAFT' | 'ISSUED' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  pdfUrl?: string;
  items: InvoiceItem[];
};

export type InvoiceItem = {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate?: number;
};

export type ChangeOrder = {
  id: string;
  orderId: string;
  title: string;
  description: string;
  reason: 'SCOPE_CHANGE' | 'CLIENT_DELAY' | 'EXTERNAL_COSTS' | 'FORCE_MAJEURE';
  reasonLabel: string;
  cost: number;
  currency: string;
  timelineImpact: string; // e.g., "+2 days", "No change"
  status: ChangeOrderStatus;
  createdBy: string; // PM ID
  createdByName: string;
  createdAt: string;
  approvalDeadline?: string; // 48h timer
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  autoAcceptedAt?: string;
  paidAt?: string;
  extensionRequested?: boolean;
  extensionDeadline?: string;
};

export type LicensingFee = {
  id: string;
  orderId: string;
  performerName: string; // Actor/Voice talent/Model
  performerRole: string; // e.g., "Main actor", "Voice-over"
  scope: string[]; // Fields of exploitation
  media: string[]; // "TV", "Online ads", "Sponsored content"
  territory: string; // "Poland", "Worldwide"
  duration: string; // "1 year", "Perpetual"
  cost: number;
  currency: string;
  status: LicensingFeeStatus;
  createdAt: string;
  approvalDeadline?: string; // 2 days timer
  approvedAt?: string;
  rejectedAt?: string;
  paidAt?: string;
  notes?: string;
  blockingTasks?: string[]; // Task IDs that require this license
};

export type RefundCalculation = {
  orderId: string;
  totalPaid: number;
  deliveredValue: number; // Based on completed tasks
  refundableAmount: number; // Based on non-started/cancelled tasks
  refundStatus: RefundStatus;
  breakdown: RefundBreakdownItem[];
  estimatedRefundDate?: string;
  refundMethod?: PaymentMethod;
  refundReference?: string;
};

export type RefundBreakdownItem = {
  taskId: string;
  taskName: string;
  taskStatus: string;
  allocatedAmount: number;
  isRefundable: boolean;
  reason?: string;
};

export type CancellationScenario = {
  scenarioType: 'BEFORE_START' | 'AFTER_START';
  workStarted: boolean;
  completedTasksCount: number;
  totalTasksCount: number;
  totalPaid: number;
  refundAmount: number;
  refundPercentage: number;
  keepInHistory: string[]; // What gets archived
  consequences: string[];
  estimatedRefundDays: number;
};

// ============================================
// PERMISSION TYPES
// ============================================

export type BillingPermission = 
  | 'BILLING_VIEW' // Can only view
  | 'BILLING_APPROVE'; // Can approve Change Orders & Licensing

export type BillingRole = {
  userId: string;
  permission: BillingPermission;
};

// ============================================
// UI STATE TYPES
// ============================================

export type PaymentsTabFilter = 
  | 'ALL'
  | 'PAYMENTS'
  | 'REFUNDS'
  | 'PENDING_APPROVAL'
  | 'PENDING_PAYMENT';

export type NextPaymentDue = {
  type: 'BASE' | 'CHANGE_ORDER' | 'LICENSING';
  amount: number;
  dueDate: string;
  isOverdue: boolean;
  description: string;
  ctaLabel: string;
  ctaAction: () => void;
};
