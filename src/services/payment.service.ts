/**
 * PAYMENT SERVICE
 * 
 * Abstraction layer for payment processing.
 * Supports Stripe and PayU (popular in Poland).
 */

// ============================================================================
// TYPES
// ============================================================================

export type PaymentProvider = 'stripe' | 'payu' | 'invoice';

export type PaymentStatus = 
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export interface PaymentIntent {
  id: string;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  status: PaymentStatus;
  clientSecret?: string; // For Stripe
  redirectUrl?: string; // For PayU
  metadata: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentRequest {
  quoteId: string;
  amount: number;
  currency?: string;
  provider: PaymentProvider;
  customerEmail: string;
  customerName: string;
  description: string;
  metadata?: Record<string, string>;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PaymentResult {
  success: boolean;
  paymentIntent?: PaymentIntent;
  error?: string;
  redirectRequired?: boolean;
  redirectUrl?: string;
}

export interface InvoiceRequest {
  quoteId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  companyName: string;
  companyNip: string;
  companyAddress: string;
  paymentTermDays: number;
  description: string;
}

export interface Invoice {
  id: string;
  number: string;
  quoteId: string;
  amount: number;
  dueDate: Date;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  pdfUrl?: string;
  createdAt: Date;
}

// ============================================================================
// PAYMENT SERVICE
// ============================================================================

class PaymentService {
  private baseUrl: string;
  
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  }
  
  /**
   * Create a new payment intent
   */
  async createPayment(request: CreatePaymentRequest): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(request),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.message || 'Payment creation failed',
        };
      }
      
      const data = await response.json();
      
      return {
        success: true,
        paymentIntent: data.paymentIntent,
        redirectRequired: data.redirectRequired,
        redirectUrl: data.redirectUrl,
      };
    } catch (error) {
      console.error('Payment creation error:', error);
      return {
        success: false,
        error: 'Błąd połączenia z systemem płatności',
      };
    }
  }
  
  /**
   * Check payment status
   */
  async getPaymentStatus(paymentIntentId: string): Promise<PaymentIntent | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/${paymentIntentId}`, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
      });
      
      if (!response.ok) {
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Payment status check error:', error);
      return null;
    }
  }
  
  /**
   * Confirm payment (for Stripe)
   */
  async confirmPayment(paymentIntentId: string, paymentMethodId: string): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/${paymentIntentId}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({ paymentMethodId }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.message || 'Payment confirmation failed',
        };
      }
      
      const data = await response.json();
      
      return {
        success: true,
        paymentIntent: data.paymentIntent,
      };
    } catch (error) {
      console.error('Payment confirmation error:', error);
      return {
        success: false,
        error: 'Błąd potwierdzenia płatności',
      };
    }
  }
  
  /**
   * Request invoice instead of immediate payment
   */
  async createInvoice(request: InvoiceRequest): Promise<{ success: boolean; invoice?: Invoice; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/invoices/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(request),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.message || 'Invoice creation failed',
        };
      }
      
      const data = await response.json();
      
      return {
        success: true,
        invoice: data.invoice,
      };
    } catch (error) {
      console.error('Invoice creation error:', error);
      return {
        success: false,
        error: 'Błąd tworzenia faktury',
      };
    }
  }
  
  /**
   * Process refund
   */
  async refund(paymentIntentId: string, amount?: number, reason?: string): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/${paymentIntentId}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({ amount, reason }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.message || 'Refund failed',
        };
      }
      
      const data = await response.json();
      
      return {
        success: true,
        paymentIntent: data.paymentIntent,
      };
    } catch (error) {
      console.error('Refund error:', error);
      return {
        success: false,
        error: 'Błąd zwrotu środków',
      };
    }
  }
  
  private getAuthToken(): string {
    return localStorage.getItem('authToken') || '';
  }
}

// ============================================================================
// REACT HOOK
// ============================================================================

import { useState, useCallback } from 'react';

interface UsePaymentOptions {
  onSuccess?: (paymentIntent: PaymentIntent) => void;
  onError?: (error: string) => void;
  onRedirect?: (url: string) => void;
}

export function usePayment(options: UsePaymentOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);
  
  const paymentService = new PaymentService();
  
  const createPayment = useCallback(async (request: CreatePaymentRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await paymentService.createPayment(request);
      
      if (result.success && result.paymentIntent) {
        setPaymentIntent(result.paymentIntent);
        
        if (result.redirectRequired && result.redirectUrl) {
          options.onRedirect?.(result.redirectUrl);
          window.location.href = result.redirectUrl;
        } else {
          options.onSuccess?.(result.paymentIntent);
        }
      } else {
        setError(result.error || 'Nieznany błąd');
        options.onError?.(result.error || 'Nieznany błąd');
      }
      
      return result;
    } finally {
      setLoading(false);
    }
  }, [options]);
  
  const confirmPayment = useCallback(async (paymentMethodId: string) => {
    if (!paymentIntent) {
      setError('Brak aktywnej płatności');
      return null;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await paymentService.confirmPayment(paymentIntent.id, paymentMethodId);
      
      if (result.success && result.paymentIntent) {
        setPaymentIntent(result.paymentIntent);
        options.onSuccess?.(result.paymentIntent);
      } else {
        setError(result.error || 'Nieznany błąd');
        options.onError?.(result.error || 'Nieznany błąd');
      }
      
      return result;
    } finally {
      setLoading(false);
    }
  }, [paymentIntent, options]);
  
  const checkStatus = useCallback(async (paymentIntentId?: string) => {
    const id = paymentIntentId || paymentIntent?.id;
    if (!id) return null;
    
    const result = await paymentService.getPaymentStatus(id);
    if (result) {
      setPaymentIntent(result);
    }
    return result;
  }, [paymentIntent]);
  
  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setPaymentIntent(null);
  }, []);
  
  return {
    loading,
    error,
    paymentIntent,
    createPayment,
    confirmPayment,
    checkStatus,
    reset,
  };
}

// ============================================================================
// INVOICE HOOK
// ============================================================================

export function useInvoice() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  
  const paymentService = new PaymentService();
  
  const createInvoice = useCallback(async (request: InvoiceRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await paymentService.createInvoice(request);
      
      if (result.success && result.invoice) {
        setInvoice(result.invoice);
      } else {
        setError(result.error || 'Nieznany błąd');
      }
      
      return result;
    } finally {
      setLoading(false);
    }
  }, []);
  
  return {
    loading,
    error,
    invoice,
    createInvoice,
  };
}

// ============================================================================
// EXPORT
// ============================================================================

export const paymentService = new PaymentService();
export default paymentService;
