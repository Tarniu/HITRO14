# 🚀 HITRO Backend

Event-driven process orchestration layer for HITRO production OS.

---

## 🎯 What is this?

HITRO Backend adds **intelligent process orchestration** on top of existing Supabase infrastructure:

- 📊 **Event Store** - Immutable log of everything that happens
- 🔄 **Process Engine** - Execute SOPs (Standard Operating Procedures)
- 🤖 **AI Orchestrator** - Smart suggestions with human approval
- 📱 **Mobile Ingestion** - Voice notes, quick check-ins, proof uploads
- 🧠 **SOP Learning** - Builds "SOP Brain" from actual work patterns

**Tech Stack:**
- NestJS (Node.js + TypeScript)
- PostgreSQL (via Supabase)
- Supabase Auth & Storage

---

## 🏗️ Architecture

```
React Frontend
      ↓
    NestJS Backend (this project)
      ↓
    Supabase (PostgreSQL + Auth + Storage)
```

**Key principle:** Supabase = data layer, NestJS = business logic layer.

See [MVP_ARCHITECTURE.md](./MVP_ARCHITECTURE.md) for full details.

---

## 📦 Quick Start

### Prerequisites

- Node.js 20+
- Access to Supabase project (same as frontend)
- PostgreSQL connection string

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 3. Apply Database Migrations

```bash
cd ..
supabase db push
# Applies migration: 20260125000004_backend_event_store_process_engine.sql
```

### 4. Start Development Server

```bash
npm run start:dev
```

Backend runs on: http://localhost:3001

### 5. Health Check

```bash
curl http://localhost:3001/api/v1/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-25T12:00:00.000Z",
  "service": "HITRO Backend",
  "version": "0.1.0"
}
```

---

## 📂 Project Structure

```
backend/
├── src/
│   ├── main.ts                    # Bootstrap
│   ├── app.module.ts              # Root module
│   │
│   ├── core/                      # Core infrastructure
│   │   ├── database/              # DB connection, Supabase client
│   │   ├── event-store/           # Event append/query service
│   │   ├── auth/                  # (Coming Week 1)
│   │   └── storage/               # (Coming Week 2)
│   │
│   ├── modules/                   # Feature modules
│   │   ├── process/               # (Week 2) SOP templates, runs, steps
│   │   ├── ingestion/             # (Week 3) Voice notes, media
│   │   ├── ai/                    # (Week 3) AI orchestration
│   │   └── learning/              # (Week 4) Pattern detection
│   │
│   ├── shared/                    # Shared utilities
│   │   ├── health/                # Health check controller
│   │   └── validators/            # (Coming soon)
│   │
│   └── types/                     # Shared TypeScript types
│
├── test/                          # E2E tests
├── scripts/                       # Migration scripts
└── docs/                          # Additional docs
```

---

## 🗄️ Database Schema

New tables added by migration `20260125000004`:

1. **events** - Append-only event log
2. **process_templates** - SOP definitions
3. **process_runs** - SOP instances (per project)
4. **step_executions** - Granular step tracking
5. **ai_suggestions** - AI outputs awaiting human approval
6. **voice_captures** - Voice notes metadata

See migration file for full schema.

---

## 📋 MVP Plan (4 Weeks)

### ✅ Week 0: Foundation (DONE)

- [x] NestJS project structure
- [x] Database module (Supabase connection)
- [x] Event Store service (append/query)
- [x] Database migration (6 new tables)
- [x] Health check endpoint

### ⏳ Week 1: Event Store + Viewer

- [ ] `/events` viewer endpoint (debugging)
- [ ] Integrate with frontend (project creation → emit event)
- [ ] Correlation ID tracking
- [ ] Event log viewer UI (admin)

### ⏳ Week 2: SOP Templates + Run Engine

- [ ] Process templates CRUD
- [ ] Run service (create, start, complete step)
- [ ] State machine (run/step status transitions)
- [ ] Admin UI: create templates
- [ ] PM UI: view run progress

### ⏳ Week 3: Voice Notes + AI Suggestions

- [ ] Ingestion controller (voice upload endpoint)
- [ ] AI service (OpenAI integration)
- [ ] Voice note → (optional) transcript → AI analysis
- [ ] PM reviews AI suggestions (accept/reject)

### ⏳ Week 4: SOP Learning

- [ ] Learning service (pattern detection)
- [ ] Detect repeated patterns in completed runs
- [ ] Suggest SOP improvements
- [ ] Admin reviews suggestions, forks template to v2

---

## 🔐 Security

- **Auth:** Supabase JWT validation
- **Authorization:** Role-based (talent/PM/admin)
- **Audit:** All events logged (who did what, when)
- **Redaction:** Sensitive data stripped before AI
- **Anti-gaming:** Anomaly detection, human review

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

---

## 🚀 Deployment

### Development

```bash
npm run start:dev
```

### Production

```bash
npm run build
npm run start:prod
```

**Recommended:**
- Docker container
- Polish cloud (OVH, nazwa.pl, etc.)
- PostgreSQL connection pooling (PgBouncer)
- Reverse proxy (nginx)
- HTTPS (Let's Encrypt)

---

## 📚 Additional Documentation

- [MVP_ARCHITECTURE.md](./MVP_ARCHITECTURE.md) - Full architecture, design decisions, MVP plan
- [Event Types](./src/core/event-store/event.types.ts) - All event types and payloads
- [Database Schema](../supabase/migrations/20260125000004_backend_event_store_process_engine.sql) - SQL migration

---

## 🤝 Integration with Frontend

### Frontend can use BOTH:

**Supabase (direct)** for simple CRUD:
```typescript
await supabase.from('talent_profiles').select('*');
```

**NestJS (API)** for complex workflows:
```typescript
await fetch('/api/v1/process/runs/start', {
  method: 'POST',
  body: JSON.stringify({ projectId: '...' })
});
```

**No breaking changes** - existing features keep working.

---

## 🆘 Troubleshooting

### Backend won't start

- Check `.env` file (Supabase credentials)
- Verify PostgreSQL connection: `psql $DATABASE_URL`

### Events not appearing

- Check `/api/v1/health/ready` - is event store healthy?
- Check PostgreSQL logs in Supabase dashboard

### AI suggestions not working

- Verify `OPENAI_API_KEY` in `.env`
- Check AI service logs for API errors

---

## 📞 Support

- **Architecture questions:** See [MVP_ARCHITECTURE.md](./MVP_ARCHITECTURE.md)
- **NestJS docs:** https://docs.nestjs.com/
- **Supabase docs:** https://supabase.com/docs

---

## 📝 License

Private - HITRO internal use only.

---

**Built with ❤️ for intelligent process orchestration.**
