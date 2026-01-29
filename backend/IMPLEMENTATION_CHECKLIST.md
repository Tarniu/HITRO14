# 📋 HITRO Backend - Implementation Checklist

Track progress of MVP implementation (Weeks 1-4).

---

## ✅ Week 0: Foundation (COMPLETED)

- [x] Create NestJS project structure
- [x] Setup `package.json` with dependencies
- [x] Configure TypeScript (`tsconfig.json`)
- [x] Create `main.ts` bootstrap
- [x] Create `app.module.ts` root module
- [x] Implement `DatabaseModule` (Supabase connection)
- [x] Implement `EventStoreService` (append, query, correlation)
- [x] Create `EventStoreModule`
- [x] Define event types (`event.types.ts`)
- [x] Create health check controller
- [x] Create database migration (6 tables: events, process_templates, process_runs, step_executions, ai_suggestions, voice_captures)
- [x] Write `MVP_ARCHITECTURE.md` (full design doc)
- [x] Write `README.md` (quick start guide)

**Status:** ✅ Backend foundation ready. Database migration ready to apply.

---

## ⏳ Week 1: Event Store + Basic Viewer

**Goal:** Prove event-driven architecture works.

### Tasks

- [ ] **Events Viewer API**
  - [ ] `GET /api/v1/events` - list events with filters
  - [ ] `GET /api/v1/events/:id` - get single event
  - [ ] `GET /api/v1/events/correlation/:id` - trace related events
  - [ ] Response includes: pagination, filtering, sorting

- [ ] **Integration with Existing Frontend**
  - [ ] Pick one action (e.g., project creation)
  - [ ] Emit `project_created` event from frontend
  - [ ] Verify event appears in PostgreSQL `events` table
  - [ ] Console log event for debugging

- [ ] **Auth Integration**
  - [ ] Extract user ID from Supabase JWT
  - [ ] Validate JWT on protected endpoints
  - [ ] Create auth guard/decorator

- [ ] **Frontend Event Viewer (Admin)**
  - [ ] Simple table: event type, timestamp, actor, payload
  - [ ] Click event → show full JSON
  - [ ] Filter by: date range, event type, actor

- [ ] **Documentation**
  - [ ] API docs for `/events` endpoints
  - [ ] Example curl commands

### Success Criteria

- [ ] Events written to database
- [ ] Can query events via API
- [ ] Frontend emits at least 1 event type
- [ ] Admin can view events in dashboard

### Risks & Mitigation

- **Risk:** JWT validation complex → **Mitigation:** Use Supabase client library
- **Risk:** Frontend doesn't emit events → **Mitigation:** Start with server-side event only

---

## ⏳ Week 2: SOP Templates + Run Engine v1

**Goal:** Create and execute basic SOPs.

### Tasks

- [ ] **Process Module**
  - [ ] Create `modules/process/` folder structure
  - [ ] `ProcessTemplateService` - CRUD for templates
  - [ ] `ProcessRunService` - create run, start run, complete step
  - [ ] `StepExecutionService` - step lifecycle management

- [ ] **API Endpoints**
  - [ ] `POST /api/v1/process/templates` - create template
  - [ ] `GET /api/v1/process/templates` - list templates
  - [ ] `GET /api/v1/process/templates/:id` - get template
  - [ ] `POST /api/v1/process/runs` - create run from template
  - [ ] `POST /api/v1/process/runs/:id/start` - start run
  - [ ] `POST /api/v1/process/runs/:id/steps/:stepId/complete` - complete step
  - [ ] `GET /api/v1/process/runs/:id` - get run status

- [ ] **Events**
  - [ ] Emit `run_created` when run created
  - [ ] Emit `run_started` when run starts
  - [ ] Emit `step_started` when step begins
  - [ ] Emit `step_completed` when step finishes
  - [ ] All events have proper correlation IDs

- [ ] **State Machine**
  - [ ] Run status: created → in_progress → completed
  - [ ] Step status: pending → in_progress → completed
  - [ ] Validate state transitions (can't complete before start)

- [ ] **Frontend (Admin)**
  - [ ] Create SOP template form (name, description, steps)
  - [ ] List templates (table view)
  - [ ] View template details

- [ ] **Frontend (PM)**
  - [ ] "Start Process" button on project page
  - [ ] View run progress (% complete, current step)
  - [ ] Complete step button

- [ ] **Documentation**
  - [ ] API docs for process endpoints
  - [ ] Template JSON schema example

### Success Criteria

- [ ] Can create SOP template (3-5 steps)
- [ ] Can start run from template
- [ ] Can complete steps in order
- [ ] Events correlate properly (same correlation_id)
- [ ] Run progress visible in dashboard

### Risks & Mitigation

- **Risk:** State machine too complex → **Mitigation:** Start linear (no branches/decisions)
- **Risk:** Frontend integration breaks existing features → **Mitigation:** Add new routes, don't modify existing

---

## ⏳ Week 3: Voice Notes + AI Suggestions

**Goal:** Mobile voice ingestion + AI proposes next steps.

### Tasks

- [ ] **Ingestion Module**
  - [ ] Create `modules/ingestion/` folder
  - [ ] `IngestionController` - voice upload endpoints
  - [ ] `VoiceCaptureService` - process voice metadata

- [ ] **API Endpoints**
  - [ ] `POST /api/v1/ingestion/voice-note` - upload voice note
  - [ ] `POST /api/v1/ingestion/step-checkin` - quick start/complete
  - [ ] `POST /api/v1/ingestion/media-proof` - photo/video evidence
  - [ ] All endpoints validate Supabase Storage paths

- [ ] **Events**
  - [ ] Emit `voice_note_added`
  - [ ] Emit `media_proof_uploaded`
  - [ ] Emit `step_checkin` (start/complete via mobile)

- [ ] **AI Module**
  - [ ] Create `modules/ai/` folder
  - [ ] `AIService` interface (`IAIProvider`)
  - [ ] `OpenAIProvider` implementation
  - [ ] `suggestNextStep()` method
  - [ ] `detectBlockers()` method

- [ ] **AI Orchestration**
  - [ ] When voice note uploaded → (optional) request transcript
  - [ ] When transcript ready → AI analyzes → suggests next step
  - [ ] Store suggestion in `ai_suggestions` table (status='pending')
  - [ ] PM can review, accept/reject

- [ ] **API Endpoints (AI)**
  - [ ] `GET /api/v1/ai/suggestions` - list pending suggestions
  - [ ] `POST /api/v1/ai/suggestions/:id/accept` - accept suggestion
  - [ ] `POST /api/v1/ai/suggestions/:id/reject` - reject with reason

- [ ] **Events**
  - [ ] Emit `ai_suggestion_generated`
  - [ ] Emit `ai_suggestion_accepted`
  - [ ] Emit `ai_suggestion_rejected`

- [ ] **Frontend (Mobile PWA)**
  - [ ] Voice recording UI (start, stop, upload)
  - [ ] Step check-in buttons (start step, complete step)
  - [ ] Upload to Supabase Storage, then call NestJS API

- [ ] **Frontend (PM Dashboard)**
  - [ ] "AI Suggestions" notification badge
  - [ ] Review suggestion modal (show reasoning, confidence)
  - [ ] Accept/reject buttons

- [ ] **Security**
  - [ ] Validate AI output JSON schema
  - [ ] Redact sensitive data before sending to AI
  - [ ] Log all AI interactions (audit trail)

- [ ] **Documentation**
  - [ ] AI prompt templates
  - [ ] Expected AI output schemas
  - [ ] Troubleshooting guide

### Success Criteria

- [ ] Mobile app uploads voice note → appears in backend
- [ ] AI generates next step suggestion (JSON)
- [ ] PM sees suggestion in dashboard
- [ ] PM can accept → step added to run
- [ ] PM can reject → logged for improvement

### Risks & Mitigation

- **Risk:** Transcript API expensive → **Mitigation:** Make optional, start without transcripts
- **Risk:** AI hallucinations → **Mitigation:** Always require human approval, never auto-execute
- **Risk:** Slow AI response → **Mitigation:** Async processing, show "AI thinking..." state

---

## ⏳ Week 4: SOP Learning (Basic Pattern Detection)

**Goal:** System learns repeated patterns, suggests SOP improvements.

### Tasks

- [ ] **Learning Module**
  - [ ] Create `modules/learning/` folder
  - [ ] `LearningService` - analyze completed runs
  - [ ] `PatternDetectionService` - detect repeated behaviors

- [ ] **Pattern Detection Logic**
  - [ ] Detect: "Step X always done before Y" → suggest reordering
  - [ ] Detect: "Step Z skipped in 80% of runs" → suggest removal
  - [ ] Detect: "New step W added in 50% of runs" → suggest adding to template
  - [ ] Confidence threshold: only suggest if 80%+ certainty

- [ ] **API Endpoints**
  - [ ] `GET /api/v1/learning/patterns` - detected patterns (admin)
  - [ ] `POST /api/v1/learning/suggest-improvement` - manual trigger
  - [ ] `POST /api/v1/learning/patterns/:id/apply` - apply suggestion to template

- [ ] **Events**
  - [ ] Emit `pattern_detected`
  - [ ] Emit `sop_improvement_suggested`
  - [ ] Emit `sop_improvement_applied`

- [ ] **Cron Job**
  - [ ] Daily job: analyze completed runs from last 7 days
  - [ ] If patterns found → create suggestions
  - [ ] Notify admin (email/dashboard notification)

- [ ] **Frontend (Admin)**
  - [ ] "SOP Insights" page
  - [ ] List detected patterns (table)
  - [ ] Show: pattern type, confidence, affected template
  - [ ] "Apply Suggestion" button → forks template to v2

- [ ] **SOP Versioning**
  - [ ] Implement fork logic (v1 → v2)
  - [ ] Running processes stay on v1
  - [ ] New runs use v2
  - [ ] Admin can manually migrate run to v2 (optional)

- [ ] **Documentation**
  - [ ] Pattern detection algorithm explained
  - [ ] How to interpret confidence scores
  - [ ] SOP versioning guide

### Success Criteria

- [ ] After 3 completed runs, system detects pattern
- [ ] Suggests concrete SOP improvement (e.g., "Move step 3 before step 2")
- [ ] Admin sees suggestion with reasoning
- [ ] Admin applies suggestion → template v2 created
- [ ] New runs use v2 automatically

### Risks & Mitigation

- **Risk:** Too noisy (false positives) → **Mitigation:** High confidence threshold (80%+)
- **Risk:** Not enough data → **Mitigation:** Require minimum 3 completed runs before suggesting
- **Risk:** Admin overwhelmed by suggestions → **Mitigation:** Batch weekly, not real-time

---

## 🎯 After Week 4: Next Steps

- [ ] **Refinement Sprint** (Week 5)
  - [ ] Polish UI/UX
  - [ ] Add loading states, error handling
  - [ ] Write integration tests
  - [ ] Performance optimization

- [ ] **Beta Testing** (Week 6)
  - [ ] Deploy to staging
  - [ ] Invite 3-5 users (PMs + Talents)
  - [ ] Collect feedback
  - [ ] Fix bugs

- [ ] **Production Launch** (Week 7)
  - [ ] Deploy to production
  - [ ] Monitor logs, events
  - [ ] Track metrics: % runs completed, AI acceptance rate

- [ ] **Future Phases**
  - [ ] Phase 5: SOP Marketplace (Q2 2026)
  - [ ] Phase 6: Advanced AI PM (Q3 2026)
  - [ ] Phase 7: Smart Glasses (Q4 2026)

---

## 📊 Metrics to Track

### Week 1
- [ ] Events per day
- [ ] Event types distribution

### Week 2
- [ ] Templates created
- [ ] Runs started
- [ ] Steps completed
- [ ] Run completion rate

### Week 3
- [ ] Voice notes uploaded
- [ ] AI suggestions generated
- [ ] AI acceptance rate (accepted / total)

### Week 4
- [ ] Patterns detected
- [ ] SOP improvements suggested
- [ ] Improvements applied
- [ ] Template version distribution (v1 vs v2)

---

**Note:** This is a living document. Update status as tasks complete. Add new tasks as needed.
