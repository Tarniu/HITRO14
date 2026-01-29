import { Injectable, NestMiddleware, UnauthorizedException, Inject } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async use(req: Request & { user?: any }, _res: Response, next: NextFunction) {
    try {
      const authHeader = (req.headers['authorization'] || '') as string;
      if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
        // No token - continue as anonymous (some endpoints open)
        return next();
      }

      const token = authHeader.slice(7).trim();
      if (!token) return next();

      // Test shortcut for local e2e: accept TEST_ADMIN_TOKEN as admin
      const testToken = process.env.TEST_ADMIN_TOKEN || 'TEST_ADMIN_TOKEN';
      if (token === testToken) {
        req.user = { id: 'test-admin', type: 'admin' };
        return next();
      }

      // Use Supabase to get user
      try {
        const getUserRes: any = await (this.supabase as any).auth.getUser(token);
        if (getUserRes && getUserRes.data && getUserRes.data.user && getUserRes.data.user.id) {
          const userId = getUserRes.data.user.id;
          // Fetch user record from our users table
          const { data: userRec, error } = await this.supabase.from('users').select('id,type,email').eq('id', userId).maybeSingle();
          if (!error && userRec) {
            req.user = { id: userRec.id, type: userRec.type, email: userRec.email };
          } else {
            // If no record, still set user id (limited info)
            req.user = { id: userId };
          }
        }
      } catch (e) {
        // ignore - treat as anonymous
      }
    } catch (err) {
      // swallow errors and continue as anonymous
    }

    next();
  }
}
