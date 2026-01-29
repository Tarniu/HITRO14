/**
 * CHANGE ORDERS CONTROLLER
 * 
 * REST API for managing scope changes and client approvals.
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ChangeOrdersService } from './change-orders.service';
import {
  CreateChangeOrderDto,
  UpdateChangeOrderDto,
  SendToClientDto,
  ClientApproveDto,
  ClientRejectDto,
  PMRejectDto,
  ChangeOrder,
  ChangeOrderResponse,
  ChangeOrderListResponse,
  ClientChangeOrderView,
} from './change-orders.types';

@Controller('change-orders')
export class ChangeOrdersController {
  private readonly logger = new Logger(ChangeOrdersController.name);
  
  constructor(private readonly changeOrdersService: ChangeOrdersService) {}

  // ============================================================================
  // CRUD ENDPOINTS
  // ============================================================================

  /**
   * Create a new change order
   * 
   * POST /change-orders
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateChangeOrderDto,
  ): Promise<ChangeOrderResponse> {
    this.logger.log(`Creating change order for order ${dto.orderId}`);
    // In production, get user from auth context
    return this.changeOrdersService.create(dto, 'pm-user-id');
  }

  /**
   * Get change order by ID
   * 
   * GET /change-orders/:id
   */
  @Get(':id')
  async getById(
    @Param('id') id: string,
  ): Promise<ChangeOrder> {
    return this.changeOrdersService.getById(id);
  }

  /**
   * Get change orders by order ID
   * 
   * GET /change-orders/by-order/:orderId
   */
  @Get('by-order/:orderId')
  async getByOrderId(
    @Param('orderId') orderId: string,
  ): Promise<ChangeOrderListResponse> {
    return this.changeOrdersService.getByOrderId(orderId);
  }

  /**
   * Update a draft change order
   * 
   * PUT /change-orders/:id
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateChangeOrderDto,
  ): Promise<ChangeOrderResponse> {
    this.logger.log(`Updating change order ${id}`);
    return this.changeOrdersService.update(id, dto, 'pm-user-id');
  }

  /**
   * Delete a draft change order
   * 
   * DELETE /change-orders/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: string,
  ): Promise<void> {
    this.logger.log(`Deleting change order ${id}`);
    return this.changeOrdersService.delete(id);
  }

  // ============================================================================
  // PM WORKFLOW ENDPOINTS
  // ============================================================================

  /**
   * Submit for internal review
   * 
   * POST /change-orders/:id/submit-for-review
   */
  @Post(':id/submit-for-review')
  async submitForReview(
    @Param('id') id: string,
    @Body() body: { notes?: string },
  ): Promise<ChangeOrderResponse> {
    this.logger.log(`Submitting change order ${id} for review`);
    return this.changeOrdersService.submitForReview(id, 'pm-user-id', body.notes);
  }

  /**
   * Send to client for approval
   * 
   * POST /change-orders/:id/send-to-client
   */
  @Post(':id/send-to-client')
  async sendToClient(
    @Param('id') id: string,
    @Body() body: { message?: string },
  ): Promise<ChangeOrderResponse> {
    this.logger.log(`Sending change order ${id} to client`);
    return this.changeOrdersService.sendToClient(
      { changeOrderId: id, message: body.message },
      'pm-user-id'
    );
  }

  /**
   * PM rejects change order
   * 
   * POST /change-orders/:id/pm-reject
   */
  @Post(':id/pm-reject')
  async pmReject(
    @Param('id') id: string,
    @Body() body: { reason: string },
  ): Promise<ChangeOrderResponse> {
    this.logger.log(`PM rejecting change order ${id}`);
    return this.changeOrdersService.pmReject(
      { changeOrderId: id, reason: body.reason },
      'pm-user-id'
    );
  }

  // ============================================================================
  // CLIENT PORTAL ENDPOINTS
  // ============================================================================

  /**
   * Get change order for client view
   * 
   * GET /change-orders/client/view?token=xxx
   */
  @Get('client/view')
  async getClientView(
    @Query('token') token: string,
  ): Promise<ClientChangeOrderView> {
    this.logger.log(`Client viewing change order with token ${token.substring(0, 10)}...`);
    return this.changeOrdersService.getClientView(token);
  }

  /**
   * Client approves change order
   * 
   * POST /change-orders/client/approve
   */
  @Post('client/approve')
  async clientApprove(
    @Body() dto: ClientApproveDto,
  ): Promise<ChangeOrder> {
    this.logger.log(`Client approving change order ${dto.changeOrderId}`);
    return this.changeOrdersService.clientApprove(dto);
  }

  /**
   * Client rejects change order
   * 
   * POST /change-orders/client/reject
   */
  @Post('client/reject')
  async clientReject(
    @Body() dto: ClientRejectDto,
  ): Promise<ChangeOrder> {
    this.logger.log(`Client rejecting change order ${dto.changeOrderId}`);
    return this.changeOrdersService.clientReject(dto);
  }
}
