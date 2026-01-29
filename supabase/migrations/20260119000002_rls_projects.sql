-- RLS policies for core projects & collaboration schema

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROJECTS
-- ============================================

-- Members can read projects they belong to or own
CREATE POLICY "Projects: members can read"
  ON public.projects
  FOR SELECT
  USING (
    owner_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = projects.id
        AND pm.user_id = auth.uid()
        AND pm.status IN ('active', 'invited')
        AND pm.deleted_at IS NULL
    )
  );

-- Owners can create their projects
CREATE POLICY "Projects: owner can insert"
  ON public.projects
  FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- Owners or admins can update projects
CREATE POLICY "Projects: owner/admin can update"
  ON public.projects
  FOR UPDATE
  USING (
    owner_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = projects.id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Owners or admins can delete projects
CREATE POLICY "Projects: owner/admin can delete"
  ON public.projects
  FOR DELETE
  USING (
    owner_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = projects.id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- ============================================
-- PROJECT MEMBERS
-- ============================================

-- Members can read their project members
CREATE POLICY "Project members: read"
  ON public.project_members
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_members.project_id
        AND p.owner_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = project_members.project_id
        AND pm.user_id = auth.uid()
        AND pm.status IN ('active', 'invited')
        AND pm.deleted_at IS NULL
    )
  );

-- Owners/admins can add members
CREATE POLICY "Project members: owner/admin insert"
  ON public.project_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = project_members.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_members.project_id
        AND p.owner_id = auth.uid()
    )
  );

-- Owners/admins or the member can update
CREATE POLICY "Project members: owner/admin or self update"
  ON public.project_members
  FOR UPDATE
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = project_members.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = project_members.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Owners/admins can remove members
CREATE POLICY "Project members: owner/admin delete"
  ON public.project_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = project_members.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- ============================================
-- TASKS
-- ============================================

-- Members can read tasks in their projects
CREATE POLICY "Tasks: members can read"
  ON public.tasks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
        AND pm.status IN ('active', 'invited')
        AND pm.deleted_at IS NULL
    )
  );

-- Owners/admins/producers/directors can create tasks
CREATE POLICY "Tasks: privileged can insert"
  ON public.tasks
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin', 'producer', 'director')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Privileged users or assignee/creator can update
CREATE POLICY "Tasks: update by privileged or assignee"
  ON public.tasks
  FOR UPDATE
  USING (
    assigned_to = auth.uid()
    OR created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin', 'producer', 'director')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Only privileged users can delete tasks
CREATE POLICY "Tasks: privileged delete"
  ON public.tasks
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin', 'producer', 'director')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- ============================================
-- TASK COMMENTS
-- ============================================

-- Members can read comments
CREATE POLICY "Task comments: members can read"
  ON public.task_comments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tasks t
      JOIN public.project_members pm ON pm.project_id = t.project_id
      WHERE t.id = task_comments.task_id
        AND pm.user_id = auth.uid()
        AND pm.status IN ('active', 'invited')
        AND pm.deleted_at IS NULL
    )
  );

-- Members can create comments
CREATE POLICY "Task comments: members can insert"
  ON public.task_comments
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.tasks t
      JOIN public.project_members pm ON pm.project_id = t.project_id
      WHERE t.id = task_comments.task_id
        AND pm.user_id = auth.uid()
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Author or owner/admin can update
CREATE POLICY "Task comments: author or admin update"
  ON public.task_comments
  FOR UPDATE
  USING (
    author_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.tasks t
      JOIN public.project_members pm ON pm.project_id = t.project_id
      WHERE t.id = task_comments.task_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- Author or owner/admin can delete
CREATE POLICY "Task comments: author or admin delete"
  ON public.task_comments
  FOR DELETE
  USING (
    author_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.tasks t
      JOIN public.project_members pm ON pm.project_id = t.project_id
      WHERE t.id = task_comments.task_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'admin')
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );

-- ============================================
-- ACTIVITY LOG
-- ============================================

-- Members can read activity log
CREATE POLICY "Activity log: members can read"
  ON public.activity_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = activity_log.project_id
        AND pm.user_id = auth.uid()
        AND pm.status IN ('active', 'invited')
        AND pm.deleted_at IS NULL
    )
  );

-- Members can insert activity log
CREATE POLICY "Activity log: members can insert"
  ON public.activity_log
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = activity_log.project_id
        AND pm.user_id = auth.uid()
        AND pm.status = 'active'
        AND pm.deleted_at IS NULL
    )
  );
