/**
 * CHANGE ORDERS SERVICE
 * 
 * Manages scope changes, budget adjustments, and client approvals.
 */

import { 
  Injectable, 
  Logger, 
  NotFoundException, 
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { v4 as uuid } from 'uuid';
import {
  ChangeOrder,
  ChangeOrderStatus,
  ChangeOrderLineItem,
  ChangeOrderHistoryEntry,
  CreateChangeOrderDto,
  UpdateChangeOrderDto,
  SendToClientDto,
  ClientApproveDto,
  ClientRejectDto,
  PMApproveDto,
  PMRejectDto,
  ChangeOrderResponse,
  ChangeOrderListResponse,
  ClientChangeOrderView,
} from './change-orders.types';

@Injectable()
export class ChangeOrdersService {
  private readonly logger = new Logger(ChangeOrdersService.name);
  
  // In-memory storage (replace with DB in production)
  private changeOrders = new Map<string, ChangeOrder>();
  private clientTokens = new Map<string, string>(); // token -> changeOrderId

  // ============================================================================
  // CRUD OPERATIONS
  // ============================================================================

  /**
   * Create a new change order
   */
  async create(dto: CreateChangeOrderDto, createdBy: string): Promise<ChangeOrderResponse> {
    const id = uuid();
    const expirationHours = dto.expirationHours || 72;
    const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);
    
    // Add IDs to line items
    const originalItems = dto.originalItems.map(item => ({ ...item, id: uuid() }));
    const proposedItems = dto.proposedItems.map(item => ({ ...item, id: uuid() }));
    
    // Calculate totals
    const originalTotal = originalItems.reduce((sum, item) => sum + item.total, 0);
    const newTotal = proposedItems.reduce((sum, item) => sum + item.total, 0);
    const priceDelta = newTotal - originalTotal;

    const changeOrder: ChangeOrder = {
      id,
      orderId: dto.orderId,
      quoteId: dto.quoteId,
      type: dto.type,
      title: dto.title,
      description: dto.description,
      reason: dto.reason,
      status: 'draft',
      originalItems,
      proposedItems,
      priceDelta,
      originalTotal,
      newTotal,
      createdBy,
      createdByRole: 'pm',
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
      history: [
        {
          id: uuid(),
          action: 'created',
          performedBy: createdBy,
          performedByRole: 'pm',
          timestamp: new Date().toISOString(),
        },
      ],
    };

    this.changeOrders.set(id, changeOrder);
    this.logger.log(`Created change order ${id} for order ${dto.orderId}`);

    return this.toResponse(changeOrder, 'pm');
  }

  /**
   * Update a draft change order
   */
  async update(id: string, dto: UpdateChangeOrderDto, updatedBy: string): Promise<ChangeOrderResponse> {
    const changeOrder = await this.getById(id);
    
    if (changeOrder.status !== 'draft') {
      throw new BadRequestException('Can only update draft change orders');
    }

    if (dto.title) changeOrder.title = dto.title;
    if (dto.description) changeOrder.description = dto.description;
    if (dto.reason) changeOrder.reason = dto.reason;
    
    if (dto.proposedItems) {
      changeOrder.proposedItems = dto.proposedItems.map(item => ({ ...item, id: uuid() }));
      changeOrder.newTotal = changeOrder.proposedItems.reduce((sum, item) => sum + item.total, 0);
      changeOrder.priceDelta = changeOrder.newTotal - changeOrder.originalTotal;
    }

    this.addHistory(changeOrder, 'updated', updatedBy, 'pm');
    this.logger.log(`Updated change order ${id}`);

    return this.toResponse(changeOrder, 'pm');
  }

  /**
   * Get change order by ID
   */
  async getById(id: string): Promise<ChangeOrder> {
    const changeOrder = this.changeOrders.get(id);
    if (!changeOrder) {
      throw new NotFoundException(`Change order ${id} not found`);
    }
    return changeOrder;
  }

  /**
   * Get change orders by order ID
   */
  async getByOrderId(orderId: string): Promise<ChangeOrderListResponse> {
    const orders = Array.from(this.changeOrders.values())
      .filter(co => co.orderId === orderId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      orders,
      total: orders.length,
      stats: {
        pending: orders.filter(o => ['draft', 'pending_review', 'pending_client'].includes(o.status)).length,
        approved: orders.filter(o => o.status === 'approved').length,
        rejected: orders.filter(o => o.status === 'rejected').length,
      },
    };
  }

  /**
   * Delete a draft change order
   */
  async delete(id: string): Promise<void> {
    const changeOrder = await this.getById(id);
    
    if (changeOrder.status !== 'draft') {
      throw new BadRequestException('Can only delete draft change orders');
    }

    this.changeOrders.delete(id);
    this.logger.log(`Deleted change order ${id}`);
  }

  // ============================================================================
  // WORKFLOW: PM ACTIONS
  // ============================================================================

  /**
   * Submit change order for internal review
   */
  async submitForReview(id: string, submittedBy: string, notes?: string): Promise<ChangeOrderResponse> {
    const changeOrder = await this.getById(id);
    
    if (changeOrder.status !== 'draft') {
      throw new BadRequestException('Can only submit draft change orders for review');
    }

    changeOrder.status = 'pending_review';
    this.addHistory(changeOrder, 'submitted_for_review', submittedBy, 'pm', { notes });
    
    this.logger.log(`Change order ${id} submitted for review`);

    return this.toResponse(changeOrder, 'pm');
  }

  /**
   * PM approves and sends to client
   */
  async sendToClient(dto: SendToClientDto, approvedBy: string): Promise<ChangeOrderResponse> {
    const changeOrder = await this.getById(dto.changeOrderId);
    
    if (!['draft', 'pending_review'].includes(changeOrder.status)) {
      throw new BadRequestException('Cannot send to client from current status');
    }

    // Generate client token
    const clientToken = `co_client_${uuid().replace(/-/g, '')}`;
    this.clientTokens.set(clientToken, changeOrder.id);

    changeOrder.status = 'pending_client';
    changeOrder.reviewedBy = approvedBy;
    changeOrder.reviewedAt = new Date().toISOString();
    changeOrder.reviewNotes = dto.message;
    
    this.addHistory(changeOrder, 'sent_to_client', approvedBy, 'pm', { message: dto.message });
    
    this.logger.log(`Change order ${dto.changeOrderId} sent to client`);

    // TODO: Send email notification to client
    // await this.notificationService.sendChangeOrderEmail(changeOrder, clientToken);

    return this.toResponse(changeOrder, 'pm');
  }

  /**
   * PM rejects a change order
   */
  async pmReject(dto: PMRejectDto, rejectedBy: string): Promise<ChangeOrderResponse> {
    const changeOrder = await this.getById(dto.changeOrderId);
    
    if (!['draft', 'pending_review'].includes(changeOrder.status)) {
      throw new BadRequestException('Cannot reject from current status');
    }

    changeOrder.status = 'rejected';
    changeOrder.reviewedBy = rejectedBy;
    changeOrder.reviewedAt = new Date().toISOString();
    changeOrder.reviewNotes = dto.reason;
    
    this.addHistory(changeOrder, 'pm_rejected', rejectedBy, 'pm', { reason: dto.reason });
    
    this.logger.log(`Change order ${dto.changeOrderId} rejected by PM`);

    return this.toResponse(changeOrder, 'pm');
  }

  // ============================================================================
  // WORKFLOW: CLIENT ACTIONS
  // ============================================================================

  /**
   * Get change order for client view (via token)
   */
  async getClientView(clientToken: string): Promise<ClientChangeOrderView> {
    const changeOrderId = this.clientTokens.get(clientToken);
    if (!changeOrderId) {
      throw new NotFoundException('Invalid or expired token');
    }

    const changeOrder = await this.getById(changeOrderId);
    
    // Check if expired
    if (changeOrder.expiresAt && new Date(changeOrder.expiresAt) < new Date()) {
      changeOrder.status = 'expired';
      throw new BadRequestException('This change order has expired');
    }

    return {
      id: changeOrder.id,
      projectName: `Order ${changeOrder.orderId}`, // Would fetch from order
      title: changeOrder.title,
      description: changeOrder.description,
      reason: changeOrder.reason,
      originalItems: changeOrder.originalItems,
      proposedItems: changeOrder.proposedItems,
      priceDelta: changeOrder.priceDelta,
      originalTotal: changeOrder.originalTotal,
      newTotal: changeOrder.newTotal,
      createdAt: changeOrder.createdAt,
      expiresAt: changeOrder.expiresAt,
      canApprove: changeOrder.status === 'pending_client',
      canReject: changeOrder.status === 'pending_client',
    };
  }

  /**
   * Client approves change order
   */
  async clientApprove(dto: ClientApproveDto): Promise<ChangeOrder> {
    const changeOrderId = this.clientTokens.get(dto.clientToken);
    if (!changeOrderId || changeOrderId !== dto.changeOrderId) {
      throw new ForbiddenException('Invalid token');
    }

    const changeOrder = await this.getById(dto.changeOrderId);
    
    if (changeOrder.status !== 'pending_client') {
      throw new BadRequestException('Cannot approve: not pending client approval');
    }

    // Check expiration
    if (changeOrder.expiresAt && new Date(changeOrder.expiresAt) < new Date()) {
      changeOrder.status = 'expired';
      throw new BadRequestException('This change order has expired');
    }

    changeOrder.status = 'approved';
    changeOrder.clientApprovedAt = new Date().toISOString();
    
    this.addHistory(changeOrder, 'client_approved', 'client', 'client', { 
      signature: dto.signature 
    });
    
    // Invalidate token
    this.clientTokens.delete(dto.clientToken);
    
    this.logger.log(`Change order ${dto.changeOrderId} approved by client`);

    // TODO: Apply changes to order
    // await this.orderService.applyChangeOrder(changeOrder);

    return changeOrder;
  }

  /**
   * Client rejects change order
   */
  async clientReject(dto: ClientRejectDto): Promise<ChangeOrder> {
    const changeOrderId = this.clientTokens.get(dto.clientToken);
    if (!changeOrderId || changeOrderId !== dto.changeOrderId) {
      throw new ForbiddenException('Invalid token');
    }

    const changeOrder = await this.getById(dto.changeOrderId);
    
    if (changeOrder.status !== 'pending_client') {
      throw new BadRequestException('Cannot reject: not pending client approval');
    }

    changeOrder.status = 'rejected';
    changeOrder.clientRejectedAt = new Date().toISOString();
    changeOrder.clientRejectionReason = dto.reason;
    
    this.addHistory(changeOrder, 'client_rejected', 'client', 'client', { 
      reason: dto.reason 
    });
    
    // Invalidate token
    this.clientTokens.delete(dto.clientToken);
    
    this.logger.log(`Change order ${dto.changeOrderId} rejected by client: ${dto.reason}`);

    return changeOrder;
  }

  // ============================================================================
  // CRON: EXPIRATION
  // ============================================================================

  /**
   * Expire old change orders (runs hourly)
   */
  @Cron(CronExpression.EVERY_HOUR)
  async expireChangeOrders(): Promise<void> {
    const now = new Date();
    let expiredCount = 0;
    
    for (const changeOrder of this.changeOrders.values()) {
      if (
        changeOrder.status === 'pending_client' &&
        changeOrder.expiresAt &&
        new Date(changeOrder.expiresAt) < now
      ) {
        changeOrder.status = 'expired';
        this.addHistory(changeOrder, 'expired', 'system', 'system');
        expiredCount++;
      }
    }
    
    if (expiredCount > 0) {
      this.logger.log(`Expired ${expiredCount} change orders`);
    }
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private addHistory(
    changeOrder: ChangeOrder, 
    action: string, 
    performedBy: string,
    role: 'pm' | 'client' | 'system',
    details?: Record<string, unknown>,
  ): void {
    changeOrder.history.push({
      id: uuid(),
      action,
      performedBy,
      performedByRole: role,
      timestamp: new Date().toISOString(),
      details,
    });
  }

  private toResponse(changeOrder: ChangeOrder, viewerRole: 'pm' | 'client'): ChangeOrderResponse {
    const isPm = viewerRole === 'pm';
    const status = changeOrder.status;
    
    return {
      changeOrder,
      canEdit: isPm && status === 'draft',
      canSubmit: isPm && status === 'draft',
      canApprove: isPm && status === 'pending_review',
      canReject: isPm && ['draft', 'pending_review'].includes(status),
      canSendToClient: isPm && ['draft', 'pending_review'].includes(status),
    };
  }
}
