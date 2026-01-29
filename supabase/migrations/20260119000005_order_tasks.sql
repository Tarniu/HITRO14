-- Order tasks schema (separate from project tasks)

CREATE TABLE IF NOT EXISTS public.order_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  assignee_name_snapshot TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.order_tasks
  ADD COLUMN IF NOT EXISTS tenant_id UUID,
  ADD COLUMN IF NOT EXISTS order_id UUID,
  ADD COLUMN IF NOT EXISTS assigned_to UUID,
  ADD COLUMN IF NOT EXISTS template_id TEXT,
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS assignee_name_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_order_tasks_tenant ON public.order_tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_order_tasks_order ON public.order_tasks(order_id);
CREATE INDEX IF NOT EXISTS idx_order_tasks_assigned ON public.order_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_order_tasks_status ON public.order_tasks(status);

-- Updated timestamp trigger (if function exists from initial schema)
DROP TRIGGER IF EXISTS update_order_tasks_updated_at ON public.order_tasks;
CREATE TRIGGER update_order_tasks_updated_at BEFORE UPDATE ON public.order_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
