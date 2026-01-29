/**
 * HITRO Task Library System
 * 
 * Three-layer architecture:
 * 1. TASK_TEMPLATES - Global library of reusable tasks
 * 2. PACKAGE_TASKS - Which templates are in which packages
 * 3. ORDER_TASKS - Concrete tasks in specific orders
 */

// ============================================
// 1. TASK TEMPLATES (Library Level)
// ============================================

export type TaskCategory = 
  | 'screenplay'
  | 'production'
  | 'shooting'
  | 'acting'
  | 'editing'
  | 'sound'
  | 'color'
  | 'delivery'
  | 'review'
  | 'revision'
  | 'other';

export type TabType = 
  | 'overview'
  | 'screenplay'
  | 'shotlist'
  | 'actors'
  | 'gear'
  | 'crew'
  | 'production_design'
  | 'costumes'
  | 'locations'
  | 'contracts'
  | 'editing'
  | 'sound'
  | 'delivery'
  | 'financials'
  | 'analytics';

export type TaskTemplate = {
  id: string; // e.g., "screenplay_draft_v1"
  name: string; // e.g., "Screenplay - Draft v1"
  description?: string; // Internal notes about this task
  
  // Categorization
  category: TaskCategory;
  defaultTabType: TabType; // Where this task appears in UI
  
  // Defaults (can be overridden in package or order)
  defaultDurationDays: number; // e.g., 3
  defaultAssigneeRole?: string; // e.g., "copywriter", "director", "editor"
  
  // Visibility & permissions
  isClientVisible: boolean; // Can client see this task?
  requiresClientApproval: boolean; // Does client need to approve?
  
  // Metadata
  tags?: string[]; // e.g., ["critical", "creative", "technical"]
  estimatedHours?: number; // Internal planning
  notesInternal?: string; // Notes for team
  
  // Dependencies (optional)
  typicalDependencies?: string[]; // IDs of tasks that usually come before
  
  createdAt?: string;
  updatedAt?: string;
};

// ============================================
// 2. PACKAGE TASKS (Package Level)
// ============================================

export type PackageTask = {
  id: string;
  packageId: string; // Which package this belongs to
  taskTemplateId: string; // Reference to TASK_TEMPLATES
  
  // Configuration
  isRequired: boolean; // Is this task mandatory in package?
  isOptional: boolean; // Can client opt-out?
  orderIndex: number; // Position in workflow (0, 1, 2...)
  quantity: number; // How many times (e.g., 2x revisions)
  
  // Overrides (if different from template defaults)
  customName?: string; // Override template name
  customDurationDays?: number; // Override duration
  customAssigneeRole?: string; // Override role
  
  // Pricing (optional - for itemized packages)
  priceOverride?: number; // If this task has special price
  
  notes?: string; // Package-specific notes about this task
};

// ============================================
// 3. ORDER TASKS (Order Level)
// ============================================

export type OrderTaskSource = 
  | 'package' // Generated from package
  | 'manual_from_template' // Added manually from library
  | 'manual_custom'; // Created from scratch

export type OrderTaskStatus = 
  | 'todo'
  | 'in_progress'
  | 'blocked'
  | 'review'
  | 'done'
  | 'cancelled';

// Note: We already have OrderTask type in App.tsx
// This extends it with task library concepts
export type OrderTaskExtended = {
  id: string;
  orderId: string;
  
  // Source tracking
  taskTemplateId?: string; // null if manual_custom
  packageTaskId?: string; // null if added manually
  source: OrderTaskSource;
  
  // Tab assignment (crucial!)
  tabId?: string; // Which tab this appears in
  tabType: TabType; // Type of tab (for filtering)
  
  // Task details
  name: string;
  description?: string;
  category: TaskCategory;
  
  // Status & assignment
  status: OrderTaskStatus;
  assigneeUserId?: string;
  assigneeName?: string;
  assigneeRole?: string;
  
  // Timeline
  scheduledStart?: string;
  scheduledEnd?: string;
  dueDate?: string;
  completedAt?: string;
  durationEstimate: number; // days
  
  // Visibility & approval
  isClientVisible: boolean;
  requiresClientApproval: boolean;
  clientApprovedAt?: string;
  clientApprovedBy?: string;
  
  // Dependencies
  dependsOn?: string[]; // IDs of other tasks
  blockedBy?: string[]; // Currently blocked by these tasks
  
  // Metadata
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags?: string[];
  notesInternal?: string;
  notesClient?: string;
  
  // Audit
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  updatedBy?: string;
};

// ============================================
// 4. ORDER TABS (UI Grouping)
// ============================================

export type OrderTab = {
  id: string;
  orderId: string;
  type: TabType;
  name: string; // Display name, e.g., "Screenplay [Manager]"
  
  // Metadata
  orderIndex: number; // Position in tab bar
  isVisible: boolean; // Can be hidden if no tasks
  
  // Stats (computed)
  taskCount?: number;
  completedCount?: number;
  
  createdAt?: string;
};

// ============================================
// HELPER TYPES
// ============================================

export type TaskTemplateCategory = {
  id: TaskCategory;
  name: string;
  icon: string;
  color: string;
};

export type TaskLibraryStats = {
  totalTemplates: number;
  byCategory: Record<TaskCategory, number>;
  mostUsedTemplates: Array<{
    templateId: string;
    usageCount: number;
  }>;
};

export type PackageTaskConfiguration = {
  packageId: string;
  packageName: string;
  tasks: PackageTask[];
  totalTasks: number;
  estimatedDuration: number; // Total days
};
