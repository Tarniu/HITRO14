/**
 * Webhook Service - Custom Integrations
 * 
 * Allows external systems to receive real-time notifications via webhooks.
 * Supports Zapier, Make (Integromat), n8n, and custom endpoints.
 */

import { User, Order, OrderTask } from '../App';

export type WebhookEventType =
  | 'TASK_OVERDUE'
  | 'TASK_APPROACHING'
  | 'TASK_COMPLETED'
  | 'ORDER_CREATED'
  | 'ORDER_STATUS_CHANGED'
  | 'PAYMENT_RECEIVED'
  | 'CLIENT_DELAY_LOGGED'
  | 'ESCALATION_CREATED'
  | 'CUSTOM';

export type WebhookProvider = 'zapier' | 'make' | 'n8n' | 'custom';

export type Webhook = {
  id: string;
  name: string;
  url: string;
  provider: WebhookProvider;
  events: WebhookEventType[];
  active: boolean;
  
  // Authentication
  authType?: 'none' | 'basic' | 'bearer' | 'api_key';
  authValue?: string; // For bearer token or API key
  authUsername?: string; // For basic auth
  authPassword?: string; // For basic auth
  
  // Filtering
  filters?: {
    userRole?: 'client' | 'talent' | 'admin';
    orderId?: string;
    taskPriority?: 'low' | 'medium' | 'high' | 'critical';
  };
  
  // Retry configuration
  retryCount?: number;
  retryDelay?: number; // milliseconds
  
  // Statistics
  totalSent: number;
  totalSuccess: number;
  totalFailed: number;
  lastSentAt?: string;
  lastError?: string;
  
  createdAt: string;
  createdBy: string;
};

export type WebhookPayload = {
  event: WebhookEventType;
  timestamp: string;
  data: {
    user?: Partial<User>;
    order?: Partial<Order>;
    task?: Partial<OrderTask>;
    metadata?: Record<string, any>;
  };
};

export type WebhookDelivery = {
  id: string;
  webhookId: string;
  payload: WebhookPayload;
  sentAt: string;
  status: 'pending' | 'sent' | 'failed' | 'retrying';
  statusCode?: number;
  responseBody?: string;
  error?: string;
  retryCount: number;
};

// Store webhooks
const webhooks = new Map<string, Webhook>();
const deliveryHistory: WebhookDelivery[] = [];

// Create webhook
export function createWebhook(webhook: Omit<Webhook, 'id' | 'totalSent' | 'totalSuccess' | 'totalFailed' | 'createdAt'>): Webhook {
  const newWebhook: Webhook = {
    ...webhook,
    id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    totalSent: 0,
    totalSuccess: 0,
    totalFailed: 0,
    createdAt: new Date().toISOString(),
  };

  webhooks.set(newWebhook.id, newWebhook);
  saveWebhooksToStorage();

  console.log(`✅ Webhook created: ${newWebhook.name} (${newWebhook.url})`);
  return newWebhook;
}

// Update webhook
export function updateWebhook(webhookId: string, updates: Partial<Webhook>): boolean {
  const webhook = webhooks.get(webhookId);
  if (!webhook) return false;

  Object.assign(webhook, updates);
  saveWebhooksToStorage();

  console.log(`✅ Webhook updated: ${webhook.name}`);
  return true;
}

// Delete webhook
export function deleteWebhook(webhookId: string): boolean {
  const deleted = webhooks.delete(webhookId);
  if (deleted) {
    saveWebhooksToStorage();
    console.log(`🗑️ Webhook deleted: ${webhookId}`);
  }
  return deleted;
}

// Get all webhooks
export function getWebhooks(): Webhook[] {
  return Array.from(webhooks.values());
}

// Get active webhooks for event
export function getActiveWebhooksForEvent(event: WebhookEventType, filters?: any): Webhook[] {
  return Array.from(webhooks.values()).filter(webhook => 
    webhook.active &&
    webhook.events.includes(event) &&
    matchesFilters(webhook, filters)
  );
}

// Check if webhook matches filters
function matchesFilters(webhook: Webhook, data?: any): boolean {
  if (!webhook.filters || !data) return true;

  if (webhook.filters.userRole && data.user?.type !== webhook.filters.userRole) {
    return false;
  }

  if (webhook.filters.orderId && data.order?.id !== webhook.filters.orderId) {
    return false;
  }

  if (webhook.filters.taskPriority && data.task?.priority !== webhook.filters.taskPriority) {
    return false;
  }

  return true;
}

// Send webhook
export async function sendWebhook(
  webhookId: string,
  payload: WebhookPayload
): Promise<boolean> {
  const webhook = webhooks.get(webhookId);
  if (!webhook || !webhook.active) {
    console.warn(`⚠️ Webhook not found or inactive: ${webhookId}`);
    return false;
  }

  const delivery: WebhookDelivery = {
    id: `delivery_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    webhookId,
    payload,
    sentAt: new Date().toISOString(),
    status: 'pending',
    retryCount: 0,
  };

  const success = await executeWebhookRequest(webhook, delivery);

  // Update statistics
  webhook.totalSent++;
  webhook.lastSentAt = delivery.sentAt;
  
  if (success) {
    webhook.totalSuccess++;
  } else {
    webhook.totalFailed++;
    webhook.lastError = delivery.error;
  }

  saveWebhooksToStorage();
  
  // Save delivery history
  deliveryHistory.push(delivery);
  saveDeliveryHistory();

  return success;
}

// Execute webhook HTTP request
async function executeWebhookRequest(
  webhook: Webhook,
  delivery: WebhookDelivery
): Promise<boolean> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'HITRO-Webhook/1.0',
    };

    // Add authentication
    if (webhook.authType === 'bearer' && webhook.authValue) {
      headers['Authorization'] = `Bearer ${webhook.authValue}`;
    } else if (webhook.authType === 'api_key' && webhook.authValue) {
      headers['X-API-Key'] = webhook.authValue;
    } else if (webhook.authType === 'basic' && webhook.authUsername && webhook.authPassword) {
      const credentials = btoa(`${webhook.authUsername}:${webhook.authPassword}`);
      headers['Authorization'] = `Basic ${credentials}`;
    }

    // Add webhook signature (HMAC)
    const signature = await generateWebhookSignature(delivery.payload, webhook.id);
    headers['X-Webhook-Signature'] = signature;

    const response = await fetch(webhook.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(delivery.payload),
    });

    delivery.statusCode = response.status;
    delivery.responseBody = await response.text();

    if (response.ok) {
      delivery.status = 'sent';
      console.log(`✅ Webhook sent successfully: ${webhook.name}`);
      return true;
    } else {
      delivery.status = 'failed';
      delivery.error = `HTTP ${response.status}: ${delivery.responseBody}`;
      console.error(`❌ Webhook failed: ${webhook.name}`, delivery.error);

      // Retry if configured
      if (webhook.retryCount && delivery.retryCount < webhook.retryCount) {
        await retryWebhook(webhook, delivery);
      }

      return false;
    }
  } catch (error: any) {
    delivery.status = 'failed';
    delivery.error = error.message || 'Unknown error';
    console.error(`❌ Webhook error: ${webhook.name}`, error);

    // Retry if configured
    if (webhook.retryCount && delivery.retryCount < webhook.retryCount) {
      await retryWebhook(webhook, delivery);
    }

    return false;
  }
}

// Retry webhook
async function retryWebhook(webhook: Webhook, delivery: WebhookDelivery): Promise<void> {
  delivery.retryCount++;
  delivery.status = 'retrying';

  const delay = webhook.retryDelay || 5000;
  console.log(`🔄 Retrying webhook in ${delay}ms (attempt ${delivery.retryCount}/${webhook.retryCount})...`);

  await new Promise(resolve => setTimeout(resolve, delay));

  await executeWebhookRequest(webhook, delivery);
}

// Generate webhook signature (HMAC-SHA256)
async function generateWebhookSignature(payload: WebhookPayload, secret: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(payload));
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', key, data);
    const hashArray = Array.from(new Uint8Array(signature));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (error) {
    console.error('Failed to generate webhook signature:', error);
    return '';
  }
}

// Trigger webhook for event
export async function triggerWebhook(
  event: WebhookEventType,
  data: {
    user?: User;
    order?: Order;
    task?: OrderTask;
    metadata?: Record<string, any>;
  }
): Promise<number> {
  const activeWebhooks = getActiveWebhooksForEvent(event, data);

  if (activeWebhooks.length === 0) {
    return 0;
  }

  console.log(`📤 Triggering ${activeWebhooks.length} webhooks for event: ${event}`);

  const payload: WebhookPayload = {
    event,
    timestamp: new Date().toISOString(),
    data: {
      // Send only safe data (no sensitive info)
      user: data.user ? {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        type: data.user.type,
      } : undefined,
      order: data.order ? {
        id: data.order.id,
        packageName: data.order.packageName,
        status: data.order.status,
        date: data.order.date,
        totalPrice: data.order.totalPrice,
        currency: data.order.currency,
      } : undefined,
      task: data.task ? {
        id: data.task.id,
        name: data.task.name,
        type: data.task.type,
        status: data.task.status,
        priority: data.task.priority,
        expectedEndDate: data.task.expectedEndDate,
        delayDays: data.task.delayDays,
      } : undefined,
      metadata: data.metadata,
    },
  };

  let successCount = 0;
  
  // Send to all active webhooks in parallel
  await Promise.all(
    activeWebhooks.map(async webhook => {
      const success = await sendWebhook(webhook.id, payload);
      if (success) successCount++;
    })
  );

  console.log(`✅ Sent to ${successCount}/${activeWebhooks.length} webhooks`);
  return successCount;
}

// Test webhook
export async function testWebhook(webhookId: string): Promise<{
  success: boolean;
  statusCode?: number;
  responseBody?: string;
  error?: string;
}> {
  const webhook = webhooks.get(webhookId);
  if (!webhook) {
    return { success: false, error: 'Webhook not found' };
  }

  const testPayload: WebhookPayload = {
    event: 'CUSTOM',
    timestamp: new Date().toISOString(),
    data: {
      metadata: {
        test: true,
        message: 'This is a test webhook from HITRO',
      },
    },
  };

  const delivery: WebhookDelivery = {
    id: `test_${Date.now()}`,
    webhookId,
    payload: testPayload,
    sentAt: new Date().toISOString(),
    status: 'pending',
    retryCount: 0,
  };

  const success = await executeWebhookRequest(webhook, delivery);

  return {
    success,
    statusCode: delivery.statusCode,
    responseBody: delivery.responseBody,
    error: delivery.error,
  };
}

// Get delivery history
export function getDeliveryHistory(webhookId?: string, limit: number = 50): WebhookDelivery[] {
  let history = deliveryHistory;
  
  if (webhookId) {
    history = history.filter(d => d.webhookId === webhookId);
  }

  return history.slice(-limit).reverse();
}

// Save to localStorage
function saveWebhooksToStorage(): void {
  try {
    const webhooksArray = Array.from(webhooks.entries());
    localStorage.setItem('webhooks', JSON.stringify(webhooksArray));
  } catch (error) {
    console.error('Failed to save webhooks:', error);
  }
}

function saveDeliveryHistory(): void {
  try {
    // Keep last 100 deliveries
    const recentHistory = deliveryHistory.slice(-100);
    localStorage.setItem('webhook_delivery_history', JSON.stringify(recentHistory));
  } catch (error) {
    console.error('Failed to save delivery history:', error);
  }
}

// Load from localStorage
export function loadWebhooks(): void {
  try {
    const webhooksData = localStorage.getItem('webhooks');
    if (webhooksData) {
      const webhooksArray = JSON.parse(webhooksData);
      webhooksArray.forEach(([webhookId, webhook]: [string, Webhook]) => {
        webhooks.set(webhookId, webhook);
      });
    }

    const historyData = localStorage.getItem('webhook_delivery_history');
    if (historyData) {
      const history = JSON.parse(historyData);
      deliveryHistory.push(...history);
    }
  } catch (error) {
    console.error('Failed to load webhooks:', error);
  }
}

// Pre-configured webhook templates
export const webhookTemplates = {
  zapier: (url: string): Omit<Webhook, 'id' | 'totalSent' | 'totalSuccess' | 'totalFailed' | 'createdAt' | 'createdBy'> => ({
    name: 'Zapier Integration',
    url,
    provider: 'zapier',
    events: ['TASK_OVERDUE', 'TASK_COMPLETED', 'ORDER_CREATED'],
    active: true,
    authType: 'none',
    retryCount: 3,
    retryDelay: 5000,
  }),

  make: (url: string): Omit<Webhook, 'id' | 'totalSent' | 'totalSuccess' | 'totalFailed' | 'createdAt' | 'createdBy'> => ({
    name: 'Make (Integromat) Integration',
    url,
    provider: 'make',
    events: ['TASK_OVERDUE', 'TASK_APPROACHING', 'ESCALATION_CREATED'],
    active: true,
    authType: 'none',
    retryCount: 3,
    retryDelay: 5000,
  }),

  n8n: (url: string, authToken?: string): Omit<Webhook, 'id' | 'totalSent' | 'totalSuccess' | 'totalFailed' | 'createdAt' | 'createdBy'> => ({
    name: 'n8n Workflow',
    url,
    provider: 'n8n',
    events: ['TASK_OVERDUE', 'PAYMENT_RECEIVED', 'CLIENT_DELAY_LOGGED'],
    active: true,
    authType: authToken ? 'bearer' : 'none',
    authValue: authToken,
    retryCount: 3,
    retryDelay: 5000,
  }),

  custom: (url: string, apiKey: string): Omit<Webhook, 'id' | 'totalSent' | 'totalSuccess' | 'totalFailed' | 'createdAt' | 'createdBy'> => ({
    name: 'Custom Endpoint',
    url,
    provider: 'custom',
    events: ['TASK_OVERDUE', 'TASK_APPROACHING', 'TASK_COMPLETED'],
    active: true,
    authType: 'api_key',
    authValue: apiKey,
    retryCount: 5,
    retryDelay: 3000,
  }),
};

// Initialize
loadWebhooks();

export default {
  createWebhook,
  updateWebhook,
  deleteWebhook,
  getWebhooks,
  getActiveWebhooksForEvent,
  sendWebhook,
  triggerWebhook,
  testWebhook,
  getDeliveryHistory,
  webhookTemplates,
};
