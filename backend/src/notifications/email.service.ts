import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendInvite(to: string, subject: string, html: string) {
    const provider = (process.env.EMAIL_PROVIDER || 'mock').toLowerCase();

    try {
      switch (provider) {
        case 'sendgrid':
          return await this.sendViaSendGrid(to, subject, html);
        case 'resend':
          return await this.sendViaResend(to, subject, html);
        default:
          this.logger.log(`📧 [mock] sendInvite to ${to}`);
          return { success: true, provider: 'mock' };
      }
    } catch (err) {
      this.logger.error('Failed to send invite email', err);
      return { success: false, error: String(err) };
    }
  }

  private async sendViaSendGrid(to: string, subject: string, html: string) {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) throw new Error('SENDGRID_API_KEY not configured');

    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: 'noreply@hitro.app', name: 'HITRO' },
        subject,
        content: [{ type: 'text/html', value: html }],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`SendGrid error: ${text}`);
    }

    return { success: true, provider: 'sendgrid' };
  }

  private async sendViaResend(to: string, subject: string, html: string) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error('RESEND_API_KEY not configured');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: 'HITRO <noreply@hitro.app>', to: [to], subject, html }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Resend error: ${text}`);
    }

    return { success: true, provider: 'resend' };
  }
}
