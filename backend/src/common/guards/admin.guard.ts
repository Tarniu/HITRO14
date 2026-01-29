import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    // If an auth middleware populates req.user with { type }, trust it
    if (req.user && req.user.type === 'admin') return true;

    // Try Authorization Bearer <token>
    const authHeader = req.headers && (req.headers['authorization'] || req.headers['Authorization']);
    if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
      const token = authHeader.slice(7).trim();
      try {
        // Use Supabase Admin client to get user from token
        const { data, error } = await (this.supabase as any).auth.getUser(token);
        if (error) {
          // fall back to header guard
        } else if (data && data.user && data.user.id) {
          const userId = data.user.id;
          // Check users table for type === 'admin'
          // Support both `maybeSingle()` and direct promise result shapes in tests and different supabase clients
          try {
            const query: any = this.supabase.from('users').select('id,type').eq('id', userId);
            let result: any;
            if (typeof query.maybeSingle === 'function') {
              result = await query.maybeSingle();
            } else {
              // Some mocks return a promise directly from eq() - await it
              result = await query;
            }
            const userRec = result.data;
            const userErr = result.error;
            if (!userErr && userRec && userRec.type === 'admin') return true;
          } catch (e) {
            // ignore and continue to throw at the end
          }
        }
      } catch (e) {
        // ignore and try header fallback
      }
    }

    // No fallback headers anymore - require real auth or req.user set by middleware
    throw new ForbiddenException('Admin access required');
  }
}
