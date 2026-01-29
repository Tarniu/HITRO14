/**
 * PAYMENT CONTROLLER
 * 
 * REST API for payment processing.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Logger,
  Headers,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import {
  CreatePaymentDto,
  ConfirmPaymentDto,
  RefundPaymentDto,
  CreateInvoiceDto,
  WebhookPayloadDto,
  Payment,
  Invoice,
  PaymentIntentResponse,
  PaymentStatusResponse,
  RefundResponse,
  InvoiceResponse,
} from './payment.types';
import { Request } from 'express';

@Controller('payments')
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);
  
  constructor(private readonly paymentService: PaymentService) {}

  // ============================================================================
  // PAYMENT ENDPOINTS
  // ============================================================================

  /**
   * Create a new payment
   * 
   * POST /payments
   * 
   * Creates a payment intent with the specified provider.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPayment(
    @Body() dto: CreatePaymentDto,
  ): Promise<PaymentIntentResponse> {
    this.logger.log(`Creating ${dto.provider} payment for ${dto.amount} ${dto.currency || 'PLN'}`);
    return this.paymentService.createPayment(dto);
  }

  /**
   * Get payment by ID
   * 
   * GET /payments/:paymentId
   */
  @Get(':paymentId')
  async getPayment(
    @Param('paymentId') paymentId: string,
  ): Promise<Payment> {
    return this.paymentService.getPayment(paymentId);
  }

  /**
   * Get payment status
   * 
   * GET /payments/:paymentId/status
   */
  @Get(':paymentId/status')
  async getPaymentStatus(
    @Param('paymentId') paymentId: string,
  ): Promise<PaymentStatusResponse> {
    return this.paymentService.getPaymentStatus(paymentId);
  }

  /**
   * Confirm payment
   * 
   * POST /payments/confirm
   * 
   * Confirms a payment after provider callback.
   */
  @Post('confirm')
  async confirmPayment(
    @Body() dto: ConfirmPaymentDto,
  ): Promise<PaymentStatusResponse> {
    this.logger.log(`Confirming payment ${dto.paymentId}`);
    return this.paymentService.confirmPayment(dto);
  }

  /**
   * Process refund
   * 
   * POST /payments/:paymentId/refund
   */
  @Post(':paymentId/refund')
  async refundPayment(
    @Param('paymentId') paymentId: string,
    @Body() dto: Omit<RefundPaymentDto, 'paymentId'>,
  ): Promise<RefundResponse> {
    this.logger.log(`Processing refund for payment ${paymentId}`);
    return this.paymentService.refundPayment({ ...dto, paymentId });
  }

  /**
   * Get payments by quote ID
   * 
   * GET /payments/by-quote/:quoteId
   */
  @Get('by-quote/:quoteId')
  async getPaymentsByQuote(
    @Param('quoteId') quoteId: string,
  ): Promise<Payment[]> {
    return this.paymentService.getPaymentsByQuote(quoteId);
  }

  // ============================================================================
  // INVOICE ENDPOINTS
  // ============================================================================

  /**
   * Create an invoice
   * 
   * POST /payments/invoices
   */
  @Post('invoices')
  @HttpCode(HttpStatus.CREATED)
  async createInvoice(
    @Body() dto: CreateInvoiceDto,
  ): Promise<InvoiceResponse> {
    this.logger.log(`Creating invoice for quote ${dto.quoteId}`);
    return this.paymentService.createInvoice(dto);
  }

  /**
   * Get invoice by ID
   * 
   * GET /payments/invoices/:invoiceId
   */
  @Get('invoices/:invoiceId')
  async getInvoice(
    @Param('invoiceId') invoiceId: string,
  ): Promise<Invoice> {
    return this.paymentService.getInvoice(invoiceId);
  }

  /**
   * Send invoice to client
   * 
   * POST /payments/invoices/:invoiceId/send
   */
  @Post('invoices/:invoiceId/send')
  async sendInvoice(
    @Param('invoiceId') invoiceId: string,
  ): Promise<Invoice> {
    this.logger.log(`Sending invoice ${invoiceId}`);
    return this.paymentService.sendInvoice(invoiceId);
  }

  /**
   * Mark invoice as paid
   * 
   * POST /payments/invoices/:invoiceId/mark-paid
   */
  @Post('invoices/:invoiceId/mark-paid')
  async markInvoicePaid(
    @Param('invoiceId') invoiceId: string,
  ): Promise<Invoice> {
    this.logger.log(`Marking invoice ${invoiceId} as paid`);
    return this.paymentService.markInvoicePaid(invoiceId);
  }

  /**
   * Get invoices by quote ID
   * 
   * GET /payments/invoices/by-quote/:quoteId
   */
  @Get('invoices/by-quote/:quoteId')
  async getInvoicesByQuote(
    @Param('quoteId') quoteId: string,
  ): Promise<Invoice[]> {
    return this.paymentService.getInvoicesByQuote(quoteId);
  }

  // ============================================================================
  // WEBHOOK ENDPOINTS
  // ============================================================================

  /**
   * Stripe webhook
   * 
   * POST /payments/webhooks/stripe
   */
  @Post('webhooks/stripe')
  @HttpCode(HttpStatus.OK)
  async handleStripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ): Promise<{ received: boolean }> {
    this.logger.log('Received Stripe webhook');
    
    // Extract event type from body
    const body = req.body as Record<string, unknown>;
    
    return this.paymentService.handleWebhook({
      provider: 'stripe',
      eventType: body.type as string,
      payload: body,
      signature,
    });
  }

  /**
   * PayU webhook
   * 
   * POST /payments/webhooks/payu
   */
  @Post('webhooks/payu')
  @HttpCode(HttpStatus.OK)
  async handlePayUWebhook(
    @Headers('openpayu-signature') signature: string,
    @Body() body: Record<string, unknown>,
  ): Promise<{ received: boolean }> {
    this.logger.log('Received PayU webhook');
    
    const order = body.order as Record<string, unknown>;
    
    return this.paymentService.handleWebhook({
      provider: 'payu',
      eventType: order?.status as string || 'UNKNOWN',
      payload: body,
      signature,
    });
  }
}
