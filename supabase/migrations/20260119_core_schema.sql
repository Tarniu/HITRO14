/*
PROJECT: HITRO

DESCRIPTION:
HITRO is a film production management platform.
It helps creators and teams manage projects, tasks, roles,
collaboration and production workflow.

CORE CONCEPTS:
- Users authenticate via Supabase Auth.
- A user can own multiple projects.
- A project can have multiple members with roles.
- Tasks belong to projects and can be assigned to members.
- Everything must be designed with Row Level Security (RLS) in mind.

TECHNICAL RULES:
- PostgreSQL (Supabase)
- UUID everywhere
- Reference auth.users(id) for users
- Soft delete (deleted_at) instead of hard delete
- created_at / updated_at on every table
- Explicit foreign keys
- Indexes on foreign keys
- Ready for RLS policies (but policies in separate migration)

ENTITIES TO DESIGN:
- projects
- project_members
- tasks
- task_comments
- activity_log (optional but recommended)

TASK:
Design the complete SQL schema for this platform.
Do NOT include RLS policies yet.
Focus on correct relations, constraints and scalability.
*/

-- ============================================
-- HITRO Core Schema (Projects/Tasks/Collab)
-- ============================================

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- PROJECTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.projects (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
	title TEXT NOT NULL,
	description TEXT,
	status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
		'draft', 'planning', 'in_progress', 'blocked', 'completed', 'archived'
	)),
	start_date DATE,
	due_date DATE,
	deleted_at TIMESTAMP WITH TIME ZONE,
	created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Backfill columns if table already existed (avoid migration failure)
ALTER TABLE public.projects
	ADD COLUMN IF NOT EXISTS owner_id UUID,
	ADD COLUMN IF NOT EXISTS title TEXT,
	ADD COLUMN IF NOT EXISTS description TEXT,
	ADD COLUMN IF NOT EXISTS status TEXT,
	ADD COLUMN IF NOT EXISTS start_date DATE,
	ADD COLUMN IF NOT EXISTS due_date DATE,
	ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON public.projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- ============================================
-- PROJECT MEMBERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.project_members (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
	user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
	role TEXT NOT NULL CHECK (role IN (
		'owner', 'admin', 'producer', 'director', 'editor', 'camera', 'client', 'viewer'
	)),
	status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'removed')),
	invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
	joined_at TIMESTAMP WITH TIME ZONE,
	deleted_at TIMESTAMP WITH TIME ZONE,
	created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
	UNIQUE (project_id, user_id)
);

ALTER TABLE public.project_members
	ADD COLUMN IF NOT EXISTS project_id UUID,
	ADD COLUMN IF NOT EXISTS user_id UUID,
	ADD COLUMN IF NOT EXISTS role TEXT,
	ADD COLUMN IF NOT EXISTS status TEXT,
	ADD COLUMN IF NOT EXISTS invited_by UUID,
	ADD COLUMN IF NOT EXISTS joined_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_project_members_project_id ON public.project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user_id ON public.project_members(user_id);
CREATE INDEX IF NOT EXISTS idx_project_members_role ON public.project_members(role);

-- ============================================
-- TASKS
-- ============================================
CREATE TABLE IF NOT EXISTS public.tasks (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
	created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
	assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
	title TEXT NOT NULL,
	description TEXT,
	status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN (
		'todo', 'in_progress', 'review', 'blocked', 'done', 'cancelled'
	)),
	priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
	start_date DATE,
	due_date DATE,
	completed_at TIMESTAMP WITH TIME ZONE,
	deleted_at TIMESTAMP WITH TIME ZONE,
	created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tasks
	ADD COLUMN IF NOT EXISTS project_id UUID,
	ADD COLUMN IF NOT EXISTS created_by UUID,
	ADD COLUMN IF NOT EXISTS assigned_to UUID,
	ADD COLUMN IF NOT EXISTS title TEXT,
	ADD COLUMN IF NOT EXISTS description TEXT,
	ADD COLUMN IF NOT EXISTS status TEXT,
	ADD COLUMN IF NOT EXISTS priority TEXT,
	ADD COLUMN IF NOT EXISTS start_date DATE,
	ADD COLUMN IF NOT EXISTS due_date DATE,
	ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON public.tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);

-- ============================================
-- TASK COMMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.task_comments (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
	author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
	body TEXT NOT NULL,
	deleted_at TIMESTAMP WITH TIME ZONE,
	created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE public.task_comments
	ADD COLUMN IF NOT EXISTS task_id UUID,
	ADD COLUMN IF NOT EXISTS author_id UUID,
	ADD COLUMN IF NOT EXISTS body TEXT,
	ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
	ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_task_comments_task_id ON public.task_comments(task_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_author_id ON public.task_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_created_at ON public.task_comments(created_at DESC);

-- ============================================
-- ACTIVITY LOG (optional but recommended)
-- ============================================
CREATE TABLE IF NOT EXISTS public.activity_log (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
	actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
	action TEXT NOT NULL,
	entity_type TEXT NOT NULL,
	entity_id UUID,
	metadata JSONB DEFAULT '{}'::jsonb,
	created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE public.activity_log
	ADD COLUMN IF NOT EXISTS project_id UUID,
	ADD COLUMN IF NOT EXISTS actor_id UUID,
	ADD COLUMN IF NOT EXISTS action TEXT,
	ADD COLUMN IF NOT EXISTS entity_type TEXT,
	ADD COLUMN IF NOT EXISTS entity_id UUID,
	ADD COLUMN IF NOT EXISTS metadata JSONB,
	ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_activity_log_project_id ON public.activity_log(project_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_actor_id ON public.activity_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON public.activity_log(created_at DESC);