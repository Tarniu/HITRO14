-- Seed data template (replace placeholders before running)
-- NOTE: Requires real auth.users UUIDs and tenant_id.

-- Tenant (optional if already exists)
-- INSERT INTO public.tenants (id, name, subdomain) VALUES ('<TENANT_ID>', 'Hitro', 'hitro');

-- Projects (project tasks)
INSERT INTO public.projects (id, owner_id, title, description, status, start_date, due_date)
VALUES (
  gen_random_uuid(),
  '<OWNER_USER_ID>',
  'Demo Projekt: Kampania Wiosna 2026',
  'Przykładowy projekt do testów przepływu pracy',
  'in_progress',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '30 days'
);

INSERT INTO public.project_members (project_id, user_id, role, status, joined_at)
SELECT p.id, '<OWNER_USER_ID>', 'owner', 'active', NOW()
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

INSERT INTO public.project_members (project_id, user_id, role, status, joined_at)
SELECT p.id, '<MEMBER_USER_ID>', 'producer', 'active', NOW()
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

INSERT INTO public.tasks (project_id, created_by, assigned_to, title, description, status, priority, due_date)
SELECT p.id, '<OWNER_USER_ID>', '<ASSIGNEE_USER_ID>', 'Brief kreatywny', 'Zbierz wymagania od klienta', 'in_progress', 'high', CURRENT_DATE + INTERVAL '7 days'
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

INSERT INTO public.task_comments (task_id, author_id, body)
SELECT t.id, '<MEMBER_USER_ID>', 'Dodałem wstępny zarys briefu — proszę o feedback.'
FROM public.tasks t
WHERE t.title = 'Brief kreatywny'
LIMIT 1;

-- Order tasks (order-based flow)
INSERT INTO public.order_tasks (id, tenant_id, order_id, assigned_to, template_id, title, status, assignee_name_snapshot)
VALUES (
  gen_random_uuid(),
  '<TENANT_ID>',
  '<ORDER_ID>',
  '<ASSIGNEE_USER_ID>',
  'template_screenplay_v1',
  'Scenariusz v1',
  'in_progress',
  'Jan Kowalski'
);
