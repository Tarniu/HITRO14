/**
 * PAYMENT MODULE TYPES
 * 
 * Types for payment processing (Stripe, PayU, Invoice).
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export type PaymentProvider = 'stripe' | 'payu' | 'invoice';
export type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'completed' 
  | 'failed' 
  | 'refunded' 
  | 'partially_refunded'
  | 'cancelled';

export type InvoiceStatus = 
  | 'draft' 
  | 'sent' 
  | 'paid' 
  | 'overdue' 
  | 'cancelled';

export interface Payment {
  id: string;
  quoteId: string;
  orderId?: string;
  
  amount: number;
  currency: string;
  
  provider: PaymentProvider;
  providerPaymentId?: string;
  providerData?: Record<string, unknown>;
  
  status: PaymentStatus;
  
  clientEmail: string;
  clientName: string;
  
  description?: string;
  metadata?: Record<string, string>;
  
  paidAt?: string;
  refundedAt?: string;
  refundAmount?: number;
  refundReason?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  paymentId: string;
  
  amount: number;
  currency: string;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  
  clientInfo: ClientInfo;
  
  lineItems: InvoiceLineItem[];
  
  status: InvoiceStatus;
  
  issueDate: string;
  dueDate: string;
  paymentTermDays: number;
  
  pdfUrl?: string;
  sentAt?: string;
  paidAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface ClientInfo {
  name: string;
  email: string;
  company?: string;
  nip?: string; // Polish tax ID
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  vatRate: number;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreatePaymentDto {
  quoteId: string;
  amount: number;
  currency?: string; // Default: PLN
  provider: PaymentProvider;
  
  clientEmail: string;
  clientName: string;
  
  returnUrl: string;
  cancelUrl?: string;
  
  description?: string;
  metadata?: Record<string, string>;
}

export interface ConfirmPaymentDto {
  paymentId: string;
  providerPaymentId: string;
  providerData?: Record<string, unknown>;
}

export interface RefundPaymentDto {
  paymentId: string;
  amount?: number; // If not provided, full refund
  reason: string;
}

export interface CreateInvoiceDto {
  quoteId: string;
  clientInfo: ClientInfo;
  paymentTermDays?: number; // Default: 14
  lineItems?: InvoiceLineItem[];
  notes?: string;
}

export interface WebhookPayloadDto {
  provider: PaymentProvider;
  eventType: string;
  payload: Record<string, unknown>;
  signature?: string;
}

// ============================================================================
// RESPONSES
// ============================================================================

export interface PaymentIntentResponse {
  paymentId: string;
  clientSecret?: string; // For Stripe
  redirectUrl?: string; // For PayU
  provider: PaymentProvider;
  status: PaymentStatus;
}

export interface PaymentStatusResponse {
  paymentId: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  paidAt?: string;
}

export interface RefundResponse {
  paymentId: string;
  refundId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
}

export interface InvoiceResponse {
  invoice: Invoice;
  pdfUrl?: string;
  previewUrl?: string;
}
