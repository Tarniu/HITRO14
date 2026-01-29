/**
 * ACTIVITY EVENT GENERATOR
 * 
 * Helper do generowania ActivityEvent z Order data
 * Automatycznie tworzy eventy na podstawie zmian w projekcie
 */

import { Order } from '../types/core';
import { ActivityEvent } from '../types/activityFeed';
import { getEventTemplate, interpolateEventCopy } from '../data/activityEventCatalog';

/**
 * Generate event from order creation
 */
export function createOrderCreatedEvent(order: Order): ActivityEvent {
  const template = getEventTemplate('ORDER_CREATED');
  
  return {
    id: `evt_order_created_${order.id}`,
    eventType: 'ORDER_CREATED',
    timestamp: order.createdAt,
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: interpolateEventCopy(template?.summaryPL || '', { orderNumber: order.orderNumber }),
    summaryEN: interpolateEventCopy(template?.summaryEN || '', { orderNumber: order.orderNumber }),
    detailsPL: template?.detailsPL,
    detailsEN: template?.detailsEN,
    ctaLabelPL: template?.ctaLabelPL,
    ctaLabelEN: template?.ctaLabelEN,
    ctaDeepLink: `/order/${order.orderNumber}`,
    isRead: false,
  };
}

/**
 * Generate event from PM assignment
 */
export function createPMAssignedEvent(order: Order): ActivityEvent | null {
  if (!order.productionManagerName) return null;
  
  const template = getEventTemplate('PM_ASSIGNED');
  
  return {
    id: `evt_pm_assigned_${order.id}`,
    eventType: 'PM_ASSIGNED',
    timestamp: order.productionManagerAssignedAt || new Date().toISOString(),
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: interpolateEventCopy(template?.summaryPL || '', { pmName: order.productionManagerName }),
    summaryEN: interpolateEventCopy(template?.summaryEN || '', { pmName: order.productionManagerName }),
    detailsPL: template?.detailsPL,
    detailsEN: template?.detailsEN,
    ctaLabelPL: template?.ctaLabelPL,
    ctaLabelEN: template?.ctaLabelEN,
    ctaDeepLink: `/team/${order.productionManagerId}`,
    isRead: false,
    metadata: {
      pmName: order.productionManagerName,
      pmId: order.productionManagerId,
    },
  };
}

/**
 * Generate event from payment requirement
 */
export function createPaymentRequiredEvent(order: Order): ActivityEvent | null {
  if (order.paymentStatus === 'PAID') return null;
  
  const template = getEventTemplate('PAYMENT_REQUIRED');
  const dueDate = order.expectedEndDate 
    ? new Date(new Date(order.expectedEndDate).getTime() - 48 * 60 * 60 * 1000).toISOString()
    : new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  
  return {
    id: `evt_payment_required_${order.id}`,
    eventType: 'PAYMENT_REQUIRED',
    timestamp: new Date().toISOString(),
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    summaryPL: template?.summaryPL || '',
    summaryEN: template?.summaryEN || '',
    detailsPL: interpolateEventCopy(template?.detailsPL || '', { 
      dueAt: new Date(dueDate).toLocaleDateString('pl-PL') 
    }),
    detailsEN: interpolateEventCopy(template?.detailsEN || '', { 
      dueAt: new Date(dueDate).toLocaleDateString('en-US') 
    }),
    ctaLabelPL: template?.ctaLabelPL,
    ctaLabelEN: template?.ctaLabelEN,
    ctaDeepLink: `/payment/${order.id}`,
    isPinned: true,
    isRead: false,
    metadata: {
      amount: `${order.totalPrice} PLN`,
      dueAt: dueDate,
    },
  };
}

/**
 * Generate event from payment received
 */
export function createPaymentReceivedEvent(order: Order): ActivityEvent | null {
  if (order.paymentStatus !== 'PAID') return null;
  
  const template = getEventTemplate('PAYMENT_RECEIVED');
  
  return {
    id: `evt_payment_received_${order.id}`,
    eventType: 'PAYMENT_RECEIVED',
    timestamp: order.confirmedAt || new Date().toISOString(),
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'CLIENT',
    actorName: 'Ty',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: interpolateEventCopy(template?.summaryPL || '', { amount: `${order.totalPrice} PLN` }),
    summaryEN: interpolateEventCopy(template?.summaryEN || '', { amount: `${order.totalPrice} PLN` }),
    detailsPL: template?.detailsPL,
    detailsEN: template?.detailsEN,
    isRead: false,
    metadata: {
      amount: `${order.totalPrice} PLN`,
    },
  };
}

/**
 * Generate event from brief requirement
 */
export function createBriefRequiredEvent(order: Order): ActivityEvent | null {
  const briefCompleteness = order.brief?.completenessScore || 0;
  if (briefCompleteness >= 70) return null;
  
  const template = getEventTemplate('BRIEF_REQUIRED');
  
  return {
    id: `evt_brief_required_${order.id}`,
    eventType: 'BRIEF_REQUIRED',
    timestamp: new Date().toISOString(),
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'PM',
    actorName: order.productionManagerName || 'Opiekun produkcji',
    actorAvatar: order.productionManagerAvatar,
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    summaryPL: template?.summaryPL || '',
    summaryEN: template?.summaryEN || '',
    detailsPL: template?.detailsPL,
    detailsEN: template?.detailsEN,
    ctaLabelPL: template?.ctaLabelPL,
    ctaLabelEN: template?.ctaLabelEN,
    ctaDeepLink: `/project/${order.id}/brief`,
    isRead: false,
  };
}

/**
 * Generate event from milestone start
 */
export function createMilestoneStartedEvent(
  order: Order,
  milestone: string,
  estimatedDays?: number
): ActivityEvent {
  const template = getEventTemplate('MILESTONE_STARTED');
  
  return {
    id: `evt_milestone_started_${order.id}_${milestone}`,
    eventType: 'MILESTONE_STARTED',
    timestamp: new Date().toISOString(),
    projectId: order.id,
    orderNumber: order.orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: interpolateEventCopy(template?.summaryPL || '', { milestone }),
    summaryEN: interpolateEventCopy(template?.summaryEN || '', { milestone }),
    detailsPL: interpolateEventCopy(template?.detailsPL || '', { 
      estimatedDays: estimatedDays?.toString() || '?' 
    }),
    detailsEN: interpolateEventCopy(template?.detailsEN || '', { 
      estimatedDays: estimatedDays?.toString() || '?' 
    }),
    isRead: false,
    metadata: {
      milestone,
      estimatedDays,
    },
  };
}

/**
 * Generate all relevant events for an order
 */
export function generateEventsForOrder(order: Order): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  
  // Order created
  events.push(createOrderCreatedEvent(order));
  
  // PM assigned (if exists)
  const pmEvent = createPMAssignedEvent(order);
  if (pmEvent) events.push(pmEvent);
  
  // Payment required (if unpaid)
  const paymentEvent = createPaymentRequiredEvent(order);
  if (paymentEvent) events.push(paymentEvent);
  
  // Payment received (if paid)
  const paidEvent = createPaymentReceivedEvent(order);
  if (paidEvent) events.push(paidEvent);
  
  // Brief required (if incomplete)
  const briefEvent = createBriefRequiredEvent(order);
  if (briefEvent) events.push(briefEvent);
  
  // Milestone (based on current stage)
  if (order.currentStage) {
    events.push(createMilestoneStartedEvent(order, getMilestoneName(order.currentStage)));
  }
  
  return events.filter(Boolean);
}

/**
 * Helper to get milestone name from stage
 */
function getMilestoneName(stage: string): string {
  const stageLabels: Record<string, string> = {
    preprod: 'Pre-production',
    production: 'Production',
    postprod: 'Post-production',
    delivery: 'Delivery',
    completed: 'Completed',
  };
  
  return stageLabels[stage] || stage;
}
