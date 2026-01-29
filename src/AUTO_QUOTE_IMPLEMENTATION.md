# Auto-Estimation + Auto-Quote Engine

## Implementation Complete ✅

This document summarizes the implementation of the Auto-Estimation and Auto-Quote Engine as specified in the blueprint.

---

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Client/PM     │────▶│  Auto-Quote API  │────▶│  Quote Portal   │
│   Creates Job   │     │  (A/B/C Drafts)  │     │  (Client View)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                               │
                               ▼
                    ┌──────────────────┐
                    │ Estimation Engine│
                    │  (Time + Cost)   │
                    └──────────────────┘
                               │
                               ▼
                    ┌──────────────────┐
                    │  SOP Brain Data  │
                    │  (Historical)    │
                    └──────────────────┘
```

---

## Backend Modules

### 1. EstimationModule (`backend/src/modules/estimation/`)

**Files:**
- `estimation.module.ts` - NestJS module definition
- `estimation.types.ts` - TypeScript interfaces
- `estimation.service.ts` - Core estimation logic
- `estimation.controller.ts` - REST API endpoints

**Key Features:**
- Time estimation with min/likely/max values
- Confidence scoring based on historical data
- Follow-up question generation
- Calibration loop for continuous improvement

**Endpoints:**
```
POST /api/estimation/intents        - Create estimation intent
GET  /api/estimation/intents/:id    - Get estimation result
POST /api/estimation/intents/:id/answer - Answer follow-up
POST /api/estimation/calibrate      - Record actual vs estimated
```

### 2. AutoQuoteModule (`backend/src/modules/auto-quote/`)

**Files:**
- `auto-quote.module.ts` - NestJS module definition
- `auto-quote.types.ts` - TypeScript interfaces
- `auto-quote.service.ts` - Quote generation logic
- `auto-quote.controller.ts` - REST API endpoints

**Key Features:**
- A/B/C draft generation (Budget/Recommended/Premium)
- Smart follow-up questions
- PM approval workflow
- Price breakdown with line items

**Endpoints:**
```
POST /api/auto-quotes                     - Create session
GET  /api/auto-quotes/:sessionId          - Get session
GET  /api/auto-quotes/:sessionId/drafts/:draftId - Get draft details
POST /api/auto-quotes/:sessionId/answer   - Answer question
POST /api/auto-quotes/:sessionId/approve  - PM approves draft
POST /api/auto-quotes/:sessionId/send/:draftId - Send to client
```

---

## Frontend Components

### AutoQuoteWizard (`src/components/quotes/AutoQuoteWizard.tsx`)

A 4-step wizard for PMs:

1. **Input Step** - Collect project details
   - Project name
   - Job type (Q&A, Podcast, Photo, etc.)
   - Participant count
   - Segment types
   - Preferred date (rush detection)

2. **Questions Step** - Smart follow-up questions
   - Location (studio/client/outdoor)
   - Add-ons (makeup, styling, catering)
   - Impact score displayed per question

3. **Drafts Step** - View A/B/C variants
   - Budget (optimized cost)
   - Recommended (best value) ✨
   - Premium (full service)

4. **Approve Step** - PM approval + send
   - Summary view
   - Send to client button

---

## Type Definitions

### EstimationIntent
```typescript
interface EstimationIntent {
  id: string;
  jobType: JobType;
  participantCount: number;
  segmentTypes: string[];
  locationType: 'studio' | 'client_location' | 'outdoor' | 'tbd';
  travelDistanceKm?: number;
  preferredDate?: string;
  isRush?: boolean;
  isWeekend?: boolean;
  addOns: string[];
}
```

### TimeEstimate
```typescript
interface TimeEstimate {
  min: number;      // Optimistic (P10)
  likely: number;   // Expected (P50)
  max: number;      // Pessimistic (P90)
  confidence: number; // 0-1
  breakdown: StepEstimate[];
  uncertaintySources: UncertaintySource[];
  assumptions: EstimationAssumption[];
}
```

### QuoteDraft
```typescript
interface QuoteDraft {
  id: string;
  variant: 'A' | 'B' | 'C';
  variantLabel: string;
  lineItems: QuoteLineItem[];
  totalPrice: number;
  priceRange?: { min: number; max: number };
  deliveryDays: number;
  assumptions: QuoteAssumption[];
  costDrivers: CostDriver[];
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  isRecommended: boolean;
}
```

---

## Rate Card System

Default rate card includes:

### Base Rates (per person)
| Job Type | PLN |
|----------|-----|
| Interview | 450 |
| Testimonial | 500 |
| Podcast | 550 |
| Product Demo | 600 |
| Training | 350 |

### Multipliers
| Condition | Multiplier |
|-----------|------------|
| Rush <24h | 1.75x |
| Rush <3d | 1.50x |
| Rush <7d | 1.25x |
| Weekend | 1.30x |
| Night | 1.40x |
| Holiday | 1.50x |

### Travel
- Per km: 2.50 PLN
- Per hour: 100 PLN
- Daily allowance: 150 PLN
- Overnight: 300 PLN

---

## Confidence Calculation

```typescript
confidence = weightedAverage([
  sampleSizeScore,    // More historical data = higher confidence
  locationCertainty,  // Known location = higher confidence
  varianceScore,      // Lower variance = higher confidence
])
```

**Thresholds:**
- HIGH: ≥80%
- MEDIUM: 60-80%
- LOW: <60%

---

## Smart Questions

Questions are generated based on:
1. **Impact Score** - How much would the answer change the estimate?
2. **Missing Data** - What critical info is missing?
3. **Variance Reduction** - What would reduce uncertainty?

Example questions:
- "Gdzie ma odbyć się realizacja?" (Impact: 85)
- "Czy potrzebujesz dodatkowych usług?" (Impact: 50)
- "Jak długie powinny być segmenty?" (Impact: 70)

---

## Calibration Loop

After project completion, record:
```typescript
interface CalibrationRecord {
  intentId: string;
  runId: string;
  
  // Prediction
  predictedMin: number;
  predictedLikely: number;
  predictedMax: number;
  predictedConfidence: number;
  
  // Actual
  actualDuration: number;
  
  // Analysis
  wasWithinRange: boolean;
  deviationPercent: number;
  factors: string[]; // What caused deviation
}
```

This feeds back into future estimates.

---

## Integration Points

### Registered in app.module.ts
```typescript
imports: [
  // ... other modules
  EstimationModule,
  AutoQuoteModule,
]
```

### Frontend Route
- Navigate to Admin Dashboard → Oferty → "Utwórz nową ofertę"
- Opens AutoQuoteWizard

---

## Future Enhancements

1. **ML Integration** - Replace rule-based with trained model
2. **Real-time Pricing** - Connect to live rate card API
3. **Email Integration** - Send quotes via email
4. **Change Orders** - Handle scope changes mid-project
5. **Multi-currency** - Support USD, EUR
6. **Client Portal** - Let clients compare and accept variants

---

## Files Created

### Backend
- `backend/src/modules/estimation/estimation.module.ts`
- `backend/src/modules/estimation/estimation.types.ts`
- `backend/src/modules/estimation/estimation.service.ts`
- `backend/src/modules/estimation/estimation.controller.ts`
- `backend/src/modules/auto-quote/auto-quote.module.ts`
- `backend/src/modules/auto-quote/auto-quote.types.ts`
- `backend/src/modules/auto-quote/auto-quote.service.ts`
- `backend/src/modules/auto-quote/auto-quote.controller.ts`

### Frontend
- `src/components/quotes/AutoQuoteWizard.tsx`
- `src/components/quotes/index.ts`

### Modified
- `backend/src/app.module.ts` - Added module imports
- `src/components/AdminDashboard.tsx` - Added AutoQuote integration

---

## Testing

To test the auto-quote flow:

1. Start the backend: `cd backend && npm run start:dev`
2. Start the frontend: `npm run dev`
3. Log in as Admin/PM
4. Navigate to "Oferty" tab
5. Click "Utwórz nową ofertę"
6. Fill in project details
7. Answer follow-up questions
8. Review A/B/C variants
9. Approve and send

---

*Implementation completed: June 2025*
