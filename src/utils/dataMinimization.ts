/**
 * HITRO Data Minimization Utilities
 * 
 * Functions to sanitize/filter data based on user role and permissions.
 * Implements "principle of least privilege" - users see ONLY what they need.
 * 
 * SECURITY PRINCIPLE: Data minimization
 * - Client sees: final price, talent names/roles, public info only
 * - Talent sees: client work info, production location, NOT personal/financial data
 * - Admin sees: everything (but marked clearly in UI)
 */

import { User, Order, OrderTask, TalentProfile } from '../App';

// ============================================
// ORDER SANITIZATION
// ============================================

/**
 * Main entry point: Sanitize order based on user role
 */
export function sanitizeOrderForRole(order: Order, role: 'client' | 'talent' | 'admin'): Order {
  if (role === 'admin') {
    // Admin sees everything
    return order;
  }
  
  if (role === 'client') {
    return sanitizeOrderForClient(order, order.clientId);
  }
  
  if (role === 'talent') {
    // For talent, we need the talent ID - assuming it's from assignments
    // This is a simplified version - in production you'd pass talentId separately
    const talentId = order.assignedTalentId || 
                     order.tasks?.[0]?.ownerTalentId || '';
    return sanitizeOrderForTalent(order, talentId);
  }
  
  return order;
}

/**
 * Sanitize order for CLIENT view
 * Removes: internal costs, margins, talent rates, detailed financials
 */
export function sanitizeOrderForClient(order: Order, clientId: string): Order {
  // Verify this client owns the order
  if (order.clientId !== clientId) {
    throw new Error('Client can only access their own orders');
  }
  
  return {
    ...order,
    // Remove financial internals
    currentCost: undefined,
    marginPercent: undefined,
    totalBudget: undefined,
    adminNotes: undefined,
    
    // Sanitize tasks
    tasks: order.tasks?.map(task => sanitizeTaskForClient(task)),
  };
}

/**
 * Sanitize order for TALENT view
 * Removes: client personal data, margins, other talents' rates
 * Shows: work contact info, production location, project details
 */
export function sanitizeOrderForTalent(order: Order, talentId: string): Order {
  // Verify talent is assigned to this order
  const isAssigned = order.tasks?.some(
    task => task.ownerTalentId === talentId || 
            task.supportingTalentIds?.includes(talentId)
  ) || order.assignedTalentId === talentId;
  
  if (!isAssigned) {
    throw new Error('Talent can only access orders they are assigned to');
  }
  
  return {
    ...order,
    // Client info - work context only
    clientName: order.clientName, // OK - company/first name
    // Remove personal client data
    notes: '[Hidden for talent]', // May contain personal info
    
    // Financial data - hide internals
    netPrice: undefined,
    vatRate: undefined,
    vatAmount: undefined,
    currentCost: undefined,
    marginPercent: undefined,
    totalBudget: undefined,
    adminNotes: undefined,
    
    // Tasks - show only relevant ones
    tasks: order.tasks?.map(task => sanitizeTaskForTalent(task, talentId)),
  };
}

/**
 * Sanitize order for PUBLIC view (if ever needed)
 * Minimal info only - basically just order exists
 */
export function sanitizeOrderForPublic(order: Order): Partial<Order> {
  return {
    id: order.id,
    packageName: order.packageName,
    status: order.status,
    createdAt: order.createdAt,
  };
}

// ============================================
// TASK SANITIZATION
// ============================================

/**
 * Sanitize task for CLIENT view
 * Removes: internal costs, talent rates
 */
function sanitizeTaskForClient(task: OrderTask): OrderTask {
  return {
    ...task,
    // Remove internal financials
    internalCost: undefined,
    
    // Sanitize assignments - remove talent rates
    assignments: task.assignments.map(assignment => ({
      ...assignment,
      talentRate: 0, // Hide rate from client
    })),
  };
}

/**
 * Sanitize task for TALENT view
 * Shows: only if talent is assigned to this task
 * Removes: other talents' rates, internal costs
 */
function sanitizeTaskForTalent(task: OrderTask, talentId: string): OrderTask | null {
  // Show only if talent is assigned
  const isAssigned = task.ownerTalentId === talentId || 
                     task.supportingTalentIds?.includes(talentId);
  
  if (!isAssigned) {
    // Return minimal info or null
    return {
      id: task.id,
      orderId: task.orderId,
      name: task.name,
      type: task.type,
      executionModuleType: task.executionModuleType,
      scheduledStart: task.scheduledStart,
      scheduledEnd: task.scheduledEnd,
      status: task.status,
      priority: task.priority,
      taskType: task.taskType,
      durationEstimate: task.durationEstimate,
      buffer: task.buffer,
      dependencies: task.dependencies,
      requiredRoles: task.requiredRoles,
      assignments: [], // Hide other assignments
      notes: '[Not assigned to this task]',
    } as OrderTask;
  }
  
  return {
    ...task,
    // Hide internal cost
    internalCost: undefined,
    
    // Hide other talents' rates
    assignments: task.assignments.map(assignment => ({
      ...assignment,
      talentRate: assignment.talentId === talentId ? assignment.talentRate : 0,
    })),
  };
}

// ============================================
// USER/TALENT PROFILE SANITIZATION
// ============================================

/**
 * Sanitize talent profile for CLIENT view
 * Shows: work info, public portfolio
 * Hides: personal contact, home address, exact rates
 */
export function sanitizeTalentForClient(talent: User | TalentProfile): Partial<User | TalentProfile> {
  const sanitized: any = {
    id: talent.id,
    firstName: talent.firstName || (talent as any).name?.split(' ')[0],
    lastName: talent.firstName ? talent.lastName : undefined,
    // No email, no phone, no personal address
    
    avatarUrl: talent.avatarUrl || (talent as any).avatar,
    
    // Work-related info only
    profile: talent.profile ? {
      role: talent.profile.role,
      bio: talent.profile.bio,
      skills: talent.profile.skills,
      // Location: city only, not full address
      location: talent.profile.location ? {
        city: talent.profile.location.city,
        country: talent.profile.location.country,
        // NO street address
      } : undefined,
      portfolio: talent.profile.portfolio, // Public portfolio OK
      rating: talent.profile.rating,
      completedProjects: talent.profile.completedProjects,
    } : undefined,
    
    // Performance stats - aggregate only (no personal details)
    performanceStats: talent.performanceStats ? {
      reliabilityScore: talent.performanceStats.reliabilityScore,
      avgClientRating: talent.performanceStats.avgClientRating,
      // Hide detailed stats
    } : undefined,
  };
  
  return sanitized;
}

/**
 * Sanitize client profile for TALENT view
 * Shows: company info, work contact
 * Hides: personal data, financial history
 */
export function sanitizeClientForTalent(client: User, order?: Order): Partial<User> {
  return {
    id: client.id,
    firstName: client.firstName,
    // Last name optional - might be company
    lastName: client.lastName,
    
    // Work email ONLY if in active project together
    email: order ? client.email : undefined,
    
    // Company info - OK for talent to see
    company: client.company ? {
      name: client.company.name,
      website: client.company.website,
      // NO tax ID, bank details
    } : undefined,
    
    // NO personal address
    // NO phone (unless needed for shoot day - admin provides separately)
    // NO financial data
  };
}

/**
 * Sanitize user data for SELF view (for export/download)
 * Returns all user's own data (GDPR compliance)
 */
export function sanitizeUserForSelfExport(user: User): User {
  // Return everything - it's their own data
  return { ...user };
}

// ============================================
// CHAT MESSAGE SANITIZATION
// ============================================

/**
 * Sanitize chat messages
 * Ensures users only see messages from orders they have access to
 */
export function sanitizeChatMessagesForUser(
  messages: any[],
  user: User,
  orders: Order[]
): any[] {
  // Filter messages to only orders user can access
  const accessibleOrderIds = new Set(
    orders
      .filter(order => canUserAccessOrder(user, order))
      .map(o => o.id)
  );
  
  return messages.filter(msg => accessibleOrderIds.has(msg.orderId));
}

/**
 * Helper: Check if user can access order (simplified for this file)
 */
function canUserAccessOrder(user: User, order: Order): boolean {
  if (user.type === 'admin') return true;
  if (user.type === 'client' && order.clientId === user.id) return true;
  if (user.type === 'talent') {
    const isAssigned = order.tasks?.some(
      task => task.ownerTalentId === user.id || 
              task.supportingTalentIds?.includes(user.id)
    ) || order.assignedTalentId === user.id;
    return isAssigned;
  }
  return false;
}

// ============================================
// AI CONTEXT SANITIZATION
// ============================================

/**
 * Sanitize data before sending to AI
 * CRITICAL: Remove all PII before external API calls
 */
export function sanitizeContextForAI(context: any): any {
  if (!context) return null;
  
  if (context.type === 'order_admin' || context.type === 'order_client') {
    const order = context.order;
    
    return {
      type: context.type,
      order: {
        id: order.id,
        packageName: order.packageName,
        packageType: order.packageType,
        status: order.status,
        date: order.date,
        // Generic client reference (no name, email, etc.)
        clientReference: 'Client',
        
        // Tasks - sanitized
        tasks: order.tasks?.map((task: OrderTask) => ({
          id: task.id,
          name: task.name,
          type: task.type,
          status: task.status,
          priority: task.priority,
          scheduledStart: task.scheduledStart,
          scheduledEnd: task.scheduledEnd,
          // NO talent names, NO personal data
          assignedRoles: task.requiredRoles,
        })),
        
        // Timeline info OK
        expectedDeliveryDate: order.expectedDeliveryDate,
        currentETA: order.currentETA,
        isRushProject: order.isRushProject,
        
        // NO financial data
        // NO contact info
        // NO addresses
      },
    };
  }
  
  // Default: return nothing
  return null;
}

// ============================================
// FINANCIAL DATA SANITIZATION
// ============================================

/**
 * Get financial view for CLIENT
 * Shows: final price breakdown
 * Hides: costs, margins
 */
export function getClientFinancialView(order: Order) {
  return {
    totalPrice: order.totalPrice,
    currency: order.currency,
    netPrice: order.netPrice,
    vatRate: order.vatRate,
    vatAmount: order.vatAmount,
    // Breakdown by deliverable (if available)
    // NO internal costs, NO margins
  };
}

/**
 * Get financial view for ADMIN
 * Shows: everything
 */
export function getAdminFinancialView(order: Order) {
  return {
    // Client pricing
    totalPrice: order.totalPrice,
    netPrice: order.netPrice,
    vatRate: order.vatRate,
    vatAmount: order.vatAmount,
    currency: order.currency,
    
    // Internal financials
    totalBudget: order.totalBudget,
    currentCost: order.currentCost,
    marginPercent: order.marginPercent,
    marginAmount: order.totalPrice - (order.currentCost || 0),
    
    // Task-level costs
    taskCosts: order.tasks?.map(task => ({
      taskName: task.name,
      internalCost: task.internalCost,
      assignments: task.assignments.map(a => ({
        talentName: a.talentName,
        role: a.role,
        rate: a.talentRate,
      })),
    })),
  };
}

// ============================================
// ENVIRONMENT HELPERS
// ============================================

/**
 * Get environment name (for UI badge)
 */
export function getEnvironmentName(): 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' {
  // In real app, read from env variable
  // For now, default to development
  const env = process.env.NODE_ENV || 'development';
  
  if (env === 'production') return 'PRODUCTION';
  if (env === 'staging') return 'STAGING';
  return 'DEVELOPMENT';
}

/**
 * Check if we're in development (to show debug info)
 */
export function isDevelopment(): boolean {
  return getEnvironmentName() === 'DEVELOPMENT';
}