/**
 * ORDER MIGRATION UTILITIES
 * 
 * Pomaga w przejściu ze starego modelu Order do zunifikowanego
 */

import { Order as LegacyOrder } from '../App';
import { Order as UnifiedOrder, OrderTask, OrderTalent, ProductionStage, ProjectStatus } from '../types/core';

/**
 * Konwertuje legacy Order na zunifikowany Order
 */
export function migrateLegacyOrderToUnified(legacy: LegacyOrder): UnifiedOrder {
  const now = new Date().toISOString();
  
  // Map legacy status to new status
  const mapStatus = (oldStatus: string): ProjectStatus => {
    const mapping: Record<string, ProjectStatus> = {
      'pending': 'pending_payment',
      'confirmed': 'confirmed',
      'in-progress': 'in_progress',
      'completed': 'completed',
      'cancelled': 'cancelled',
      'draft': 'draft',
    };
    return (mapping[oldStatus] || 'confirmed') as ProjectStatus;
  };
  
  // Determine current stage from tasks or status
  const getCurrentStage = (): ProductionStage => {
    if (!legacy.tasks || legacy.tasks.length === 0) return 'preprod';
    
    const hasCompletedShoot = legacy.tasks.some(
      t => t.type === 'shoot' && t.status === 'COMPLETED'
    );
    const hasCompletedEdit = legacy.tasks.some(
      t => t.type === 'edit' && t.status === 'COMPLETED'
    );
    
    if (hasCompletedEdit) return 'delivery';
    if (hasCompletedShoot) return 'postprod';
    
    return 'preprod';
  };
  
  // Convert tasks
  const tasks: OrderTask[] = (legacy.tasks || []).map((legacyTask: any) => ({
    id: legacyTask.id,
    projectId: legacy.id,
    name: legacyTask.name,
    description: legacyTask.description || '',
    type: legacyTask.type || 'other',
    
    // Owner from assignments or default
    ownerType: legacyTask.taskOwnerType === 'CLIENT' ? 'CLIENT' : 'TALENT',
    ownerUserId: legacyTask.assignments?.[0]?.talentId,
    ownerName: legacyTask.assignments?.[0]?.talentName,
    role: legacyTask.roleNeeded,
    
    stage: mapTaskStage(legacyTask.type),
    expectedStartDate: legacyTask.startDate,
    expectedEndDate: legacyTask.endDate,
    estimatedDuration: legacyTask.durationEstimateHours ? Math.ceil(legacyTask.durationEstimateHours / 8) : 1,
    
    criticalForTimeline: legacyTask.priority === 'critical' || legacyTask.priority === 'high',
    
    status: mapTaskStatus(legacyTask.status),
    progress: legacyTask.progress || 0,
    
    createdAt: legacyTask.createdAt || now,
    updatedAt: legacyTask.updatedAt || now,
  }));
  
  // Convert talents from tasks
  const talentsMap = new Map<string, OrderTalent>();
  (legacy.tasks || []).forEach((task: any) => {
    (task.assignments || []).forEach((assignment: any) => {
      if (!talentsMap.has(assignment.talentId)) {
        talentsMap.set(assignment.talentId, {
          id: `talent_${assignment.talentId}_${legacy.id}`,
          userId: assignment.talentId,
          projectId: legacy.id,
          name: assignment.talentName,
          role: task.roleNeeded || 'Unknown',
          assignedTasks: [task.id],
          assignedAt: assignment.confirmedAt || now,
          assignedBy: 'system',
          status: assignment.status === 'COMPLETED' ? 'completed' : 'working',
        });
      } else {
        const talent = talentsMap.get(assignment.talentId)!;
        if (!talent.assignedTasks.includes(task.id)) {
          talent.assignedTasks.push(task.id);
        }
      }
    });
  });
  
  const unified: UnifiedOrder = {
    id: legacy.id,
    orderNumber: `HITRO-${new Date(legacy.createdAt).getFullYear()}-${legacy.id.substring(0, 3).toUpperCase()}`,
    
    clientId: legacy.clientId,
    clientName: legacy.clientName,
    brandId: legacy.brandId,
    packageId: legacy.packageId,
    packageName: legacy.packageName,
    
    status: mapStatus(legacy.status),
    currentStage: getCurrentStage(),
    
    createdAt: legacy.createdAt,
    confirmedAt: legacy.projectStartConfirmedAt,
    startDate: legacy.date,
    expectedEndDate: legacy.expectedDeliveryDate,
    
    tasks,
    talents: Array.from(talentsMap.values()),
    locations: [],
    gear: [],
    milestones: [],
    
    financials: {
      projectId: legacy.id,
      currency: legacy.currency || 'PLN',
      baseCompensation: {
        amount: legacy.totalPrice || 0,
        paid: legacy.status === 'confirmed' || legacy.status === 'in-progress' || legacy.status === 'completed',
        paidAt: legacy.projectStartConfirmedAt,
      },
      additionalFees: [],
      totalRevenue: legacy.totalPrice || 0,
      stage3Locked: false, // Dla starych projektów nie blokujemy
    },
    
    events: [],
    chatMessages: [],
    activityLog: [],
    
    brief: {
      quickBrief: {
        mainGoal: legacy.selectedVibe || 'awareness',
        platforms: ['instagram', 'facebook'],
        qualityVsBudget: 50,
        budgetRange: legacy.totalPrice < 5000 ? 'under_5k' : '5k_10k',
        deadline: legacy.expectedDeliveryDate || legacy.date,
      },
    },
    
    priority: 'normal',
    
    updatedAt: legacy.lastModifiedAt || now,
  };
  
  return unified;
}

function mapTaskStage(taskType: string): ProductionStage {
  if (taskType === 'preproduction' || taskType === 'review') return 'preprod';
  if (taskType === 'shoot' || taskType === 'photo') return 'production';
  if (taskType === 'edit' || taskType === 'color' || taskType === 'sound') return 'postprod';
  if (taskType === 'delivery' || taskType === 'export') return 'delivery';
  return 'preprod';
}

function mapTaskStatus(oldStatus: string): any {
  const mapping: Record<string, any> = {
    'PLANNED': 'not_started',
    'CONFIRMED': 'not_started',
    'IN_PROGRESS': 'in_progress',
    'COMPLETED': 'completed',
    'FAILED': 'cancelled',
  };
  return mapping[oldStatus] || 'not_started';
}

/**
 * Konwertuje zunifikowany Order z powrotem na legacy (jeśli potrzebne dla backward compatibility)
 */
export function convertUnifiedToLegacy(unified: UnifiedOrder): Partial<LegacyOrder> {
  return {
    id: unified.id,
    clientId: unified.clientId,
    clientName: unified.clientName,
    packageId: unified.packageId,
    packageName: unified.packageName,
    date: unified.startDate || unified.createdAt,
    status: unified.status === 'pending_payment' ? 'pending' : unified.status as any,
    totalPrice: unified.financials.totalRevenue,
    currency: unified.financials.currency as any,
    createdAt: unified.createdAt,
    brandId: unified.brandId,
    // ... other mappings as needed
  };
}
