/**
 * HITRO Authorization & Access Control Utilities
 * 
 * Centralized authorization logic for RBAC (Role-Based Access Control)
 * and tenant isolation.
 * 
 * SECURITY PRINCIPLES:
 * 1. Default DENY - explicit allow only
 * 2. Tenant isolation - no cross-tenant access except for admins
 * 3. Minimal privilege - users see only what they need
 * 4. Audit all access attempts
 */

import { User, Order, OrderTask, ChatMessage } from '../App';

// ============================================
// CORE AUTHORIZATION FUNCTIONS
// ============================================

/**
 * Check if user can access an order
 */
export function canAccessOrder(user: User, order: Order): boolean {
  // Admin can see all
  if (user.type === 'admin') return true;
  
  // Client can see their own orders
  if (user.type === 'client' && order.clientId === user.id) return true;
  
  // Production Manager can see their managed projects
  if (user.type === 'talent' && order.productionManagerId === user.id) return true;
  
  // Talent can see orders they're assigned to
  if (user.type === 'talent' && order.tasks) {
    const isAssigned = order.tasks.some(
      task => task.ownerTalentId === user.id || 
              task.supportingTalentIds?.includes(user.id)
    );
    if (isAssigned) return true;
  }
  
  // Legacy: check assignedTalentId
  if (user.type === 'talent' && order.assignedTalentId === user.id) return true;
  
  return false;
}

/**
 * Check if user can view order details (alias for canAccessOrder)
 * Used in OrderDetailView for authorization check
 */
export function canViewOrderDetails(user: User, order: Order): boolean {
  return canAccessOrder(user, order);
}

/**
 * Check if user can modify an order
 */
export function canModifyOrder(user: User, order: Order): boolean {
  // Only admin can modify orders (for now)
  // TODO: Allow client to modify pending orders
  if (user.type === 'admin') return true;
  
  if (user.type === 'client' && order.clientId === user.id && order.status === 'pending') {
    return true;
  }
  
  return false;
}

/**
 * Check if user can access a specific task
 */
export function canAccessTask(user: User, task: OrderTask, order: Order): boolean {
  // First check if user can access the order
  if (!canAccessOrder(user, order)) return false;
  
  // Admin sees all
  if (user.type === 'admin') return true;
  
  // Client sees all tasks in their order
  if (user.type === 'client' && order.clientId === user.id) return true;
  
  // Talent sees only their assigned tasks
  if (user.type === 'talent') {
    return task.ownerTalentId === user.id || 
           task.supportingTalentIds?.includes(user.id) ||
           false;
  }
  
  return false;
}

/**
 * Check if user can modify a task
 */
export function canModifyTask(user: User, task: OrderTask, order: Order): boolean {
  // Admin can modify all
  if (user.type === 'admin') return true;
  
  // Talent can update status/progress on their own tasks
  if (user.type === 'talent' && task.ownerTalentId === user.id) return true;
  
  return false;
}

/**
 * Check if user can access chat for an order
 */
export function canAccessChat(user: User, orderId: string, orders: Order[]): boolean {
  const order = orders.find(o => o.id === orderId);
  if (!order) return false;
  
  return canAccessOrder(user, order);
}

/**
 * Check if user can send chat messages in an order
 */
export function canSendChatMessage(user: User, orderId: string, orders: Order[]): boolean {
  // Same as canAccessChat for now
  return canAccessChat(user, orderId, orders);
}

/**
 * Check if user can view financial data
 */
export function canViewFinancials(user: User, order: Order): boolean {
  // Only admin can see financials (margins, costs, etc.)
  if (user.type === 'admin') return true;
  
  // Client can see their final price only
  // Implemented in data minimization - client gets sanitized financial view
  
  return false;
}

/**
 * Check if user can view sensitive user data (phone, address)
 */
export function canViewSensitiveUserData(viewer: User, targetUser: User): boolean {
  // Admin can see all
  if (viewer.type === 'admin') return true;
  
  // Users can see their own data
  if (viewer.id === targetUser.id) return true;
  
  // Otherwise, NO ACCESS to sensitive data
  return false;
}

/**
 * Check if user can export data
 */
export function canExportData(user: User): boolean {
  // Only admin can export
  // TODO: Allow users to export their own data (GDPR)
  if (user.type === 'admin') return true;
  
  return false;
}

/**
 * Check if user can access audit logs
 */
export function canViewAuditLogs(user: User): boolean {
  // Only admin can view audit logs
  return user.type === 'admin';
}

// ============================================
// TENANT ISOLATION
// ============================================

/**
 * Filter orders by tenant - ensures no cross-tenant leakage
 */
export function filterOrdersByTenant(orders: Order[], user: User): Order[] {
  // Admin can see all tenants (with explicit flag)
  if (user.type === 'admin') {
    // TODO: Add explicit "view all tenants" flag
    return orders;
  }
  
  // Get user's tenant ID
  const userTenantId = user.tenantId || user.id; // Fallback to user ID if no tenant
  
  // Filter to only this tenant's orders
  return orders.filter(order => {
    // Check tenant isolation
    const orderTenantId = order.tenantId || order.clientId; // Fallback for legacy
    
    if (orderTenantId !== userTenantId) return false;
    
    // Additional role-specific checks
    return canAccessOrder(user, order);
  });
}

/**
 * Check if operation is cross-tenant (security alert!)
 */
export function isCrossTenantAccess(user: User, resourceTenantId: string): boolean {
  if (user.type === 'admin') return false; // Admins are allowed
  
  const userTenantId = user.tenantId || user.id;
  return userTenantId !== resourceTenantId;
}

// ============================================
// PERMISSION HELPERS
// ============================================

export type Permission = 
  | 'VIEW_ORDER'
  | 'MODIFY_ORDER'
  | 'VIEW_TASK'
  | 'MODIFY_TASK'
  | 'VIEW_FINANCIALS'
  | 'MODIFY_FINANCIALS'
  | 'VIEW_CHAT'
  | 'SEND_CHAT'
  | 'VIEW_AUDIT_LOGS'
  | 'EXPORT_DATA'
  | 'MANAGE_USERS'
  | 'VIEW_ALL_TENANTS';

/**
 * Check if user has a specific permission
 */
export function hasPermission(user: User, permission: Permission, context?: any): boolean {
  const permissionMap: Record<Permission, (u: User, ctx?: any) => boolean> = {
    VIEW_ORDER: (u, ctx) => ctx?.order ? canAccessOrder(u, ctx.order) : false,
    MODIFY_ORDER: (u, ctx) => ctx?.order ? canModifyOrder(u, ctx.order) : false,
    VIEW_TASK: (u, ctx) => ctx?.task && ctx?.order ? canAccessTask(u, ctx.task, ctx.order) : false,
    MODIFY_TASK: (u, ctx) => ctx?.task && ctx?.order ? canModifyTask(u, ctx.task, ctx.order) : false,
    VIEW_FINANCIALS: (u, ctx) => ctx?.order ? canViewFinancials(u, ctx.order) : false,
    MODIFY_FINANCIALS: (u) => u.type === 'admin',
    VIEW_CHAT: (u, ctx) => ctx?.orderId && ctx?.orders ? canAccessChat(u, ctx.orderId, ctx.orders) : false,
    SEND_CHAT: (u, ctx) => ctx?.orderId && ctx?.orders ? canSendChatMessage(u, ctx.orderId, ctx.orders) : false,
    VIEW_AUDIT_LOGS: (u) => canViewAuditLogs(u),
    EXPORT_DATA: (u) => canExportData(u),
    MANAGE_USERS: (u) => u.type === 'admin',
    VIEW_ALL_TENANTS: (u) => u.type === 'admin',
  };
  
  const checkFn = permissionMap[permission];
  return checkFn ? checkFn(user, context) : false;
}

// ============================================
// ACCESS LOGGING (for audit trail)
// ============================================

/**
 * Log an access attempt (for audit trail)
 * In production, this would write to audit log
 */
export function logAccessAttempt(params: {
  user: User;
  action: string;
  resource: string;
  resourceId: string;
  allowed: boolean;
  reason?: string;
}): void {
  // TODO: Implement actual audit logging
  if (!params.allowed) {
    console.warn('[SECURITY] Access denied:', {
      userId: params.user.id,
      userRole: params.user.type,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      reason: params.reason || 'Insufficient permissions',
    });
  }
}

// ============================================
// EXAMPLE USAGE
// ============================================

/**
 * Example: Safe order access with logging
 */
export function safeAccessOrder(user: User, order: Order): boolean {
  const allowed = canAccessOrder(user, order);
  
  logAccessAttempt({
    user,
    action: 'VIEW',
    resource: 'ORDER',
    resourceId: order.id,
    allowed,
    reason: allowed ? undefined : 'User not authorized for this order',
  });
  
  return allowed;
}