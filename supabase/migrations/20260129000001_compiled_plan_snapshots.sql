-- Migration: create compiled_plan_snapshots table
-- Run with: supabase db push --file supabase/migrations/20260129000001_compiled_plan_snapshots.sql

CREATE TABLE IF NOT EXISTS public.compiled_plan_snapshots (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  package_id TEXT NOT NULL,
  package_compile_id TEXT NOT NULL,
  compiled_snapshot JSONB NOT NULL,
  idempotency_key TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS compiled_plan_snapshots_idempotency_key_idx ON public.compiled_plan_snapshots (idempotency_key);
CREATE INDEX IF NOT EXISTS compiled_plan_snapshots_package_compile_id_idx ON public.compiled_plan_snapshots (package_compile_id);
