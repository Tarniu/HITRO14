/**
 * PAYMENT SERVICE
 * 
 * Unified payment processing for Stripe, PayU, and invoices.
 * Handles payment intents, confirmations, refunds, and webhooks.
 */

import { 
  Injectable, 
  Logger, 
  NotFoundException, 
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import {
  Payment,
  Invoice,
  PaymentProvider,
  PaymentStatus,
  InvoiceStatus,
  CreatePaymentDto,
  ConfirmPaymentDto,
  RefundPaymentDto,
  CreateInvoiceDto,
  WebhookPayloadDto,
  PaymentIntentResponse,
  PaymentStatusResponse,
  RefundResponse,
  InvoiceResponse,
  InvoiceLineItem,
} from './payment.types';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  
  // In-memory storage (replace with DB in production)
  private payments = new Map<string, Payment>();
  private invoices = new Map<string, Invoice>();
  private invoiceCounter = 1000;

  constructor(private readonly configService: ConfigService) {}

  // ============================================================================
  // PAYMENT CREATION
  // ============================================================================

  /**
   * Create a new payment intent
   */
  async createPayment(dto: CreatePaymentDto): Promise<PaymentIntentResponse> {
    const paymentId = uuid();
    const currency = dto.currency || 'PLN';
    
    const payment: Payment = {
      id: paymentId,
      quoteId: dto.quoteId,
      amount: dto.amount,
      currency,
      provider: dto.provider,
      status: 'pending',
      clientEmail: dto.clientEmail,
      clientName: dto.clientName,
      description: dto.description,
      metadata: dto.metadata,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Create provider-specific payment intent
    let response: PaymentIntentResponse;
    
    switch (dto.provider) {
      case 'stripe':
        response = await this.createStripePayment(payment, dto.returnUrl);
        break;
      case 'payu':
        response = await this.createPayUPayment(payment, dto.returnUrl, dto.cancelUrl);
        break;
      case 'invoice':
        response = await this.createInvoicePayment(payment);
        break;
      default:
        throw new BadRequestException(`Unsupported provider: ${dto.provider}`);
    }

    this.payments.set(paymentId, payment);
    this.logger.log(`Created payment ${paymentId} via ${dto.provider} for ${dto.amount} ${currency}`);
    
    return response;
  }

  private async createStripePayment(
    payment: Payment, 
    returnUrl: string
  ): Promise<PaymentIntentResponse> {
    const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    
    if (!stripeSecretKey) {
      this.logger.warn('Stripe not configured, using mock mode');
      // Mock mode for development
      payment.providerPaymentId = `pi_mock_${uuid().substring(0, 8)}`;
      payment.status = 'processing';
      
      return {
        paymentId: payment.id,
        clientSecret: `mock_secret_${payment.providerPaymentId}`,
        provider: 'stripe',
        status: 'processing',
      };
    }

    // In production, use Stripe SDK:
    // const stripe = new Stripe(stripeSecretKey);
    // const paymentIntent = await stripe.paymentIntents.create({...});
    
    // Mock for now
    payment.providerPaymentId = `pi_${uuid().substring(0, 24)}`;
    payment.status = 'processing';
    
    return {
      paymentId: payment.id,
      clientSecret: `${payment.providerPaymentId}_secret_mock`,
      provider: 'stripe',
      status: 'processing',
    };
  }

  private async createPayUPayment(
    payment: Payment,
    returnUrl: string,
    cancelUrl?: string,
  ): Promise<PaymentIntentResponse> {
    const payuPosId = this.configService.get<string>('PAYU_POS_ID');
    
    if (!payuPosId) {
      this.logger.warn('PayU not configured, using mock mode');
      payment.providerPaymentId = `payu_mock_${uuid().substring(0, 8)}`;
      payment.status = 'processing';
      
      return {
        paymentId: payment.id,
        redirectUrl: `https://secure.payu.com/mock/${payment.providerPaymentId}`,
        provider: 'payu',
        status: 'processing',
      };
    }

    // In production, use PayU SDK
    payment.providerPaymentId = `payu_${uuid().substring(0, 16)}`;
    payment.status = 'processing';
    
    return {
      paymentId: payment.id,
      redirectUrl: `https://secure.payu.com/pay/${payment.providerPaymentId}`,
      provider: 'payu',
      status: 'processing',
    };
  }

  private async createInvoicePayment(payment: Payment): Promise<PaymentIntentResponse> {
    // For invoice payments, mark as pending and wait for invoice creation
    payment.status = 'pending';
    
    return {
      paymentId: payment.id,
      provider: 'invoice',
      status: 'pending',
    };
  }

  // ============================================================================
  // PAYMENT CONFIRMATION & STATUS
  // ============================================================================

  /**
   * Confirm a payment (after provider callback)
   */
  async confirmPayment(dto: ConfirmPaymentDto): Promise<PaymentStatusResponse> {
    const payment = this.payments.get(dto.paymentId);
    if (!payment) {
      throw new NotFoundException(`Payment ${dto.paymentId} not found`);
    }

    payment.providerPaymentId = dto.providerPaymentId;
    payment.providerData = dto.providerData;
    payment.status = 'completed';
    payment.paidAt = new Date().toISOString();
    payment.updatedAt = new Date().toISOString();

    this.logger.log(`Payment ${dto.paymentId} confirmed`);

    return {
      paymentId: payment.id,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      paidAt: payment.paidAt,
    };
  }

  /**
   * Get payment status
   */
  async getPaymentStatus(paymentId: string): Promise<PaymentStatusResponse> {
    const payment = this.payments.get(paymentId);
    if (!payment) {
      throw new NotFoundException(`Payment ${paymentId} not found`);
    }

    return {
      paymentId: payment.id,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      paidAt: payment.paidAt,
    };
  }

  /**
   * Get payment by ID
   */
  async getPayment(paymentId: string): Promise<Payment> {
    const payment = this.payments.get(paymentId);
    if (!payment) {
      throw new NotFoundException(`Payment ${paymentId} not found`);
    }
    return payment;
  }

  /**
   * Get payments by quote ID
   */
  async getPaymentsByQuote(quoteId: string): Promise<Payment[]> {
    return Array.from(this.payments.values())
      .filter(p => p.quoteId === quoteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // ============================================================================
  // REFUNDS
  // ============================================================================

  /**
   * Process a refund
   */
  async refundPayment(dto: RefundPaymentDto): Promise<RefundResponse> {
    const payment = this.payments.get(dto.paymentId);
    if (!payment) {
      throw new NotFoundException(`Payment ${dto.paymentId} not found`);
    }

    if (payment.status !== 'completed') {
      throw new BadRequestException('Can only refund completed payments');
    }

    const refundAmount = dto.amount || payment.amount;
    
    if (refundAmount > payment.amount) {
      throw new BadRequestException('Refund amount exceeds payment amount');
    }

    // Process refund with provider
    const refundId = uuid();
    
    // In production, call provider refund API
    this.logger.log(`Processing refund ${refundId} for ${refundAmount} ${payment.currency}`);

    payment.status = refundAmount === payment.amount ? 'refunded' : 'partially_refunded';
    payment.refundedAt = new Date().toISOString();
    payment.refundAmount = (payment.refundAmount || 0) + refundAmount;
    payment.refundReason = dto.reason;
    payment.updatedAt = new Date().toISOString();

    return {
      paymentId: payment.id,
      refundId,
      amount: refundAmount,
      status: 'completed',
    };
  }

  // ============================================================================
  // INVOICES
  // ============================================================================

  /**
   * Create an invoice for a payment
   */
  async createInvoice(dto: CreateInvoiceDto): Promise<InvoiceResponse> {
    const invoiceId = uuid();
    this.invoiceCounter++;
    const invoiceNumber = `FV/${new Date().getFullYear()}/${String(this.invoiceCounter).padStart(5, '0')}`;
    
    // Get or create payment
    let payment = Array.from(this.payments.values())
      .find(p => p.quoteId === dto.quoteId && p.provider === 'invoice');
    
    if (!payment) {
      // Create a pending invoice payment
      const paymentId = uuid();
      payment = {
        id: paymentId,
        quoteId: dto.quoteId,
        amount: dto.lineItems?.reduce((sum, item) => sum + item.amount, 0) || 0,
        currency: 'PLN',
        provider: 'invoice',
        status: 'pending',
        clientEmail: dto.clientInfo.email,
        clientName: dto.clientInfo.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.payments.set(paymentId, payment);
    }

    const paymentTermDays = dto.paymentTermDays || 14;
    const issueDate = new Date();
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + paymentTermDays);

    // Calculate VAT (23% standard Polish VAT)
    const vatRate = 23;
    const lineItems: InvoiceLineItem[] = dto.lineItems || [{
      description: 'Usługi produkcji wideo',
      quantity: 1,
      unitPrice: payment.amount,
      amount: payment.amount,
      vatRate,
    }];

    const netAmount = lineItems.reduce((sum, item) => sum + item.amount, 0);
    const vatAmount = Math.round(netAmount * vatRate / 100);
    const totalAmount = netAmount + vatAmount;

    const invoice: Invoice = {
      id: invoiceId,
      invoiceNumber,
      paymentId: payment.id,
      amount: netAmount,
      currency: 'PLN',
      vatRate,
      vatAmount,
      totalAmount,
      clientInfo: dto.clientInfo,
      lineItems,
      status: 'draft',
      issueDate: issueDate.toISOString(),
      dueDate: dueDate.toISOString(),
      paymentTermDays,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.invoices.set(invoiceId, invoice);
    payment.amount = totalAmount;
    
    this.logger.log(`Created invoice ${invoiceNumber} for ${totalAmount} PLN`);

    return {
      invoice,
      previewUrl: `/api/invoices/${invoiceId}/preview`,
    };
  }

  /**
   * Send invoice to client
   */
  async sendInvoice(invoiceId: string): Promise<Invoice> {
    const invoice = this.invoices.get(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice ${invoiceId} not found`);
    }

    // TODO: Integrate with email service
    invoice.status = 'sent';
    invoice.sentAt = new Date().toISOString();
    invoice.updatedAt = new Date().toISOString();

    // Generate PDF
    invoice.pdfUrl = `/api/invoices/${invoiceId}/pdf`;

    this.logger.log(`Sent invoice ${invoice.invoiceNumber} to ${invoice.clientInfo.email}`);

    return invoice;
  }

  /**
   * Mark invoice as paid
   */
  async markInvoicePaid(invoiceId: string): Promise<Invoice> {
    const invoice = this.invoices.get(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice ${invoiceId} not found`);
    }

    invoice.status = 'paid';
    invoice.paidAt = new Date().toISOString();
    invoice.updatedAt = new Date().toISOString();

    // Update associated payment
    const payment = this.payments.get(invoice.paymentId);
    if (payment) {
      payment.status = 'completed';
      payment.paidAt = invoice.paidAt;
      payment.updatedAt = new Date().toISOString();
    }

    this.logger.log(`Invoice ${invoice.invoiceNumber} marked as paid`);

    return invoice;
  }

  /**
   * Get invoice by ID
   */
  async getInvoice(invoiceId: string): Promise<Invoice> {
    const invoice = this.invoices.get(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice ${invoiceId} not found`);
    }
    return invoice;
  }

  /**
   * Get invoices by quote ID
   */
  async getInvoicesByQuote(quoteId: string): Promise<Invoice[]> {
    const payments = await this.getPaymentsByQuote(quoteId);
    const paymentIds = new Set(payments.map(p => p.id));
    
    return Array.from(this.invoices.values())
      .filter(inv => paymentIds.has(inv.paymentId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // ============================================================================
  // WEBHOOKS
  // ============================================================================

  /**
   * Process provider webhook
   */
  async handleWebhook(dto: WebhookPayloadDto): Promise<{ received: boolean }> {
    this.logger.log(`Received webhook from ${dto.provider}: ${dto.eventType}`);

    // Verify signature in production
    // if (!this.verifyWebhookSignature(dto)) {
    //   throw new BadRequestException('Invalid webhook signature');
    // }

    switch (dto.provider) {
      case 'stripe':
        await this.handleStripeWebhook(dto);
        break;
      case 'payu':
        await this.handlePayUWebhook(dto);
        break;
      default:
        this.logger.warn(`Unknown webhook provider: ${dto.provider}`);
    }

    return { received: true };
  }

  private async handleStripeWebhook(dto: WebhookPayloadDto): Promise<void> {
    const { eventType, payload } = dto;
    
    switch (eventType) {
      case 'payment_intent.succeeded': {
        const paymentIntentId = (payload as Record<string, unknown>).id as string;
        const payment = Array.from(this.payments.values())
          .find(p => p.providerPaymentId === paymentIntentId);
        
        if (payment) {
          payment.status = 'completed';
          payment.paidAt = new Date().toISOString();
          payment.updatedAt = new Date().toISOString();
          this.logger.log(`Stripe payment ${payment.id} completed`);
        }
        break;
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntentId = (payload as Record<string, unknown>).id as string;
        const payment = Array.from(this.payments.values())
          .find(p => p.providerPaymentId === paymentIntentId);
        
        if (payment) {
          payment.status = 'failed';
          payment.updatedAt = new Date().toISOString();
          this.logger.log(`Stripe payment ${payment.id} failed`);
        }
        break;
      }
    }
  }

  private async handlePayUWebhook(dto: WebhookPayloadDto): Promise<void> {
    const { eventType, payload } = dto;
    const orderId = (payload as Record<string, unknown>).orderId as string;
    
    const payment = Array.from(this.payments.values())
      .find(p => p.providerPaymentId === orderId);
    
    if (!payment) {
      this.logger.warn(`PayU order ${orderId} not found`);
      return;
    }

    switch (eventType) {
      case 'ORDER_COMPLETED':
        payment.status = 'completed';
        payment.paidAt = new Date().toISOString();
        break;
      case 'ORDER_CANCELED':
        payment.status = 'cancelled';
        break;
      case 'ORDER_REJECTED':
        payment.status = 'failed';
        break;
    }
    
    payment.updatedAt = new Date().toISOString();
    this.logger.log(`PayU payment ${payment.id} status: ${payment.status}`);
  }

  // ============================================================================
  // OVERDUE CHECKS
  // ============================================================================

  /**
   * Check for overdue invoices (called by cron)
   */
  async checkOverdueInvoices(): Promise<Invoice[]> {
    const now = new Date();
    const overdueInvoices: Invoice[] = [];

    for (const invoice of this.invoices.values()) {
      if (invoice.status === 'sent' && new Date(invoice.dueDate) < now) {
        invoice.status = 'overdue';
        invoice.updatedAt = now.toISOString();
        overdueInvoices.push(invoice);
        
        this.logger.warn(`Invoice ${invoice.invoiceNumber} is overdue`);
      }
    }

    return overdueInvoices;
  }
}
