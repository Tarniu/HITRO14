-- Migration: Add package compile snapshot and task_events (append-only)

BEGIN;

-- 1) Add package compile snapshot fields to orders
ALTER TABLE IF EXISTS public.orders
  ADD COLUMN IF NOT EXISTS package_compile_id TEXT,
  ADD COLUMN IF NOT EXISTS package_compile_snapshot JSONB;

COMMENT ON COLUMN public.orders.package_compile_id IS 'ID of the compiled package plan used to materialize tasks (for audit)';
COMMENT ON COLUMN public.orders.package_compile_snapshot IS 'Snapshot (JSON) of compiled package plan at the time of order placement';

-- 2) Create task_events table (append-only audit log for task lifecycle and verification)
CREATE TABLE IF NOT EXISTS public.task_events (
  id TEXT PRIMARY KEY DEFAULT ('task_event_' || gen_random_uuid()),
  tenant_id UUID,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  task_id UUID,
  event_type TEXT NOT NULL,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_task_events_order ON public.task_events(order_id);
CREATE INDEX IF NOT EXISTS idx_task_events_tenant ON public.task_events(tenant_id);

-- 3) Ensure the events append-only pattern (trigger to prevent updates/deletes)
CREATE OR REPLACE FUNCTION prevent_task_events_modification()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'task_events is append-only';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_task_events_update
BEFORE UPDATE OR DELETE ON public.task_events
FOR EACH ROW EXECUTE PROCEDURE prevent_task_events_modification();

COMMIT;
