# 🏗️ HITRO BACKEND - MVP Architecture & Implementation Plan

**Status:** 🚧 In Development  
**Version:** 0.1.0  
**Date:** 25 stycznia 2026

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture Philosophy](#architecture-philosophy)
3. [System Architecture](#system-architecture)
4. [Core Components](#core-components)
5. [Event-Driven Design](#event-driven-design)
6. [Process/SOP Engine](#processsop-engine)
7. [AI Orchestration](#ai-orchestration)
8. [Mobile & Smart Glasses Ingestion](#mobile--smart-glasses-ingestion)
9. [Database Design](#database-design)
10. [Security & Privacy](#security--privacy)
11. [MVP Plan (4 Weeks)](#mvp-plan-4-weeks)
12. [Integration with Existing System](#integration-with-existing-system)
13. [Future Phases](#future-phases)

---

## Overview

### What is HITRO Backend?

HITRO Backend is a **process orchestration layer** built on top of existing Supabase infrastructure. It adds:

- **Event-driven architecture** - everything is an event
- **Process/SOP engine** - repeatable workflows
- **AI orchestration** - human-in-the-loop intelligence
- **Real-time learning** - builds "SOP Brain" from actual work
- **Mobile-first capture** - voice notes, photos, quick check-ins

### Why NestJS Layer over Supabase?

| Layer | Responsibility | Technology |
|-------|---------------|------------|
| **Data Layer** | Storage, Auth, RLS | Supabase (PostgreSQL + Auth + Storage) |
| **Business Logic** | Events, Processes, AI | NestJS Backend (this project) |
| **Presentation** | UI, Forms, Dashboards | React Frontend (existing) |

**Key principle:** Supabase stays as source of truth. NestJS orchestrates complex workflows.

---

## Architecture Philosophy

### 🎯 Core Principles

1. **MVP-first, no overengineering**
   - Start simple, add complexity when needed
   - Monolithic modular architecture (not microservices)
   - PostgreSQL as backbone (no Kafka, no Redis unless proven necessary)

2. **Event-driven, but pragmatic**
   - Events for auditability and process tracking
   - Not for every single CRUD operation
   - Events stored in PostgreSQL (append-only table)

3. **AI is a tool, not magic**
   - AI suggests, humans approve
   - All AI outputs are structured JSON
   - Explainability: always show "why AI suggested X"

4. **Security & privacy by design**
   - Audit everything
   - Redact sensitive data
   - Anti-gaming mechanisms (don't expose thresholds publicly)

5. **Maintainable for 5+ years**
   - Clear module boundaries
   - TypeScript strict mode
   - Comprehensive tests
   - Self-documenting code

---

## System Architecture

### High-Level Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         REACT FRONTEND                          │
│  (Dashboard, Mobile PWA, Forms)                                 │
└────────────┬──────────────────────────────┬─────────────────────┘
             │                              │
             │ Direct (simple CRUD)         │ Complex workflows
             │                              │
             ▼                              ▼
    ┌──────────────────┐         ┌───────────────────────┐
    │    SUPABASE      │         │   NESTJS BACKEND      │
    │  (Data Layer)    │◄────────│ (Business Logic)      │
    │                  │         │                       │
    │ • PostgreSQL     │         │ • Event Store         │
    │ • Auth           │         │ • Process Engine      │
    │ • Storage        │         │ • AI Orchestrator     │
    │ • RLS            │         │ • Ingestion API       │
    └──────────────────┘         └───────────────────────┘
             │                              │
             │                              │
             └──────────────┬───────────────┘
                            ▼
                 ┌────────────────────┐
                 │  POSTGRESQL        │
                 │  (Source of Truth) │
                 │                    │
                 │ • Core tables      │
                 │ • Events (append)  │
                 │ • SOPs             │
                 │ • Runs             │
                 └────────────────────┘
```

### Module Structure (NestJS)

```
backend/
├── src/
│   ├── main.ts                    # Bootstrap
│   ├── app.module.ts              # Root module
│   │
│   ├── core/                      # Core infrastructure
│   │   ├── database/              # DB connection, pool
│   │   ├── event-store/           # Event append/query
│   │   ├── auth/                  # Supabase Auth integration
│   │   └── storage/               # Supabase Storage wrapper
│   │
│   ├── modules/                   # Feature modules
│   │   ├── process/               # SOP templates, runs, steps
│   │   ├── ingestion/             # Voice notes, media, check-ins
│   │   ├── ai/                    # AI orchestration, suggestions
│   │   ├── learning/              # SOP learning, pattern detection
│   │   └── marketplace/           # (Phase 4+) SOP distribution
│   │
│   ├── shared/                    # Shared utilities
│   │   ├── health/                # Health checks
│   │   ├── validators/            # Custom validation pipes
│   │   └── interceptors/          # Logging, correlation IDs
│   │
│   └── types/                     # Shared TypeScript types
│
├── test/                          # E2E tests
├── scripts/                       # Migration scripts
└── docs/                          # Additional documentation
```

---

## Core Components

### 1. Event Store

**Purpose:** Immutable log of everything that happens in HITRO.

**Implementation:**
- PostgreSQL table `events` (append-only)
- Service: `EventStoreService`
- Events have correlation IDs for tracing

**Key Operations:**
- `append(eventType, payload, context)` - write event
- `query(filters)` - read events
- `findByCorrelationId(id)` - trace related events

**Example Event Types:**
- `voice_note_added`
- `step_completed`
- `blocker_detected`
- `sop_suggested`
- `change_order_created`

### 2. Process Engine

**Purpose:** Execute SOPs (process templates) as runs.

**Core Entities:**
- `ProcessTemplate` - SOP definition (steps, decision points, SLA targets)
- `ProcessRun` - instance of template (per project)
- `StepExecution` - granular tracking of each step

**State Machine:**
```
Run: created → in_progress → [blocked?] → completed/failed
Step: pending → in_progress → [blocked?] → completed/skipped/failed
```

**Example Flow:**
1. PM creates project → `run_created` event
2. Template suggests steps → `sop_suggested` event
3. Talent starts step → `step_started` event
4. Talent completes step → `step_completed` event
5. AI detects blocker → `blocker_detected` event
6. Run completes → `run_completed` event

### 3. AI Orchestrator

**Purpose:** Provide AI suggestions with human approval.

**Architecture:**
```typescript
interface AIOrchestrator {
  suggestSOP(context: ProjectContext): Promise<SOPSuggestion>;
  detectBlockers(runState: RunState): Promise<BlockerDetection[]>;
  proposeNextStep(runState: RunState): Promise<StepSuggestion>;
}

interface SOPSuggestion {
  template_id: string;
  confidence: number; // 0-1
  reasoning: string; // Why AI chose this
  alternatives: Alternative[];
}
```

**Provider Abstraction:**
- Interface: `IAIProvider`
- Implementations: `OpenAIProvider`, `AnthropicProvider`
- Config-driven switching (no vendor lock-in)

**Guardrails:**
- Input validation (sanitize prompts)
- Output validation (enforce JSON schema)
- Rate limiting
- Redaction (strip sensitive data before sending to AI)
- Explainability (always return "reasoning" field)

### 4. Ingestion API

**Purpose:** Capture signals from mobile/smart glasses.

**Endpoints:**
- `POST /api/v1/ingestion/voice-note` - upload voice note
- `POST /api/v1/ingestion/step-checkin` - quick "I started this"
- `POST /api/v1/ingestion/media-proof` - photo/video evidence
- `POST /api/v1/ingestion/location` - optional geolocation

**Data Flow:**
1. Mobile app uploads file to Supabase Storage
2. Calls NestJS endpoint with metadata
3. NestJS creates `voice_note_added` event
4. (Optional) Triggers transcript pipeline
5. (Optional) AI analyzes transcript → suggests SOP improvements

---

## Event-Driven Design

### Event Envelope Structure

```typescript
interface EventEnvelope<T> {
  id: string; // UUID
  event_type: string; // 'voice_note_added'
  event_version: string; // 'v1'
  
  // Context
  actor_id: string; // Who did it
  actor_type: 'talent' | 'client' | 'pm' | 'admin' | 'system';
  tenant_id: string; // Multi-tenancy
  
  // Correlation
  correlation_id: string; // Links related events
  causation_id?: string; // What triggered this
  
  // Source
  source: string; // 'mobile_app', 'web_dashboard', 'ai_agent'
  
  // Payload
  payload: T; // Event-specific data
  
  // Timestamps
  created_at: Date;
  processed_at?: Date;
  
  // Idempotency
  idempotency_key?: string;
}
```

### Event Lifecycle

1. **Creation** - `EventStoreService.append()`
2. **Storage** - Insert into `events` table (PostgreSQL)
3. **Reaction** - Modules subscribe to event types
4. **Processing** - Business logic reacts to events
5. **Correlation** - Use `correlation_id` to trace workflows

### Idempotency

- Use `idempotency_key` for external requests (mobile uploads)
- Check existing event before writing
- Return existing event if duplicate detected

### Retry Strategy

- Events are processed at-least-once
- Modules must be idempotent
- Failed processing: log error, mark `processed_at = NULL`, retry with backoff

---

## Process/SOP Engine

### ProcessTemplate (SOP Definition)

```typescript
interface ProcessTemplate {
  id: string;
  name: string;
  description: string;
  version: number;
  status: 'draft' | 'active' | 'archived';
  
  definition: {
    steps: Step[];
    decision_points?: DecisionPoint[];
    sla_targets?: SLATarget;
  };
  
  // Marketplace (Phase 4+)
  is_public: boolean;
  marketplace_category?: string;
  price_pln?: number;
}

interface Step {
  id: string;
  name: string;
  type: 'action' | 'review' | 'approval' | 'decision';
  estimated_duration_minutes: number;
  requires_approval: boolean;
  inputs?: string[]; // Required artifacts
  outputs?: string[]; // Produced artifacts
}
```

### ProcessRun (Instance)

```typescript
interface ProcessRun {
  id: string;
  project_id?: string;
  template_id: string;
  template_version: number;
  
  status: 'created' | 'in_progress' | 'blocked' | 'completed' | 'failed';
  
  current_state: {
    current_step_id: string;
    completed_steps: string[];
    blocked_steps: string[];
    variables: Record<string, any>;
    artifacts: Artifact[];
  };
  
  // Metrics
  started_at?: Date;
  completed_at?: Date;
  estimated_completion?: Date;
  actual_duration_seconds?: number;
  deviations_count: number;
}
```

### StepExecution (Granular Tracking)

```typescript
interface StepExecution {
  id: string;
  run_id: string;
  step_template_id: string;
  
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'skipped' | 'failed';
  
  executed_by?: string;
  artifacts: Artifact[];
  notes?: string;
  
  // Blocker tracking
  blocker_reason?: string;
  blocker_detected_at?: Date;
  blocker_resolved_at?: Date;
  
  // Timing
  started_at?: Date;
  completed_at?: Date;
  duration_seconds?: number;
}
```

### SOP Evolution & Versioning

**Problem:** How to update SOPs without breaking running processes?

**Solution:**
1. **Immutable versions** - Each template has version number
2. **Fork on edit** - Editing creates new version (v2)
3. **Runs locked to version** - Running process uses v1, new runs use v2
4. **Migration option** - Admin can manually migrate run to new version

**Example:**
```
Template "Film Editing Process"
├── v1 (archived) - 5 steps, used by 10 completed runs
├── v2 (active) - 6 steps, used by 3 active runs
└── v3 (draft) - 7 steps, not yet published
```

### Deviation Tracking

**What is a deviation?**
- Step skipped when it shouldn't be
- Step added that wasn't in template
- Time exceeded by >50%
- Blocker lasted >24h

**Why track deviations?**
- Learn which templates need improvement
- Detect systematic problems
- Inform AI suggestions

---

## AI Orchestration

### AI Provider Interface

```typescript
interface IAIProvider {
  suggestSOP(input: SOPSuggestionInput): Promise<SOPSuggestionOutput>;
  detectBlockers(input: BlockerDetectionInput): Promise<BlockerDetectionOutput>;
  proposeNextStep(input: NextStepInput): Promise<NextStepOutput>;
}

// Implementations
class OpenAIProvider implements IAIProvider { ... }
class AnthropicProvider implements IAIProvider { ... }
```

### Human-in-the-Loop Flow

1. **AI generates suggestion** → saved to `ai_suggestions` table with `status='pending'`
2. **PM reviews suggestion** → can accept/reject/modify
3. **If accepted** → create `sop_approved` event → execute
4. **If rejected** → log reason → improve AI prompt
5. **Track accuracy** → % of suggestions accepted

### AI Output Schema (Strict)

```typescript
interface SOPSuggestionOutput {
  template_id?: string; // If existing template matches
  suggested_template?: {
    name: string;
    steps: Step[];
  };
  confidence: number; // 0.0-1.0
  reasoning: string; // Human-readable explanation
  alternatives: Alternative[];
  metadata: {
    model: string;
    tokens_used: number;
    processing_time_ms: number;
  };
}
```

**Validation:**
- Use `class-validator` to enforce schema
- Reject invalid AI responses
- Log validation errors for debugging

### Explainability

Every AI suggestion includes `reasoning` field:

> "Based on project brief mentioning 'corporate video' and similar past projects (PRJ-123, PRJ-456), this matches the 'Corporate Film Production' SOP with 85% confidence. Alternative: 'Short-Form Social Media' (40% confidence)."

**Benefits:**
- Transparency for users
- Debugging when AI is wrong
- Training data for improving prompts

### Redaction & Security

**Before sending to AI:**
- Strip PII (phone numbers, emails, addresses)
- Redact pricing details (if not relevant)
- Replace client names with generic IDs
- Remove sensitive notes

**After receiving from AI:**
- Validate JSON structure
- Check for prompt injection attempts
- Log all AI interactions (audit trail)

---

## Mobile & Smart Glasses Ingestion

### MVP: Smartphone Voice Capture

**User Flow:**
1. Talent opens mobile app
2. Taps "Start Step" → records step_id, timestamp
3. (Optional) Records voice note (30-90s)
4. Taps "Complete Step" → uploads to backend

**API Endpoints:**

```typescript
// Start step
POST /api/v1/ingestion/step-checkin
{
  "run_id": "uuid",
  "step_id": "uuid",
  "action": "start" | "complete",
  "timestamp": "2026-01-25T10:00:00Z",
  "location": { "lat": 52.22, "lng": 21.01 } // optional
}

// Upload voice note
POST /api/v1/ingestion/voice-note
{
  "run_id": "uuid",
  "step_id": "uuid",
  "storage_path": "uploads/voice_notes/abc123.m4a",
  "duration_seconds": 45,
  "request_transcript": true
}

// Upload media proof (photo/video)
POST /api/v1/ingestion/media-proof
{
  "run_id": "uuid",
  "step_id": "uuid",
  "media_type": "photo" | "video",
  "storage_path": "uploads/proof/xyz789.jpg"
}
```

**Data Contract:**
- Mobile app uploads file to **Supabase Storage** first (RLS enforced)
- Then calls NestJS with `storage_path` metadata
- NestJS creates event, stores reference

**Offline-First:**
- Mobile app queues actions locally
- Syncs when online
- Uses `idempotency_key` to prevent duplicates

### Future: Smart Glasses

**Additional Capabilities:**
- Hands-free voice capture
- POV video recording
- Automatic step detection (based on environment cues)
- Real-time AI analysis

**Same API, different source:**
- `source: 'smart_glasses'` in event
- Higher frequency of micro-events
- More aggressive filtering (only significant events)

---

## Database Design

### Core Tables (see migration file)

1. **events** - Append-only event log
2. **process_templates** - SOP definitions
3. **process_runs** - SOP instances
4. **step_executions** - Granular step tracking
5. **ai_suggestions** - AI outputs awaiting approval
6. **voice_captures** - Voice notes metadata

### Indexing Strategy

**High-traffic queries:**
- Events by tenant + type + date
- Runs by project
- Steps by run + status
- AI suggestions by status (pending review)

**Indexes created:**
- Composite index on `events(tenant_id, event_type, created_at DESC)`
- Index on `process_runs(status)` WHERE status IN ('in_progress', 'blocked')
- Index on `ai_suggestions(status)` WHERE status = 'pending'

### Data Retention

**Events:**
- Keep forever (append-only)
- Optionally archive to cold storage after 2 years
- Redaction: use `redaction_applied` flag (don't delete)

**Runs & Steps:**
- Keep forever for audit
- Completed runs: archive detailed logs after 1 year

**Voice Captures:**
- Keep metadata forever
- Delete audio files after 90 days (configurable)

---

## Security & Privacy

### Authentication

- **Supabase Auth** as single source of truth
- NestJS validates JWT from Supabase
- Service role key for backend-to-database writes

### Authorization

- **Role-based access:**
  - Talent: can execute steps, upload captures
  - PM: can create runs, approve AI suggestions
  - Admin: can edit templates, view all events
  - Client: read-only access to their projects

### Audit Log

- Every event is automatically audit log
- Query: "What did user X do on date Y?"
- Use `correlation_id` to reconstruct full workflow

### Sensitive Data Redaction

**Redacted fields:**
- Client contact details
- Financial negotiations
- Private feedback

**Redaction method:**
- Replace with `[REDACTED]` in exports
- Original stored encrypted, accessible only to admin

### Anti-Gaming Mechanisms

**Problem:** Talent might fake events to "rank higher" or trigger AI bonuses.

**Solutions:**
1. **Cross-validation:** Voice note duration must match step duration
2. **Anomaly detection:** Flag suspiciously fast completions
3. **Human review:** Random sampling of suspicious patterns
4. **Hidden thresholds:** Don't expose exact formulas publicly
5. **Reputation system:** Gradual trust building, new users have limits

---

## MVP Plan (4 Weeks)

### Week 1: Event Store + Basic Viewer

**Goal:** Prove event-driven architecture works.

**Tasks:**
1. ✅ Setup NestJS project structure
2. ✅ Implement `EventStoreService` (append, query)
3. ✅ Create `events` table migration
4. ⏳ Build `/events` viewer endpoint (for debugging)
5. ⏳ Integrate with one existing frontend action (e.g., project creation)
6. ⏳ Emit `project_created` event, log to console

**Success Criteria:**
- Events are written to `events` table
- Can query events via API
- Frontend action triggers event (proof of concept)

**Risks:**
- Database connection issues
- Supabase Auth integration complexity

**De-risk:**
- Use same PostgreSQL as Supabase (no new DB)
- Test Auth JWT validation early

---

### Week 2: SOP Templates + Run Engine v1

**Goal:** Create and execute basic SOPs.

**Tasks:**
1. ⏳ Create `process_templates`, `process_runs`, `step_executions` tables
2. ⏳ Build `ProcessService` (CRUD for templates)
3. ⏳ Build `RunService` (create run, start run, complete step)
4. ⏳ Emit events: `run_created`, `step_started`, `step_completed`
5. ⏳ Simple UI: create template (admin), view run (PM)

**Success Criteria:**
- Can define SOP template (3-5 steps)
- Can start run, complete steps
- Events correlate properly

**Risks:**
- State machine complexity (run/step status transitions)
- Handling blockers

**De-risk:**
- Start with simplest possible state machine (no branches)
- Add blockers in Week 3

---

### Week 3: Voice Notes + AI Suggestions

**Goal:** Mobile voice ingestion + AI proposes next steps.

**Tasks:**
1. ⏳ Create `voice_captures` table, `ai_suggestions` table
2. ⏳ Build `IngestionController` (voice note upload endpoint)
3. ⏳ Build `AIService` (interface + OpenAI implementation)
4. ⏳ Implement: upload voice → emit event → (optional) transcript → AI analyzes → suggests next step
5. ⏳ PM can review AI suggestion, accept/reject

**Success Criteria:**
- Mobile app can upload voice note
- AI generates suggestion (JSON output)
- PM sees suggestion in dashboard, can approve

**Risks:**
- Transcript API costs/latency
- AI hallucinations (bad suggestions)

**De-risk:**
- Make transcript optional for MVP
- Start with simple AI prompt, iterate
- Always require human approval (no auto-execution)

---

### Week 4: SOP Learning (Basic Pattern Detection)

**Goal:** System learns repeated patterns, suggests SOP improvements.

**Tasks:**
1. ⏳ Build `LearningService` (analyzes completed runs)
2. ⏳ Detect: "User always does step X before Y" → suggest reordering
3. ⏳ Detect: "Step Z is always skipped" → suggest removal
4. ⏳ Create `sop_improvement_suggested` event
5. ⏳ Admin can review suggestions, fork template to v2

**Success Criteria:**
- After 3 completed runs, system detects pattern
- Suggests concrete SOP improvement
- Admin can one-click apply suggestion

**Risks:**
- Too noisy (false positives)
- Not enough data to learn meaningful patterns

**De-risk:**
- Start with high confidence threshold (only suggest if 80%+ certainty)
- Show reasoning to admin

---

## Integration with Existing System

### What Stays As-Is?

1. **Supabase Database** - same PostgreSQL instance
2. **Supabase Auth** - all users, sessions
3. **Supabase Storage** - file uploads
4. **React Frontend** - existing dashboard

### What Gets Enhanced?

1. **Projects table** - add `current_run_id` column (link to process_runs)
2. **Orders** - can trigger run creation
3. **Talent Profiles** - link to personal SOP templates

### Dual-Write Strategy (Transition Period)

**Phase 1:** NestJS writes events, old system ignores them
**Phase 2:** Frontend reads from both (Supabase for data, NestJS for process state)
**Phase 3:** Frontend primarily uses NestJS, Supabase for auth/storage only

**Example:**
```typescript
// Old way (still works)
await supabase.from('projects').update({ status: 'in_progress' });

// New way (emits event)
await fetch('/api/v1/process/runs/start', { runId: '...' });
// → updates project status + emits run_started event
```

### Frontend Changes (Minimal for MVP)

1. Add "Start Process" button on project page → calls NestJS
2. Add "View Run Progress" widget → fetches from NestJS `/runs/:id`
3. Add "AI Suggestions" notification badge → shows pending suggestions

**No breaking changes** - existing features keep working.

---

## Future Phases

### Phase 5: SOP Marketplace (Q2 2026)

- Talent can publish SOPs (opt-in, moderated)
- Pricing: free, premium (50-500 PLN)
- Rating system (5 stars, reviews)
- Discovery: search by role, project type, complexity
- Licensing: single-use, unlimited, team

### Phase 6: Advanced AI PM (Q3 2026)

- Autonomous risk detection (no human prompt needed)
- Schedule optimization (rearrange steps to meet deadline)
- Resource allocation (suggest best talent for each step)
- Predictive analytics (forecast project completion date)

### Phase 7: Smart Glasses Integration (Q4 2026)

- Hands-free voice capture
- POV video recording
- Real-time step detection
- AR overlays (show next step, checklist)

### Phase 8: Multi-Tenant SaaS (2027)

- White-label for other industries (events, funerals, premium services)
- Tenant isolation (strict RLS)
- Custom branding per tenant
- Billing & subscriptions

---

## Appendix: Quick Commands

### Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with Supabase credentials
npm run start:dev
```

### Apply Migrations

```bash
cd ..
supabase db push
# Or manually in Supabase Dashboard SQL Editor
```

### Test Event Store

```bash
curl http://localhost:3001/api/v1/health
# Should return: {"status":"ok"}
```

### View Events (after Week 1)

```bash
curl http://localhost:3001/api/v1/events?limit=10
# Returns last 10 events
```

---

## Questions / Need Help?

- Architecture questions: Check this doc first
- Implementation blockers: Check NestJS docs
- Database issues: Check Supabase logs
- AI integration: Start with simple OpenAI prompt, iterate

---

**Next Steps:**
1. Review this architecture doc
2. Apply database migration (20260125000004)
3. Run `npm install` in `backend/`
4. Start Week 1 implementation
5. Build event viewer endpoint

**Remember:** Start simple, prove it works, then add complexity. 🚀
