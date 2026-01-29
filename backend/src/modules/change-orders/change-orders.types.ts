/**
 * CHANGE ORDERS MODULE TYPES
 * 
 * Types for scope change orders and client approvals.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export type ChangeOrderStatus = 
  | 'draft'
  | 'pending_review'
  | 'pending_client'
  | 'approved'
  | 'rejected'
  | 'expired';

export type ChangeOrderType = 
  | 'scope_change'
  | 'schedule_change'
  | 'budget_increase'
  | 'budget_decrease'
  | 'resource_change'
  | 'cancellation';

export interface ChangeOrder {
  id: string;
  orderId: string;
  quoteId: string;
  
  type: ChangeOrderType;
  title: string;
  description: string;
  reason: string;
  
  status: ChangeOrderStatus;
  
  originalItems: ChangeOrderLineItem[];
  proposedItems: ChangeOrderLineItem[];
  
  priceDelta: number;
  originalTotal: number;
  newTotal: number;
  
  createdBy: string;
  createdByRole: 'pm' | 'client';
  createdAt: string;
  
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  
  clientApprovedAt?: string;
  clientRejectedAt?: string;
  clientRejectionReason?: string;
  
  expiresAt?: string;
  
  attachments?: Attachment[];
  history: ChangeOrderHistoryEntry[];
}

export interface ChangeOrderLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  
  isNew?: boolean;
  isRemoved?: boolean;
  isModified?: boolean;
  
  originalQuantity?: number;
  originalUnitPrice?: number;
  
  category?: string;
  notes?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface ChangeOrderHistoryEntry {
  id: string;
  action: string;
  performedBy: string;
  performedByRole: 'pm' | 'client' | 'system';
  timestamp: string;
  details?: Record<string, unknown>;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreateChangeOrderDto {
  orderId: string;
  quoteId: string;
  
  type: ChangeOrderType;
  title: string;
  description: string;
  reason: string;
  
  originalItems: Omit<ChangeOrderLineItem, 'id'>[];
  proposedItems: Omit<ChangeOrderLineItem, 'id'>[];
  
  expirationHours?: number; // Default: 72 (3 days)
}

export interface UpdateChangeOrderDto {
  title?: string;
  description?: string;
  reason?: string;
  
  proposedItems?: Omit<ChangeOrderLineItem, 'id'>[];
}

export interface SubmitForReviewDto {
  changeOrderId: string;
  notes?: string;
}

export interface SendToClientDto {
  changeOrderId: string;
  message?: string;
}

export interface ClientApproveDto {
  changeOrderId: string;
  clientToken: string;
  signature?: string;
}

export interface ClientRejectDto {
  changeOrderId: string;
  clientToken: string;
  reason: string;
}

export interface PMApproveDto {
  changeOrderId: string;
  notes?: string;
}

export interface PMRejectDto {
  changeOrderId: string;
  reason: string;
}

// ============================================================================
// RESPONSES
// ============================================================================

export interface ChangeOrderResponse {
  changeOrder: ChangeOrder;
  
  canEdit: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  canSendToClient: boolean;
}

export interface ChangeOrderListResponse {
  orders: ChangeOrder[];
  total: number;
  
  stats: {
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface ClientChangeOrderView {
  id: string;
  projectName: string;
  
  title: string;
  description: string;
  reason: string;
  
  originalItems: ChangeOrderLineItem[];
  proposedItems: ChangeOrderLineItem[];
  
  priceDelta: number;
  originalTotal: number;
  newTotal: number;
  
  createdAt: string;
  expiresAt?: string;
  
  canApprove: boolean;
  canReject: boolean;
}
