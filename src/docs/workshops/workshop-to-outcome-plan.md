# WORKSHOP TO OUTCOME PLAN MAPPING

**Version**: 1.0.0  
**Last Updated**: 2025-12-26

---

## Overview

Po ukończeniu Outcome Workshop, PM może automatycznie wygenerować draft Outcome Plan v1 na podstawie notatek z warsztatu. To kluczowa integracja systemu - warsztat → outcome plan → produkcja.

---

## Purpose

### Problem

Po warsztacie PM musi:
1. Przeczytać notatki (czasem 5+ stron)
2. Ręcznie przenieść ustalenia do Outcome Plan
3. Wypełnić każde pole osobno
4. Wysłać do klienta do akceptacji

**Czas**: 20-30 min  
**Ryzyko**: Pominięcie ważnych ustaleń

### Solution

**Auto-populate** Outcome Plan z notatek:
- System ekstraktuje structured data z `workshop.summary`
- Tworzy draft Outcome Plan z wypełnionymi polami
- PM tylko weryfikuje + edytuje
- Wysyła do klienta

**Czas**: 5 min  
**Ryzyko**: Minimalne (AI + human review)

---

## Data Flow

```
Workshop Completed
    ↓
workshop.summary (free text notes)
    ↓
autopopulateOutcomePlanFromWorkshop()
    ↓
Outcome Plan Draft (structured data)
    ↓
PM Review & Edit
    ↓
Outcome Plan v1 (NEEDS_REVIEW)
    ↓
Client Approval
    ↓
Outcome Plan v1 (APPROVED)
```

---

## Mapping Logic

### Input: Workshop Summary

Przykład `workshop.summary`:

```
Workshop notes - Outcome Sprint (60 min)
Date: 2025-01-15
Client: TechStartup sp. z o.o.
PM: Anna Kowalska

=== BUSINESS GOAL ===
Client wants to generate demo calls for their B2B SaaS product (project management tool).
Target: 50 demo calls per month.
Current issue: Landing page has low CTR (1.2%), need video to explain product value.

=== KPIs ===
Primary KPI: Demo call conversion rate (goal: 3-5%)
Secondary KPIs:
- Video view-through rate (goal: >60%)
- Landing page CTR (goal: >3%)
- CPL (cost per lead, budget: <150 PLN)

=== CHANNELS ===
- LinkedIn Ads (main channel, B2B audience)
- Landing page (hero video)
- YouTube (SEO/discovery)

=== CTA ===
Primary: "Book a demo" button
Should be visible throughout video (lower third)

=== TRACKING ===
- UTM tags ready (client has GA4)
- LinkedIn pixel installed
- Need to set up: demo form tracking in CRM (HubSpot)

=== AUDIENCE ===
Target: Product Managers, CTOs in mid-size companies (50-500 employees)
Geography: Poland + EU
Language: English (EU market)

=== OFFER ANGLE ===
"Cut planning time by 50%" - main value prop
Reference competitors: Monday.com, Asana (but focus on AI features)

=== CONSTRAINTS ===
- Budget: 8K PLN production + 5K PLN/month ads
- Deadline: Video ready by Feb 15 (4 weeks)
- Brand: Minimal, clean, professional (no corporate stock feel)

=== RECOMMENDATIONS ===
1. Create 2 versions: 60s (LinkedIn) + 90s (landing page)
2. Add captions (80% watch without sound)
3. First 3 seconds critical (hook with pain point)
4. Include demo screen recording (not just talking head)
5. Consider testimonial from current client
```

### Output: Outcome Plan Draft

```typescript
{
  status: 'NEEDS_REVIEW',
  
  // Business Goal
  businessGoal: 'DEMO_CALLS',
  businessGoalDescription: 'Generate 50 demo calls per month for B2B SaaS product (project management tool)',
  
  // KPIs
  primaryKPI: 'CVR', // Demo call conversion rate
  secondaryKPIs: ['VIEW_THROUGH', 'CTR', 'CPL'],
  kpiNotes: 'Target CVR: 3-5%, View-through: >60%, CTR: >3%, CPL: <150 PLN',
  
  // Channels
  channels: ['LINKEDIN', 'LANDING_PAGE', 'YOUTUBE'],
  channelNotes: 'LinkedIn Ads (main), Landing page hero video, YouTube for SEO',
  
  // CTA
  primaryCTA: 'BOOK_DEMO',
  ctaNotes: 'Visible throughout video (lower third)',
  
  // Tracking
  trackingItems: [
    { type: 'UTM_READY', completed: true, notes: 'GA4 setup' },
    { type: 'PIXEL_INSTALLED', completed: true, notes: 'LinkedIn pixel' },
    { type: 'CRM_TRACKING', completed: false, notes: 'HubSpot demo form tracking - needs setup' }
  ],
  
  // Optional fields
  audience: 'Product Managers, CTOs in mid-size companies (50-500 employees)',
  targetGeo: 'Poland + EU',
  targetLanguage: 'English',
  offerAngle: 'Cut planning time by 50% (AI features vs Monday.com/Asana)',
  constraints: 'Budget: 8K PLN production + 5K PLN/month ads. Deadline: Feb 15. Brand: minimal, clean, professional.',
  distributionBudget: {
    min: 5000,
    max: 5000,
    currency: 'PLN'
  },
  
  // AI metadata
  aiDraftUsed: false, // Generated from workshop, not AI draft
  
  // Strength assessment
  strength: 'GOOD', // Auto-calculated
  strengthReasons: [
    'Clear business goal with numeric target',
    'Realistic KPIs with benchmarks',
    'Multi-channel distribution plan',
    'Tracking partially ready'
  ],
  missingFields: [
    'CRM tracking setup incomplete'
  ],
  
  // Versioning
  version: 1,
  changeLog: [{
    changedBy: 'PM (from workshop)',
    changedAt: '2025-01-15T14:30:00Z',
    changes: 'Generated from Outcome Workshop notes'
  }]
}
```

---

## Extraction Algorithm

### 1. Business Goal Detection

```typescript
function extractBusinessGoal(summary: string): {
  type: BusinessGoalType;
  description: string;
} {
  // Keyword matching
  const keywords = {
    DEMO_CALLS: ['demo call', 'schedule demo', 'book demo', 'consultation'],
    LEAD_GEN: ['lead', 'contact form', 'newsletter', 'sign up'],
    SALES: ['sale', 'purchase', 'buy', 'conversion', 'checkout'],
    RECRUITMENT: ['recruit', 'job application', 'hire', 'candidate'],
    BRAND_AWARENESS: ['awareness', 'reach', 'impression', 'brand recognition'],
    EVENT: ['event', 'webinar', 'conference', 'registration'],
    APP_INSTALLS: ['app install', 'download', 'mobile app']
  };
  
  // Find matches
  for (const [goalType, terms] of Object.entries(keywords)) {
    if (terms.some(term => summary.toLowerCase().includes(term))) {
      // Extract description (sentence containing keyword)
      const sentences = summary.split(/[.!?]/);
      const relevantSentence = sentences.find(s => 
        terms.some(term => s.toLowerCase().includes(term))
      );
      
      return {
        type: goalType as BusinessGoalType,
        description: relevantSentence?.trim() || ''
      };
    }
  }
  
  return {
    type: 'OTHER',
    description: ''
  };
}
```

### 2. KPI Extraction

```typescript
function extractKPIs(summary: string): {
  primary: KPIType;
  secondary: KPIType[];
  notes: string;
} {
  const kpiPatterns = {
    CTR: /CTR|click[-\s]through rate/i,
    CVR: /CVR|conversion rate|demo call conversion/i,
    CPL: /CPL|cost per lead/i,
    CPA: /CPA|cost per acquisition/i,
    WATCH_TIME: /watch time|average watch duration/i,
    VIEW_THROUGH: /view[-\s]through|completion rate/i,
    RETENTION: /retention|hold attention/i,
    ENGAGEMENT: /engagement|likes|comments|shares/i
  };
  
  const foundKPIs: Array<{ type: KPIType; priority: number }> = [];
  
  // Find all mentioned KPIs
  for (const [kpiType, pattern] of Object.entries(kpiPatterns)) {
    if (pattern.test(summary)) {
      // Determine priority (mentioned as "primary" or "main"?)
      const isPrimary = new RegExp(`primary.*${kpiType}|main.*${kpiType}`, 'i').test(summary);
      foundKPIs.push({
        type: kpiType as KPIType,
        priority: isPrimary ? 1 : 2
      });
    }
  }
  
  // Sort by priority
  foundKPIs.sort((a, b) => a.priority - b.priority);
  
  // Extract notes (goals/benchmarks)
  const kpiSection = extractSection(summary, 'KPI');
  
  return {
    primary: foundKPIs[0]?.type || 'CTR',
    secondary: foundKPIs.slice(1, 5).map(k => k.type),
    notes: kpiSection
  };
}
```

### 3. Channel Detection

```typescript
function extractChannels(summary: string): DistributionChannel[] {
  const channelPatterns = {
    LINKEDIN: /linkedin/i,
    YOUTUBE: /youtube/i,
    PAID_ADS: /paid ad|facebook ad|meta ad|google ad/i,
    LANDING_PAGE: /landing page|website|hero video/i,
    EMAIL: /email|newsletter/i,
    TIKTOK: /tiktok/i,
    INSTAGRAM: /instagram|insta|ig/i,
    FACEBOOK: /facebook|fb/i,
    WEBSITE: /website|homepage/i,
    EVENT: /event|conference|webinar/i
  };
  
  const channels: DistributionChannel[] = [];
  
  for (const [channel, pattern] of Object.entries(channelPatterns)) {
    if (pattern.test(summary)) {
      channels.push(channel as DistributionChannel);
    }
  }
  
  return channels;
}
```

### 4. CTA Detection

```typescript
function extractCTA(summary: string): {
  type: CTAType;
  notes: string;
} {
  const ctaPatterns = {
    BOOK_DEMO: /book.*demo|schedule.*demo|request.*demo/i,
    SIGN_UP: /sign up|register|create account/i,
    DOWNLOAD: /download/i,
    CONTACT: /contact us|get in touch/i,
    APPLY: /apply now|submit application/i,
    BUY_NOW: /buy now|purchase|shop now/i,
    LEARN_MORE: /learn more|find out more/i,
    WATCH_VIDEO: /watch video|see more/i,
    GET_QUOTE: /get quote|request quote/i
  };
  
  for (const [ctaType, pattern] of Object.entries(ctaPatterns)) {
    if (pattern.test(summary)) {
      // Extract notes (placement, style, etc.)
      const ctaSection = extractSection(summary, 'CTA');
      
      return {
        type: ctaType as CTAType,
        notes: ctaSection
      };
    }
  }
  
  return {
    type: 'LEARN_MORE',
    notes: ''
  };
}
```

### 5. Tracking Items

```typescript
function extractTrackingItems(summary: string): TrackingItem[] {
  const trackingPatterns = {
    UTM_READY: /UTM|utm tag|tracking parameter/i,
    PIXEL_INSTALLED: /pixel.*install|facebook pixel|linkedin pixel|meta pixel/i,
    EVENT_TRACKING: /event track|GA4|google analytics|tag manager/i,
    LANDING_READY: /landing.*ready|landing.*live/i,
    CRM_TRACKING: /CRM|hubspot|salesforce/i
  };
  
  const items: TrackingItem[] = [];
  
  for (const [itemType, pattern] of Object.entries(trackingPatterns)) {
    if (pattern.test(summary)) {
      // Check if already completed
      const isCompleted = new RegExp(`${itemType}.*ready|${itemType}.*installed|${itemType}.*setup`, 'i').test(summary);
      
      // Extract notes
      const sentences = summary.split(/[.!?]/);
      const relevantSentence = sentences.find(s => pattern.test(s));
      
      items.push({
        type: itemType as TrackingItemType,
        completed: isCompleted,
        notes: relevantSentence?.trim() || ''
      });
    }
  }
  
  return items;
}
```

---

## Service Implementation

### Main Function

```typescript
/**
 * Auto-populate Outcome Plan from workshop notes
 */
export function autopopulateOutcomePlanFromWorkshop(
  workshop: WorkshopOrder,
  existingPlan: Partial<OutcomePlan> | undefined,
  language: 'pl' | 'en'
): Partial<OutcomePlan> {
  if (!workshop.summary) {
    throw new Error('Workshop summary is required for autopopulation');
  }
  
  const summary = workshop.summary;
  
  // Extract structured data
  const businessGoal = extractBusinessGoal(summary);
  const kpis = extractKPIs(summary);
  const channels = extractChannels(summary);
  const cta = extractCTA(summary);
  const trackingItems = extractTrackingItems(summary);
  
  // Extract optional fields
  const audience = extractField(summary, 'AUDIENCE');
  const targetGeo = extractField(summary, 'GEOGRAPHY|GEO');
  const targetLanguage = extractField(summary, 'LANGUAGE');
  const offerAngle = extractField(summary, 'OFFER|VALUE PROP');
  const constraints = extractField(summary, 'CONSTRAINTS|LIMITATIONS');
  
  // Create draft
  const draft: Partial<OutcomePlan> = {
    ...existingPlan, // Preserve existing fields
    
    status: 'NEEDS_REVIEW',
    version: (existingPlan?.version || 0) + 1,
    
    // Core fields
    businessGoal: businessGoal.type,
    businessGoalDescription: businessGoal.description,
    
    primaryKPI: kpis.primary,
    secondaryKPIs: kpis.secondary,
    kpiNotes: kpis.notes,
    
    channels,
    channelNotes: extractField(summary, 'CHANNEL'),
    
    primaryCTA: cta.type,
    ctaNotes: cta.notes,
    
    trackingItems,
    
    // Optional fields
    audience,
    targetGeo,
    targetLanguage,
    offerAngle,
    constraints,
    
    // Metadata
    aiDraftUsed: false, // Not AI draft, from workshop
    
    // Change log
    changeLog: [
      ...(existingPlan?.changeLog || []),
      {
        changedBy: workshop.specialistId || 'PM',
        changedByName: workshop.specialistName || 'Producer',
        changedAt: new Date().toISOString(),
        changes: `Generated from Outcome Workshop (${workshop.packageType})`,
        fieldChanges: [] // All fields
      }
    ],
    
    updatedAt: new Date().toISOString()
  };
  
  // Assess strength
  const { strength, strengthReasons, missingFields } = assessPlanStrength(draft, language);
  
  draft.strength = strength;
  draft.strengthReasons = strengthReasons;
  draft.missingFields = missingFields;
  
  return draft;
}
```

### Helper: Extract Section

```typescript
function extractSection(summary: string, sectionName: string): string {
  // Find section by header (=== SECTION ===)
  const regex = new RegExp(`===\\s*${sectionName}\\s*===([^=]+)`, 'i');
  const match = summary.match(regex);
  
  if (match) {
    return match[1].trim();
  }
  
  return '';
}
```

### Helper: Extract Field

```typescript
function extractField(summary: string, fieldPattern: string): string {
  const regex = new RegExp(`(${fieldPattern}):\\s*([^\n]+)`, 'i');
  const match = summary.match(regex);
  
  if (match) {
    return match[2].trim();
  }
  
  return '';
}
```

---

## PM Review Flow

### 1. Workshop Completed → Show Prompt

```tsx
{workshop.status === 'completed' && !workshop.outcomePlanGenerated && (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
    <div className="flex items-start gap-3">
      <Target className="w-5 h-5 text-blue-600 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-medium text-blue-900 mb-2">
          {lang === 'pl' 
            ? 'Warsztat ukończony - wygeneruj Outcome Plan' 
            : 'Workshop completed - generate Outcome Plan'}
        </p>
        <p className="text-sm text-blue-700 mb-3">
          {lang === 'pl'
            ? 'System może automatycznie utworzyć draft Outcome Plan na podstawie notatek z warsztatu.'
            : 'System can automatically create Outcome Plan draft from workshop notes.'}
        </p>
        <button
          onClick={handleGenerateOutcomePlan}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          {lang === 'pl' ? 'Generuj Outcome Plan' : 'Generate Outcome Plan'}
        </button>
      </div>
    </div>
  </div>
)}
```

### 2. Generate Draft

```typescript
async function handleGenerateOutcomePlan() {
  try {
    // Show loading
    setGenerating(true);
    
    // Generate draft
    const draft = autopopulateOutcomePlanFromWorkshop(
      workshop,
      order.outcomePlan,
      language
    );
    
    // Save draft
    await updateOrder(order.id, {
      outcomePlan: draft
    });
    
    // Mark as generated
    await updateWorkshop(workshop.id, {
      outcomePlanGenerated: true,
      outcomePlanId: draft.id
    });
    
    // Show success + redirect to Outcome Plan tab
    toast.success(
      language === 'pl'
        ? 'Outcome Plan wygenerowany! Sprawdź i edytuj.'
        : 'Outcome Plan generated! Review and edit.'
    );
    
    navigateToTab('outcome-plan');
    
  } catch (error) {
    toast.error(
      language === 'pl'
        ? 'Błąd generowania planu'
        : 'Failed to generate plan'
    );
  } finally {
    setGenerating(false);
  }
}
```

### 3. PM Reviews Draft

PM widzi Outcome Plan Tab z:
- Status: `NEEDS_REVIEW`
- Badge: "Generated from workshop"
- All fields pre-filled
- Strength meter: GOOD/WEAK (auto-calculated)
- Missing fields highlighted

PM może:
- ✏️ Edit any field
- ➕ Add missing fields
- 📋 Copy recommendations from workshop
- ✅ Approve and send to client

---

## Client Approval Flow

### 1. PM Approves (Internal)

```typescript
// PM clicks "Ready to send to client"
await updateOutcomePlan(plan.id, {
  status: 'NEEDS_REVIEW',
  signatures: [
    {
      userId: currentUser.id,
      userName: currentUser.name,
      role: 'PM',
      signedAt: new Date().toISOString(),
      approved: true
    }
  ]
});
```

### 2. Notify Client

Email:
```
Subject: Outcome Plan gotowy do akceptacji - [Project Name]

Cześć [Client Name],

Outcome Plan dla Twojego projektu jest gotowy!

Na podstawie naszego warsztatu (15.01.2025) przygotowaliśmy 
strategiczny plan realizacji:

- Cel biznesowy: Generate 50 demo calls/month
- Primary KPI: Demo call CVR (3-5%)
- Kanały: LinkedIn Ads, Landing page, YouTube
- Primary CTA: "Book a demo"

👉 Sprawdź i zatwierdź: [link to Outcome Plan]

Jeśli masz pytania lub chcesz coś zmienić - daj znać!

Pozdrawiam,
[PM Name]
```

### 3. Client Reviews + Approves

Klient widzi:
- Outcome Plan (read-only view)
- Workshop recommendations
- "Approve" / "Request changes" buttons

Klient approve → Plan status = `APPROVED` → Production can start

---

## Analytics

### Track Events

```typescript
trackEvent('workshop_outcome_plan_generated', {
  workshopId: workshop.id,
  planId: plan.id,
  strength: plan.strength,
  fieldsExtracted: countFilledFields(plan)
});

trackEvent('workshop_outcome_plan_approved', {
  workshopId: workshop.id,
  planId: plan.id,
  timeToApproval: calculateTime(workshop.completedAt, plan.approvedAt)
});
```

### Metrics

1. **Generation Rate**: `plans_generated / workshops_completed`
   - Target: >80%

2. **Approval Time**: `avg(plan.approvedAt - workshop.completedAt)`
   - Target: <24h

3. **Extraction Accuracy**: `fields_correct / fields_total`
   - Target: >90%

4. **Plan Strength**: Distribution of WEAK/GOOD/STRONG
   - Target: >70% GOOD+

---

**Created**: 2025-12-26  
**Version**: 1.0.0  
**Status**: Production Ready ✅
