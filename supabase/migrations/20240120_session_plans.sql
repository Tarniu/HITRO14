-- ============================================================================
-- MIGRATION: Session Plans (Constraint-Based Scheduling)
-- ============================================================================
-- Purpose: Create tables for session planning and scheduling module
-- Author: Dependency Planner Module
-- Date: 2024
-- ============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- SESSION PLANS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS session_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  location_name VARCHAR(255),
  
  status VARCHAR(50) NOT NULL DEFAULT 'DRAFT' 
    CHECK (status IN ('DRAFT', 'AWAITING_CONSTRAINTS', 'COMPUTING', 'READY', 'SCHEDULED', 'CONFIRMED', 'CONFLICT', 'MODIFICATION_REQUESTED')),
  
  current_draft_id UUID,
  notes TEXT,
  
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  confirmed_by UUID REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_session_plans_project ON session_plans(project_id);
CREATE INDEX idx_session_plans_order ON session_plans(order_id);
CREATE INDEX idx_session_plans_date ON session_plans(date);
CREATE INDEX idx_session_plans_status ON session_plans(status);

-- ============================================================================
-- SEGMENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_plan_id UUID NOT NULL REFERENCES session_plans(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL 
    CHECK (type IN ('PODCAST', 'SOLO_QA', 'INTERVIEW', 'BROLL', 'SETUP', 'BREAK', 'TRAVEL_BUFFER', 'REHEARSAL', 'PHOTO_SESSION', 'OTHER')),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  setup_buffer_minutes INTEGER NOT NULL DEFAULT 0,
  teardown_buffer_minutes INTEGER NOT NULL DEFAULT 0,
  
  -- Time constraints
  earliest_start TIME,
  latest_end TIME,
  fixed_start TIME,
  
  priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
    CHECK (priority IN ('CRITICAL', 'HIGH', 'NORMAL', 'LOW')),
  is_flexible BOOLEAN NOT NULL DEFAULT TRUE,
  
  order_index INTEGER NOT NULL,
  
  -- Computed schedule (after scheduling engine runs)
  scheduled_start TIME,
  scheduled_end TIME,
  
  status VARCHAR(30) NOT NULL DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_segments_session_plan ON segments(session_plan_id);
CREATE INDEX idx_segments_type ON segments(type);
CREATE INDEX idx_segments_order ON segments(session_plan_id, order_index);

-- ============================================================================
-- SEGMENT PARTICIPANTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS segment_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id UUID NOT NULL REFERENCES segments(id) ON DELETE CASCADE,
  
  -- Can be linked to user/talent or just name
  user_id UUID REFERENCES users(id),
  talent_id UUID REFERENCES talents(id),
  
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  
  role VARCHAR(50) NOT NULL
    CHECK (role IN ('GUEST', 'HOST', 'TALENT', 'DIRECTOR', 'CAMERA_OP', 'SOUND_OP', 'PRODUCER', 'CLIENT', 'CREW', 'OTHER')),
  
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  
  -- Portal for external participants
  portal_token VARCHAR(64) UNIQUE,
  portal_sent_at TIMESTAMPTZ,
  constraints_submitted_at TIMESTAMPTZ,
  
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'INVITED', 'CONFIRMED', 'DECLINED', 'NO_SHOW')),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_segment_participants_segment ON segment_participants(segment_id);
CREATE INDEX idx_segment_participants_user ON segment_participants(user_id);
CREATE INDEX idx_segment_participants_talent ON segment_participants(talent_id);
CREATE INDEX idx_segment_participants_token ON segment_participants(portal_token);
CREATE INDEX idx_segment_participants_status ON segment_participants(status);

-- ============================================================================
-- PARTICIPANT CONSTRAINTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS participant_constraints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID NOT NULL REFERENCES segment_participants(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL
    CHECK (type IN ('ARRIVAL_TIME', 'DEPARTURE_TIME', 'MAX_IDLE_TIME', 'ENERGY_LEVEL', 'PREFERENCE')),
  
  priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
    CHECK (priority IN ('HARD', 'SOFT')),
  
  -- Constraint values (use appropriate one based on type)
  time_value TIME,
  duration_minutes INTEGER,
  window_start TIME,
  window_end TIME,
  preference VARCHAR(50),
  
  reason TEXT,
  
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_via VARCHAR(30) NOT NULL DEFAULT 'PORTAL'
    CHECK (submitted_via IN ('PORTAL', 'PM_MANUAL', 'SYNC'))
);

-- Indexes
CREATE INDEX idx_participant_constraints_participant ON participant_constraints(participant_id);
CREATE INDEX idx_participant_constraints_type ON participant_constraints(type);

-- ============================================================================
-- SEGMENT RESOURCES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS segment_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id UUID NOT NULL REFERENCES segments(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL
    CHECK (type IN ('STUDIO_ROOM', 'CAMERA_KIT', 'AUDIO_KIT', 'LIGHTING_KIT', 'TELEPROMPTER', 'BACKDROP', 'PROPS', 'VEHICLE', 'OTHER')),
  
  name VARCHAR(255) NOT NULL,
  resource_id UUID, -- Optional link to inventory
  
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  quantity INTEGER NOT NULL DEFAULT 1,
  
  notes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_segment_resources_segment ON segment_resources(segment_id);
CREATE INDEX idx_segment_resources_type ON segment_resources(type);

-- ============================================================================
-- SESSION PLAN CONSTRAINTS TABLE (global constraints)
-- ============================================================================

CREATE TABLE IF NOT EXISTS session_plan_constraints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_plan_id UUID NOT NULL REFERENCES session_plans(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL
    CHECK (type IN ('FIXED_START', 'DEPENDENCY', 'SEQUENTIAL', 'PARALLEL', 'BUFFER', 'RESOURCE')),
  
  priority VARCHAR(20) NOT NULL DEFAULT 'HARD'
    CHECK (priority IN ('HARD', 'SOFT')),
  
  -- References
  segment_id UUID REFERENCES segments(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES segment_participants(id) ON DELETE CASCADE,
  
  -- Constraint data (JSONB for flexibility)
  data JSONB NOT NULL DEFAULT '{}',
  
  reason TEXT,
  
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_session_plan_constraints_session ON session_plan_constraints(session_plan_id);
CREATE INDEX idx_session_plan_constraints_segment ON session_plan_constraints(segment_id);
CREATE INDEX idx_session_plan_constraints_type ON session_plan_constraints(type);

-- ============================================================================
-- SCHEDULE DRAFTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS schedule_drafts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_plan_id UUID NOT NULL REFERENCES session_plans(id) ON DELETE CASCADE,
  
  label VARCHAR(100) NOT NULL,
  description TEXT,
  
  -- Schedule data (JSONB for complex structure)
  blocks JSONB NOT NULL DEFAULT '[]',
  participant_summaries JSONB NOT NULL DEFAULT '[]',
  
  day_start_time TIME NOT NULL,
  day_end_time TIME NOT NULL,
  total_duration_minutes INTEGER NOT NULL,
  
  -- Constraint satisfaction
  hard_constraints_satisfied BOOLEAN NOT NULL DEFAULT FALSE,
  soft_constraints_violated JSONB DEFAULT '[]',
  warnings JSONB DEFAULT '[]',
  
  -- Cost impact
  cost_impact JSONB,
  
  recommendations JSONB DEFAULT '[]',
  missing_constraints JSONB DEFAULT '[]',
  
  score INTEGER NOT NULL DEFAULT 0,
  is_recommended BOOLEAN NOT NULL DEFAULT FALSE,
  
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  computed_by_version VARCHAR(20) NOT NULL DEFAULT '1.0.0'
);

-- Indexes
CREATE INDEX idx_schedule_drafts_session ON schedule_drafts(session_plan_id);
CREATE INDEX idx_schedule_drafts_computed ON schedule_drafts(computed_at);

-- ============================================================================
-- SESSION PLAN EVENTS TABLE (Audit Log)
-- ============================================================================

CREATE TABLE IF NOT EXISTS session_plan_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_plan_id UUID NOT NULL REFERENCES session_plans(id) ON DELETE CASCADE,
  
  type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  
  actor_id UUID,
  actor_name VARCHAR(255) NOT NULL,
  actor_type VARCHAR(30) NOT NULL
    CHECK (actor_type IN ('PM', 'PARTICIPANT', 'SYSTEM', 'CLIENT')),
  
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_session_plan_events_session ON session_plan_events(session_plan_id);
CREATE INDEX idx_session_plan_events_type ON session_plan_events(type);
CREATE INDEX idx_session_plan_events_occurred ON session_plan_events(occurred_at);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

-- Session Plans
CREATE OR REPLACE FUNCTION update_session_plan_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_session_plans_updated
  BEFORE UPDATE ON session_plans
  FOR EACH ROW
  EXECUTE FUNCTION update_session_plan_timestamp();

-- Segments
CREATE OR REPLACE FUNCTION update_segment_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_segments_updated
  BEFORE UPDATE ON segments
  FOR EACH ROW
  EXECUTE FUNCTION update_segment_timestamp();

-- Segment Participants
CREATE TRIGGER trigger_segment_participants_updated
  BEFORE UPDATE ON segment_participants
  FOR EACH ROW
  EXECUTE FUNCTION update_segment_timestamp();

-- ============================================================================
-- RLS POLICIES (if using Supabase)
-- ============================================================================

-- Enable RLS
ALTER TABLE session_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE segment_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE participant_constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE segment_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_plan_constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_plan_events ENABLE ROW LEVEL SECURITY;

-- Policies: Project members can access session plans
CREATE POLICY "Project members can view session plans"
  ON session_plans
  FOR SELECT
  USING (
    project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "PMs can manage session plans"
  ON session_plans
  FOR ALL
  USING (
    project_id IN (
      SELECT project_id FROM project_members 
      WHERE user_id = auth.uid() AND role IN ('PM', 'ADMIN')
    )
  );

-- Participant portal access (public with token)
CREATE POLICY "Portal access with token"
  ON segment_participants
  FOR SELECT
  USING (portal_token IS NOT NULL);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE session_plans IS 'Day planning sessions with segments and constraints';
COMMENT ON TABLE segments IS 'Individual segments within a session plan (podcast recordings, breaks, etc.)';
COMMENT ON TABLE segment_participants IS 'People participating in segments (guests, hosts, crew)';
COMMENT ON TABLE participant_constraints IS 'Constraints submitted by participants (arrival/departure times, preferences)';
COMMENT ON TABLE segment_resources IS 'Equipment and resources needed for segments';
COMMENT ON TABLE session_plan_constraints IS 'Global constraints on the session plan (dependencies, sequences)';
COMMENT ON TABLE schedule_drafts IS 'Generated schedule options (A/B/C) from scheduler engine';
COMMENT ON TABLE session_plan_events IS 'Audit log of all changes to session plans';
