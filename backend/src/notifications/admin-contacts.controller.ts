import { Controller, Get, Post, Query, Body, Param, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { SUPABASE_CLIENT } from '../core/database/database.module';
import type { SupabaseClient } from '@supabase/supabase-js';
import { IsOptional, IsEmail, IsUUID } from 'class-validator';

class ResendInviteDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}

@Controller('admin/contacts')
export class AdminContactsController {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  @Get('history')
  async history(@Query('email') email?: string, @Query('userId') userId?: string) {
    if (!email && !userId) throw new BadRequestException('Provide email or userId');

    const notifs: any[] = [];
    const audits: any[] = [];

    try {
      if (userId) {
        const { data: n1 } = await this.supabase
          .from('notifications')
          .select('*')
          .eq('recipient_user_id', userId)
          .order('created_at', { ascending: false })
          .limit(100);
        if (n1) notifs.push(...n1);

        const { data: a1 } = await this.supabase
          .from('audit_log')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(100);
        if (a1) audits.push(...a1);
      }

      if (email) {
        // Notifications mentioning email in subject/message or metadata->>email
        const { data: n2 } = await this.supabase
          .from('notifications')
          .select('*')
          .or(`subject.ilike.%${email}%,message.ilike.%${email}%`)
          .order('created_at', { ascending: false })
          .limit(100);
        if (n2) notifs.push(...n2);

        // Try metadata email equality
        const { data: n3 } = await this.supabase
          .from('notifications')
          .select('*')
          .filter("metadata->>email", 'eq', email)
          .order('created_at', { ascending: false })
          .limit(100);
        if (n3) notifs.push(...n3);

        // Look for notifications recorded specifically against recipient_email
        const { data: n4 } = await this.supabase
          .from('notifications')
          .select('*')
          .eq('recipient_email', email)
          .order('created_at', { ascending: false })
          .limit(100);
        if (n4) notifs.push(...n4);

        // Query audit_log by email in details JSON field
        const { data: a2, error: a2Error } = await this.supabase
          .from('audit_log')
          .select('*')
          .eq('details->>email', email)
          .order('created_at', { ascending: false })
          .limit(100);
        if (a2Error) {
          console.warn('[AdminContacts] audit_log query error:', a2Error);
        }
        if (a2) audits.push(...a2);
      }
    } catch (err) {
      // ignore and return whatever we have
      console.warn('Failed to fetch contact history', err);
    }

    // Deduplicate by id
    const uniqNotifs = Array.from(new Map(notifs.map((n: any) => [n.id, n])).values());
    const uniqAudits = Array.from(new Map(audits.map((a: any) => [a.id, a])).values());

    return { notifications: uniqNotifs, auditLog: uniqAudits };
  }

  @Post('resend')
  async resendInvite(@Body() body: ResendInviteDto) {
    const { userId, email } = body;
    if (!userId && !email) throw new BadRequestException('Provide userId or email');

    // Try to find user by id or email
    let user: any = null;
    try {
      if (userId) {
        const { data: u } = await this.supabase.from('users').select('*').eq('id', userId).maybeSingle();
        user = u || null;
      }

      if (!user && email) {
        const { data: u2 } = await this.supabase.from('users').select('*').eq('email', email).maybeSingle();
        user = u2 || null;
      }

      const tenantId = process.env.DEFAULT_TENANT_ID;
      if (!tenantId) {
        console.error('Missing DEFAULT_TENANT_ID env var');
        throw new BadRequestException('Server not configured: DEFAULT_TENANT_ID missing');
      }

      const recipient_user_id = user?.id || null;
      const recipient_type = (user?.type || 'client').toUpperCase();
      const targetEmail = email || (user && user.email);

      const payload = {
        tenant_id: tenantId,
        recipient_user_id,
        recipient_email: targetEmail || null,
        recipient_type,
        type: 'invitation',
        priority: 'NORMAL',
        channel: 'EMAIL',
        subject: 'Zaproszenie do Hitro',
        message: `Zaproszenie wysłane do ${targetEmail || 'adresu email'}`,
        metadata: { email: targetEmail || null, reason: 'resend_invite' },
        status: 'PENDING',
        created_by: null,
      } as any;

      // Helpful debug logging for runtime issues (tenant id, target email)
      console.log('[AdminContacts] Resend payload:', JSON.stringify({
        tenantId,
        recipient_user_id: recipient_user_id ? '[has id]' : null,
        recipient_email: payload.recipient_email,
        recipient_type: payload.recipient_type,
      }));

      // Try inserting notification; if the DB doesn't have recipient_email column
      // (migration not applied), retry without it. Provide clearer error messages for
      // NOT NULL recipient_user_id constraint.
      let inserted: any = null;
      try {
        const res = await this.supabase.from('notifications').insert(payload).select().single();
        inserted = res.data;
        if (res.error) throw res.error;
      } catch (insertError: any) {
        console.warn('Initial notification insert failed', insertError?.message || insertError);

        // Detect missing column error from Supabase / PostgREST
        const missingColumn = insertError?.message?.includes("Could not find the 'recipient_email' column") ||
          (insertError?.details && insertError.details.includes("recipient_email"));

        if (missingColumn) {
          // Retry without recipient_email for backward compatibility
          const { recipient_email: _drop, ...payloadNoEmail } = payload as any;
          try {
            const r2: any = await this.supabase.from('notifications').insert(payloadNoEmail).select().single();
            inserted = r2.data;
            if (r2.error) throw r2.error;
          } catch (err2: any) {
            console.error('Retry insert without recipient_email failed', err2);
            // If recipient_user_id is required by schema, surface a clear message
            if (err2?.code === '23502' || (err2?.message && err2.message.includes('null value in column "recipient_user_id"')) ) {
              throw new BadRequestException('Database requires recipient_user_id to be NOT NULL — run migrations to allow external emails or provide userId');
            }

            throw new BadRequestException('Failed to create notification');
          }
        }

        // Other insert errors
        if (!inserted) {
          console.error('Failed to insert notification', insertError);
          // Specific: null recipient_user_id constraint
          if (insertError?.code === '23502' || (insertError?.message && insertError.message.includes('null value in column "recipient_user_id"'))) {
            throw new BadRequestException('Database requires recipient_user_id to be NOT NULL — run migrations to allow external emails or provide userId');
          }

          throw new BadRequestException('Failed to create notification');
        }
      }

      // Record in audit_log
      try {
        const auditResult = await this.supabase.from('audit_log').insert({
          tenant_id: tenantId,
          user_id: recipient_user_id,
          action: 'invite.resend',
          resource_type: 'user',
          resource_id: recipient_user_id,
          details: { email: targetEmail || null },
        });
        
        if (auditResult.error) {
          console.error('[AdminContacts] Failed to insert audit_log:', auditResult.error);
        } else {
          console.log('[AdminContacts] Audit log inserted successfully');
        }
      } catch (auditErr) {
        console.error('[AdminContacts] Exception inserting audit_log:', auditErr);
      }

      // Attempt to send email immediately (if target email present)
      if (targetEmail) {
        try {
          // Dynamically import EmailService to avoid circular deps
          const { EmailService } = await import('./email.service');
          const emailSvc = new EmailService();

          const html = `<p>Zaproszenie do platformy HITRO.</p><p>Kliknij <a href=\"https://app.hitro.app/invite?email=${encodeURIComponent(targetEmail)}\">tutaj</a> aby aktywować konto.</p>`;
          const result = await emailSvc.sendInvite(targetEmail, 'Zaproszenie do Hitro', html);

          // Update notification status based on send result
          if (result && result.success) {
            await this.supabase.from('notifications').update({ status: 'SENT' }).eq('id', inserted.id);
            await this.supabase.from('notifications').update({ sent_at: new Date().toISOString() }).eq('id', inserted.id);
          } else {
            await this.supabase.from('notifications').update({ status: 'FAILED' }).eq('id', inserted.id);
          }
        } catch (err) {
          console.error('Failed to send invite email immediately', err);
          // leave notification as PENDING for retry by background job
          await this.supabase.from('notifications').update({ status: 'PENDING' }).eq('id', inserted.id);
        }
      }

      return { success: true, notification: inserted };
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      console.error('Failed to resend invite', err);
      throw new BadRequestException('Failed to resend invite');
    }
  }
}
