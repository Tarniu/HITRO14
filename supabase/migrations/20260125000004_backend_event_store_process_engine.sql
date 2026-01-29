-- ============================================================================
-- HITRO BACKEND - Event Store & Process Engine
-- Migration: 20260125000004
-- Description: Core tables for event-driven architecture + SOP engine
-- ============================================================================

-- ============================================================================
-- PART 1: EVENT STORE (Append-only event log)
-- ============================================================================

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Event identity
  event_type TEXT NOT NULL,
  event_version TEXT NOT NULL DEFAULT 'v1',
  
  -- Actor context
  actor_id UUID NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('talent', 'client', 'pm', 'admin', 'system')),
  tenant_id UUID NOT NULL,
  
  -- Correlation & causation (for tracing)
  correlation_id UUID NOT NULL, -- Links related events
  causation_id UUID, -- Event that triggered this event
  
  -- Source
  source TEXT NOT NULL, -- 'mobile_app', 'web_dashboard', 'ai_agent', 'cron_job'
  source_ip TEXT,
  source_device TEXT,
  
  -- Payload (event-specific data as JSONB)
  payload JSONB NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  
  -- Idempotency
  idempotency_key TEXT UNIQUE
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_actor ON events(actor_id);
CREATE INDEX IF NOT EXISTS idx_events_tenant ON events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_events_correlation ON events(correlation_id);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_source ON events(source);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_events_tenant_type_created 
  ON events(tenant_id, event_type, created_at DESC);

COMMENT ON TABLE events IS 'Append-only event log. Immutable record of everything that happens in HITRO.';

-- ============================================================================
-- PART 2: PROCESS TEMPLATES (SOP Definitions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS process_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Template metadata
  name TEXT NOT NULL,
  description TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  
  -- Ownership
  created_by UUID NOT NULL,
  owned_by UUID, -- Can be transferred
  
  -- Template definition (JSONB)
  definition JSONB NOT NULL,
  -- Example structure:
  -- {
  --   "steps": [
  --     {
  --       "id": "step-1",
  --       "name": "Review Brief",
  --       "type": "action",
  --       "estimated_duration_minutes": 30,
  --       "requires_approval": false,
  --       "inputs": ["project_brief"],
  --       "outputs": ["review_notes"]
  --     }
  --   ],
  --   "decision_points": [...],
  --   "sla_targets": {...}
  -- }
  
  -- Marketplace (for Phase 4+)
  is_public BOOLEAN DEFAULT FALSE,
  marketplace_category TEXT,
  price_pln DECIMAL(10, 2),
  downloads_count INTEGER DEFAULT 0,
  rating_avg DECIMAL(3, 2),
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_process_templates_tenant ON process_templates(tenant_id);
CREATE INDEX IF NOT EXISTS idx_process_templates_status ON process_templates(status);
CREATE INDEX IF NOT EXISTS idx_process_templates_public ON process_templates(is_public) WHERE is_public = TRUE;

COMMENT ON TABLE process_templates IS 'SOP templates. Defines repeatable processes.';

-- ============================================================================
-- PART 3: PROCESS RUNS (SOP Instances)
-- ============================================================================

CREATE TABLE IF NOT EXISTS process_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Links
  project_id UUID, -- Optional link to existing project
  template_id UUID REFERENCES process_templates(id),
  template_version INTEGER,
  
  -- Run metadata
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'created' 
    CHECK (status IN ('created', 'in_progress', 'blocked', 'completed', 'failed', 'cancelled')),
  
  -- Ownership
  created_by UUID NOT NULL,
  assigned_to UUID, -- Talent executing this run
  
  -- Execution state (JSONB snapshot)
  current_state JSONB NOT NULL DEFAULT '{}',
  -- Example:
  -- {
  --   "current_step_id": "step-3",
  --   "completed_steps": ["step-1", "step-2"],
  --   "blocked_steps": [],
  --   "variables": {...},
  --   "artifacts": [...]
  -- }
  
  -- Metrics
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  estimated_completion TIMESTAMPTZ,
  actual_duration_seconds INTEGER,
  
  -- Deviations
  deviations_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_process_runs_tenant ON process_runs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_process_runs_project ON process_runs(project_id);
CREATE INDEX IF NOT EXISTS idx_process_runs_template ON process_runs(template_id);
CREATE INDEX IF NOT EXISTS idx_process_runs_status ON process_runs(status);
CREATE INDEX IF NOT EXISTS idx_process_runs_assigned ON process_runs(assigned_to);

COMMENT ON TABLE process_runs IS 'Process instances. Tracks execution of SOP templates.';

-- ============================================================================
-- PART 4: STEP EXECUTIONS (Granular step tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS step_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Links
  run_id UUID NOT NULL REFERENCES process_runs(id) ON DELETE CASCADE,
  step_template_id TEXT NOT NULL, -- References step in template definition
  
  -- Step metadata
  step_name TEXT NOT NULL,
  step_type TEXT NOT NULL CHECK (step_type IN ('action', 'review', 'approval', 'decision')),
  
  -- Execution state
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked', 'skipped', 'failed')),
  
  -- Actor
  executed_by UUID,
  
  -- Artifacts (inputs/outputs)
  artifacts JSONB DEFAULT '[]',
  -- Example: [{"type": "video", "storage_path": "..."}]
  
  -- Notes
  notes TEXT,
  
  -- Blockers
  blocker_reason TEXT,
  blocker_detected_at TIMESTAMPTZ,
  blocker_resolved_at TIMESTAMPTZ,
  
  -- Timing
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  estimated_duration_minutes INTEGER,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_step_executions_run ON step_executions(run_id);
CREATE INDEX IF NOT EXISTS idx_step_executions_status ON step_executions(status);
CREATE INDEX IF NOT EXISTS idx_step_executions_executed_by ON step_executions(executed_by);

COMMENT ON TABLE step_executions IS 'Granular tracking of individual step executions within a process run.';

-- ============================================================================
-- PART 5: AI SUGGESTIONS (Human-in-the-loop)
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Context
  project_id UUID,
  run_id UUID REFERENCES process_runs(id),
  
  -- Suggestion type
  suggestion_type TEXT NOT NULL 
    CHECK (suggestion_type IN ('sop_template', 'next_step', 'blocker_detection', 'risk_flag', 'schedule_optimization')),
  
  -- AI output (structured JSON)
  suggestion_data JSONB NOT NULL,
  -- Example:
  -- {
  --   "suggested_template_id": "...",
  --   "confidence": 0.85,
  --   "reasoning": "Based on project brief and similar past projects...",
  --   "alternatives": [...]
  -- }
  
  -- AI metadata
  ai_provider TEXT NOT NULL, -- 'openai', 'anthropic', etc.
  ai_model TEXT NOT NULL,
  confidence_score DECIMAL(3, 2),
  
  -- Human review
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'modified')),
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_suggestions_tenant ON ai_suggestions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_project ON ai_suggestions(project_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_run ON ai_suggestions(run_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_status ON ai_suggestions(status);

COMMENT ON TABLE ai_suggestions IS 'AI-generated suggestions awaiting human approval.';

-- ============================================================================
-- PART 6: VOICE CAPTURES (Mobile ingestion)
-- ============================================================================

CREATE TABLE IF NOT EXISTS voice_captures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Links
  project_id UUID,
  run_id UUID REFERENCES process_runs(id),
  step_id UUID REFERENCES step_executions(id),
  
  -- Actor
  captured_by UUID NOT NULL,
  
  -- Storage
  storage_path TEXT NOT NULL, -- Supabase Storage path
  file_size_bytes INTEGER,
  duration_seconds INTEGER,
  
  -- Transcript
  transcript TEXT,
  transcript_status TEXT DEFAULT 'pending' 
    CHECK (transcript_status IN ('pending', 'processing', 'completed', 'failed')),
  transcript_processed_at TIMESTAMPTZ,
  
  -- Metadata
  device_type TEXT,
  geolocation JSONB, -- {lat, lng, accuracy}
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_captures_tenant ON voice_captures(tenant_id);
CREATE INDEX IF NOT EXISTS idx_voice_captures_project ON voice_captures(project_id);
CREATE INDEX IF NOT EXISTS idx_voice_captures_run ON voice_captures(run_id);
CREATE INDEX IF NOT EXISTS idx_voice_captures_captured_by ON voice_captures(captured_by);

COMMENT ON TABLE voice_captures IS 'Voice notes captured from mobile app or smart glasses.';

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Migration complete: Event Store + Process Engine tables created';
  RAISE NOTICE '📊 Tables: events, process_templates, process_runs, step_executions, ai_suggestions, voice_captures';
END $$;
