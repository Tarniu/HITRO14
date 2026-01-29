# HITRO Video Proposals System

## Philosophy: Filmowy Proof-of-Clarity

**Problem:** Klient boi się kupić drogą produkcję online. Nie wie, jak będzie wyglądał efekt końcowy.

**Solution:** 3 konkretne koncepcje filmowe (A/B/C) pokazujące "rozumiemy i potrafimy". Premium, spokojnie, zero agresji.

---

## Where It Lives (No Breaking Changes)

### 3 Integration Points (additive only):

**1. Wizard (optional step)**
```
Order Wizard Flow:

Steps 1-9: Package, brief, etc.
Step 10: Brief complete
→ NEW STEP 11: Video Proposals (optional, recommended)
Step 12: Final confirmation & payment

Skip option: "Skip for now (can add later)"
```

**2. Project Tab (after creation)**
```
Project Tabs:

• Overview
• Tasks
• Brief & Docs
• NEW: Proposals ← (visible until production starts)
• Payments
• Timeline
• Activity

Status:
  • "Proposal pending" (not selected)
  • "Approved: Concept A" (selected)
```

**3. Mission Control Widget**
```
Client Mission Control:

Next Actions (if no proposal selected):
  
  📽️ Choose Your Video Concept (30 sec)
  
  We've prepared 3 concepts tailored to your goals.
  Pick your favorite or mix elements.
  
  [Review Concepts Now]
```

---

## Structure: 3 Concepts (A/B/C)

### Each Concept Card Contains:

---

### A) Hook (2 Variants)

**Safe Hook:**
```
Type: SAFE & CLEAR
Text: "Every product demo faces the same challenge: showing 
       value in 60 seconds without overwhelming viewers."
Tooltip: "Why this works: Opens with universal problem, 
          creates immediate relevance"
```

**Bold Hook:**
```
Type: BOLD & EMOTIONAL
Text: "What if your product could sell itself? Not with 
       features—with emotion."
Tooltip: "Why this works: Emotional twist, creates curiosity, 
          questions assumptions"
```

**Client picks:** Safe or Bold for each concept.

---

### B) Structure (3-Act Timeline)

```
Act 1: Problem / Tension
  Icon: 😰
  Description: "Viewer faces challenge they recognize"
  Timecode: 0:00-0:15 (15 sec)

Act 2: Discovery / Solution
  Icon: 💡
  Description: "Product reveals itself as natural answer"
  Timecode: 0:15-1:05 (50 sec)

Act 3: Payoff / CTA
  Icon: 🎯
  Description: "Clear next step, memorable finish"
  Timecode: 1:05-1:30 (25 sec)

Total: 1:30 (90 seconds)
```

**Visual:** Mini-timeline with icons at 0:00/0:15/1:05/1:30.

---

### C) Shotlist (6-10 Shots)

**Example Shot:**
```
Shot 1: Hero Product Shot

Type: PRODUCT (icon: 📦)
Movement: GIMBAL (icon: 🎥)
Difficulty: MEDIUM (blue badge)

Description:
  "Slow push-in on product with dramatic lighting.
   Reveals key feature as camera moves."

Client Needs:
  • Product sample
  • Logo file (high-res)

Duration: ~8 seconds

Notes: "Shot on turntable for smooth rotation"
```

**Shot Types:**
- PRODUCT 📦
- HUMAN 👤
- BROLL 🎬
- SCREEN 💻
- MACRO 🔬
- AERIAL 🚁
- OTHER

**Camera Movement:**
- STATIC (tripod)
- HANDHELD (natural feel)
- GIMBAL (smooth tracking)
- SLIDER (cinematic dolly)
- CRANE (high angle)
- DRONE (aerial)

**Difficulty:**
- EASY (green) — Simple, quick
- MEDIUM (blue) — Standard complexity
- HARD (orange) — Complex, risky

**Client Needs per shot:**
- Shows what client must provide (logo, product, person, location access, etc.)

---

### D) Look & Feel

```
Look & Feel: Cinema Feel

Vibe: "Cinematic, dramatic, premium brand presence"

Description:
  "Anamorphic lenses create wider frame with signature lens 
   flares. Gives high-end commercial feel similar to Apple 
   or Nike ads."

──────────────────────────────────────────────────

Lens: ANAMORPHIC
  • More cinematic
  • Signature flares
  • Wider frame (2.39:1)
  • "Cinema feel"

Camera: CINEMA_CAMERA
  • High-end cinema sensor
  • Professional cinema package

──────────────────────────────────────────────────

Cost Impact: +15-25%

Reason:
  "Anamorphic lenses and cinema camera require 
   specialized crew and longer setup time."

──────────────────────────────────────────────────

Alternative: SPHERICAL Lens + MIRRORLESS_PRO Camera

Vibe: "Clean Corporate"
  • Cleaner image
  • More corporate/clean
  • Easier production
  • Cost: Standard (no premium)
```

**2 Lens Options:**

**ANAMORPHIC (premium):**
- Wider cinematic frame
- Signature lens flares
- "Cinema feel"
- Cost: +15-25%

**SPHERICAL (standard):**
- Clean, sharp
- Corporate/professional
- Easier/faster production
- Cost: Baseline

**2 Camera Tiers:**

**CINEMA_CAMERA:**
- High-end (RED, ARRI, etc.)
- Maximum control
- Cost: Premium

**MIRRORLESS_PRO:**
- Sony FX3, Canon C70
- Professional quality
- Cost: Standard

---

### E) Budget vs Premium Variants

**Each concept has 2 modes:**

```
┌──────────────────────────────────────────────────────┐
│ 💡 Budget vs Premium                                 │
│                                                       │
│ BUDGET Version                                       │
│ What You Get:                                        │
│   ✓ 6 shots (core story)                            │
│   ✓ Standard lens package                           │
│   ✓ 2-person crew                                   │
│   ✓ Single location                                 │
│   ✓ Basic color grade                               │
│                                                       │
│ What You Don't Get:                                  │
│   ✗ Anamorphic look                                 │
│   ✗ Multiple locations                              │
│   ✗ Complex lighting setups                         │
│                                                       │
│ Timeline: 2 weeks                                    │
│ Cost: Baseline                                       │
│                                                       │
├──────────────────────────────────────────────────────┤
│                                                       │
│ PREMIUM Version                                      │
│ What You Get:                                        │
│   ✓ 10 shots (full story + extras)                  │
│   ✓ Anamorphic lens package                         │
│   ✓ 4-person crew (inc. gaffer)                     │
│   ✓ 2-3 locations                                   │
│   ✓ Advanced color grade + LUT                      │
│   ✓ More control over look                          │
│                                                       │
│ Extra Benefits:                                      │
│   ✓ Cinema camera (RED/ARRI)                        │
│   ✓ Complex lighting design                         │
│   ✓ Bonus B-roll package                            │
│                                                       │
│ Timeline: 3-4 weeks                                  │
│ Cost: +30-50%                                        │
│                                                       │
└──────────────────────────────────────────────────────┘

[Select Budget] [Select Premium]
```

**Toggle between Budget/Premium:**
- Updates entire concept card
- Shows impact on timeline/cost
- Clear trade-offs

---

### F) Risks & Dependencies

```
⚠️ Risks of This Concept:

• MEDIUM: Weather-dependent (outdoor shots)
  Mitigation: Backup indoor location prepared

• LOW: Talent availability (1 day needed)
  Mitigation: Confirmed talent in advance

──────────────────────────────────────────────────

📋 Dependencies:

• TALENT (critical) — Actor for testimonial
• LOCATION — Client office access (1 day)
• CLIENT_ASSET — Product sample + logo
• LICENSING — Music license (stock library)

──────────────────────────────────────────────────

🎭 Requires Licensing:

Licensing fees may apply: Actor, Music

[View Licensing Details]
```

**Risk Severity:**
- LOW (yellow ⚠️)
- MEDIUM (orange ⚠️)
- HIGH (red ⚠️)

**Dependency Types:**
- TALENT
- LOCATION
- CLIENT_ASSET
- LICENSING
- WEATHER
- OTHER

**Critical flag:** Shows if dependency is blocking.

---

## Client Actions (Simple, Premium)

### 4 Primary Actions:

**1. ✅ Select This Concept**
```
Action: SELECT_CONCEPT

What happens:
  • Concept marked as "Selected"
  • Variant (Budget/Premium) saved
  • Hook choice (Safe/Bold) saved
  • Status → SELECTED
  • PM notified
  • Auto-populates Creative Direction in Brief

CTA: [Select This Concept]
```

**2. 🧬 Request Mix (A+B+C)**
```
Action: REQUEST_MIX

Opens modal:
  
  Mix Elements from A/B/C
  
  Select elements from each concept:
  
  Hook:
    ○ Concept A (Safe)
    ● Concept B (Bold)
    ○ Concept C (Safe)
  
  Structure:
    ● Concept A (3-act classic)
    ○ Concept B (Non-linear)
    ○ Concept C (Problem-solution)
  
  Shotlist:
    ○ Concept A (6 shots)
    ● Concept B (8 shots, includes drone)
    ○ Concept C (10 shots)
  
  Look & Feel:
    ○ Concept A (Spherical/clean)
    ○ Concept B (Anamorphic/cinema)
    ● Concept C (Anamorphic/moody)
  
  ──────────────────────────────────────────────
  
  Impact:
    Cost: +10-15% (mixed elements complexity)
    Timeline: +2 days
    Feasibility: MEDIUM (requires coordination)
  
  Note: Mix requests may require Change Order approval
  
  [Cancel] [Submit Mix Request]

What happens:
  • PM receives mix request
  • PM reviews feasibility
  • If approved: New concept created
  • If complex: Change Order generated
  • Client notified of decision
```

**3. 🎬 Schedule Creative Consultation**
```
Action: SCHEDULE_CONSULTATION

Opens:
  • Brand Consultation booking calendar
  • 30/60/120 min options
  • Payment if required
  • Specialist: Creative Director

What happens:
  • Consultation scheduled
  • Link to calendar confirmation
  • PM joins consultation
  • Helps finalize concept choice

CTA: [Schedule Consultation]
```

**4. 🧠 Trust Producer (Auto-Select Best)**
```
Action: TRUST_PRODUCER

Modal:
  
  Let Us Choose the Best Concept
  
  Based on your goals and our experience, we'll 
  select the concept that delivers the best results.
  
  What happens:
    • PM reviews your brief and goals
    • Selects optimal concept (A/B/C)
    • Picks optimal variant (Budget/Premium)
    • You're notified of selection with reasoning
  
  You can always review and change later.
  
  [Cancel] [Yes, Choose for Me]

What happens:
  • PM gets task: "Finalize proposal selection"
  • PM selects concept + variant
  • PM provides reasoning (1-2 sentences)
  • Client notified: "We selected Concept B (Premium) 
    because it aligns perfectly with your demo call goal."
```

**5. 💬 Ask Producer**
```
Action: ASK_PRODUCER

Opens message composer:
  
  To: Your Production Manager
  Subject: Question about Concept [A/B/C]
  
  Message:
  [Textarea with context pre-filled:
   "I have a question about Concept A..."]
  
  [Cancel] [Send Message]

Auto-includes:
  • Link to proposal
  • Selected concept reference
  • Client question

PM receives in inbox.
```

---

## Comparison View (A vs B vs C)

```
Compare Concepts

┌─────────┬──────────┬──────────┬──────────┐
│         │ Concept A│ Concept B│ Concept C│
├─────────┼──────────┼──────────┼──────────┤
│ Vibe    │ Clean    │ Cinematic│ Moody    │
│ Tempo   │ Medium   │ Fast     │ Slow     │
│ Risk    │ Low      │ Medium   │ Low      │
│ Shots   │ 6        │ 8        │ 10       │
│ Budget  │ $5-7k    │ $7-10k   │ $8-12k   │
│ Timeline│ 2 weeks  │ 3 weeks  │ 3-4 weeks│
├─────────┼──────────┼──────────┼──────────┤
│ Best For│ • Product│ • Brand  │ • Emotion│
│         │   demo   │   aware  │ • Story  │
│         │ • Speed  │ • Social │ • Premium│
├─────────┼──────────┼──────────┼──────────┤
│ Client  │ • Logo   │ • Logo   │ • Logo   │
│ Needs   │ • Product│ • Product│ • Product│
│         │          │ • Actor  │ • Actor  │
│         │          │          │ • Location│
└─────────┴──────────┴──────────┴──────────┘

[Select Concept A] [Select B] [Select C] [Mix]
```

**Attributes compared:**
- Vibe (tone/feel)
- Tempo (SLOW/MEDIUM/FAST)
- Difficulty (EASY/MEDIUM/HARD)
- Risk (LOW/MEDIUM/HIGH)
- Shot count (6-10)
- Client requirements (short list)
- Budget range ($)
- Timeline range (weeks)
- Best for (use cases)

---

## Budget vs Premium Modal

```
┌────────────────────────────────────────────────┐
│ Budget vs Premium Comparison                   │
├────────────────────────────────────────────────┤
│                                                 │
│ ┌────────────────┬──────────────────────────┐ │
│ │ BUDGET         │ PREMIUM                  │ │
│ ├────────────────┼──────────────────────────┤ │
│ │ What You Get:  │ What You Get:            │ │
│ │ ✓ 6 shots      │ ✓ 10 shots              │ │
│ │ ✓ Standard     │ ✓ Anamorphic            │ │
│ │   lens         │   lens                   │ │
│ │ ✓ 2-person     │ ✓ 4-person              │ │
│ │   crew         │   crew                   │ │
│ │ ✓ Single loc   │ ✓ 2-3 locations         │ │
│ │ ✓ Basic grade  │ ✓ Advanced grade        │ │
│ │                │                          │ │
│ │ Missing:       │ Extra Benefits:          │ │
│ │ ✗ Cinema look  │ ✓ Cinema camera         │ │
│ │ ✗ Multi-loc    │ ✓ Complex lighting      │ │
│ │ ✗ Drone        │ ✓ Drone shots           │ │
│ │                │ ✓ Bonus B-roll          │ │
│ │                │                          │ │
│ │ Timeline:      │ Timeline:                │ │
│ │ 2 weeks        │ 3-4 weeks               │ │
│ │                │                          │ │
│ │ Cost:          │ Cost:                    │ │
│ │ Baseline       │ +30-50%                 │ │
│ │                │                          │ │
│ │ [Select Budget]│ [Select Premium]        │ │
│ └────────────────┴──────────────────────────┘ │
│                                                 │
└────────────────────────────────────────────────┘
```

---

## Proposal States & Lifecycle

### States

```
NOT_CREATED
  • No proposals exist yet
  • Show: "Generate proposals" CTA

DRAFT
  • PM creating/editing
  • Not visible to client
  • Can edit freely

PUBLISHED
  • Visible to client
  • Client can interact
  • PM can still edit (creates new version)

SELECTED
  • Client chose concept
  • Locked to selected concept + variant
  • Can be changed until production starts

MIX_REQUESTED
  • Client wants mix of A+B+C
  • PM reviews request
  • May create Change Order

PRODUCER_DECIDES
  • Client trusts PM to choose
  • PM selects best concept
  • PM provides reasoning

LOCKED
  • Production started
  • Cannot change concept
  • Can only create Change Order
```

### Gating

**Before Production Start:**
- Proposals can be created/edited/published/selected
- Client can change selection
- Mix requests allowed

**After Production Start:**
- Proposals LOCKED
- Cannot change concept
- Changes require Change Order (links to Payments & Costs)

---

## AI Draft Generation (Optional)

### Input

```
Generate AI Proposals

Source Data:
  • Client website: [URL]
  • Social links: [Instagram, LinkedIn]
  • Brief text: [Paste brief]

Project Context:
  • Type: Explainer Video
  • Target audience: B2B decision-makers
  • Goals:
    ☑️ Increase demo calls
    ☑️ Explain product value
    ☐ Brand awareness

Constraints:
  • Budget: $8,000
  • Timeline: 3 weeks

Preferences:
  • Preferred style: Clean, professional
  • References: [Paste Vimeo links]

[Cancel] [Generate 3 Concepts]
```

### Process

```
AI Generation Flow:

1. AI analyzes input
   → Generates 3 draft concepts (A/B/C)
   → Status: DRAFT_BY_AI

2. PM reviews drafts
   → Edits/refines concepts
   → Adds shotlist details
   → Adjusts budget/timeline
   → Status: REVIEWED_BY_PM

3. PM publishes to client
   → Status: PUBLISHED
   → Client sees concepts

Quality Control:
  • AI generates structure
  • PM ensures quality before publish
  • Maintains premium brand
```

### AI Confidence Score

```
AI Draft: Concept A

Confidence: 78/100

Reasoning:
  "Based on website analysis, client values clarity and 
   speed. Concept A emphasizes problem-solution structure 
   with clean visuals. Strong match to B2B audience."

PM Review:
  ☑️ Approved with edits
  
  Edits:
    • Adjusted shotlist (6 → 8 shots)
    • Changed hook to bolder variant
    • Added licensing note (music)

[Publish to Client]
```

---

## Integrations (No Breaking Changes)

### 1. Brief & Docs

**Auto-populate Creative Direction:**

```
Brief: Creative Direction (read-only from proposal)

Selected Proposal: Concept B (Premium)

Hook:
  "What if your product could sell itself? Not with 
   features—with emotion."

Structure:
  3-act: Problem (0:00-0:15) → Solution (0:15-1:05) 
  → CTA (1:05-1:30)

Look & Feel:
  Anamorphic cinema look, cinematic feel, high-end 
  commercial aesthetic

Shotlist: 8 shots
  [View Full Shotlist]

──────────────────────────────────────────────

Can add notes below:
[Textarea for additional creative notes]
```

**If client wants to change:**
- Link: "Change concept" → Re-opens proposal selection
- Creates new version if production not started

---

### 2. Payments & Costs

**If Premium selected or Mix requested:**

```
Change Order Created:

CO-2025-015
Reason: Premium variant selected (Concept B)

Cost Breakdown:
  • Anamorphic lens package: +$1,200
  • 4-person crew (vs 2): +$800
  • Additional locations: +$600
  • Advanced color grade: +$400
  
  Total: +$3,000 (30% increase)

Status: SENT_TO_CLIENT

[View Change Order] [Approve Payment]
```

**Licensing Fees:**
- If concept requires talent/VO/music
- Shows: "Licensing fees may apply"
- Links to Rights & Licensing Vault

---

### 3. Outcome Plan

**Goal Alignment:**

```
Outcome Plan: Goal Alignment

Your Goal: Increase demo calls

Selected Concept: Concept A (Budget)

Alignment: ⭐⭐⭐⭐⭐ PERFECT MATCH

Why:
  "Concept A's problem-solution structure directly 
   addresses pain points demo prospects face. Clear CTA 
   drives immediate action. Fast tempo maintains attention 
   (avg watch time: 78%)."

Alternative:
  Concept C also strong for this goal (⭐⭐⭐⭐)
  But slower tempo may reduce conversions.

[Keep Concept A] [Switch to C]
```

---

### 4. Mission Control (Next Action Widget)

**If no proposal selected:**

```
┌───────────────────────────────────────────────┐
│ 🎯 Your Next Action                            │
├───────────────────────────────────────────────┤
│                                                │
│ 📽️ Choose Your Video Concept                  │
│                                                │
│ We've prepared 3 tailored concepts for your   │
│ project. Pick your favorite or mix elements.  │
│                                                │
│ Time: ~30 seconds to review                   │
│                                                │
│ [Review Concepts Now →]                       │
│                                                │
└───────────────────────────────────────────────┘

Priority: HIGH (blocks production planning)
```

**If selected:**

```
┌───────────────────────────────────────────────┐
│ ✅ Concept Selected                            │
├───────────────────────────────────────────────┤
│                                                │
│ Concept B (Premium) — "The Storyteller"       │
│                                                │
│ We're preparing your project based on this    │
│ concept. Production starts [Date].            │
│                                                │
│ [View Concept Details] [Change Selection]     │
│                                                │
└───────────────────────────────────────────────┘
```

---

### 5. Consultations

**"Schedule Consultation" CTA:**

```
Links to Brand Consultation booking:

Specialist: Creative Director
Duration: 30 / 60 / 120 min
Cost: Per existing pricing

Topics discussed:
  • Concept selection guidance
  • Mix feasibility
  • Creative direction refinement
  • Shotlist optimization

After consultation:
  • PM helps finalize selection
  • Can adjust concept based on discussion
  • Recorded in project timeline
```

---

## Empty States & Errors

### Empty: No Proposals Created

```
┌───────────────────────────────────────────────┐
│                                                │
│              [Icon: Film camera 🎬]            │
│                                                │
│         No Video Concepts Yet                  │
│                                                │
│ We haven't prepared proposals for this project│
│ yet. We can generate tailored concepts based  │
│ on your brief, or you can schedule a creative │
│ consultation to discuss ideas.                 │
│                                                │
│       [Generate Proposals] [Schedule Call]    │
│                                                │
└───────────────────────────────────────────────┘
```

### Error: Cannot Publish (Incomplete)

```
┌───────────────────────────────────────────────┐
│ ⚠️ Cannot Publish Proposals                    │
├───────────────────────────────────────────────┤
│                                                │
│ Missing required information:                  │
│                                                │
│ Concept A:                                     │
│   ✗ Shotlist incomplete (need 6+ shots)       │
│   ✗ Look & Feel description missing           │
│                                                │
│ Concept B:                                     │
│   ✗ Budget comparison missing                 │
│                                                │
│ Please complete all concepts before publishing.│
│                                                │
│ [Edit Concepts] [Save as Draft]               │
│                                                │
└───────────────────────────────────────────────┘
```

### Error: Already Locked

```
┌───────────────────────────────────────────────┐
│ 🔒 Production Started                          │
├───────────────────────────────────────────────┤
│                                                │
│ Concept B (Premium) is locked because         │
│ production has already started.                │
│                                                │
│ To change concept direction, you'll need to   │
│ create a Change Order.                         │
│                                                │
│ [View Locked Concept] [Create Change Order]   │
│                                                │
└───────────────────────────────────────────────┘
```

---

## UX & Copywriting Rules

### Language: Premium, Concierge, Concrete

**✅ Good:**
- "Anamorphic lenses create wider frame with signature lens flares"
- "Cinema camera package requires specialized crew (+15% cost)"
- "This concept is best for demo calls because it addresses pain points directly"

**❌ Bad:**
- "Select premium option for better results"
- "More expensive = better quality"
- "Technical jargon without explanation"

### Every Element Explains Itself

**Format:**
```
[Element Name]

What it is:
  "Short, clear description"

Why it matters:
  "Impact on final video"

Cost/Timeline Impact:
  "Concrete numbers or ranges"
```

### No Micro-Text in Critical Places

- Buttons: 14px+ text
- Important decisions: 16px+ text
- Explanations: 13px+ text with line-height 1.5

### Accessibility

- Color contrast: AA minimum (4.5:1)
- Tooltips on hover (desktop) and tap (mobile)
- Icons always paired with text labels

---

## Best Practices

### For PMs Creating Proposals

**1. Know Your Audience**
- B2B clients: Focus on clarity, ROI
- B2C clients: Focus on emotion, storytelling
- Startups: Emphasize speed, budget efficiency

**2. Use Real Examples**
- Link to similar work in portfolio
- Reference images for look & feel
- Show comparable projects

**3. Be Honest About Risks**
- Don't hide dependencies
- Explain mitigation strategies
- Build trust with transparency

**4. Align to Goals**
- Check Outcome Plan
- Match concept to client objectives
- Explain "why" not just "what"

### For Clients Choosing

**1. Focus on Goals, Not Features**
- Which concept achieves your objective?
- Don't just pick "most shots" or "cheapest"
- Consider long-term value

**2. Trust the Process**
- "Producer Decides" option exists for a reason
- PM has expertise in what works
- Can always review and change

**3. Ask Questions**
- "Ask Producer" button is there
- Better to clarify now than revise later
- PM wants you to be confident

---

## Future Enhancements

1. **Video Previews** — Animatic/motion mockup of structure
2. **Interactive Shotlist** — Click shot → See reference image
3. **A/B Testing** — Show variants to focus group
4. **Cost Calculator** — Real-time cost updates as client customizes
5. **Template Library** — Pre-built concepts for common use cases

---

*HITRO Video Proposals — Clarity before commitment.* 🎬✨
