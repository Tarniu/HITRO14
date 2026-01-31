/**
 * UNIFIED PROJECT SERVICE
 * 
 * Centralne zarządzanie projektami HITRO
 * Integruje wszystkie moduły w jednym miejscu
 */

import {
  Order,
  OrderTask,
  OrderTalent,
  ProjectEvent,
  AdditionalFee,
  ChatMessage,
  ActivityLogEntry,
  ProjectStatus,
  ProductionStage,
  Package,
  PackageTask,
  ProjectBrief,
  BriefConsultation,
  ConsultationPackage,
  ClientActionItem,
  ClientActionType,
  ClientActionPriority,
  getProjectProgress,
  getTotalDelay,
} from '../types/core';
import { addDays, format } from 'date-fns';
import { mockTalents } from '../data/mockTalents';

// In-memory storage (production: Supabase)
const orders = new Map<string, Order>();
let orderCounter = 1;

// ============================================================================
// CREATE ORDER (from Wizard)
// ============================================================================

export function createOrder(params: {
  clientId: string;
  clientName: string;
  brandId?: string;
  packageId: string;
  packageName: string;
  brief?: ProjectBrief;
  customTasks?: OrderTask[];
  startDate?: string;
}): Order {
  const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const orderNumber = `HITRO-${new Date().getFullYear()}-${String(orderCounter++).padStart(3, '0')}`;
  
  const now = new Date().toISOString();
  const startDate = params.startDate || addDays(new Date(), 3).toISOString();
  
  const newOrder: Order = {
    id: orderId,
    orderNumber,
    
    clientId: params.clientId,
    clientName: params.clientName,
    brandId: params.brandId,
    packageId: params.packageId,
    packageName: params.packageName,
    packageVersion: 'v1', // Snapshot package version for audit (default v1)
    
    // Production Manager - start with PENDING status for auto-assignment
    productionManagerAssignmentStatus: 'PENDING',
    
    status: 'pending_payment',
    currentStage: 'preprod',
    
    createdAt: now,
    startDate,
    expectedEndDate: addDays(new Date(startDate), 30).toISOString(),
    
    // If admin passed customTasks, honor them. Otherwise leave empty for materialization step below
    tasks: params.customTasks || [],
    talents: [],
    locations: [],
    gear: [],
    milestones: generateDefaultMilestones(orderId, startDate),
    
    financials: {
      projectId: orderId,
      currency: 'PLN',
      baseCompensation: {
        amount: 0, // Will be set from package
        paid: false,
      },
      additionalFees: [],
      totalRevenue: 0,
      stage3Locked: true,
    },
    
    events: [],
    chatMessages: [],
    activityLog: [],
    
    brief: params.brief,
    
    priority: 'normal',
    
    updatedAt: now,
  };
  
  orders.set(orderId, newOrder);
  saveToStorage();
  
  // Log activity
  logActivity(newOrder, 'system', 'System', 'admin', 'order_created', `Order ${orderNumber} created`);
  
  console.log(`✅ Order created: ${orderNumber}`);

  // Materialize package tasks if this order uses a package and no custom tasks were supplied
  if ((!params.customTasks || params.customTasks.length === 0) && params.packageId) {
    try {
      // Lazy import packages to avoid circular deps
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { packages } = require('../data/packages');
      const { compilePackage } = require('./packageCompiler');
      const pkg = packages.find((p: any) => p.id === params.packageId);
      if (pkg) {
        console.log(`🧩 Compiling package ${pkg.id} for order ${orderNumber}`);
        const compiled = compilePackage(pkg, startDate, { version: 'v1' });

        // Idempotency: if tasks already materialized for same compile id, skip
        const existing = getOrder(orderId);
        if (existing && existing.packageCompileId === compiled.id) {
          console.log('⚠️ Materialization already performed for this compile id, skipping');
        } else {
          // Materialize into OrderTask shape
          const materialized = compiled.tasks.map((t: any) => ({
            id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            orderId: orderId,
            packageId: compiled.packageId,
            packageVersion: compiled.packageVersion,
            packageTaskId: t.packageTaskId,
            source: 'package',

            name: t.name,
            description: t.description,
            type: t.type || 'preproduction',
            taskType: t.type === 'shoot' ? 'ON_SITE' : 'REMOTE',
            durationEstimate: Math.ceil(t.durationEstimateHours / 8),
            buffer: 0,
            scheduledStart: t.scheduledStart,
            scheduledEnd: t.scheduledEnd,
            priority: t.priority || 'medium',
            assignments: [],
            requiredRoles: t.roleNeeded ? [t.roleNeeded] : [],
            internalCost: 0,
            executionModuleType: 'GENERIC',

            // Task lifecycle
            status: 'not_started',
            progress: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),

            // SOP / verification fields
            acceptanceCriteria: t.acceptanceCriteria || [],
            expectedDeliverables: t.expectedDeliverables || [],

            // Audit
            templateId: t.packageTaskId,
            orderIndex: t.orderIndex
          }));

          const updated = {
            ...newOrder,
            tasks: materialized,
            packageCompileId: compiled.id,
            packageCompileSnapshot: compiled,
            updatedAt: new Date().toISOString(),
          };

          orders.set(orderId, updated);
          saveToStorage();

          logActivity(updated, 'system', 'System', 'admin', 'tasks_materialized', `${materialized.length} tasks materialized from package ${pkg.id}`);
          console.log(`✅ ${materialized.length} tasks materialized`);

          // Persist a task_events entry via backend for audit (if backend is available)
          try {
            function _getApiBase() {
              try {
                // Use eval to avoid parse-time `import.meta` errors in CommonJS test runners
                // eslint-disable-next-line no-eval
                const viteBase = eval('typeof import !== "undefined" ? import.meta?.env?.VITE_API_BASE_URL : undefined');
                const procVite = (typeof process !== 'undefined' && (process as any).env && (process as any).env.VITE_API_BASE_URL) || '';
                return viteBase || procVite || (globalThis as any).VITE_API_BASE_URL || '';
              } catch (e) {
                const procVite = (typeof process !== 'undefined' && (process as any).env && (process as any).env.VITE_API_BASE_URL) || '';
                return procVite || (globalThis as any).VITE_API_BASE_URL || '';
              }
            }
            const apiBase = _getApiBase();
            if (apiBase) {
              fetch(`${apiBase}/admin/tasks/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId: orderId, eventType: 'TASKS_MATERIALIZED', payload: { count: materialized.length, compileId: compiled.id, packageId: pkg.id } })
              }).then(r => console.log('task event persisted to backend', r.status)).catch(e => console.warn('failed to persist task event', e));
            }
          } catch (err) {
            console.warn('Failed to send task event to backend', err);
          }
        }
      } else {
        console.warn(`Package ${params.packageId} not found for materialization`);
      }
    } catch (err) {
      console.error('Failed to materialize package tasks:', err);
    }
  }
  
  // Auto-assign production manager in background
  // In production: this should be a background job/queue
  setTimeout(() => {
    console.log(`🔄 Starting auto-assignment of production manager for ${orderNumber}...`);
    assignProductionManager(orderId);
  }, 1000); // Small delay to ensure order is saved
  
  return getOrder(orderId) || newOrder;
}

// ============================================================================
// GENERATE TASKS FROM PACKAGE
// ============================================================================

export function generateTasksFromPackage(
  orderId: string,
  pkg: Package,
  startDate: string,
  removedTaskTypes?: string[]
): OrderTask[] {
  const tasks: OrderTask[] = [];
  let currentDate = new Date(startDate);
  
  pkg.defaultTasks.forEach((pkgTask, idx) => {
    // Skip if client removed this task
    if (removedTaskTypes?.includes(pkgTask.type)) {
      console.log(`⚠️ Task ${pkgTask.name} removed by client`);
      return;
    }

    // Map package task into OrderTask shape compatible with TasksTab + audit fields
    const id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const scheduledStart = currentDate.toISOString();
    const scheduledEnd = addDays(currentDate, Math.ceil((pkgTask.durationEstimateHours || 8) / 8)).toISOString();

    const task: any = {
      id,
      orderId: orderId,
      packageId: pkg.id,
      packageVersion: 'v1',
      packageTaskId: pkgTask.id,
      source: 'package',

      // UI fields expected by TasksTab
      name: pkgTask.name,
      description: pkgTask.description || '',
      type: pkgTask.type || 'preproduction',
      taskType: pkgTask.type === 'shoot' ? 'ON_SITE' : 'REMOTE',
      durationEstimate: pkgTask.durationEstimateHours || pkgTask.estimatedDuration || 8,
      buffer: 0,
      scheduledStart,
      scheduledEnd,
      priority: (pkgTask.priority || 'medium'),
      assignments: [],
      requiredRoles: [pkgTask.roleNeeded || pkgTask.role || 'PRODUCER'],
      internalCost: pkgTask.baseInternalCost || 0,
      executionModuleType: pkgTask.executionModuleType || 'GENERIC',

      // Task lifecycle
      status: 'not_started',
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),

      // SOP / verification fields
      acceptanceCriteria: pkgTask.acceptanceCriteria || [],
      expectedDeliverables: pkgTask.expectedDeliverables || [],

      // Audit
      templateId: pkgTask.id, // link back to package-level definition
      orderIndex: idx
    };

    tasks.push(task as OrderTask);

    // Move current date forward by estimated days (roughly hours → days)
    const daysToAdd = Math.ceil((pkgTask.durationEstimateHours || pkgTask.estimatedDuration || 8) / 8);
    currentDate = addDays(currentDate, daysToAdd);
  });
  
  return tasks;
}

// ============================================================================
// GENERATE DEFAULT MILESTONES
// ============================================================================

function generateDefaultMilestones(orderId: string, startDate: string): any[] {
  const start = new Date(startDate);
  
  return [
    {
      id: `milestone_preprod_${orderId}`,
      projectId: orderId,
      name: 'Pre-production Complete',
      stage: 'preprod',
      date: addDays(start, 7).toISOString(),
      completed: false,
    },
    {
      id: `milestone_shoot_${orderId}`,
      projectId: orderId,
      name: 'Shooting Complete',
      stage: 'production',
      date: addDays(start, 14).toISOString(),
      completed: false,
    },
    {
      id: `milestone_postprod_${orderId}`,
      projectId: orderId,
      name: 'Post-production Complete',
      stage: 'postprod',
      date: addDays(start, 28).toISOString(),
      completed: false,
    },
    {
      id: `milestone_delivery_${orderId}`,
      projectId: orderId,
      name: 'Final Delivery',
      stage: 'delivery',
      date: addDays(start, 30).toISOString(),
      completed: false,
    },
  ];
}

// ============================================================================
// GET / UPDATE ORDER
// ============================================================================

export function getOrder(orderId: string): Order | null {
  return orders.get(orderId) || null;
}

export function getAllOrders(): Order[] {
  return Array.from(orders.values());
}

export function getOrdersByClient(clientId: string): Order[] {
  return Array.from(orders.values()).filter((o) => o.clientId === clientId);
}

export function getOrdersByTalent(talentUserId: string): Order[] {
  return Array.from(orders.values()).filter((o) =>
    o.talents.some((t) => t.userId === talentUserId)
  );
}

export function updateOrder(orderId: string, updates: Partial<Order>): Order | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const updated = {
    ...order,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  orders.set(orderId, updated);
  saveToStorage();
  return updated;
}

// ============================================================================
// TASKS
// ============================================================================

export function addTask(orderId: string, task: Omit<OrderTask, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): OrderTask | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const newTask: OrderTask = {
    ...task,
    id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  order.tasks.push(newTask);
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'task_added', `Task "${newTask.name}" added`);
  
  return newTask;
}

export function updateTask(orderId: string, taskId: string, updates: Partial<OrderTask>): OrderTask | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const taskIndex = order.tasks.findIndex((t) => t.id === taskId);
  if (taskIndex === -1) return null;
  
  order.tasks[taskIndex] = {
    ...order.tasks[taskIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();
  
  // Log significant updates
  if (updates.status === 'completed') {
    logActivity(order, 'system', 'System', 'admin', 'task_completed', `Task "${order.tasks[taskIndex].name}" completed`);
  }
  
  return order.tasks[taskIndex];
}

export function assignTaskToTalent(orderId: string, taskId: string, talentUserId: string, talentName: string): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  const task = order.tasks.find((t) => t.id === taskId);
  if (!task) return false;
  
  task.ownerUserId = talentUserId;
  task.ownerName = talentName;
  task.ownerType = 'TALENT';
  task.updatedAt = new Date().toISOString();
  
  // Update talent's assigned tasks
  const talent = order.talents.find((t) => t.userId === talentUserId);
  if (talent && !talent.assignedTasks.includes(taskId)) {
    talent.assignedTasks.push(taskId);
  }
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'task_assigned', `Task "${task.name}" assigned to ${talentName}`);
  
  return true;
}

// ============================================================================
// TALENTS
// ============================================================================

export function assignTalentToProject(orderId: string, talent: Omit<OrderTalent, 'id' | 'projectId' | 'assignedAt'>): OrderTalent | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const newTalent: OrderTalent = {
    ...talent,
    id: `talent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    assignedAt: new Date().toISOString(),
  };
  
  order.talents.push(newTalent);
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'talent_assigned', `${newTalent.name} assigned as ${newTalent.role}`);
  
  return newTalent;
}

export function removeTalentFromProject(orderId: string, talentId: string): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  const talentIndex = order.talents.findIndex((t) => t.id === talentId);
  if (talentIndex === -1) return false;
  
  const talent = order.talents[talentIndex];
  
  // Remove talent
  order.talents.splice(talentIndex, 1);
  
  // Unassign their tasks
  order.tasks.forEach((task) => {
    if (task.ownerUserId === talent.userId) {
      task.ownerUserId = undefined;
      task.ownerName = undefined;
      task.status = 'not_started';
    }
  });
  
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'talent_removed', `${talent.name} removed from project`);
  
  return true;
}

// ============================================================================
// EVENTS
// ============================================================================

export function addEvent(orderId: string, event: Omit<ProjectEvent, 'id' | 'projectId' | 'createdAt'>): ProjectEvent | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const newEvent: ProjectEvent = {
    ...event,
    id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    createdAt: new Date().toISOString(),
  };
  
  order.events.push(newEvent);
  
  // If event has timeline impact, shift milestones
  if (newEvent.impactOnTimelineDays !== 0) {
    shiftTimeline(order, newEvent.impactOnTimelineDays);
  }
  
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(
    order,
    event.createdByUserId,
    'User',
    'admin',
    'event_created',
    `Event: ${newEvent.title} (${newEvent.impactOnTimelineDays > 0 ? '+' : ''}${newEvent.impactOnTimelineDays} days)`
  );
  
  return newEvent;
}

function shiftTimeline(order: Order, days: number): void {
  // Shift milestones
  order.milestones.forEach((milestone) => {
    if (!milestone.completed) {
      const originalDate = milestone.shiftedFrom || milestone.date;
      milestone.shiftedFrom = originalDate;
      milestone.date = addDays(new Date(milestone.date), days).toISOString();
    }
  });
  
  // Shift expected end date
  if (order.expectedEndDate) {
    order.expectedEndDate = addDays(new Date(order.expectedEndDate), days).toISOString();
  }
  
  // Shift future tasks
  const now = new Date();
  order.tasks.forEach((task) => {
    if (task.expectedStartDate && new Date(task.expectedStartDate) > now) {
      task.expectedStartDate = addDays(new Date(task.expectedStartDate), days).toISOString();
    }
    if (task.expectedEndDate && new Date(task.expectedEndDate) > now) {
      task.expectedEndDate = addDays(new Date(task.expectedEndDate), days).toISOString();
    }
  });
}

// ============================================================================
// ADDITIONAL FEES
// ============================================================================

export function addAdditionalFee(orderId: string, fee: Omit<AdditionalFee, 'id' | 'projectId' | 'createdAt'>): AdditionalFee | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const newFee: AdditionalFee = {
    ...fee,
    id: `fee_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    createdAt: new Date().toISOString(),
  };
  
  order.financials.additionalFees.push(newFee);
  
  // Recalculate total revenue
  recalculateFinancials(order);
  
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, fee.createdBy, 'User', 'admin', 'additional_fee_added', `Additional fee: ${newFee.name} (${newFee.amount} ${newFee.currency})`);
  
  return newFee;
}

function recalculateFinancials(order: Order): void {
  const baseAmount = order.financials.baseCompensation.amount;
  const additionalAmount = order.financials.additionalFees
    .filter((f) => f.status === 'APPROVED' || f.status === 'PAID')
    .reduce((sum, f) => sum + f.amount, 0);
  
  order.financials.totalRevenue = baseAmount + additionalAmount;
}

// ============================================================================
// CHAT & ACTIVITY
// ============================================================================

export function addChatMessage(orderId: string, message: Omit<ChatMessage, 'id' | 'projectId' | 'timestamp'>): ChatMessage | null {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const newMessage: ChatMessage = {
    ...message,
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    timestamp: new Date().toISOString(),
  };
  
  order.chatMessages.push(newMessage);
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  return newMessage;
}

function logActivity(
  order: Order,
  userId: string,
  userName: string,
  userType: any,
  action: string,
  description: string
): void {
  const entry: ActivityLogEntry = {
    id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: order.id,
    userId,
    userName,
    userType,
    action,
    description,
    timestamp: new Date().toISOString(),
  };
  
  order.activityLog.push(entry);
}

// ============================================================================
// PAYMENT & STAGE 3 UNLOCK
// ============================================================================

export function markBaseCompensationPaid(orderId: string): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  order.financials.baseCompensation.paid = true;
  order.financials.baseCompensation.paidAt = new Date().toISOString();
  
  // Unlock Stage 3 if locked
  if (order.financials.stage3Locked) {
    console.log('✅ Stage 3 unlocked - base compensation paid');
  }
  
  // Change status to confirmed if pending
  if (order.status === 'pending_payment') {
    order.status = 'confirmed';
  }
  
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'payment_received', 'Base compensation paid');
  
  return true;
}

export function unlockStage3(orderId: string): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  order.financials.stage3Locked = false;
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'Admin', 'admin', 'stage3_unlocked', 'Stage 3 (postprod) unlocked by admin');
  
  return true;
}

// ============================================================================
// STATUS UPDATES
// ============================================================================

export function updateProjectStatus(orderId: string, status: ProjectStatus): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  const previousStatus = order.status;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'status_changed', `Status: ${previousStatus} → ${status}`);
  
  return true;
}

export function advanceProjectStage(orderId: string, stage: ProductionStage): boolean {
  const order = orders.get(orderId);
  if (!order) return false;
  
  order.currentStage = stage;
  order.updatedAt = new Date().toISOString();
  
  orders.set(orderId, order);
  saveToStorage();
  
  logActivity(order, 'system', 'System', 'admin', 'stage_advanced', `Advanced to: ${stage}`);
  
  return true;
}

// ============================================================================
// PROJECT SUMMARY / STATUS RESOLVER

export function getProjectSummary(orderId: string, userId?: string) {
  const order = orders.get(orderId);
  if (!order) return null;

  // Use existing engines
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { analyzeProjectBlockers } = require('./nextActionEngine');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { generateNextActions } = require('./nextActionEngine');

  const blockers = analyzeProjectBlockers(order);
  const nextActions = generateNextActions(order, 'admin', userId || 'admin-1');

  const metrics = {
    taskCount: order.tasks.length,
    completedTasks: order.tasks.filter(t => t.status === 'completed').length,
    progressPercent: order.tasks.length === 0 ? 0 : Math.round((order.tasks.filter(t => t.status === 'completed').length / order.tasks.length) * 100)
  };

  return {
    orderId: order.id,
    status: order.status,
    currentStage: order.currentStage,
    blockers,
    nextActions,
    metrics
  };
}

// ============================================================================
// DATA INTEGRITY / RECONCILIATION

export function runDataIntegrityCheck() {
  const reports: any[] = [];
  const now = new Date().toISOString();

  Array.from(orders.values()).forEach(order => {
    // 1. Paid but no tasks
    if (order.financials && order.financials.baseCompensation.paid && (!order.tasks || order.tasks.length === 0)) {
      reports.push({ level: 'critical', orderId: order.id, issue: 'PAID_BUT_NO_TASKS', message: 'Order is paid but has no tasks.' });
    }

    // 2. Package order missing compile snapshot
    if (order.packageId && (!order.packageCompileSnapshot || !order.packageCompileId)) {
      reports.push({ level: 'high', orderId: order.id, issue: 'PACKAGE_MISSING_COMPILE_SNAPSHOT', message: 'Order from package but missing compile snapshot.' });
    }

    // 3. Task referencing package but missing packageTaskId
    order.tasks.forEach(task => {
      if ((task as any).packageId && !(task as any).packageTaskId) {
        reports.push({ level: 'high', orderId: order.id, taskId: task.id, issue: 'TASK_MISSING_TEMPLATE_LINK', message: 'Task references package but lacks packageTaskId.' });
      }
    });
  });

  return { runAt: now, findings: reports };
}

// ============================================================================
// CONSULTATION MANAGEMENT
// ============================================================================

/**
 * Create and schedule a brief consultation
 */
export function scheduleConsultation(
  orderId: string,
  consultation: BriefConsultation
): BriefConsultation | null {
  console.log('📞 scheduleConsultation called with orderId:', orderId);
  console.log('📞 Available order IDs:', Array.from(orders.keys()));
  
  const order = orders.get(orderId);
  if (!order) {
    console.error('❌ Order not found for ID:', orderId);
    return null;
  }

  console.log('📞 Order found:', order);

  // Add consultation to order
  order.consultation = consultation;
  order.updatedAt = new Date().toISOString();

  // Create consultation task in project schedule
  if (consultation.status === 'SCHEDULED' && consultation.scheduledStart && consultation.scheduledEnd) {
    const consultationTask = addTask(orderId, {
      name: `Brief Consultation - ${consultation.leaderName}`,
      description: `Konsultacja briefu projektu (${consultation.duration} min). ${consultation.clientNotes || ''}`,
      type: 'CONSULTATION',
      ownerType: 'CLIENT',
      role: 'Client',
      stage: 'preprod',
      expectedStartDate: consultation.scheduledStart,
      expectedEndDate: consultation.scheduledEnd,
      estimatedDuration: Math.ceil(consultation.duration / 60 / 24), // Convert minutes to days
      criticalForTimeline: false,
      status: 'not_started',
      progress: 0,
    });

    // Add to Financials as additional service
    if (consultation.paymentStatus === 'PAID') {
      addAdditionalFee(orderId, {
        name: 'Brief Consultation',
        description: `${consultation.duration} min consultation with ${consultation.leaderName}`,
        type: 'SERVICE',
        amount: consultation.price,
        currency: 'PLN',
        status: 'PAID',
        paymentDate: consultation.paidAt,
        createdBy: consultation.createdBy,
      });
    }

    // Create project event
    addEvent(orderId, {
      type: 'MILESTONE_HIT',
      title: 'Brief Consultation Scheduled',
      description: `Consultation scheduled with ${consultation.leaderName} on ${new Date(consultation.scheduledStart).toLocaleDateString('pl-PL')}`,
      impactOnTimelineDays: 0,
      createdByUserId: consultation.createdBy,
      createdByName: order.clientName,
      createdByType: 'client',
    });
  }

  orders.set(orderId, order);
  saveToStorage();

  logActivity(
    order,
    consultation.createdBy,
    order.clientName,
    'client',
    'consultation_scheduled',
    `Brief consultation scheduled: ${consultation.duration} min with ${consultation.leaderName}`
  );

  // Send notifications
  sendConsultationNotifications(order, consultation);

  console.log(`✅ Consultation scheduled for order ${order.orderNumber}`);
  return consultation;
}

/**
 * Update consultation (e.g., add meeting link, complete, cancel)
 */
export function updateConsultation(
  orderId: string,
  updates: Partial<BriefConsultation>
): BriefConsultation | null {
  const order = orders.get(orderId);
  if (!order || !order.consultation) return null;

  const previousStatus = order.consultation.status;

  order.consultation = {
    ...order.consultation,
    ...updates,
  };

  // Handle status changes
  if (updates.status && updates.status !== previousStatus) {
    handleConsultationStatusChange(order, previousStatus, updates.status);
  }

  // If meeting link added, notify client
  if (updates.meetingLink && !order.consultation.meetingLink) {
    logActivity(
      order,
      'system',
      'System',
      'admin',
      'meeting_link_added',
      `Meeting link added for consultation`
    );
    // TODO: Send notification with meeting link
  }

  // If completed, mark task as complete
  if (updates.status === 'COMPLETED') {
    const consultationTask = order.tasks.find(t => t.type === 'CONSULTATION');
    if (consultationTask) {
      updateTask(orderId, consultationTask.id, {
        status: 'completed',
        progress: 100,
        actualEndDate: new Date().toISOString(),
      });
    }
  }

  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  saveToStorage();

  return order.consultation;
}

/**
 * Cancel consultation and process refund
 */
export function cancelConsultation(
  orderId: string,
  reason: string,
  cancelledBy: string
): boolean {
  const order = orders.get(orderId);
  if (!order || !order.consultation) return false;

  const consultation = order.consultation;

  // Update consultation status
  consultation.status = 'CANCELLED';
  consultation.cancelledAt = new Date().toISOString();
  consultation.cancellationReason = reason;

  // Process refund if paid
  if (consultation.paymentStatus === 'PAID') {
    consultation.paymentStatus = 'REFUNDED';

    // Remove from financials
    const feeIndex = order.financials.additionalFees.findIndex(
      f => f.name === 'Brief Consultation' && f.status === 'PAID'
    );
    if (feeIndex !== -1) {
      order.financials.additionalFees[feeIndex].status = 'REFUNDED';
    }

    recalculateFinancials(order);
  }

  // Cancel/remove consultation task
  const consultationTask = order.tasks.find(t => t.type === 'CONSULTATION');
  if (consultationTask) {
    updateTask(orderId, consultationTask.id, {
      status: 'cancelled',
    });
  }

  orders.set(orderId, order);
  saveToStorage();

  logActivity(
    order,
    cancelledBy,
    'User',
    'admin',
    'consultation_cancelled',
    `Consultation cancelled: ${reason}`
  );

  console.log(`✅ Consultation cancelled for order ${order.orderNumber}`);
  return true;
}

/**
 * Get producer availability (mock - in production: fetch from database)
 */
export function getProducerAvailability(producerId: string, startDate: Date, endDate: Date): string[] {
  // Mock availability slots
  // In production: query database for producer's availability and existing bookings
  
  const slots: string[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    // Skip weekends
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      // Add morning slots (9:00, 10:00, 11:00)
      for (let hour = 9; hour <= 11; hour++) {
        const slot = new Date(currentDate);
        slot.setHours(hour, 0, 0, 0);
        slots.push(slot.toISOString());
      }

      // Add afternoon slots (13:00, 14:00, 15:00)
      for (let hour = 13; hour <= 15; hour++) {
        const slot = new Date(currentDate);
        slot.setHours(hour, 0, 0, 0);
        slots.push(slot.toISOString());
      }
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return slots;
}

/**
 * Check if time slot is available for producer
 */
export function isSlotAvailable(producerId: string, startTime: string, endTime: string): boolean {
  // Check if producer has any other bookings during this time
  const allOrders = getAllOrders();
  
  for (const order of allOrders) {
    if (!order.consultation || order.consultation.status === 'CANCELLED') continue;
    
    if (order.consultation.leaderId === producerId) {
      const existingStart = new Date(order.consultation.scheduledStart!);
      const existingEnd = new Date(order.consultation.scheduledEnd!);
      const newStart = new Date(startTime);
      const newEnd = new Date(endTime);

      // Check for overlap
      if (newStart < existingEnd && newEnd > existingStart) {
        return false; // Slot is taken
      }
    }
  }

  return true; // Slot is available
}

/**
 * Generate .ics calendar file for consultation
 */
export function generateConsultationICS(order: Order): string | null {
  if (!order.consultation || !order.consultation.scheduledStart) return null;

  const consultation = order.consultation;
  const startDate = new Date(consultation.scheduledStart);
  const endDate = new Date(consultation.scheduledEnd!);

  const formatICSDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HITRO//Brief Consultation//EN
CALSCALE:GREGORIAN
METHOD:REQUEST
BEGIN:VEVENT
UID:consultation-${consultation.id}@hitro.app
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${formatICSDate(startDate)}
DTEND:${formatICSDate(endDate)}
SUMMARY:HITRO Brief Consultation - ${order.packageName}
DESCRIPTION:Brief consultation for project ${order.orderNumber}\\n\\nProducer: ${consultation.leaderName}\\n\\nDuration: ${consultation.duration} minutes\\n\\n${consultation.meetingLink ? `Meeting link: ${consultation.meetingLink}` : 'Meeting link will be sent separately'}
LOCATION:${consultation.meetingLink || 'Online (link TBA)'}
STATUS:CONFIRMED
SEQUENCE:0
BEGIN:VALARM
TRIGGER:-PT15M
ACTION:DISPLAY
DESCRIPTION:Brief Consultation starts in 15 minutes
END:VALARM
END:VEVENT
END:VCALENDAR`;

  return ics;
}

/**
 * Send notifications about consultation
 */
function sendConsultationNotifications(order: Order, consultation: BriefConsultation): void {
  // Mock notification system
  // In production: integrate with email service and WhatsApp API

  const notifications = {
    email: {
      to: order.clientName, // Should be email address
      subject: `Brief Consultation Scheduled - ${order.orderNumber}`,
      body: `
        Your brief consultation has been scheduled!
        
        Date: ${new Date(consultation.scheduledStart!).toLocaleDateString('pl-PL', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
        Time: ${new Date(consultation.scheduledStart!).toLocaleTimeString('pl-PL', {
          hour: '2-digit',
          minute: '2-digit',
        })}
        Duration: ${consultation.duration} minutes
        Producer: ${consultation.leaderName}
        
        You will receive a meeting link 24 hours before the consultation.
        
        Thanks,
        HITRO Team
      `,
    },
    whatsapp: {
      to: order.clientId, // Should be phone number
      message: `🎬 HITRO: Brief consultation scheduled for ${order.orderNumber} on ${new Date(consultation.scheduledStart!).toLocaleDateString('pl-PL')} at ${new Date(consultation.scheduledStart!).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}. Meeting link coming soon!`,
    },
    inApp: {
      userId: order.clientId,
      title: 'Brief Consultation Scheduled',
      message: `Your consultation with ${consultation.leaderName} is scheduled for ${new Date(consultation.scheduledStart!).toLocaleDateString('pl-PL')}`,
      type: 'success',
    },
  };

  console.log('📧 Notifications to send:', notifications);
  
  // TODO: Integrate with actual notification services
  // - Email: SendGrid, AWS SES, etc.
  // - WhatsApp: Twilio, WhatsApp Business API
  // - In-app: WebSocket, Push notifications
}

/**
 * Handle consultation status changes
 */
function handleConsultationStatusChange(
  order: Order,
  previousStatus: string,
  newStatus: string
): void {
  if (newStatus === 'COMPLETED') {
    logActivity(
      order,
      'system',
      'System',
      'admin',
      'consultation_completed',
      `Brief consultation completed`
    );

    // Optionally: Update brief completeness after consultation
    if (order.brief) {
      // Brief should be improved after consultation
      console.log('💡 Consider updating brief completeness after consultation');
    }
  }

  if (newStatus === 'CANCELLED' && previousStatus !== 'CANCELLED') {
    logActivity(
      order,
      'system',
      'System',
      'admin',
      'consultation_cancelled',
      `Consultation status changed to CANCELLED`
    );
  }
}

/**
 * Process consultation payment (Stripe/PayU integration)
 */
export async function processConsultationPayment(
  orderId: string,
  consultation: BriefConsultation,
  paymentMethod: string,
  paymentDetails?: any
): Promise<{ success: boolean; error?: string; transactionId?: string }> {
  // Mock payment processing
  // In production: integrate with Stripe, PayU, or other payment gateway

  console.log('💳 Processing payment:', {
    orderId,
    amount: consultation.price,
    method: paymentMethod,
  });

  // Simulate payment delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Mock success (in production: call payment API)
  const mockSuccess = Math.random() > 0.1; // 90% success rate

  if (mockSuccess) {
    const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Update consultation payment status
    consultation.paymentStatus = 'PAID';
    consultation.paidAt = new Date().toISOString();
    consultation.paymentMethod = paymentMethod;

    console.log(`✅ Payment successful: ${transactionId}`);
    return { success: true, transactionId };
  } else {
    console.log('❌ Payment failed');
    return { success: false, error: 'Payment processing failed. Please try again.' };
  }
}

/**
 * Generate meeting link (Zoom/Google Meet integration)
 */
export async function generateMeetingLink(
  consultation: BriefConsultation,
  platform: 'zoom' | 'google-meet' = 'zoom'
): Promise<string> {
  // Mock meeting link generation
  // In production: integrate with Zoom API or Google Calendar API

  console.log(`🎥 Generating ${platform} meeting link for consultation ${consultation.id}`);

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (platform === 'zoom') {
    // Mock Zoom link
    return `https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}?pwd=${Math.random().toString(36).substr(2, 10)}`;
  } else {
    // Mock Google Meet link
    return `https://meet.google.com/${Math.random().toString(36).substr(2, 10)}`;
  }
}

// ============================================================================
// CLIENT ACTION ITEMS (Action Center)
// ============================================================================

/**
 * Generate list of action items for a client based on their orders
 */
export function getClientActionItems(clientId: string): ClientActionItem[] {
  const clientOrders = getOrdersByClient(clientId);
  const actionItems: ClientActionItem[] = [];

  clientOrders.forEach((order) => {
    // Skip archived or cancelled orders
    if (order.status === 'archived' || order.status === 'cancelled') return;

    // 1) PAYMENT_REQUIRED
    if (!order.financials.baseCompensation.paid && order.status === 'pending_payment') {
      actionItems.push({
        id: `action-payment-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'PAYMENT_REQUIRED',
        title: 'Opłać swój projekt, abyśmy mogli wystartować',
        description: `Aby rozpocząć realizację filmu "${order.packageName}", opłać zamówienie. Bez płatności zespół nie może ruszyć z produkcją.`,
        ctaLabel: 'Przejdź do płatności',
        ctaTarget: {
          screen: 'order-details',
          tab: 'financials',
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: order.createdAt,
        icon: '💳',
      });
    }

    // 2) BRIEF_MISSING or BRIEF_WEAK
    if (order.brief) {
      const completeness = order.brief.completenessScore || 0;
      
      if (completeness < 30) {
        // BRIEF_MISSING - critical
        actionItems.push({
          id: `action-brief-${order.id}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          orderName: order.packageName,
          type: 'BRIEF_MISSING',
          title: 'Twój brief jest niepełny - uzupełnij podstawowe informacje',
          description: `Brief projektu "${order.packageName}" jest bardzo niekompletny (${completeness}%). Uzupełnij cel projektu, grupę docelową i kluczowe komunikaty, abyśmy mogli zaprojektować odpowiedni film.`,
          ctaLabel: 'Uzupełnij brief',
          ctaTarget: {
            screen: 'order-details',
            tab: 'brief',
            orderId: order.id,
          },
          priority: 'HIGH',
          createdAt: order.brief.lastEditedAt || order.createdAt,
          icon: '📝',
        });
      } else if (completeness < 70) {
        // BRIEF_WEAK - recommended to improve
        actionItems.push({
          id: `action-brief-weak-${order.id}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          orderName: order.packageName,
          type: 'BRIEF_WEAK',
          title: 'Dopracuj brief dla lepszego efektu',
          description: `Brief projektu "${order.packageName}" zawiera podstawy (${completeness}%), ale warto dodać więcej szczegółów o stylu wizualnym i kanałach dystrybucji dla lepszego dopasowania.`,
          ctaLabel: 'Uzupełnij brief',
          ctaTarget: {
            screen: 'order-details',
            tab: 'brief',
            orderId: order.id,
          },
          priority: 'MEDIUM',
          createdAt: order.brief.lastEditedAt || order.createdAt,
          icon: '✏️',
        });
      }
    } else {
      // No brief at all
      actionItems.push({
        id: `action-no-brief-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'BRIEF_MISSING',
        title: 'Brak briefu projektu',
        description: `Projekt "${order.packageName}" nie ma briefu. Dodaj brief, aby zespół wiedział, co dokładnie ma zrealizować.`,
        ctaLabel: 'Dodaj brief',
        ctaTarget: {
          screen: 'order-details',
          tab: 'brief',
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: order.createdAt,
        icon: '📋',
      });
    }

    // 3) EXTRA_COSTS_APPROVAL
    const pendingFees = order.financials.additionalFees.filter(
      (f) => f.status === 'PENDING_APPROVAL'
    );
    if (pendingFees.length > 0) {
      const totalPending = pendingFees.reduce((sum, f) => sum + f.amount, 0);
      actionItems.push({
        id: `action-extra-costs-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'EXTRA_COSTS_APPROVAL',
        title: 'Sprawdź i zatwierdź dodatkowe koszty',
        description: `W projekcie "${order.packageName}" pojawiły się dodatkowe koszty (${totalPending} PLN). Sprawdź szczegóły i zdecyduj, czy je akceptujesz.`,
        ctaLabel: 'Zobacz i zdecyduj',
        ctaTarget: {
          screen: 'order-details',
          tab: 'financials',
          anchor: 'additional-fees',
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: pendingFees[0].createdAt,
        icon: '💰',
      });
    }

    // 4) DATE_CONFIRMATION
    const dateConfirmationTasks = order.tasks.filter(
      (t) => t.status === 'waiting_for_client' && t.type.includes('confirmation')
    );
    if (dateConfirmationTasks.length > 0) {
      actionItems.push({
        id: `action-date-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'DATE_CONFIRMATION',
        title: 'Potwierdź kluczowy termin w projekcie',
        description: `Producent zaproponował termin dla "${dateConfirmationTasks[0].name}". Potwierdź datę lub zaproponuj inną.`,
        ctaLabel: 'Potwierdź termin',
        ctaTarget: {
          screen: 'order-details',
          tab: 'timeline',
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: dateConfirmationTasks[0].updatedAt,
        dueDate: dateConfirmationTasks[0].expectedStartDate,
        icon: '📅',
      });
    }

    // 5) CONSULTATION_SCHEDULE
    if (order.consultation && order.consultation.status === 'DRAFT') {
      actionItems.push({
        id: `action-consultation-schedule-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'CONSULTATION_SCHEDULE',
        title: 'Wybierz termin konsultacji briefu',
        description: `Poprosiłeś o konsultację briefu dla projektu "${order.packageName}". Wybierz dogodny termin spotkania z producentem.`,
        ctaLabel: 'Umów konsultację briefu',
        ctaTarget: {
          screen: 'consultation',
          orderId: order.id,
        },
        priority: 'MEDIUM',
        createdAt: order.consultation.createdAt,
        icon: '🎯',
      });
    }

    // 5B) CONSULTATION_BRIEF_INCOMPLETE - NEW: Show if consultation is scheduled but brief is still incomplete
    if (
      order.consultation &&
      order.consultation.status === 'SCHEDULED' &&
      order.consultation.paymentStatus === 'PAID' &&
      order.brief &&
      order.brief.completenessScore &&
      order.brief.completenessScore < 70
    ) {
      actionItems.push({
        id: `action-consultation-scheduled-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'CONSULTATION_SCHEDULE',
        title: '📅 Konsultacja briefu zaplanowana',
        description: `Masz umówioną konsultację briefu na ${new Date(order.consultation.scheduledStart).toLocaleDateString('pl-PL', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit',
        })}. Możesz już teraz częściowo uzupełnić brief samodzielnie, aby konsultacja była jeszcze bardziej efektywna.`,
        ctaLabel: 'Zobacz szczegóły konsultacji',
        ctaTarget: {
          screen: 'order-details',
          tab: 'brief',
          orderId: order.id,
        },
        priority: 'LOW',
        createdAt: order.consultation.createdAt,
        dueDate: order.consultation.scheduledStart,
        icon: '📅',
      });
    }

    // 6) CONSULTATION_PAYMENT_PENDING
    if (
      order.consultation &&
      order.consultation.status === 'TO_SCHEDULE' &&
      order.consultation.paymentStatus !== 'PAID'
    ) {
      actionItems.push({
        id: `action-consultation-payment-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'CONSULTATION_PAYMENT_PENDING',
        title: 'Opłać konsultację briefu',
        description: `Wybrałeś termin konsultacji briefu, ale nie opłaciłeś jeszcze usługi (${order.consultation.price} PLN). Dokończ płatność, aby potwierdzić rezerwację.`,
        ctaLabel: 'Przejdź do płatności',
        ctaTarget: {
          screen: 'consultation',
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: order.consultation.createdAt,
        icon: '💳',
      });
    }

    // 7) DELIVERABLE_REVIEW
    const reviewTasks = order.tasks.filter(
      (t) => t.status === 'waiting_for_client' && t.type.includes('review')
    );
    if (reviewTasks.length > 0) {
      actionItems.push({
        id: `action-review-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'DELIVERABLE_REVIEW',
        title: 'Oceń i zatwierdź materiał',
        description: `"${reviewTasks[0].name}" czeka na Twoją opinię. Zobacz materiał i daj feedback zespołowi.`,
        ctaLabel: 'Zobacz i oceń',
        ctaTarget: {
          screen: 'order-details',
          tab: 'tasks',
          anchor: reviewTasks[0].id,
          orderId: order.id,
        },
        priority: 'HIGH',
        createdAt: reviewTasks[0].updatedAt,
        icon: '🎬',
      });
    }

    // 8) FEEDBACK_NEEDED
    const feedbackTasks = order.tasks.filter(
      (t) => t.status === 'waiting_for_client' && !t.type.includes('review') && !t.type.includes('confirmation')
    );
    if (feedbackTasks.length > 0) {
      actionItems.push({
        id: `action-feedback-${order.id}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        orderName: order.packageName,
        type: 'FEEDBACK_NEEDED',
        title: 'Zespół czeka na Twoją odpowiedź',
        description: `Zadanie "${feedbackTasks[0].name}" wymaga Twojej decyzji lub informacji. Odpowiedz, aby projekt mógł ić dalej.`,
        ctaLabel: 'Zobacz szczegóły',
        ctaTarget: {
          screen: 'order-details',
          tab: 'tasks',
          anchor: feedbackTasks[0].id,
          orderId: order.id,
        },
        priority: 'MEDIUM',
        createdAt: feedbackTasks[0].updatedAt,
        icon: '💬',
      });
    }
  });

  // Sort by priority (HIGH → MEDIUM → LOW) and then by date
  actionItems.sort((a, b) => {
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  console.log(`📋 Generated ${actionItems.length} action items for client ${clientId}`);
  return actionItems;
}

/**
 * Mark action item as resolved
 */
export function resolveClientAction(actionId: string): boolean {
  // In production: store resolved actions in database
  // For now, we just return true
  console.log(`✅ Action item ${actionId} resolved`);
  return true;
}

// ============================================================================
// PRODUCTION MANAGER ASSIGNMENT
// ============================================================================

/**
 * Auto-assign production manager (opiekun produkcji) to a project
 * 
 * Algorithm:
 * 1. Find certified talents with PRODUCTION_MANAGER role who have capacity
 * 2. Sort by: lowest active projects, highest rating, closest location
 * 3. If no talents available, assign default admin
 * 4. If no default admin, mark as FAILED
 */
export function assignProductionManager(orderId: string): boolean {
  const order = orders.get(orderId);
  if (!order) {
    console.error(`❌ Order ${orderId} not found`);
    return false;
  }

  console.log(`🔍 Auto-assigning production manager to order ${order.orderNumber}...`);

  // Get all talents from mockData (in production: fetch from database)
  // For now, we'll create a simple mock implementation
  const availableTalents = getAvailableProductionManagers(order);

  if (availableTalents.length > 0) {
    // Sort by: 
    // 1. Lowest active projects
    // 2. Highest reliability score
    // 3. Closest location (if project has location)
    const sorted = availableTalents.sort((a, b) => {
      // Primary: Active projects (fewer is better)
      const projectsDiff = (a.currentActiveManagedProjects || 0) - (b.currentActiveManagedProjects || 0);
      if (projectsDiff !== 0) return projectsDiff;

      // Secondary: Reliability score (higher is better)
      const scoreDiff = (b.reliabilityScore || 0) - (a.reliabilityScore || 0);
      if (scoreDiff !== 0) return scoreDiff;

      // Tertiary: Rating (higher is better)
      return (b.rating || 0) - (a.rating || 0);
    });

    const selectedTalent = sorted[0];

    // Assign talent as production manager (PENDING_ACCEPTANCE)
    const now = new Date();
    const sentAt = now.toISOString();
    const timezone = 'Europe/Warsaw'; // TODO: Get from talent profile
    
    // Calculate SLA deadline (using simple logic for now)
    const deadline = new Date(now);
    const hour = deadline.getHours();
    if (hour >= 9 && hour < 21) {
      // Daytime: +2 hours
      deadline.setHours(deadline.getHours() + 2);
    } else {
      // Overnight: next day 09:00
      deadline.setDate(deadline.getDate() + 1);
      deadline.setHours(9, 0, 0, 0);
    }
    
    order.productionManagerId = selectedTalent.userId;
    order.productionManagerType = 'TALENT';
    order.productionManagerName = selectedTalent.name;
    order.productionManagerAvatar = selectedTalent.avatar;
    order.productionManagerRole = 'Kierownik produkcji';
    order.productionManagerEmail = selectedTalent.email;
    order.productionManagerPhone = selectedTalent.phone;
    order.productionManagerAssignedAt = sentAt;
    order.productionManagerAssignmentStatus = 'PENDING_ACCEPTANCE'; // Requires acceptance!
    order.productionManagerScore = selectedTalent.productionManagerScore || selectedTalent.reliabilityScore || 0;
    
    // NEW: SLA tracking
    order.pmOfferSentAt = sentAt;
    order.pmOfferDeadline = deadline.toISOString();
    order.pmOfferTimezone = timezone;
    
    // NEW: Compensation (10% of project value)
    order.productionManagerCompensation = {
      type: 'PERCENTAGE',
      percentage: 10,
      estimatedTotal: order.totalPrice ? (order.totalPrice * 0.10) : 2000,
      currency: order.currency || 'PLN',
      description: 'Koordynacja zespołu, komunikacja z klientem, zarządzanie harmonogramem i jakością'
    };
    
    // NEW: Assignment history
    order.pmAssignmentHistory = [{
      talentId: selectedTalent.userId,
      talentName: selectedTalent.name,
      offeredAt: sentAt,
      decision: 'ACCEPTED', // Will be updated when PM responds
      slaDeadline: deadline.toISOString()
    }];

    // Update talent's active projects count (in production: update in database)
    // For now, just log
    console.log(`✅ Offered PM role to ${selectedTalent.name} for ${order.orderNumber} (deadline: ${deadline.toLocaleString('pl-PL')})`);

    // Log activity
    logActivity(
      order,
      'system',
      'System',
      'admin',
      'production_manager_offered',
      `${selectedTalent.name} został zaproponowany jako opiekun produkcji (czeka na akceptację)`
    );

    // Add chat message (visible only after PM accepts)
    // For now, don't add message until PM accepts
    // order.chatMessages.push({
    //   id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    //   projectId: orderId,
    //   senderId: 'system',
    //   senderName: 'System',
    //   senderType: 'SYSTEM',
    //   content: `👋 Witaj! ${selectedTalent.name} został przypisany jako Twój opiekun produkcji. To osoba odpowiedzialna za prowadzenie projektu od A do Z.`,
    //   timestamp: new Date().toISOString(),
    //   isRead: false,
    //   messageType: 'SYSTEM_INFO',
    //   visibility: ['CLIENT', 'ADMIN', 'TALENT'],
    // });

    orders.set(orderId, order);
    saveToStorage();

    return true;
  }

  // No talents available - try to assign default admin
  console.log(`⚠️ No production manager talents available, trying default admin...`);
  
  const defaultAdmin = getDefaultAdminProducer();
  
  if (defaultAdmin) {
    order.productionManagerId = defaultAdmin.id;
    order.productionManagerType = 'ADMIN';
    order.productionManagerName = defaultAdmin.name;
    order.productionManagerAvatar = defaultAdmin.profilePicture;
    order.productionManagerRole = 'Producent HITRO';
    order.productionManagerEmail = defaultAdmin.email;
    order.productionManagerPhone = defaultAdmin.phone;
    order.productionManagerAssignedAt = new Date().toISOString();
    order.productionManagerAssignmentStatus = 'ASSIGNED';

    console.log(`✅ Assigned default admin ${defaultAdmin.name} as production manager to ${order.orderNumber}`);

    // Log activity
    logActivity(
      order,
      'system',
      'System',
      'admin',
      'production_manager_assigned',
      `${defaultAdmin.name} (Admin HITRO) został przypisany jako opiekun produkcji`
    );

    // Add chat message
    order.chatMessages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      projectId: orderId,
      senderId: 'system',
      senderName: 'System',
      senderType: 'SYSTEM',
      content: `👋 Witaj! ${defaultAdmin.name} z zespołu HITRO został przypisany jako Twój opiekun produkcji.`,
      timestamp: new Date().toISOString(),
      isRead: false,
      messageType: 'SYSTEM_INFO',
      visibility: ['CLIENT', 'ADMIN', 'TALENT'],
    });

    orders.set(orderId, order);
    saveToStorage();

    return true;
  }

  // Failed to assign - mark as FAILED for manual intervention
  console.error(`❌ Failed to auto-assign production manager to ${order.orderNumber}`);
  
  order.productionManagerAssignmentStatus = 'FAILED';

  // Log activity
  logActivity(
    order,
    'system',
    'System',
    'admin',
    'production_manager_assignment_failed',
    `Nie udało się automatycznie przypisać opiekuna produkcji. Wymagana ręczna interwencja.`
  );

  // Add admin-only message
  order.chatMessages.push({
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    senderId: 'system',
    senderName: 'System',
    senderType: 'SYSTEM',
    content: `⚠️ ADMIN: Nie udało się automatycznie przypisać opiekuna produkcji. Prosimy o ręczne przypisanie.`,
    timestamp: new Date().toISOString(),
    isRead: false,
    messageType: 'SYSTEM_ALERT',
    visibility: ['ADMIN'],
  });

  orders.set(orderId, order);
  saveToStorage();

  return false;
}

/**
 * Get available production managers (talents with PRODUCTION_MANAGER role and capacity)
 */
function getAvailableProductionManagers(order: Order): any[] {
  console.log(`📋 Checking for available production managers...`);
  
  // Filter mockTalents based on:
  // - has role 'production_manager' in roles array
  // - isHitroCertified === true
  // - currentActiveManagedProjects < maxActiveManagedProjects
  // - available during project timeline
  
  return mockTalents.filter(talent => {
    // Check if talent has production_manager role
    const hasProductionManagerRole = talent.roles?.some(role => role.name === 'production_manager') || false;
    
    // Check if certified
    const isCertified = talent.isHitroCertified || false;
    
    // Check if has capacity
    const hasCapacity = (talent.currentActiveManagedProjects || 0) < (talent.maxActiveManagedProjects || 0);
    
    const isAvailable = hasProductionManagerRole && isCertified && hasCapacity;
    
    if (isAvailable) {
      console.log(`✅ ${talent.name} is available as PM (${talent.currentActiveManagedProjects}/${talent.maxActiveManagedProjects} projects)`);
    }
    
    return isAvailable;
  });
}

/**
 * Get default admin producer (fallback when no talents available)
 */
function getDefaultAdminProducer(): any | null {
  // In production: fetch default admin from database
  // For now, return a mock admin
  
  return {
    id: 'admin1',
    name: 'Admin Producent HITRO',
    profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AdminProducer',
    email: 'admin@hitro.app',
    phone: '+48 123 456 789',
  };
}

/**
 * Manually assign production manager (for admin panel)
 */
export function manuallyAssignProductionManager(
  orderId: string,
  managerId: string,
  managerType: 'TALENT' | 'ADMIN',
  managerName: string,
  managerAvatar?: string
): boolean {
  const order = orders.get(orderId);
  if (!order) return false;

  order.productionManagerId = managerId;
  order.productionManagerType = managerType;
  order.productionManagerName = managerName;
  order.productionManagerAvatar = managerAvatar;
  order.productionManagerRole = managerType === 'TALENT' ? 'Kierownik produkcji' : 'Producent HITRO';
  order.productionManagerAssignedAt = new Date().toISOString();
  order.productionManagerAssignmentStatus = 'ASSIGNED';

  // Log activity
  logActivity(
    order,
    'admin',
    'Admin',
    'admin',
    'production_manager_manually_assigned',
    `${managerName} został ręcznie przypisany jako opiekun produkcji`
  );

  // Add chat message
  order.chatMessages.push({
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    senderId: 'system',
    senderName: 'System',
    senderType: 'SYSTEM',
    content: `👋 ${managerName} został przypisany jako opiekun produkcji tego projektu.`,
    timestamp: new Date().toISOString(),
    isRead: false,
    messageType: 'SYSTEM_INFO',
    visibility: ['CLIENT', 'ADMIN', 'TALENT'],
  });

  orders.set(orderId, order);
  saveToStorage();

  console.log(`✅ Manually assigned ${managerName} as production manager to ${order.orderNumber}`);
  return true;
}

// ============================================================================
// STORAGE
// ============================================================================

function saveToStorage(): void {
  try {
    localStorage.setItem('hitro_orders', JSON.stringify(Array.from(orders.entries())));
  } catch (error) {
    console.error('Failed to save orders:', error);
  }
}

export function loadOrders(): void {
  try {
    const stored = localStorage.getItem('hitro_orders');
    if (stored) {
      const entries = JSON.parse(stored);
      entries.forEach(([id, order]: [string, Order]) => {
        orders.set(id, order);
      });
      
      // Update counter
      const maxNumber = Math.max(
        ...Array.from(orders.values()).map((o) => {
          const match = o.orderNumber.match(/HITRO-\d{4}-(\d+)/);
          return match ? parseInt(match[1]) : 0;
        })
      );
      orderCounter = maxNumber + 1;
      
      console.log(`✅ Loaded ${orders.size} orders`);
    }
  } catch (error) {
    console.error('Failed to load orders:', error);
  }
}

// Initialize
loadOrders();

export default {
  createOrder,
  generateTasksFromPackage,
  getOrder,
  getAllOrders,
  getOrdersByClient,
  getOrdersByTalent,
  updateOrder,
  addTask,
  updateTask,
  assignTaskToTalent,
  assignTalentToProject,
  removeTalentFromProject,
  addEvent,
  addAdditionalFee,
  addChatMessage,
  markBaseCompensationPaid,
  unlockStage3,
  updateProjectStatus,
  advanceProjectStage,
  scheduleConsultation,
  updateConsultation,
  cancelConsultation,
  getProducerAvailability,
  isSlotAvailable,
  generateConsultationICS,
  processConsultationPayment,
  generateMeetingLink,
  getClientActionItems,
  resolveClientAction,
  assignProductionManager,
  manuallyAssignProductionManager,
};