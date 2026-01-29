/**
 * HITRO Task Generation Utilities
 * 
 * Generates ORDER_TASKS from PACKAGES using TASK_TEMPLATES.
 * This is the core logic that transforms packages into concrete work.
 */

import { OrderTaskExtended, OrderTab, TabType } from '../types/taskLibrary';
import { getPackageTasks } from '../data/packageTasks';
import { getTaskTemplateById } from '../data/taskTemplates';

// ============================================
// CORE: GENERATE TASKS FROM PACKAGE
// ============================================

export type GenerateTasksOptions = {
  orderId: string;
  packageId: string;
  clientId: string;
  startDate?: Date;
  autoAssign?: boolean; // Auto-assign talents based on roles
};

export type GeneratedTasksResult = {
  tasks: OrderTaskExtended[];
  tabs: OrderTab[];
  estimatedDuration: number; // Total days
  warnings: string[]; // Any issues during generation
};

/**
 * Main function: Generate all tasks for an order from its package
 */
export function generateTasksFromPackage(
  options: GenerateTasksOptions
): GeneratedTasksResult {
  const { orderId, packageId, clientId, startDate = new Date() } = options;
  
  const warnings: string[] = [];
  const tasks: OrderTaskExtended[] = [];
  const tabsMap = new Map<TabType, OrderTab>();
  
  // Get package task configuration
  const packageTasks = getPackageTasks(packageId);
  
  if (packageTasks.length === 0) {
    warnings.push(`No tasks configured for package ${packageId}`);
    return { tasks: [], tabs: [], estimatedDuration: 0, warnings };
  }
  
  // Sort by orderIndex to maintain sequence
  const sortedPackageTasks = [...packageTasks].sort((a, b) => a.orderIndex - b.orderIndex);
  
  let currentDate = new Date(startDate);
  let totalDurationDays = 0;
  
  // Generate tasks
  for (const packageTask of sortedPackageTasks) {
    const template = getTaskTemplateById(packageTask.taskTemplateId);
    
    if (!template) {
      warnings.push(`Template ${packageTask.taskTemplateId} not found`);
      continue;
    }
    
    // Create tab if not exists
    if (!tabsMap.has(template.defaultTabType)) {
      const tab = createOrderTab(orderId, template.defaultTabType, tabsMap.size);
      tabsMap.set(template.defaultTabType, tab);
    }
    
    const tab = tabsMap.get(template.defaultTabType)!;
    
    // Generate task(s) - quantity might be > 1
    for (let i = 0; i < packageTask.quantity; i++) {
      const task = createOrderTask({
        orderId,
        packageTask,
        template,
        tab,
        sequenceIndex: i,
        startDate: currentDate,
        createdBy: clientId,
      });
      
      tasks.push(task);
      
      // Move current date forward
      const duration = packageTask.customDurationDays || template.defaultDurationDays;
      currentDate = addDays(currentDate, duration);
      totalDurationDays += duration;
    }
  }
  
  // Update tab task counts
  const tabs = Array.from(tabsMap.values()).map(tab => ({
    ...tab,
    taskCount: tasks.filter(t => t.tabId === tab.id).length,
    completedCount: 0,
  }));
  
  return {
    tasks,
    tabs,
    estimatedDuration: totalDurationDays,
    warnings,
  };
}

// 🎯 NEW: Simplified version for OrderWizard backward compatibility
/**
 * Generate tasks from package default tasks (legacy support)
 * This is a simplified version that works with the old Package.defaultTasks structure
 */
export function generateTasksFromPackageDefaults(
  packageDefaultTasks: any[],
  orderDate: string,
  timeSlot: 'morning' | 'afternoon' | 'evening',
  locationId: string,
  orderId?: string,
  productionManagerId?: string,
  productionManagerName?: string
): any[] {
  const _orderId = orderId || `o${Date.now()}`;
  
  return packageDefaultTasks.map((packageTask, index) => {
    const startDate = new Date(orderDate);
    // Simple scheduling: add days based on task index
    startDate.setDate(startDate.getDate() + Math.floor(index * 0.5));
    const startHour = timeSlot === 'morning' ? 9 : timeSlot === 'afternoon' ? 14 : 18;
    startDate.setHours(startHour, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + packageTask.durationEstimateHours);

    // Assign owner based on task type
    let ownerTalentId = null;
    let ownerTalentName = null;
    const isCriticalTask = packageTask.type === 'shoot' || packageTask.type === 'edit' || packageTask.type === 'preproduction';
    
    // 🎯 CRITICAL TASKS: Assign Production Manager as owner
    if (isCriticalTask && productionManagerId && productionManagerName) {
      ownerTalentId = productionManagerId;
      ownerTalentName = productionManagerName;
    } else {
      // Fallback to mock talents for non-critical or when no PM assigned
      if (packageTask.type === 'shoot' || packageTask.type === 'preproduction') {
        ownerTalentId = 'talent-1';
        ownerTalentName = 'Kamil Tarnowski';
      } else if (packageTask.type === 'edit' || packageTask.type === 'color') {
        ownerTalentId = 'talent-2';
        ownerTalentName = 'Anna Kowalska';
      } else if (packageTask.type === 'sound') {
        ownerTalentId = 'talent-3';
        ownerTalentName = 'Jan Nowak';
      }
    }

    const orderTask = {
      id: `task_${_orderId}_${index + 1}`,
      orderId: _orderId,
      name: packageTask.name,
      type: packageTask.type === 'delivery' ? 'export' : packageTask.type,
      executionModuleType: 'STANDARD', // Default module type
      durationEstimate: packageTask.durationEstimateHours,
      buffer: packageTask.durationEstimateHours * 0.2, // 20% buffer
      scheduledStart: startDate.toISOString(),
      scheduledEnd: endDate.toISOString(),
      expectedStartDate: startDate.toISOString(),
      expectedEndDate: endDate.toISOString(),
      taskType: packageTask.type === 'shoot' ? 'ON_SITE' : 'REMOTE',
      locationId: packageTask.type === 'shoot' ? locationId : undefined,
      dependencies: index > 0 ? [`task_${_orderId}_${index}`] : [],
      status: 'PLANNED',
      priority: packageTask.priority || 'medium',
      requiredRoles: [packageTask.roleNeeded, ...(packageTask.additionalRoles || [])],
      assignments: [],
      internalCost: packageTask.baseInternalCost,
      ownerType: ownerTalentId ? 'TALENT' : 'INTERNAL',
      ownerTalentId,
      ownerTalentName,
      taskOwnerType: 'INTERNAL',
      criticalForTimeline: packageTask.type === 'shoot' || packageTask.type === 'edit',
    };

    return orderTask;
  });
}

// ============================================
// HELPERS: CREATE ORDER TASK
// ============================================

type CreateOrderTaskOptions = {
  orderId: string;
  packageTask: any;
  template: any;
  tab: OrderTab;
  sequenceIndex: number;
  startDate: Date;
  createdBy: string;
};

function createOrderTask(options: CreateOrderTaskOptions): OrderTaskExtended {
  const { orderId, packageTask, template, tab, sequenceIndex, startDate, createdBy } = options;
  
  // Generate unique task ID
  const taskId = `task_${orderId}_${packageTask.id}_${sequenceIndex}`;
  
  // Task name (with sequence number if quantity > 1)
  const baseName = packageTask.customName || template.name;
  const taskName = packageTask.quantity > 1 
    ? `${baseName} #${sequenceIndex + 1}`
    : baseName;
  
  // Duration
  const durationDays = packageTask.customDurationDays || template.defaultDurationDays;
  
  // Dates
  const scheduledStart = startDate.toISOString();
  const scheduledEnd = addDays(startDate, durationDays).toISOString();
  
  // Create task
  const task: OrderTaskExtended = {
    id: taskId,
    orderId,
    
    // Source tracking
    taskTemplateId: template.id,
    packageTaskId: packageTask.id,
    source: 'package',
    
    // Tab assignment
    tabId: tab.id,
    tabType: tab.type,
    
    // Task details
    name: taskName,
    description: template.description,
    category: template.category,
    
    // Status & assignment
    status: 'todo',
    assigneeRole: packageTask.customAssigneeRole || template.defaultAssigneeRole,
    
    // Timeline
    scheduledStart,
    scheduledEnd,
    durationEstimate: durationDays,
    
    // Visibility
    isClientVisible: template.isClientVisible,
    requiresClientApproval: template.requiresClientApproval,
    
    // Priority
    priority: template.tags?.includes('critical') ? 'urgent' : 'medium',
    tags: template.tags,
    
    // Notes
    notesInternal: template.notesInternal,
    
    // Audit
    createdAt: new Date().toISOString(),
    createdBy,
  };
  
  return task;
}

// ============================================
// HELPERS: CREATE ORDER TAB
// ============================================

function createOrderTab(orderId: string, type: TabType, orderIndex: number): OrderTab {
  const tabNames: Record<TabType, string> = {
    overview: 'Overview',
    screenplay: 'Screenplay [Manager]',
    shotlist: 'Shot List',
    actors: 'Actors & Cast',
    gear: 'Gear',
    crew: 'Talents & Crew',
    production_design: 'Production Design',
    costumes: 'Costumes',
    locations: 'Locations',
    contracts: 'Contracts & Legal',
    editing: 'Edit & Post',
    sound: 'Sound',
    delivery: 'Delivery',
    financials: 'Financials',
    analytics: 'Analytics',
  };
  
  return {
    id: `tab_${orderId}_${type}`,
    orderId,
    type,
    name: tabNames[type] || type,
    orderIndex,
    isVisible: true,
    createdAt: new Date().toISOString(),
  };
}

// ============================================
// MANUAL TASK CREATION
// ============================================

export type CreateManualTaskOptions = {
  orderId: string;
  templateId?: string; // If from library
  customName?: string; // If custom
  tabType: TabType;
  createdBy: string;
  assigneeRole?: string;
  durationDays?: number;
  isClientVisible?: boolean;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
};

/**
 * Create a manual task (added after order creation)
 */
export function createManualTask(options: CreateManualTaskOptions): OrderTaskExtended {
  const { orderId, templateId, customName, tabType, createdBy } = options;
  
  let template: any = null;
  let source: OrderTaskExtended['source'] = 'manual_custom';
  
  if (templateId) {
    template = getTaskTemplateById(templateId);
    if (template) {
      source = 'manual_from_template';
    }
  }
  
  // Generate ID
  const timestamp = Date.now();
  const taskId = `task_${orderId}_manual_${timestamp}`;
  const tabId = `tab_${orderId}_${tabType}`;
  
  // Task name
  const taskName = customName || template?.name || 'Custom Task';
  
  // Task properties (from template or defaults)
  const durationDays = options.durationDays || template?.defaultDurationDays || 1;
  const isClientVisible = options.isClientVisible ?? template?.isClientVisible ?? true;
  const priority = options.priority || 'medium';
  const category = template?.category || 'other';
  
  const task: OrderTaskExtended = {
    id: taskId,
    orderId,
    
    // Source
    taskTemplateId: templateId,
    source,
    
    // Tab
    tabId,
    tabType,
    
    // Details
    name: taskName,
    description: template?.description,
    category,
    
    // Status
    status: 'todo',
    assigneeRole: options.assigneeRole || template?.defaultAssigneeRole,
    
    // Timeline
    scheduledStart: new Date().toISOString(), // 🎯 NEW: Start now by default
    scheduledEnd: addDays(new Date(), durationDays).toISOString(), // 🎯 NEW: End after duration
    durationEstimate: durationDays,
    
    // Visibility
    isClientVisible,
    requiresClientApproval: template?.requiresClientApproval || false,
    
    // Priority
    priority,
    tags: template?.tags,
    
    // Notes
    notesInternal: options.notes || template?.notesInternal,
    
    // Audit
    createdAt: new Date().toISOString(),
    createdBy,
  };
  
  return task;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Calculate task dependencies based on typical workflows
 */
export function calculateTaskDependencies(tasks: OrderTaskExtended[]): OrderTaskExtended[] {
  const tasksWithDeps = tasks.map(task => {
    const template = task.taskTemplateId ? getTaskTemplateById(task.taskTemplateId) : null;
    
    if (!template?.typicalDependencies) {
      return task;
    }
    
    // Find actual tasks that match the typical dependencies
    const dependsOn = tasks
      .filter(t => 
        t.taskTemplateId && 
        template.typicalDependencies?.includes(t.taskTemplateId)
      )
      .map(t => t.id);
    
    return {
      ...task,
      dependsOn: dependsOn.length > 0 ? dependsOn : undefined,
    };
  });
  
  return tasksWithDeps;
}

/**
 * Get tabs that should be visible for an order
 */
export function getVisibleTabs(tasks: OrderTaskExtended[]): TabType[] {
  const tabTypes = new Set<TabType>();
  
  tasks.forEach(task => {
    tabTypes.add(task.tabType);
  });
  
  return Array.from(tabTypes);
}

/**
 * Group tasks by tab
 */
export function groupTasksByTab(tasks: OrderTaskExtended[]): Map<TabType, OrderTaskExtended[]> {
  const grouped = new Map<TabType, OrderTaskExtended[]>();
  
  tasks.forEach(task => {
    const existing = grouped.get(task.tabType) || [];
    grouped.set(task.tabType, [...existing, task]);
  });
  
  return grouped;
}