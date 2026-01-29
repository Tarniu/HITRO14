/**
 * HITRO - Order Service
 * Handles all Supabase operations for orders and tasks
 * 
 * Data Flow:
 * 1. User creates order via OrderWizard
 * 2. saveOrder() saves to orders + order_tasks tables
 * 3. loadOrders() loads on dashboard mount
 * 4. updateOrder() syncs changes to DB
 */

import { supabase } from '../../lib/supabase';
import type { Order } from '../../types/core';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface SaveOrderResult {
  success: boolean;
  error?: any;
  order_id?: string;
}

// ============================================
// SAVE ORDER
// ============================================

/**
 * Save complete order to Supabase
 * Saves to orders + order_tasks tables
 * 
 * @param order - Complete Order object
 * @returns Promise<SaveOrderResult>
 */
export async function saveOrder(order: Order): Promise<SaveOrderResult> {
  console.log('[OrderService] 💾 Saving order:', order.orderNumber);

  try {
    // Get tenant_id from client
    // @ts-ignore - Mock Supabase type depth issue
    const selectQuery = supabase
      .from('users')
      .select('tenant_id')
      .eq('id', order.clientId)
      .single() as any;
    
    const { data: userData, error: userError } = await selectQuery;

    if (userError) {
      console.error('[OrderService] ❌ Failed to fetch user tenant_id:', userError);
      throw new Error(`Failed to fetch user: ${userError.message}`);
    }

    const tenantId = userData?.tenant_id;
    if (!tenantId) {
      throw new Error('User has no tenant_id');
    }

    // ============================================
    // 0. If backend transactional API available, prefer it (best-effort). Fallback to direct DB writes on error.
    // ============================================
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      function _getApiBase(): any {
        try {
          // eslint-disable-next-line no-eval
          const val = eval("typeof import !== 'undefined' ? import.meta?.env?.VITE_API_BASE_URL : undefined");
          return val || (process.env as any).VITE_API_BASE_URL || (globalThis as any).VITE_API_BASE_URL || '';
        } catch (e) {
          return (process.env as any).VITE_API_BASE_URL || (globalThis as any).VITE_API_BASE_URL || '';
        }
      }

      const apiBase = _getApiBase();
      if (apiBase) {
          // Prefer server-side compile when packageId is present: send packageId + startDate only
        const payload: any = {
          id: order.id,
          tenantId,
          clientId: order.clientId,
          clientName: order.clientName,
          status: order.status || 'draft'
        };

        if (order.packageId) {
          payload.packageId = order.packageId;
          payload.startDate = order.startDate || order.createdAt || new Date().toISOString();
        } else {
          payload.packageCompileId = order.packageCompileId || null;
          payload.packageCompileSnapshot = order.packageCompileSnapshot || null;
          payload.tasks = order.tasks || [];
        }

        const r = await fetch(`${String(apiBase).replace(/\/$/, '')}/admin/orders/transactional`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (r.ok) {
          console.log('[OrderService] ✅ Saved via backend transactional API');
          return { success: true, order_id: order.id };
        }

        console.warn('[OrderService] ⚠️ Backend transactional API returned error, falling back to direct DB writes');
      }
    } catch (e) {
      console.warn('[OrderService] ⚠️ Backend transactional API unavailable or failed:', e);
    }

    // ============================================
    // 1. INSERT/UPDATE orders TABLE
    // ============================================
    const orderPayload = {
      id: order.id,
      tenant_id: tenantId,
      client_id: order.clientId,
      package_id: order.packageId || 'custom',
      status: order.status,
      total_price: order.totalPrice || 0,
      client_name_snapshot: order.clientName,
      client_email_snapshot: '', // TODO: Get from user
      package_compile_id: order.packageCompileId || null,
      package_compile_snapshot: order.packageCompileSnapshot || null,
      created_at: order.createdAt || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { error: orderError } = await (supabase
      .from('orders')
      .upsert(orderPayload) as any);

    if (orderError) {
      console.error('[OrderService] ❌ Failed to upsert orders:', orderError);
      throw orderError;
    }
    console.log('[OrderService] ✅ Upserted order');

    // ============================================
    // 2. INSERT/UPDATE order_tasks TABLE
    // ============================================
    if (order.tasks && order.tasks.length > 0) {
      // Delete old tasks first (replace pattern)
      const { error: deleteTasksError } = await (supabase
        .from('order_tasks')
        .delete()
        .eq('order_id', order.id) as any);

      if (deleteTasksError) {
        console.warn('[OrderService] ⚠️  Warning: Failed to delete old tasks:', deleteTasksError);
      }

      // Insert new tasks
      const tasksPayload = order.tasks.map(task => ({
        id: task.id,
        tenant_id: tenantId,
        order_id: order.id,
        assigned_to: task.ownerUserId || null,
        template_id: task.templateId || 'custom',
        title: task.title,
        status: task.status,
        assignee_name_snapshot: task.ownerName || null,
        created_at: task.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      const { error: tasksError } = await (supabase
        .from('order_tasks')
        .insert(tasksPayload) as any);

      if (tasksError) {
        console.error('[OrderService] ❌ Failed to insert order_tasks:', tasksError);
        throw tasksError;
      }
      console.log('[OrderService] ✅ Inserted', order.tasks.length, 'tasks');

      // Audit: insert a TASKS_MATERIALIZED event into task_events (append-only)
      try {
        const { error: eventError } = await (supabase
          .from('task_events')
          .insert([
            {
              tenant_id: tenantId,
              order_id: order.id,
              event_type: 'TASKS_MATERIALIZED',
              payload: { count: order.tasks.length, compileId: order.packageCompileId || null, packageId: order.packageId || null }
            }
          ]) as any);

        if (eventError) {
          console.warn('[OrderService] ⚠️ Failed to insert task_event:', eventError);
        } else {
          console.log('[OrderService] ✅ task_event inserted');
        }
      } catch (e) {
        console.warn('[OrderService] ⚠️ Exception inserting task_event', e);
      }
    }

    console.log('[OrderService] 🎉 Order saved successfully');
    
    return {
      success: true,
      order_id: order.id
    };

  } catch (error) {
    console.error('[OrderService] 💥 SAVE FAILED:', error);
    return {
      success: false,
      error
    };
  }
}

// ============================================
// LOAD ORDERS
// ============================================

/**
 * Load all orders for a user
 * Joins orders + order_tasks
 * 
 * @param userId - User UUID (can be client, talent, or admin)
 * @param userType - 'client' | 'talent' | 'admin'
 * @returns Promise<Order[]>
 */
export async function loadOrders(userId: string, userType: 'client' | 'talent' | 'admin'): Promise<Order[]> {
  console.log('[OrderService] 📥 Loading orders for user:', userId, 'type:', userType);

  try {
    let ordersQuery;

    if (userType === 'client') {
      // Load orders where user is client
      ordersQuery = supabase
        .from('orders')
        .select('*')
        .eq('client_id', userId) as any;
    } else if (userType === 'admin') {
      // Load all orders (admin view)
      ordersQuery = supabase
        .from('orders')
        .select('*') as any;
    } else {
      // Talent: Load orders where user has assigned tasks
      // This requires join - for now, load all and filter in memory
      ordersQuery = supabase
        .from('orders')
        .select('*') as any;
    }

    const { data: ordersData, error: ordersError } = await ordersQuery;

    if (ordersError) {
      console.error('[OrderService] ❌ Failed to load orders:', ordersError);
      throw ordersError;
    }

    if (!ordersData || ordersData.length === 0) {
      console.log('[OrderService] ℹ️  No orders found');
      return [];
    }

    // Load tasks for all orders
    const orderIds = ordersData.map((o: any) => o.id);
    
    // TODO: Mock Supabase doesn't support .in() - implement in real Supabase
    const tasksQuery = supabase
      .from('order_tasks')
      .select('*') as any;
    
    const { data: allTasksData, error: tasksError } = await tasksQuery;
    
    // Filter tasks manually
    const tasksData = allTasksData?.filter((task: any) => orderIds.includes(task.order_id));

    if (tasksError) {
      console.error('[OrderService] ❌ Failed to load tasks:', tasksError);
      throw tasksError;
    }

    // Group tasks by order_id
    const tasksByOrder = new Map<string, any[]>();
    tasksData?.forEach((task: any) => {
      if (!tasksByOrder.has(task.order_id)) {
        tasksByOrder.set(task.order_id, []);
      }
      tasksByOrder.get(task.order_id)!.push(task);
    });

    // Reconstruct Order objects
    const orders: Order[] = ordersData.map((orderData: any) => {
      const tasks = tasksByOrder.get(orderData.id) || [];
      
      return {
        id: orderData.id,
        orderNumber: `HITRO-${new Date(orderData.created_at).getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`, // TODO: Store in DB
        clientId: orderData.client_id,
        clientName: orderData.client_name_snapshot || 'Unknown Client',
        packageId: orderData.package_id,
        packageName: orderData.package_id, // TODO: Lookup from packages        packageCompileId: orderData.package_compile_id || undefined,
        packageCompileSnapshot: orderData.package_compile_snapshot || undefined,        status: orderData.status as any,
        totalPrice: parseFloat(orderData.total_price),
        createdAt: orderData.created_at,
        updatedAt: orderData.updated_at,
        tasks: tasks.map((task: any) => ({
          id: task.id,
          templateId: task.template_id,
          title: task.title,
          status: task.status as any,
          ownerUserId: task.assigned_to,
          ownerName: task.assignee_name_snapshot,
          createdAt: task.created_at,
          updatedAt: task.updated_at,
          // Additional fields with defaults
          description: '',
          priority: 'medium' as any,
          dueDate: '',
          estimatedHours: 0,
          completedAt: null,
          dependencies: []
        })),
        // Additional Order fields with defaults
        currentStage: 'briefing' as any,
        talents: [],
        events: [],
        messages: [],
        additionalFees: [],
        deliverables: [],
        locations: [],
        gear: [],
        milestones: [],
        brief: {} as any,
        financials: {} as any,
        chatMessages: [],
        activityLog: [],
        timeline: {
          briefing: { status: 'not_started', dueDate: '', completedDate: null },
          pre_production: { status: 'not_started', dueDate: '', completedDate: null },
          production: { status: 'not_started', dueDate: '', completedDate: null },
          post_production: { status: 'not_started', dueDate: '', completedDate: null },
          delivery: { status: 'not_started', dueDate: '', completedDate: null }
        }
      } as Order;
    });

    // Filter for talent (only orders with assigned tasks)
    if (userType === 'talent') {
      const filteredOrders = orders.filter(order => 
        order.tasks.some(task => task.ownerUserId === userId)
      );
      console.log('[OrderService] ✅ Loaded', filteredOrders.length, 'orders for talent');
      return filteredOrders;
    }

    console.log('[OrderService] ✅ Loaded', orders.length, 'orders');
    return orders;

  } catch (error) {
    console.error('[OrderService] ❌ Failed to load orders:', error);
    return [];
  }
}

// ============================================
// UPDATE ORDER
// ============================================

/**
 * Update existing order in Supabase
 * 
 * @param orderId - Order UUID
 * @param updates - Partial order updates
 * @returns Promise<SaveOrderResult>
 */
export async function updateOrder(orderId: string, updates: Partial<Order>): Promise<SaveOrderResult> {
  console.log('[OrderService] 🔄 Updating order:', orderId);

  try {
    // Build update payload (only DB fields)
    const updatePayload: any = {
      updated_at: new Date().toISOString()
    };

    if (updates.status) updatePayload.status = updates.status;
    if (updates.totalPrice !== undefined) updatePayload.total_price = updates.totalPrice;
    if (updates.clientName) updatePayload.client_name_snapshot = updates.clientName;

    const { error: orderError } = await (supabase
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId) as any);

    if (orderError) {
      console.error('[OrderService] ❌ Failed to update order:', orderError);
      throw orderError;
    }

    // Update tasks if provided
    if (updates.tasks) {
      // Delete old tasks
      await (supabase
        .from('order_tasks')
        .delete()
        .eq('order_id', orderId) as any);

      // Insert new tasks
      if (updates.tasks.length > 0) {
        const { data: userData } = await (supabase
          .from('users')
          .select('tenant_id')
          .eq('id', updates.clientId || '')
          .single() as any);

        const tenantId = userData?.tenant_id;

        const tasksPayload = updates.tasks.map(task => ({
          id: task.id,
          tenant_id: tenantId,
          order_id: orderId,
          assigned_to: task.ownerUserId || null,
          template_id: task.templateId || 'custom',
          title: task.title,
          status: task.status,
          assignee_name_snapshot: task.ownerName || null
        }));

        await (supabase
          .from('order_tasks')
          .insert(tasksPayload) as any);
      }
    }

    console.log('[OrderService] ✅ Order updated');
    return { success: true, order_id: orderId };

  } catch (error) {
    console.error('[OrderService] ❌ Update failed:', error);
    return { success: false, error };
  }
}

// ============================================
// DELETE ORDER
// ============================================

/**
 * Delete order from Supabase
 * Cascades to order_tasks via ON DELETE CASCADE
 * 
 * @param orderId - Order UUID
 * @returns Promise<SaveOrderResult>
 */
export async function deleteOrder(orderId: string): Promise<SaveOrderResult> {
  console.log('[OrderService] 🗑️  Deleting order:', orderId);

  try {
    const { error } = await (supabase
      .from('orders')
      .delete()
      .eq('id', orderId) as any);

    if (error) {
      console.error('[OrderService] ❌ Failed to delete order:', error);
      throw error;
    }

    console.log('[OrderService] ✅ Order deleted');
    return { success: true };

  } catch (error) {
    console.error('[OrderService] ❌ Delete failed:', error);
    return { success: false, error };
  }
}
