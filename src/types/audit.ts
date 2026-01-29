/**
 * AUDIT TYPES
 * 
 * Complete audit trail system for tracking all expense-related actions
 */

// ============================================================================
// AUDIT EVENT TYPES
// ============================================================================

export type AuditEventType =
  // Expense events
  | 'EXPENSE_CREATED'
  | 'EXPENSE_SUBMITTED'
  | 'EXPENSE_UPDATED'
  | 'EXPENSE_APPROVED'
  | 'EXPENSE_REJECTED'
  | 'EXPENSE_PAID'
  | 'EXPENSE_REFUNDED'
  | 'EXPENSE_DELETED'
  | 'EXPENSE_FLAGGED'
  | 'EXPENSE_UNFLAGGED'
  
  // Receipt events
  | 'RECEIPT_UPLOADED'
  | 'RECEIPT_UPDATED'
  | 'RECEIPT_DELETED'
  | 'RECEIPT_VERIFIED'
  | 'RECEIPT_REJECTED'
  
  // Approval events
  | 'APPROVAL_REQUESTED'
  | 'APPROVAL_GRANTED'
  | 'APPROVAL_DENIED'
  | 'APPROVAL_DELEGATED'
  | 'APPROVAL_ESCALATED'
  
  // Policy events
  | 'POLICY_VIOLATION_DETECTED'
  | 'POLICY_VIOLATION_WAIVED'
  | 'POLICY_EXCEPTION_GRANTED'
  
  // Payment events
  | 'PAYMENT_SCHEDULED'
  | 'PAYMENT_PROCESSED'
  | 'PAYMENT_FAILED'
  | 'PAYMENT_REVERSED'
  
  // Compliance events
  | 'COMPLIANCE_CHECK_PASSED'
  | 'COMPLIANCE_CHECK_FAILED'
  | 'TAX_DOCUMENT_GENERATED'
  | 'AUDIT_REPORT_GENERATED'
  
  // System events
  | 'DATA_EXPORTED'
  | 'DATA_IMPORTED'
  | 'BATCH_PROCESSED'
  | 'AUTOMATIC_ACTION';

// ============================================================================
// AUDIT ENTRY
// ============================================================================

export interface AuditEntry {
  id: string;
  
  // What happened
  eventType: AuditEventType;
  action: string;              // Human-readable action
  actionEn: string;
  
  // When
  timestamp: string;           // ISO timestamp
  
  // Who
  actorId: string;             // User who performed action
  actorType: 'USER' | 'SYSTEM' | 'API';
  actorName: string;
  actorRole?: string;
  
  // What entity
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT' | 'POLICY';
  entityId: string;
  entitySnapshot?: any;        // Full snapshot of entity at time
  
  // Changes
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  
  // Context
  reason?: string;             // Why action was taken
  metadata?: Record<string, any>;
  
  // Location
  ipAddress?: string;
  userAgent?: string;
  location?: string;
  
  // Related entities
  relatedEntities?: {
    type: string;
    id: string;
  }[];
  
  // Compliance
  complianceNotes?: string[];
  policyViolations?: string[];
  
  createdAt: string;
}

// ============================================================================
// AUDIT TRAIL
// ============================================================================

export interface AuditTrail {
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT';
  entityId: string;
  
  entries: AuditEntry[];
  totalEntries: number;
  
  // Summary
  firstAction: string;
  lastAction: string;
  createdBy: string;
  lastModifiedBy: string;
  
  // Timeline
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// COMPLIANCE RULE
// ============================================================================

export interface ComplianceRule {
  id: string;
  name: string;
  nameEn: string;
  
  category: 'POLICY' | 'TAX' | 'LEGAL' | 'FINANCIAL';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  
  // Condition
  condition: {
    field: string;
    operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'MISSING';
    value: any;
  }[];
  
  // Action when violated
  action: 'FLAG' | 'BLOCK' | 'NOTIFY' | 'ESCALATE';
  
  // Message
  message: string;
  messageEn: string;
  recommendation?: string;
  recommendationEn?: string;
  
  // Settings
  isActive: boolean;
  canBeWaived: boolean;        // Can user override?
  requiresApproval: boolean;   // Needs manager approval?
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// COMPLIANCE VIOLATION
// ============================================================================

export interface ComplianceViolation {
  id: string;
  
  ruleId: string;
  ruleName: string;
  ruleCategory: 'POLICY' | 'TAX' | 'LEGAL' | 'FINANCIAL';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  
  // What violated
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT';
  entityId: string;
  
  // Details
  message: string;
  messageEn: string;
  recommendation?: string;
  recommendationEn?: string;
  
  // Values
  expectedValue?: any;
  actualValue?: any;
  
  // Status
  status: 'ACTIVE' | 'WAIVED' | 'RESOLVED' | 'ESCALATED';
  
  // Resolution
  waivedBy?: string;
  waivedAt?: string;
  waiverReason?: string;
  
  resolvedBy?: string;
  resolvedAt?: string;
  resolution?: string;
  
  // Detection
  detectedAt: string;
  detectedBy: 'SYSTEM' | 'MANUAL_REVIEW';
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// POLICY
// ============================================================================

export interface ExpensePolicy {
  id: string;
  name: string;
  nameEn: string;
  
  // Limits
  limits: {
    category: string;
    maxAmount: number;
    currency: string;
    period?: 'DAILY' | 'MONTHLY' | 'PER_TRIP';
  }[];
  
  // Receipt requirements
  receiptRequired: boolean;
  receiptThreshold?: number;   // Amount above which receipt is mandatory
  
  // Approval requirements
  requiresApproval: boolean;
  approvalThreshold?: number;  // Amount above which approval needed
  approvalLevels?: {
    threshold: number;
    approverRole: string;
  }[];
  
  // Tax
  taxDeductible: boolean;
  vatRecoverable: boolean;
  
  // Restrictions
  allowedVendors?: string[];
  blockedVendors?: string[];
  allowedCategories?: string[];
  
  // Timing
  submissionDeadline?: number; // Days after expense date
  
  // Status
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// AUDIT REPORT
// ============================================================================

export interface AuditReport {
  id: string;
  type: 'EXPENSE_AUDIT' | 'COMPLIANCE_SUMMARY' | 'TAX_REPORT' | 'FINANCIAL_AUDIT';
  
  title: string;
  titleEn: string;
  
  // Period
  periodStart: string;
  periodEnd: string;
  
  // Scope
  includeUsers?: string[];     // Specific users or null for all
  includeCategories?: string[];
  includeStatuses?: string[];
  
  // Summary
  summary: {
    totalExpenses: number;
    totalAmount: number;
    approvedAmount: number;
    rejectedAmount: number;
    paidAmount: number;
    
    totalViolations: number;
    criticalViolations: number;
    resolvedViolations: number;
    
    avgApprovalTime: number;    // Hours
    avgReimbursementTime: number; // Days
  };
  
  // Sections
  sections: {
    id: string;
    title: string;
    titleEn: string;
    type: 'TABLE' | 'CHART' | 'TEXT' | 'SUMMARY';
    data: any;
  }[];
  
  // Violations
  violations: ComplianceViolation[];
  
  // Flags
  flaggedExpenses: {
    expenseId: string;
    reason: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
  }[];
  
  // Status
  status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED';
  
  generatedBy: string;
  generatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// EXPENSE REVIEW
// ============================================================================

export interface ExpenseReview {
  id: string;
  expenseId: string;
  
  // Reviewer
  reviewerId: string;
  reviewerName: string;
  reviewerRole: string;
  
  // Decision
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_INFO' | 'ESCALATED';
  
  // Checks performed
  checks: {
    checkName: string;
    checkNameEn: string;
    passed: boolean;
    notes?: string;
  }[];
  
  // Comments
  comments?: string;
  internalNotes?: string;       // Not visible to submitter
  
  // Attachments
  attachments?: {
    name: string;
    url: string;
    type: string;
  }[];
  
  // Time spent
  reviewTimeSeconds?: number;
  
  reviewedAt: string;
  createdAt: string;
}

// ============================================================================
// FRAUD DETECTION
// ============================================================================

export interface FraudAlert {
  id: string;
  
  alertType: 'DUPLICATE_EXPENSE' | 'SUSPICIOUS_PATTERN' | 'POLICY_ABUSE' | 'DOCUMENT_MANIPULATION';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  
  // Target
  userId: string;
  userName: string;
  
  // Related expenses
  expenseIds: string[];
  
  // Detection
  detectionMethod: string;
  confidence: number;          // 0-100
  
  // Description
  description: string;
  descriptionEn: string;
  evidence: string[];
  
  // Status
  status: 'OPEN' | 'INVESTIGATING' | 'CONFIRMED' | 'FALSE_POSITIVE' | 'RESOLVED';
  
  investigator?: string;
  investigationNotes?: string;
  
  resolvedBy?: string;
  resolvedAt?: string;
  resolution?: string;
  
  detectedAt: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// DATA RETENTION
// ============================================================================

export interface DataRetentionPolicy {
  id: string;
  
  entityType: 'EXPENSE' | 'RECEIPT' | 'AUDIT_LOG' | 'REPORT';
  
  // Retention period
  retentionDays: number;
  archiveAfterDays?: number;   // Move to cold storage
  deleteAfterDays?: number;    // Permanent deletion
  
  // Exceptions
  exceptions: {
    condition: string;
    retentionDays: number;
    reason: string;
  }[];
  
  // Legal holds
  legalHoldEnabled: boolean;   // Don't delete if legal hold
  
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// EXPORT FORMAT
// ============================================================================

export interface AuditExport {
  id: string;
  
  exportType: 'CSV' | 'EXCEL' | 'PDF' | 'JSON';
  
  // Filters
  filters: {
    startDate?: string;
    endDate?: string;
    eventTypes?: AuditEventType[];
    userIds?: string[];
    entityIds?: string[];
  };
  
  // Status
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  
  // Result
  fileUrl?: string;
  fileSize?: number;
  rowCount?: number;
  
  // Security
  requestedBy: string;
  accessLog: {
    accessedBy: string;
    accessedAt: string;
  }[];
  
  expiresAt?: string;          // Auto-delete export file
  
  createdAt: string;
  completedAt?: string;
}

// ============================================================================
// ANALYTICS
// ============================================================================

export interface ComplianceAnalytics {
  period: string;
  
  // Overall metrics
  totalExpenses: number;
  totalAmount: number;
  complianceRate: number;      // % without violations
  
  // Violations
  totalViolations: number;
  violationsByCategory: {
    category: 'POLICY' | 'TAX' | 'LEGAL' | 'FINANCIAL';
    count: number;
    amount: number;
  }[];
  
  violationsBySeverity: {
    severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
    count: number;
  }[];
  
  topViolatedRules: {
    ruleId: string;
    ruleName: string;
    count: number;
    avgAmount: number;
  }[];
  
  // Users
  userCompliance: {
    userId: string;
    userName: string;
    totalExpenses: number;
    violations: number;
    complianceRate: number;
  }[];
  
  // Trends
  violationTrend: {
    date: string;
    count: number;
  }[];
  
  // Review metrics
  avgReviewTime: number;       // Hours
  reviewBacklog: number;
  
  // Financial impact
  blockedAmount: number;       // Amount blocked due to violations
  waivedAmount: number;        // Amount waived by approvers
}
