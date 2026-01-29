import { Module, Global } from '@nestjs/common';
import { Pool } from 'pg';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DATABASE_POOL = 'DATABASE_POOL';
const SUPABASE_CLIENT = 'SUPABASE_CLIENT';

const databasePoolProvider = {
  provide: DATABASE_POOL,
  useFactory: () => {
    return new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  },
};

const supabaseClientProvider = {
  provide: SUPABASE_CLIENT,
  useFactory: () => {
    return createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  },
};

@Global()
@Module({
  providers: [databasePoolProvider, supabaseClientProvider],
  exports: [DATABASE_POOL, SUPABASE_CLIENT],
})
export class DatabaseModule {}

// Export tokens for injection
export { DATABASE_POOL, SUPABASE_CLIENT };
export type { Pool, SupabaseClient };
