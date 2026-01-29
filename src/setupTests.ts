import '@testing-library/jest-dom';

// Provide a minimal mock for import.meta.env for tests that rely on Vite env vars
if (typeof (globalThis as any).VITE_API_BASE_URL === 'undefined') {
  (globalThis as any).VITE_API_BASE_URL = '';
  (globalThis as any).VITE_SUPABASE_URL = '';
  (globalThis as any).VITE_SUPABASE_ANON_KEY = '';
}
