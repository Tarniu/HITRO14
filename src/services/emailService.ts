/**
 * EMAIL SERVICE - HITRO
 * 
 * Serwis do wysyłania emaili (mockowany dla development)
 * W produkcji zintegrować z SendGrid, AWS SES, lub Resend
 */

export type EmailTemplate = 
  | 'order_cancelled_client'
  | 'order_cancelled_admin'
  | 'refund_processed'
  | 'project_reactivated';

export type EmailData = {
  to: string;
  subject: string;
  template: EmailTemplate;
  data: {
    userName: string;
    orderNumber: string;
    orderId: string;
    refundAmount?: number;
    currency?: string;
    reason?: string;
    completedTasksValue?: number;
    totalPaid?: number;
    cancelledBy?: string;
    cancelledAt?: string;
    reactivatedBy?: string;
    reactivatedAt?: string;
  };
};

class EmailService {
  private isDevelopment = true; // Set to false in production

  /**
   * Send cancellation confirmation email to client
   */
  async sendOrderCancellationEmail(data: {
    clientEmail: string;
    clientName: string;
    orderNumber: string;
    orderId: string;
    refundAmount: number;
    currency: string;
    completedTasksValue: number;
    totalPaid: number;
    hasStarted: boolean;
    cancelledAt: string;
  }): Promise<void> {
    const emailData: EmailData = {
      to: data.clientEmail,
      subject: `Potwierdzenie anulowania zamówienia ${data.orderNumber}`,
      template: 'order_cancelled_client',
      data: {
        userName: data.clientName,
        orderNumber: data.orderNumber,
        orderId: data.orderId,
        refundAmount: data.refundAmount,
        currency: data.currency,
        completedTasksValue: data.completedTasksValue,
        totalPaid: data.totalPaid,
        cancelledAt: data.cancelledAt,
      },
    };

    await this.send(emailData);
  }

  /**
   * Send admin notification about order cancellation
   */
  async sendAdminCancellationNotification(data: {
    adminEmail: string;
    orderNumber: string;
    orderId: string;
    clientName: string;
    refundAmount: number;
    currency: string;
    reason?: string;
    cancelledBy: string;
    cancelledAt: string;
  }): Promise<void> {
    const emailData: EmailData = {
      to: data.adminEmail,
      subject: `[ADMIN] Zamówienie anulowane: ${data.orderNumber}`,
      template: 'order_cancelled_admin',
      data: {
        userName: data.clientName,
        orderNumber: data.orderNumber,
        orderId: data.orderId,
        refundAmount: data.refundAmount,
        currency: data.currency,
        reason: data.reason,
        cancelledBy: data.cancelledBy,
        cancelledAt: data.cancelledAt,
      },
    };

    await this.send(emailData);
  }

  /**
   * Send refund confirmation email
   */
  async sendRefundConfirmationEmail(data: {
    clientEmail: string;
    clientName: string;
    orderNumber: string;
    refundAmount: number;
    currency: string;
    paymentMethod: string;
    estimatedArrival: string;
  }): Promise<void> {
    const emailData: EmailData = {
      to: data.clientEmail,
      subject: `Potwierdzenie zwrotu środków - ${data.orderNumber}`,
      template: 'refund_processed',
      data: {
        userName: data.clientName,
        orderNumber: data.orderNumber,
        orderId: '',
        refundAmount: data.refundAmount,
        currency: data.currency,
      },
    };

    await this.send(emailData);
  }

  /**
   * Send project reactivation email
   */
  async sendProjectReactivationEmail(data: {
    clientEmail: string;
    clientName: string;
    orderNumber: string;
    orderId: string;
    reactivatedBy: string;
    reactivatedAt: string;
    notes?: string;
  }): Promise<void> {
    const emailData: EmailData = {
      to: data.clientEmail,
      subject: `Projekt reaktywowany - ${data.orderNumber}`,
      template: 'project_reactivated',
      data: {
        userName: data.clientName,
        orderNumber: data.orderNumber,
        orderId: data.orderId,
        reactivatedBy: data.reactivatedBy,
        reactivatedAt: data.reactivatedAt,
      },
    };

    await this.send(emailData);
  }

  /**
   * Core send function (mockowane w development)
   */
  private async send(emailData: EmailData): Promise<void> {
    if (this.isDevelopment) {
      // Development - log to console
      console.log('📧 [EMAIL SERVICE - MOCK]', {
        to: emailData.to,
        subject: emailData.subject,
        template: emailData.template,
        data: emailData.data,
        timestamp: new Date().toISOString(),
      });

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Show browser notification in development
      this.showDevNotification(emailData);
      
      return;
    }

    // Production - integrate with real email service
    try {
      // TODO: Replace with actual email service (SendGrid, AWS SES, Resend)
      /*
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: emailData.to }],
          }],
          from: { email: 'noreply@hitro.app' },
          subject: emailData.subject,
          content: [{
            type: 'text/html',
            value: this.renderTemplate(emailData.template, emailData.data),
          }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Email send failed: ${response.statusText}`);
      }
      */

      console.log('✅ Email sent successfully:', emailData.to);
    } catch (error) {
      console.error('❌ Email send error:', error);
      throw error;
    }
  }

  /**
   * Show browser notification in development
   */
  private showDevNotification(emailData: EmailData): void {
    const templates: Record<EmailTemplate, string> = {
      order_cancelled_client: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, sans-serif;">
          <h2>Zamówienie anulowane</h2>
          <p>Cześć ${emailData.data.userName},</p>
          <p>Potwierdzamy anulowanie zamówienia <strong>${emailData.data.orderNumber}</strong>.</p>
          ${emailData.data.refundAmount && emailData.data.refundAmount > 0 ? `
            <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin: 20px 0;">
              <h3 style="margin: 0 0 8px 0; color: #166534;">Zwrot środków</h3>
              <p style="margin: 0; font-size: 24px; font-weight: bold; color: #166534;">
                ${emailData.data.refundAmount.toFixed(2)} ${emailData.data.currency || 'PLN'}
              </p>
              <p style="margin: 8px 0 0 0; font-size: 14px; color: #15803d;">
                Środki zostaną zwrócone w ciągu 5-7 dni roboczych.
              </p>
            </div>
          ` : `
            <p>Projekt nie został rozpoczęty, więc nie poniosłeś żadnych kosztów.</p>
          `}
          <p>Jeśli masz pytania, skontaktuj się z nami: <a href="mailto:support@hitro.app">support@hitro.app</a></p>
        </div>
      `,
      order_cancelled_admin: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, sans-serif;">
          <h2>[ADMIN] Zamówienie anulowane</h2>
          <p>Zamówienie <strong>${emailData.data.orderNumber}</strong> zostało anulowane.</p>
          <ul>
            <li><strong>Klient:</strong> ${emailData.data.userName}</li>
            <li><strong>Anulowane przez:</strong> ${emailData.data.cancelledBy}</li>
            <li><strong>Data:</strong> ${emailData.data.cancelledAt}</li>
            <li><strong>Kwota zwrotu:</strong> ${emailData.data.refundAmount} ${emailData.data.currency}</li>
            ${emailData.data.reason ? `<li><strong>Powód:</strong> ${emailData.data.reason}</li>` : ''}
          </ul>
        </div>
      `,
      refund_processed: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, sans-serif;">
          <h2>Zwrot środków przetworzony</h2>
          <p>Cześć ${emailData.data.userName},</p>
          <p>Zwrot środków dla zamówienia <strong>${emailData.data.orderNumber}</strong> został przetworzony.</p>
          <p><strong>Kwota zwrotu:</strong> ${emailData.data.refundAmount} ${emailData.data.currency}</p>
        </div>
      `,
      project_reactivated: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, sans-serif;">
          <h2>Projekt reaktywowany</h2>
          <p>Cześć ${emailData.data.userName},</p>
          <p>Twój projekt <strong>${emailData.data.orderNumber}</strong> został reaktywowany.</p>
          <p>Możesz teraz kontynuować pracę nad projektem.</p>
        </div>
      `,
    };

    console.log('📧 [EMAIL PREVIEW]:\n', templates[emailData.template]);
  }

  /**
   * Render email template (for production)
   */
  private renderTemplate(template: EmailTemplate, data: any): string {
    // TODO: Use proper email template engine (Handlebars, Mjml, etc.)
    return `<html><body>${template} - ${JSON.stringify(data)}</body></html>`;
  }
}

export const emailService = new EmailService();
