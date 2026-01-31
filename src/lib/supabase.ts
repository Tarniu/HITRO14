/**
 * SUPABASE CLIENT
 * 
 * Uses real Supabase when env vars are present, otherwise falls back to mock.
 */

import { createClient } from '@supabase/supabase-js';

// Mock Supabase client for development fallback
const mockSupabase = {
  from: (_table: string) => ({
    select: (_columns: string = '*') => ({
      eq: (_column: string, _value: any) => ({
        eq: (_column2: string, _value2: any) => ({
          eq: (_column3: string, _value3: any) => ({
            limit: (_n: number) => ({
              single: async () => ({ data: null, error: { code: 'PGRST116', message: 'No rows found' } }),
            }),
          }),
          limit: (_n: number) => ({
            single: async () => ({ data: null, error: { code: 'PGRST116', message: 'No rows found' } }),
          }),
          order: (_column: string, _options?: any) => ({
            then: async (resolve: any) => resolve({ data: [], error: null }),
          }),
        }),
        limit: (_n: number) => ({
          single: async () => ({ data: null, error: { code: 'PGRST116', message: 'No rows found' } }),
        }),
        order: (_column: string, _options?: any) => ({
          then: async (resolve: any) => resolve({ data: [], error: null }),
        }),
        single: async () => ({ data: null, error: { code: 'PGRST116', message: 'No rows found' } }),
        then: async (resolve: any) => resolve({ data: [], error: null }),
      }),
      single: async () => ({ data: null, error: { code: 'PGRST116', message: 'No rows found' } }),
      gte: (_column: string, _value: any) => ({
        lte: (_column2: string, _value2: any) => ({
          order: (_column: string, _options?: any) => ({
            then: async (resolve: any) => resolve({ data: [], error: null }),
          }),
          then: async (resolve: any) => resolve({ data: [], error: null }),
        }),
        then: async (resolve: any) => resolve({ data: [], error: null }),
      }),
      lte: (_column: string, _value: any) => ({
        then: async (resolve: any) => resolve({ data: [], error: null }),
      }),
      order: (_column: string, _options?: any) => ({
        then: async (resolve: any) => resolve({ data: [], error: null }),
      }),
      then: async (resolve: any) => resolve({ data: [], error: null }),
    }),
    insert: (data: any) => ({
      data: null,
      error: null,
      select: () => ({
        single: async () => ({ 
          data: { ...data, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }, 
          error: null 
        }),
      }),
    }),
    upsert: (data: any) => ({
      data: { ...data, updated_at: new Date().toISOString() },
      error: null,
    }),
    update: (data: any) => ({
      eq: (_column: string, value: any) => ({
        select: () => ({
          single: async () => ({ 
            data: { ...data, id: value, updated_at: new Date().toISOString() }, 
            error: null 
          }),
        }),
      }),
    }),
    delete: () => ({
      eq: (_column: string, _value: any) => ({
        then: async (resolve: any) => resolve({ data: null, error: null }),
      }),
    }),
  }),
  
  auth: {
    uid: () => 'mock-user-id',
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: (_callback: any) => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
    signInWithPassword: async ({ email }: any) => ({
      data: { 
        user: { 
          id: `mock-user-${Date.now()}`, 
          email,
          created_at: new Date().toISOString(),
          app_metadata: {},
          user_metadata: {},
        }, 
        session: {
          access_token: 'mock-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh',
          user: { id: `mock-user-${Date.now()}`, email },
        },
      },
      error: null,
    }),
    signUp: async ({ email }: any) => {
      console.log('[Mock Supabase] signUp called for:', email);
      return {
        data: { 
          user: { 
            id: `mock-user-${Date.now()}`, 
            email,
            created_at: new Date().toISOString(),
            app_metadata: {},
            user_metadata: {},
          }, 
          session: {
            access_token: 'mock-token',
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: 'mock-refresh',
            user: { id: `mock-user-${Date.now()}`, email },
          },
        },
        error: null,
      };
    },
    signOut: async () => ({ error: null }),
    signInWithOAuth: async ({ provider }: any) => {
      console.log('[Mock Supabase] signInWithOAuth called for:', provider);
      return {
        data: {
          provider,
          url: `https://mock-oauth-url.com/${provider}`,
        },
        error: { message: 'OAuth not available in mock mode. Configure Supabase URL and keys.' },
      };
    },
  },

  rpc: async (functionName: string, _params?: any) => {
    console.log('[Mock Supabase] RPC called:', functionName);
    if (functionName === 'get_default_tenant') {
      return { data: 'mock-tenant-id', error: null };
    }
    if (functionName === 'get_dev_users' || functionName === 'get_dev_users_full') {
      return { data: [], error: null };
    }
    return { data: null, error: { message: `Mock RPC: ${functionName} not implemented` } };
  },
};

function _getViteEnv(name: string) {
  try {
    // Avoid parse-time import.meta usage via eval
    // eslint-disable-next-line no-eval
    const val = eval(`typeof import !== 'undefined' ? import.meta?.env?.${name} : undefined`);
    const procVal = (typeof process !== 'undefined' && (process as any).env && (process as any).env[name]) || '';
    return val || procVal || (globalThis as any)[name];
  } catch (e) {
    const procVal = (typeof process !== 'undefined' && (process as any).env && (process as any).env[name]) || '';
    return procVal || (globalThis as any)[name];
  }
}

const supabaseUrl = _getViteEnv('VITE_SUPABASE_URL') as string | undefined;
const supabaseAnonKey = _getViteEnv('VITE_SUPABASE_ANON_KEY') as string | undefined;
const requireReal = (_getViteEnv('VITE_REQUIRE_REAL_SUPABASE') === 'true');

// Debug: log resolved Vite envs at module init (will appear in browser console in dev)
// eslint-disable-next-line no-console
console.log('[Supabase][env] VITE_SUPABASE_URL=', supabaseUrl, 'VITE_SUPABASE_ANON_KEY present=', !!supabaseAnonKey, 'VITE_REQUIRE_REAL_SUPABASE=', requireReal);

export const isMockSupabase = !(supabaseUrl && supabaseAnonKey);

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : mockSupabase;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn('[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Using mock client.');
  if (requireReal) {
    // eslint-disable-next-line no-console
    console.error('[Supabase] VITE_REQUIRE_REAL_SUPABASE=true but VITE_SUPABASE_* vars are missing. Aborting to avoid using mock data.');
    // In development, throw to fail fast. In production Vite, this will still surface an error in console.
    throw new Error('VITE_REQUIRE_REAL_SUPABASE=true but VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set');
  }
}

// Export type for TypeScript
export type SupabaseClient = typeof mockSupabase | ReturnType<typeof createClient>;
