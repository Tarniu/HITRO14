/**
 * UNIFIED ORDERS HOOK
 * 
 * Integruje unifiedProjectService z React Context
 * Dostarcza pełną funkcjonalność zarządzania projektami
 */

import { useCallback } from 'react';
import { useOrders } from '../contexts/OrderContext';
import {
  createOrder as createOrderService,
  getOrder,
  updateOrder as updateOrderService,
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
} from '../services/unifiedProjectService';
import type { Order, OrderTask, ProjectEvent, AdditionalFee, ChatMessage, ProjectStatus, ProductionStage } from '../types/core';

export function useUnifiedOrders() {
  const context = useOrders();
  
  /**
   * Create new order (integrated with service)
   */
  const createOrder = useCallback((params: {
    clientId: string;
    clientName: string;
    brandId?: string;
    packageId: string;
    packageName: string;
    brief?: any;
    customTasks?: OrderTask[];
    startDate?: string;
  }): Order => {
    // Create through service
    const newOrder = createOrderService(params);
    
    // Sync to context (for React state)
    context.addOrder(newOrder);
    
    console.log('✅ Order created and synced:', newOrder.orderNumber);
    return newOrder;
  }, [context]);
  
  /**
   * Update order (integrated)
   */
  const updateOrder = useCallback((orderId: string, updates: Partial<Order>): Order | null => {
    // Update through service
    const updated = updateOrderService(orderId, updates);
    
    if (updated) {
      // Sync to context
      context.updateOrder(orderId, updates);
    }
    
    return updated;
  }, [context]);
  
  /**
   * Add task to order
   */
  const addTaskToOrder = useCallback((orderId: string, task: Omit<OrderTask, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): OrderTask | null => {
    const newTask = addTask(orderId, task);
    
    if (newTask) {
      // Refresh order in context
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { tasks: order.tasks });
      }
    }
    
    return newTask;
  }, [context]);
  
  /**
   * Update task
   */
  const updateTaskInOrder = useCallback((orderId: string, taskId: string, updates: Partial<OrderTask>): OrderTask | null => {
    const updated = updateTask(orderId, taskId, updates);
    
    if (updated) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { tasks: order.tasks });
      }
    }
    
    return updated;
  }, [context]);
  
  /**
   * Assign talent to task
   */
  const assignTalent = useCallback((orderId: string, taskId: string, talentUserId: string, talentName: string): boolean => {
    const success = assignTaskToTalent(orderId, taskId, talentUserId, talentName);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { 
          tasks: order.tasks,
          talents: order.talents,
        });
      }
    }
    
    return success;
  }, [context]);
  
  /**
   * Assign talent to project
   */
  const addTalentToProject = useCallback((orderId: string, talent: any) => {
    const newTalent = assignTalentToProject(orderId, talent);
    
    if (newTalent) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { talents: order.talents });
      }
    }
    
    return newTalent;
  }, [context]);
  
  /**
   * Remove talent from project
   */
  const removeTalent = useCallback((orderId: string, talentId: string): boolean => {
    const success = removeTalentFromProject(orderId, talentId);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { 
          talents: order.talents,
          tasks: order.tasks,
        });
      }
    }
    
    return success;
  }, [context]);
  
  /**
   * Add event (auto-shifts timeline)
   */
  const addEventToProject = useCallback((orderId: string, event: Omit<ProjectEvent, 'id' | 'projectId' | 'createdAt'>) => {
    const newEvent = addEvent(orderId, event);
    
    if (newEvent) {
      // Refresh order (timeline may have shifted)
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, {
          events: order.events,
          milestones: order.milestones,
          tasks: order.tasks,
          expectedEndDate: order.expectedEndDate,
        });
      }
    }
    
    return newEvent;
  }, [context]);
  
  /**
   * Add additional fee
   */
  const addFeeToProject = useCallback((orderId: string, fee: Omit<AdditionalFee, 'id' | 'projectId' | 'createdAt'>) => {
    const newFee = addAdditionalFee(orderId, fee);
    
    if (newFee) {
      // Refresh financials
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { financials: order.financials });
      }
    }
    
    return newFee;
  }, [context]);
  
  /**
   * Send chat message
   */
  const sendChatMessage = useCallback((orderId: string, message: Omit<ChatMessage, 'id' | 'projectId' | 'timestamp'>) => {
    const newMessage = addChatMessage(orderId, message);
    
    if (newMessage) {
      // Refresh chat
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { chatMessages: order.chatMessages });
      }
    }
    
    return newMessage;
  }, [context]);
  
  /**
   * Mark base compensation as paid
   */
  const markPaid = useCallback((orderId: string): boolean => {
    const success = markBaseCompensationPaid(orderId);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { 
          financials: order.financials,
          status: order.status,
        });
      }
    }
    
    return success;
  }, [context]);
  
  /**
   * Unlock Stage 3 (admin override)
   */
  const unlockPostprod = useCallback((orderId: string): boolean => {
    const success = unlockStage3(orderId);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { financials: order.financials });
      }
    }
    
    return success;
  }, [context]);
  
  /**
   * Update project status
   */
  const changeStatus = useCallback((orderId: string, status: ProjectStatus): boolean => {
    const success = updateProjectStatus(orderId, status);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { 
          status: order.status,
          activityLog: order.activityLog,
        });
      }
    }
    
    return success;
  }, [context]);
  
  /**
   * Advance production stage
   */
  const advanceStage = useCallback((orderId: string, stage: ProductionStage): boolean => {
    const success = advanceProjectStage(orderId, stage);
    
    if (success) {
      // Refresh order
      const order = getOrder(orderId);
      if (order) {
        context.updateOrder(orderId, { 
          currentStage: order.currentStage,
          activityLog: order.activityLog,
        });
      }
    }
    
    return success;
  }, [context]);
  
  return {
    // Original context methods
    ...context,
    
    // Enhanced methods with service integration
    createOrder,
    updateOrder,
    addTaskToOrder,
    updateTaskInOrder,
    assignTalent,
    addTalentToProject,
    removeTalent,
    addEventToProject,
    addFeeToProject,
    sendChatMessage,
    markPaid,
    unlockPostprod,
    changeStatus,
    advanceStage,
  };
}
