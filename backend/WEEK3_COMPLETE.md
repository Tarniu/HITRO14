# HITRO Backend - Week 3 Complete ✅

## Voice Ingestion + AI Suggestions Module

### Overview
Week 3 implements the voice ingestion pipeline and AI suggestions workflow with human-in-the-loop review.

---

## Components Built

### 1. Voice Capture Service (`voice-capture.service.ts`)
CRUD operations for voice recordings with transcription lifecycle.

**Methods:**
- `create(dto)` - Create voice capture, emit `voice_note_added`
- `findById(id)` - Get by ID
- `query(params)` - Filter by project, run, step, status
- `updateTranscript(id, result)` - Set transcript, emit `transcript_ready`
- `markTranscriptionFailed(id, reason)` - Handle failures
- `getPendingTranscriptions(limit)` - Get transcription queue
- `getStats(tenantId)` - Voice capture analytics

### 2. AI Suggestion Service (`ai-suggestion.service.ts`)
AI-generated suggestions with human review workflow.

**Methods:**
- `create(dto)` - Create suggestion, emit `ai_suggestion_generated`
- `findById(id)` - Get by ID
- `query(params)` - Filter by type, status, project, run
- `accept(id, reviewedBy, modifications?)` - Accept, emit `ai_suggestion_accepted`
- `reject(id, reviewedBy, reason)` - Reject, emit `ai_suggestion_rejected`
- `getPendingForReview(tenantId, limit)` - Get review queue
- `getStats(tenantId)` - Suggestion analytics

### 3. Voice Controller (`voice.controller.ts`)
REST API for voice captures.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/voice` | Create voice capture |
| GET | `/api/v1/voice` | Query voice captures |
| GET | `/api/v1/voice/:id` | Get by ID |
| POST | `/api/v1/voice/:id/transcript` | Update transcript |
| GET | `/api/v1/voice/queue/pending` | Pending transcriptions |
| GET | `/api/v1/voice/stats/overview` | Stats |

### 4. AI Suggestion Controller (`ai-suggestion.controller.ts`)
REST API for AI suggestions.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/suggestions` | Create suggestion |
| GET | `/api/v1/suggestions` | Query suggestions |
| GET | `/api/v1/suggestions/:id` | Get by ID |
| POST | `/api/v1/suggestions/:id/accept` | Accept suggestion |
| POST | `/api/v1/suggestions/:id/reject` | Reject suggestion |
| GET | `/api/v1/suggestions/queue/pending` | Pending review |
| GET | `/api/v1/suggestions/stats/overview` | Stats |

---

## Types Defined

### Voice Capture Types
```typescript
interface VoiceCapture {
  id: string;
  tenantId: string;
  projectId?: string;
  runId?: string;
  stepId?: string;
  capturedBy: string;
  storagePath: string;
  fileSizeBytes?: number;
  durationSeconds?: number;
  transcript?: string;
  transcriptStatus: 'pending' | 'processing' | 'completed' | 'failed';
  transcriptProcessedAt?: Date;
  deviceType?: string;
  geolocation?: { lat: number; lng: number };
  createdAt: Date;
  updatedAt: Date;
}
```

### AI Suggestion Types
```typescript
type SuggestionType = 
  | 'sop_template'      // New SOP from transcript
  | 'next_step'         // Suggested next action
  | 'blocker_detection' // Identified blocker
  | 'risk_flag'         // Risk warning
  | 'schedule_optimization';

interface AISuggestion {
  id: string;
  tenantId: string;
  projectId?: string;
  runId?: string;
  suggestionType: SuggestionType;
  suggestionData: SuggestionData;
  aiProvider: string;
  aiModel: string;
  confidenceScore?: number;
  status: 'pending' | 'accepted' | 'rejected' | 'modified';
  reviewedBy?: string;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Events Emitted

| Event Type | Trigger | Payload |
|------------|---------|---------|
| `voice_note_added` | Voice capture created | voiceCaptureId, durationSeconds, deviceType |
| `transcript_ready` | Transcript completed | voiceCaptureId, transcriptLength, language |
| `ai_suggestion_generated` | AI creates suggestion | suggestionId, type, confidenceScore |
| `ai_suggestion_accepted` | Human accepts | suggestionId, hasModifications |
| `ai_suggestion_rejected` | Human rejects | suggestionId, reason |

---

## Test Flow Executed

### 1. Voice Capture → Transcript
```bash
# Create voice capture
POST /api/v1/voice
{
  "storagePath": "voice/test-capture-001.webm",
  "durationSeconds": 45,
  "deviceType": "mobile",
  "geolocation": { "lat": 52.2297, "lng": 21.0122 }
}
# Result: transcriptStatus = "pending"

# Add transcript (from Whisper)
POST /api/v1/voice/{id}/transcript
{
  "text": "Dzisiaj robię sesję zdjęciową...",
  "language": "pl",
  "confidence": 0.95
}
# Result: transcriptStatus = "completed", event: transcript_ready
```

### 2. AI Suggestion → Human Review
```bash
# Create AI suggestion from transcript
POST /api/v1/suggestions
{
  "suggestionType": "sop_template",
  "suggestionData": {
    "suggestedTemplateName": "Wedding Photo Session",
    "suggestedSteps": [...],
    "confidence": 0.87,
    "reasoning": "Extracted from voice note..."
  },
  "confidenceScore": 0.87,
  "aiProvider": "openai",
  "aiModel": "gpt-4"
}
# Result: status = "pending", event: ai_suggestion_generated

# Human accepts
POST /api/v1/suggestions/{id}/accept
{
  "reviewedBy": "11111111-1111-1111-1111-111111111111"
}
# Result: status = "accepted", event: ai_suggestion_accepted
```

---

## Current Event Store Summary
```json
{
  "totalEvents": 14,
  "eventsByType": {
    "voice_note_added": 2,
    "transcript_ready": 2,
    "ai_suggestion_generated": 1,
    "ai_suggestion_accepted": 1,
    "sop_suggested": 1,
    "sop_approved": 2,
    "run_created": 1,
    "run_started": 1,
    "step_started": 1,
    "step_completed": 2
  }
}
```

---

## API Endpoint Count

| Module | Endpoints |
|--------|-----------|
| Health | 2 |
| Events | 5 |
| Process Engine | 20 |
| Voice | 6 |
| Suggestions | 7 |
| **Total** | **40** |

---

## Files Created

```
backend/src/modules/ingestion/
├── ingestion.types.ts          # 190+ lines
├── ingestion.module.ts         # Module registration
├── voice-capture.service.ts    # 220+ lines
├── voice.controller.ts         # 100+ lines
├── ai-suggestion.service.ts    # 290+ lines
└── ai-suggestion.controller.ts # 140+ lines
```

---

## Next: Week 4 - SOP Learning + Marketplace

Week 4 will implement:
1. **SOP Learning Service** - Track which SOPs work best
2. **Template Marketplace** - Share templates between tenants
3. **Analytics Dashboard API** - KPIs and insights
4. **Notification Triggers** - Event-based alerts

---

## Running the Backend

```bash
cd backend
npm run start:dev

# Endpoints
http://localhost:3001/api/v1/health
http://localhost:3001/api/v1/voice
http://localhost:3001/api/v1/suggestions
```

---

*Generated: 2026-01-25*
*Week 3 Complete ✅*
