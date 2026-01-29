/**
 * BATCH OPERATIONS TYPES
 * 
 * System for performing bulk actions on multiple entities
 */

// ============================================================================
// BATCH OPERATION TYPES
// ============================================================================

export type BatchOperationType =
  // Expense operations
  | 'BULK_APPROVE_EXPENSES'
  | 'BULK_REJECT_EXPENSES'
  | 'BULK_PAY_EXPENSES'
  | 'BULK_EXPORT_EXPENSES'
  | 'BULK_DELETE_EXPENSES'
  | 'BULK_ASSIGN_EXPENSES'
  | 'BULK_CATEGORIZE_EXPENSES'
  
  // Change Order operations
  | 'BULK_APPROVE_CHANGE_ORDERS'
  | 'BULK_REJECT_CHANGE_ORDERS'
  | 'BULK_CANCEL_CHANGE_ORDERS'
  
  // Order operations
  | 'BULK_UPDATE_ORDER_STATUS'
  | 'BULK_ASSIGN_PM'
  | 'BULK_EXPORT_ORDERS'
  
  // Payment operations
  | 'BULK_PROCESS_PAYMENTS'
  | 'BULK_SCHEDULE_PAYMENTS'
  | 'BULK_REFUND_PAYMENTS'
  
  // Notification operations
  | 'BULK_SEND_NOTIFICATIONS'
  | 'BULK_SEND_REMINDERS'
  
  // Data operations
  | 'BULK_IMPORT_DATA'
  | 'BULK_EXPORT_DATA'
  | 'BULK_ARCHIVE_DATA'
  | 'BULK_DELETE_DATA';

// ============================================================================
// BATCH OPERATION STATUS
// ============================================================================

export type BatchOperationStatus =
  | 'PENDING'        // Queued, not started
  | 'VALIDATING'     // Checking if operation is valid
  | 'PROCESSING'     // Currently running
  | 'PAUSED'         // Temporarily paused
  | 'COMPLETED'      // Successfully finished
  | 'COMPLETED_WITH_ERRORS' // Finished but some items failed
  | 'FAILED'         // Operation failed
  | 'CANCELLED';     // User cancelled

// ============================================================================
// BATCH OPERATION
// ============================================================================

export interface BatchOperation {
  id: string;
  type: BatchOperationType;
  
  // Scope
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  entityIds: string[];
  totalItems: number;
  
  // Status
  status: BatchOperationStatus;
  
  // Progress
  processedItems: number;
  successfulItems: number;
  failedItems: number;
  skippedItems: number;
  
  // Results
  results?: BatchOperationResult[];
  errors?: BatchOperationError[];
  
  // Parameters
  parameters?: Record<string, any>;
  
  // Timing
  estimatedDuration?: number;  // Seconds
  startedAt?: string;
  completedAt?: string;
  
  // User
  createdBy: string;
  createdByName: string;
  
  // Audit
  auditTrailIds?: string[];
  
  // Undo
  canUndo: boolean;
  undoOperation?: string;      // ID of undo operation if executed
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BATCH OPERATION RESULT
// ============================================================================

export interface BatchOperationResult {
  entityId: string;
  status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  message?: string;
  data?: any;
  error?: string;
  processedAt: string;
}

// ============================================================================
// BATCH OPERATION ERROR
// ============================================================================

export interface BatchOperationError {
  entityId: string;
  errorCode: string;
  errorMessage: string;
  errorMessageEn: string;
  canRetry: boolean;
  timestamp: string;
}

// ============================================================================
// BATCH QUEUE
// ============================================================================

export interface BatchQueue {
  id: string;
  name: string;
  nameEn: string;
  
  // Queue settings
  maxConcurrentOperations: number;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  
  // Current state
  activeOperations: BatchOperation[];
  pendingOperations: BatchOperation[];
  
  // Stats
  totalProcessed: number;
  totalFailed: number;
  avgProcessingTime: number;  // Seconds
  
  // Status
  isPaused: boolean;
  isActive: boolean;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BULK SELECTION
// ============================================================================

export interface BulkSelection {
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  
  // Selection mode
  mode: 'MANUAL' | 'FILTER' | 'ALL';
  
  // Manual selection
  selectedIds?: string[];
  
  // Filter-based selection
  filters?: {
    status?: string[];
    dateRange?: { start: string; end: string };
    amountRange?: { min: number; max: number };
    assignedTo?: string[];
    categories?: string[];
    tags?: string[];
    customFilters?: Record<string, any>;
  };
  
  // Exclusions (for "All except...")
  excludedIds?: string[];
  
  // Metadata
  totalCount: number;
  selectedCount: number;
  
  createdAt: string;
}

// ============================================================================
// BATCH ACTION DEFINITION
// ============================================================================

export interface BatchActionDefinition {
  id: string;
  type: BatchOperationType;
  
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  
  // Applicability
  applicableEntityTypes: ('EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT')[];
  
  // Requirements
  requiresConfirmation: boolean;
  requiresReason: boolean;
  requiresParameters: boolean;
  
  // Parameters
  parameters?: {
    name: string;
    type: 'STRING' | 'NUMBER' | 'DATE' | 'SELECT' | 'BOOLEAN';
    required: boolean;
    options?: any[];
    validation?: string;
  }[];
  
  // Permissions
  requiredRole: string[];
  requiredPermissions: string[];
  
  // Limits
  maxItems?: number;
  rateLimit?: number;           // Max operations per hour
  
  // Undo
  canUndo: boolean;
  undoAction?: BatchOperationType;
  
  // Warnings
  warningThreshold?: number;    // Warn if more than X items
  dangerousAction: boolean;
  
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BATCH VALIDATION
// ============================================================================

export interface BatchValidationResult {
  isValid: boolean;
  
  // Validation details
  validItems: string[];
  invalidItems: {
    entityId: string;
    reason: string;
    reasonEn: string;
  }[];
  
  // Warnings
  warnings: {
    type: 'WARNING' | 'INFO';
    message: string;
    messageEn: string;
    affectedItems: string[];
  }[];
  
  // Estimates
  estimatedDuration: number;    // Seconds
  estimatedCost?: number;       // If operation has cost (e.g., API calls)
  
  // Requirements
  requiredApprovals?: {
    approverRole: string;
    reason: string;
  }[];
  
  validatedAt: string;
}

// ============================================================================
// BATCH PROGRESS
// ============================================================================

export interface BatchProgress {
  operationId: string;
  
  // Progress
  totalItems: number;
  processedItems: number;
  currentItem?: string;
  
  // Percentage
  percentage: number;           // 0-100
  
  // Timing
  startedAt: string;
  estimatedCompletion?: string;
  elapsedSeconds: number;
  remainingSeconds?: number;
  
  // Throughput
  itemsPerSecond: number;
  
  // Status
  status: BatchOperationStatus;
  currentPhase?: string;
  
  // Messages
  statusMessage?: string;
  statusMessageEn?: string;
  
  updatedAt: string;
}

// ============================================================================
// UNDO OPERATION
// ============================================================================

export interface UndoOperation {
  id: string;
  originalOperationId: string;
  
  undoType: BatchOperationType;
  
  // What to undo
  affectedEntities: {
    entityId: string;
    originalState: any;
    currentState: any;
  }[];
  
  // Status
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  
  // Results
  restoredItems: number;
  failedItems: number;
  
  // Timing
  expiresAt: string;            // Can only undo within X hours
  executedAt?: string;
  
  createdBy: string;
  createdAt: string;
}

// ============================================================================
// BATCH EXPORT
// ============================================================================

export interface BatchExport {
  id: string;
  
  type: 'CSV' | 'EXCEL' | 'PDF' | 'JSON';
  
  // Source
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  selection: BulkSelection;
  
  // Configuration
  columns?: string[];
  format?: {
    dateFormat?: string;
    numberFormat?: string;
    includeHeaders?: boolean;
    includeAuditTrail?: boolean;
  };
  
  // Status
  status: 'PENDING' | 'GENERATING' | 'COMPLETED' | 'FAILED';
  
  // Result
  fileUrl?: string;
  fileSize?: number;
  rowCount?: number;
  
  // Security
  encryptionEnabled: boolean;
  password?: string;
  expiresAt: string;
  
  downloadCount: number;
  lastDownloadedAt?: string;
  
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

// ============================================================================
// BATCH IMPORT
// ============================================================================

export interface BatchImport {
  id: string;
  
  type: 'CSV' | 'EXCEL' | 'JSON';
  
  // Source
  fileUrl: string;
  fileName: string;
  fileSize: number;
  
  // Target
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  
  // Mapping
  columnMapping: {
    sourceColumn: string;
    targetField: string;
    transformation?: string;
  }[];
  
  // Validation
  validationRules?: {
    field: string;
    rule: string;
    errorMessage: string;
  }[];
  
  // Status
  status: 'PENDING' | 'VALIDATING' | 'IMPORTING' | 'COMPLETED' | 'FAILED';
  
  // Progress
  totalRows: number;
  processedRows: number;
  successfulRows: number;
  failedRows: number;
  
  // Results
  results?: {
    rowNumber: number;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
    entityId?: string;
    errors?: string[];
  }[];
  
  // Options
  options: {
    skipDuplicates: boolean;
    updateExisting: boolean;
    validateOnly: boolean;
  };
  
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

// ============================================================================
// BATCH SCHEDULE
// ============================================================================

export interface BatchSchedule {
  id: string;
  
  name: string;
  nameEn: string;
  
  // Operation
  operationType: BatchOperationType;
  parameters: Record<string, any>;
  
  // Selection (re-evaluated each run)
  selectionCriteria: BulkSelection['filters'];
  
  // Schedule
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  cronExpression?: string;
  timezone: string;
  
  nextRunAt: string;
  lastRunAt?: string;
  
  // Status
  isActive: boolean;
  
  // History
  executionHistory: {
    executedAt: string;
    operationId: string;
    status: BatchOperationStatus;
    itemsProcessed: number;
  }[];
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BATCH ANALYTICS
// ============================================================================

export interface BatchAnalytics {
  period: string;
  
  // Operation stats
  totalOperations: number;
  successfulOperations: number;
  failedOperations: number;
  
  // By type
  byType: {
    type: BatchOperationType;
    count: number;
    avgDuration: number;
    successRate: number;
  }[];
  
  // Performance
  avgProcessingTime: number;
  avgItemsPerSecond: number;
  totalItemsProcessed: number;
  
  // Errors
  topErrors: {
    errorCode: string;
    count: number;
    affectedOperations: number;
  }[];
  
  // Users
  topUsers: {
    userId: string;
    userName: string;
    operationsCount: number;
    itemsProcessed: number;
  }[];
  
  // Trends
  operationsTrend: {
    date: string;
    count: number;
    itemsProcessed: number;
  }[];
}
