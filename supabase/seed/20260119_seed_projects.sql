-- Seed data for projects/task collaboration
-- IMPORTANT: Replace placeholders with real auth.users UUIDs

-- Example users (replace these UUIDs)
-- :owner_id, :member_id, :assignee_id

-- Insert a sample project
INSERT INTO public.projects (id, owner_id, title, description, status, start_date, due_date)
VALUES (
  gen_random_uuid(),
  :owner_id,
  'Demo Projekt: Kampania Wiosna 2026',
  'Przykładowy projekt do testów przepływu pracy',
  'in_progress',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '30 days'
);

-- Add members
INSERT INTO public.project_members (project_id, user_id, role, status, joined_at)
SELECT p.id, :owner_id, 'owner', 'active', NOW()
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

INSERT INTO public.project_members (project_id, user_id, role, status, joined_at)
SELECT p.id, :member_id, 'producer', 'active', NOW()
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

-- Add tasks
INSERT INTO public.tasks (project_id, created_by, assigned_to, title, description, status, priority, due_date)
SELECT p.id, :owner_id, :assignee_id, 'Brief kreatywny', 'Zbierz wymagania od klienta', 'in_progress', 'high', CURRENT_DATE + INTERVAL '7 days'
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

INSERT INTO public.tasks (project_id, created_by, assigned_to, title, description, status, priority, due_date)
SELECT p.id, :owner_id, :assignee_id, 'Storyboard', 'Przygotuj storyboard i styl', 'todo', 'normal', CURRENT_DATE + INTERVAL '14 days'
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;

-- Add comment
INSERT INTO public.task_comments (task_id, author_id, body)
SELECT t.id, :member_id, 'Dodałem wstępny zarys briefu — proszę o feedback.'
FROM public.tasks t
WHERE t.title = 'Brief kreatywny'
LIMIT 1;

-- Add activity log
INSERT INTO public.activity_log (project_id, actor_id, action, entity_type, entity_id, metadata)
SELECT p.id, :owner_id, 'project.created', 'project', p.id, jsonb_build_object('source', 'seed')
FROM public.projects p
WHERE p.title = 'Demo Projekt: Kampania Wiosna 2026'
LIMIT 1;
