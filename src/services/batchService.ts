/**
 * BATCH SERVICE
 * 
 * Execute bulk operations on multiple entities with progress tracking
 */

import {
  BatchOperation,
  BatchOperationType,
  BatchOperationStatus,
  BatchOperationResult,
  BulkSelection,
  BatchValidationResult,
  BatchProgress,
  UndoOperation,
} from '../types/batch';
import { Expense } from '../types/expense';
import { logAuditEntry } from './auditService';

// ============================================================================
// EXECUTE BATCH OPERATION
// ============================================================================

export async function executeBatchOperation(params: {
  type: BatchOperationType;
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  selection: BulkSelection;
  parameters?: Record<string, any>;
  userId: string;
  userName: string;
}): Promise<BatchOperation> {
  const { type, entityType, selection, parameters = {}, userId, userName } = params;

  // 1. Resolve entity IDs from selection
  const entityIds = await resolveSelection(selection);

  // 2. Create batch operation
  const operation: BatchOperation = {
    id: `batch-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    entityType,
    entityIds,
    totalItems: entityIds.length,
    status: 'PENDING',
    processedItems: 0,
    successfulItems: 0,
    failedItems: 0,
    skippedItems: 0,
    results: [],
    errors: [],
    parameters,
    createdBy: userId,
    createdByName: userName,
    canUndo: canOperationBeUndone(type),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 3. Save to database
  await saveBatchOperation(operation);

  // 4. Queue for processing
  await queueBatchOperation(operation);

  // 5. Log audit entry
  await logAuditEntry({
    eventType: 'BATCH_PROCESSED',
    action: `Rozpoczęto operację masową: ${type}`,
    actionEn: `Started batch operation: ${type}`,
    actorId: userId,
    actorType: 'USER',
    actorName: userName,
    entityType: 'EXPENSE',
    entityId: operation.id,
    metadata: {
      operationType: type,
      totalItems: entityIds.length,
      parameters,
    },
  });

  return operation;
}

// ============================================================================
// PROCESS BATCH OPERATION
// ============================================================================

export async function processBatchOperation(operationId: string): Promise<void> {
  const operation = await getBatchOperation(operationId);
  
  if (!operation) {
    throw new Error(`Batch operation ${operationId} not found`);
  }

  try {
    // Update status
    operation.status = 'PROCESSING';
    operation.startedAt = new Date().toISOString();
    await updateBatchOperation(operation);

    // Process each entity
    for (const entityId of operation.entityIds) {
      try {
        // Execute action
        const result = await executeAction(operation.type, entityId, operation.parameters);
        
        // Record success
        operation.results!.push({
          entityId,
          status: 'SUCCESS',
          message: result.message,
          data: result.data,
          processedAt: new Date().toISOString(),
        });
        
        operation.successfulItems++;
      } catch (error) {
        // Record failure
        const errorMessage = (error as Error).message;
        
        operation.results!.push({
          entityId,
          status: 'FAILED',
          error: errorMessage,
          processedAt: new Date().toISOString(),
        });
        
        operation.errors!.push({
          entityId,
          errorCode: 'PROCESSING_ERROR',
          errorMessage: errorMessage,
          errorMessageEn: errorMessage,
          canRetry: true,
          timestamp: new Date().toISOString(),
        });
        
        operation.failedItems++;
      }
      
      // Update progress
      operation.processedItems++;
      operation.updatedAt = new Date().toISOString();
      await updateBatchOperation(operation);
      
      // Emit progress event
      await emitProgress(operation);
    }

    // Mark as completed
    if (operation.failedItems === 0) {
      operation.status = 'COMPLETED';
    } else if (operation.successfulItems > 0) {
      operation.status = 'COMPLETED_WITH_ERRORS';
    } else {
      operation.status = 'FAILED';
    }
    
    operation.completedAt = new Date().toISOString();
    await updateBatchOperation(operation);

    // Log completion
    await logAuditEntry({
      eventType: 'BATCH_PROCESSED',
      action: `Zakończono operację masową: ${operation.type}`,
      actionEn: `Completed batch operation: ${operation.type}`,
      actorId: operation.createdBy,
      actorType: 'SYSTEM',
      actorName: 'Batch Processor',
      entityType: 'EXPENSE',
      entityId: operation.id,
      metadata: {
        totalItems: operation.totalItems,
        successfulItems: operation.successfulItems,
        failedItems: operation.failedItems,
        duration: calculateDuration(operation.startedAt!, operation.completedAt!),
      },
    });

  } catch (error) {
    console.error('Batch operation failed:', error);
    operation.status = 'FAILED';
    operation.completedAt = new Date().toISOString();
    await updateBatchOperation(operation);
  }
}

// ============================================================================
// EXECUTE ACTION
// ============================================================================

async function executeAction(
  type: BatchOperationType,
  entityId: string,
  parameters: Record<string, any>
): Promise<{ message: string; data?: any }> {
  
  switch (type) {
    case 'BULK_APPROVE_EXPENSES':
      return await approveExpense(entityId, parameters);
    
    case 'BULK_REJECT_EXPENSES':
      return await rejectExpense(entityId, parameters);
    
    case 'BULK_PAY_EXPENSES':
      return await payExpense(entityId, parameters);
    
    case 'BULK_CATEGORIZE_EXPENSES':
      return await categorizeExpense(entityId, parameters);
    
    case 'BULK_ASSIGN_EXPENSES':
      return await assignExpense(entityId, parameters);
    
    case 'BULK_EXPORT_EXPENSES':
      return await exportExpense(entityId, parameters);
    
    case 'BULK_SEND_NOTIFICATIONS':
      return await sendNotification(entityId, parameters);
    
    default:
      throw new Error(`Unsupported batch operation type: ${type}`);
  }
}

// ============================================================================
// SPECIFIC ACTIONS
// ============================================================================

async function approveExpense(
  expenseId: string,
  params: { approvedBy: string; reason?: string }
): Promise<{ message: string; data?: any }> {
  // In production: Update expense in Supabase
  console.log(`✅ Approved expense ${expenseId}`);
  
  await logAuditEntry({
    eventType: 'EXPENSE_APPROVED',
    action: 'Zatwierdzono koszt (batch)',
    actionEn: 'Expense approved (batch)',
    actorId: params.approvedBy,
    actorType: 'USER',
    actorName: 'Batch Operation',
    entityType: 'EXPENSE',
    entityId: expenseId,
    reason: params.reason,
  });
  
  return { message: 'Expense approved successfully' };
}

async function rejectExpense(
  expenseId: string,
  params: { rejectedBy: string; reason: string }
): Promise<{ message: string; data?: any }> {
  console.log(`❌ Rejected expense ${expenseId}: ${params.reason}`);
  
  await logAuditEntry({
    eventType: 'EXPENSE_REJECTED',
    action: 'Odrzucono koszt (batch)',
    actionEn: 'Expense rejected (batch)',
    actorId: params.rejectedBy,
    actorType: 'USER',
    actorName: 'Batch Operation',
    entityType: 'EXPENSE',
    entityId: expenseId,
    reason: params.reason,
  });
  
  return { message: `Expense rejected: ${params.reason}` };
}

async function payExpense(
  expenseId: string,
  params: { paymentDate?: string }
): Promise<{ message: string; data?: any }> {
  console.log(`💰 Processing payment for expense ${expenseId}`);
  
  return { message: 'Payment processed successfully' };
}

async function categorizeExpense(
  expenseId: string,
  params: { category: string }
): Promise<{ message: string; data?: any }> {
  console.log(`📋 Categorized expense ${expenseId} as ${params.category}`);
  
  return { message: `Categorized as ${params.category}` };
}

async function assignExpense(
  expenseId: string,
  params: { assignedTo: string }
): Promise<{ message: string; data?: any }> {
  console.log(`👤 Assigned expense ${expenseId} to ${params.assignedTo}`);
  
  return { message: `Assigned to ${params.assignedTo}` };
}

async function exportExpense(
  expenseId: string,
  params: { format: string }
): Promise<{ message: string; data?: any }> {
  console.log(`📄 Exported expense ${expenseId} as ${params.format}`);
  
  return { message: 'Exported successfully' };
}

async function sendNotification(
  entityId: string,
  params: { notificationType: string; message: string }
): Promise<{ message: string; data?: any }> {
  console.log(`📧 Sent notification for ${entityId}`);
  
  return { message: 'Notification sent' };
}

// ============================================================================
// VALIDATE BATCH OPERATION
// ============================================================================

export async function validateBatchOperation(params: {
  type: BatchOperationType;
  selection: BulkSelection;
  parameters?: Record<string, any>;
}): Promise<BatchValidationResult> {
  const { type, selection, parameters = {} } = params;

  // Resolve entity IDs
  const entityIds = await resolveSelection(selection);
  
  const validItems: string[] = [];
  const invalidItems: { entityId: string; reason: string; reasonEn: string }[] = [];
  const warnings: any[] = [];

  // Validate each entity
  for (const entityId of entityIds) {
    const validation = await validateEntity(type, entityId, parameters);
    
    if (validation.isValid) {
      validItems.push(entityId);
    } else {
      invalidItems.push({
        entityId,
        reason: validation.reason!,
        reasonEn: validation.reasonEn!,
      });
    }
  }

  // Warnings
  if (entityIds.length > 100) {
    warnings.push({
      type: 'WARNING',
      message: `Operacja dotyczy ${entityIds.length} elementów - może potrwać kilka minut`,
      messageEn: `Operation affects ${entityIds.length} items - may take several minutes`,
      affectedItems: entityIds,
    });
  }

  // Estimate duration (rough: 1 item per second)
  const estimatedDuration = Math.ceil(validItems.length / 1);

  return {
    isValid: validItems.length > 0,
    validItems,
    invalidItems,
    warnings,
    estimatedDuration,
    validatedAt: new Date().toISOString(),
  };
}

async function validateEntity(
  type: BatchOperationType,
  entityId: string,
  parameters: Record<string, any>
): Promise<{ isValid: boolean; reason?: string; reasonEn?: string }> {
  // Mock validation
  // In production: Check entity status, permissions, etc.
  
  switch (type) {
    case 'BULK_APPROVE_EXPENSES':
      // Check if expense is in PENDING status
      return { isValid: true };
    
    case 'BULK_REJECT_EXPENSES':
      // Check if expense can be rejected
      return { isValid: true };
    
    case 'BULK_PAY_EXPENSES':
      // Check if expense is approved and not already paid
      return { isValid: true };
    
    default:
      return { isValid: true };
  }
}

// ============================================================================
// RESOLVE SELECTION
// ============================================================================

async function resolveSelection(selection: BulkSelection): Promise<string[]> {
  switch (selection.mode) {
    case 'MANUAL':
      return selection.selectedIds || [];
    
    case 'FILTER':
      // In production: Query Supabase with filters
      // For now, return mock IDs
      return Array.from({ length: 50 }, (_, i) => `EXPENSE-${i + 1}`);
    
    case 'ALL':
      // In production: Get all IDs, excluding excludedIds
      const allIds = Array.from({ length: 100 }, (_, i) => `EXPENSE-${i + 1}`);
      const excluded = new Set(selection.excludedIds || []);
      return allIds.filter(id => !excluded.has(id));
    
    default:
      return [];
  }
}

// ============================================================================
// UNDO BATCH OPERATION
// ============================================================================

export async function undoBatchOperation(operationId: string, userId: string): Promise<UndoOperation> {
  const operation = await getBatchOperation(operationId);
  
  if (!operation) {
    throw new Error('Operation not found');
  }
  
  if (!operation.canUndo) {
    throw new Error('This operation cannot be undone');
  }

  // Create undo operation
  const undoOp: UndoOperation = {
    id: `undo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    originalOperationId: operationId,
    undoType: getUndoType(operation.type),
    affectedEntities: [],
    status: 'PENDING',
    restoredItems: 0,
    failedItems: 0,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    createdBy: userId,
    createdAt: new Date().toISOString(),
  };

  // Queue undo operation
  console.log(`🔄 Undo operation ${undoOp.id} queued for ${operationId}`);
  
  return undoOp;
}

function getUndoType(originalType: BatchOperationType): BatchOperationType {
  const undoMapping: Record<string, BatchOperationType> = {
    'BULK_APPROVE_EXPENSES': 'BULK_REJECT_EXPENSES',
    'BULK_REJECT_EXPENSES': 'BULK_APPROVE_EXPENSES',
    'BULK_CATEGORIZE_EXPENSES': 'BULK_CATEGORIZE_EXPENSES', // Restore original category
  };
  
  return undoMapping[originalType] || originalType;
}

// ============================================================================
// GET BATCH PROGRESS
// ============================================================================

export async function getBatchProgress(operationId: string): Promise<BatchProgress> {
  const operation = await getBatchOperation(operationId);
  
  if (!operation) {
    throw new Error('Operation not found');
  }

  const percentage = operation.totalItems > 0
    ? (operation.processedItems / operation.totalItems) * 100
    : 0;

  const elapsedSeconds = operation.startedAt
    ? (new Date().getTime() - new Date(operation.startedAt).getTime()) / 1000
    : 0;

  const itemsPerSecond = elapsedSeconds > 0
    ? operation.processedItems / elapsedSeconds
    : 0;

  const remainingItems = operation.totalItems - operation.processedItems;
  const remainingSeconds = itemsPerSecond > 0
    ? remainingItems / itemsPerSecond
    : undefined;

  const estimatedCompletion = remainingSeconds && operation.startedAt
    ? new Date(new Date(operation.startedAt).getTime() + (elapsedSeconds + remainingSeconds) * 1000).toISOString()
    : undefined;

  return {
    operationId: operation.id,
    totalItems: operation.totalItems,
    processedItems: operation.processedItems,
    percentage: Math.round(percentage * 100) / 100,
    startedAt: operation.startedAt || operation.createdAt,
    estimatedCompletion,
    elapsedSeconds: Math.round(elapsedSeconds),
    remainingSeconds: remainingSeconds ? Math.round(remainingSeconds) : undefined,
    itemsPerSecond: Math.round(itemsPerSecond * 100) / 100,
    status: operation.status,
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function saveBatchOperation(operation: BatchOperation): Promise<void> {
  // In production: Save to Supabase
  console.log('💾 Saved batch operation:', operation.id);
}

async function updateBatchOperation(operation: BatchOperation): Promise<void> {
  // In production: Update in Supabase
  console.log('🔄 Updated batch operation:', operation.id);
}

async function getBatchOperation(operationId: string): Promise<BatchOperation | null> {
  // In production: Fetch from Supabase
  // Mock for now
  return null;
}

async function queueBatchOperation(operation: BatchOperation): Promise<void> {
  // In production: Add to Redis queue or similar
  console.log('📥 Queued batch operation:', operation.id);
  
  // Auto-start processing (in production, this would be handled by worker)
  setTimeout(() => {
    processBatchOperation(operation.id);
  }, 100);
}

async function emitProgress(operation: BatchOperation): Promise<void> {
  // In production: Emit WebSocket event or similar
  console.log(`⏳ Progress: ${operation.processedItems}/${operation.totalItems} (${Math.round((operation.processedItems / operation.totalItems) * 100)}%)`);
}

function canOperationBeUndone(type: BatchOperationType): boolean {
  const undoableOperations: BatchOperationType[] = [
    'BULK_APPROVE_EXPENSES',
    'BULK_REJECT_EXPENSES',
    'BULK_CATEGORIZE_EXPENSES',
    'BULK_ASSIGN_EXPENSES',
  ];
  
  return undoableOperations.includes(type);
}

function calculateDuration(start: string, end: string): number {
  return (new Date(end).getTime() - new Date(start).getTime()) / 1000;
}

// ============================================================================
// EXPORT FUNCTIONS
// ============================================================================

export async function exportBatchData(params: {
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  selection: BulkSelection;
  format: 'CSV' | 'EXCEL' | 'PDF';
  columns?: string[];
}): Promise<{ fileUrl: string; fileName: string }> {
  const { entityType, selection, format, columns } = params;

  // Resolve selection
  const entityIds = await resolveSelection(selection);

  // Generate export
  console.log(`📄 Exporting ${entityIds.length} ${entityType} items to ${format}`);

  // In production: Generate actual file
  const fileUrl = `/exports/${entityType}-${Date.now()}.${format.toLowerCase()}`;
  const fileName = `${entityType}_Export_${new Date().toISOString().split('T')[0]}.${format.toLowerCase()}`;

  return { fileUrl, fileName };
}
