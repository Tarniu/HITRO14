/**
 * WORKLOG TYPES
 * 
 * Time tracking system for plan vs actual reconciliation
 * Used by Cost Engine for transparent billing
 */

// ============================================================================
// WORKLOG ENTRY
// ============================================================================

/**
 * Worklog entry for a talent on a specific shoot day/task
 */
export interface WorklogEntry {
  id: string;
  
  // Context
  orderId: string;
  taskId?: string;
  talentId: string;
  talentName: string;
  talentRole: string;
  
  // Date
  date: string; // YYYY-MM-DD
  
  // Planned hours
  plannedStartTime: string; // HH:mm
  plannedEndTime: string; // HH:mm
  plannedBreakMinutes: number; // e.g., 60 for 1h lunch break
  plannedTotalHours: number; // Auto-calculated
  
  // Actual hours
  actualStartTime?: string; // HH:mm
  actualEndTime?: string; // HH:mm
  actualBreakMinutes?: number;
  actualTotalHours?: number; // Auto-calculated
  
  // Variance
  varianceHours?: number; // actual - planned
  variancePercentage?: number; // (actual / planned - 1) × 100
  
  // Status
  status: WorklogStatus;
  
  // Confirmations
  talentConfirmed: boolean;
  talentConfirmedAt?: string;
  pmConfirmed: boolean;
  pmConfirmedAt?: string;
  clientConfirmed: boolean;
  clientConfirmedAt?: string;
  
  // Notes
  talentNotes?: string;
  pmNotes?: string;
  discrepancyReason?: string; // If variance > threshold
  
  // Cost impact
  plannedCost?: number; // PLN (with surcharges)
  actualCost?: number; // PLN (with surcharges)
  costDifference?: number; // actual - planned
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  reconciled: boolean;
  reconciledAt?: string;
}

/**
 * Worklog status
 */
export type WorklogStatus =
  | 'PLANNED' // Initial plan (before shoot day)
  | 'IN_PROGRESS' // Shoot day ongoing
  | 'PENDING_CONFIRMATION' // Awaiting talent/PM confirmation
  | 'CONFIRMED' // All parties confirmed
  | 'DISPUTED' // Discrepancy needs resolution
  | 'RECONCILED' // Finalized and billed
  | 'CANCELLED'; // Shoot cancelled

// ============================================================================
// WORKLOG CONFIRMATION
// ============================================================================

/**
 * Worklog confirmation request
 */
export interface WorklogConfirmationRequest {
  worklogId: string;
  
  // Actual times (filled by talent or PM)
  actualStartTime: string; // HH:mm
  actualEndTime: string; // HH:mm
  actualBreakMinutes: number;
  
  // Notes
  notes?: string;
  
  // Confirmor
  confirmedBy: string; // User ID
  confirmedByRole: 'TALENT' | 'PM' | 'CLIENT' | 'ADMIN';
  confirmedAt: string;
  
  // Attachments (optional proof)
  attachments?: string[]; // URLs to photos, timesheets, etc.
}

/**
 * Worklog dispute
 */
export interface WorklogDispute {
  id: string;
  worklogId: string;
  
  // Parties
  raisedBy: string; // User ID
  raisedByRole: 'TALENT' | 'PM' | 'CLIENT';
  
  // Issue
  disputeReason: string;
  proposedActualStartTime?: string;
  proposedActualEndTime?: string;
  proposedActualBreakMinutes?: number;
  
  // Evidence
  evidence?: string[]; // URLs to supporting docs
  
  // Resolution
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'ESCALATED';
  resolvedBy?: string;
  resolvedAt?: string;
  resolution?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// WORKLOG SUMMARY (for dashboards)
// ============================================================================

/**
 * Worklog summary per order
 */
export interface WorklogSummary {
  orderId: string;
  orderTitle: string;
  
  // Totals
  totalPlannedHours: number;
  totalActualHours: number;
  totalVarianceHours: number;
  variancePercentage: number;
  
  // Costs
  totalPlannedCost: number; // PLN
  totalActualCost: number; // PLN
  totalCostDifference: number; // PLN
  
  // Status breakdown
  statusBreakdown: {
    planned: number;
    inProgress: number;
    pendingConfirmation: number;
    confirmed: number;
    disputed: number;
    reconciled: number;
  };
  
  // Talent breakdown
  talentBreakdown: {
    talentId: string;
    talentName: string;
    plannedHours: number;
    actualHours: number;
    varianceHours: number;
    plannedCost: number;
    actualCost: number;
  }[];
  
  // Flags
  hasDisputes: boolean;
  hasSignificantVariance: boolean; // > 10%
  needsReconciliation: boolean;
}

// ============================================================================
// WORKLOG RECONCILIATION BATCH
// ============================================================================

/**
 * Batch reconciliation for multiple worklog entries
 */
export interface WorklogReconciliationBatch {
  id: string;
  orderId: string;
  
  // Entries
  worklogIds: string[];
  entriesCount: number;
  
  // Summary
  totalPlannedCost: number;
  totalActualCost: number;
  totalDifference: number;
  
  // Resolution
  resolution: 'REFUND_CLIENT' | 'CHARGE_CLIENT' | 'NO_CHANGE';
  refundAmount?: number;
  additionalChargeAmount?: number;
  
  // Change Order
  changeOrderId?: string; // If additional charge created
  
  // Status
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  
  // Approvals
  reconciledBy: string;
  reconciledAt: string;
  approvedBy?: string;
  approvedAt?: string;
  
  // Notes
  notes?: string;
}

// ============================================================================
// WORKLOG FILTERS
// ============================================================================

/**
 * Filters for worklog queries
 */
export interface WorklogFilters {
  orderId?: string;
  talentId?: string;
  status?: WorklogStatus[];
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
  hasVariance?: boolean; // Filter entries with variance > 0
  varianceThreshold?: number; // Min variance % to show
  needsConfirmation?: boolean;
  isDisputed?: boolean;
  reconciled?: boolean;
}

// ============================================================================
// WORKLOG EXPORT
// ============================================================================

/**
 * Worklog export (CSV/PDF)
 */
export interface WorklogExport {
  orderId: string;
  orderTitle: string;
  clientName: string;
  
  // Export config
  format: 'CSV' | 'PDF' | 'EXCEL';
  dateRange: {
    from: string;
    to: string;
  };
  
  // Data
  entries: WorklogEntry[];
  summary: WorklogSummary;
  
  // Metadata
  exportedBy: string;
  exportedAt: string;
  exportUrl?: string;
}

// ============================================================================
// TIMESHEET (alternate view for talent)
// ============================================================================

/**
 * Timesheet view for talent (weekly/monthly)
 */
export interface Timesheet {
  talentId: string;
  talentName: string;
  
  // Period
  periodType: 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  
  // Entries
  entries: WorklogEntry[];
  
  // Totals
  totalPlannedHours: number;
  totalActualHours: number;
  totalPayout: number; // PLN (including surcharges)
  
  // Breakdown by order
  orderBreakdown: {
    orderId: string;
    orderTitle: string;
    hours: number;
    payout: number;
  }[];
  
  // Status
  allConfirmed: boolean;
  pendingConfirmationCount: number;
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Worklog validation result
 */
export interface WorklogValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  
  checks: {
    timesValid: boolean; // Start < End
    breakReasonable: boolean; // Break <= total hours
    varianceAcceptable: boolean; // Variance < threshold
    allPartiesConfirmed: boolean;
  };
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Variance thresholds
 */
export const VARIANCE_THRESHOLDS = {
  LOW: 5, // < 5% variance
  MEDIUM: 10, // 5-10% variance
  HIGH: 20, // 10-20% variance
  CRITICAL: 20, // > 20% variance (requires dispute/approval)
} as const;

/**
 * Auto-approval threshold (reconciliation)
 */
export const AUTO_APPROVE_VARIANCE_PERCENT = 5; // Auto-approve if variance < 5%

/**
 * Confirmation deadline (hours after shoot end)
 */
export const CONFIRMATION_DEADLINE_HOURS = 24; // Talent should confirm within 24h
