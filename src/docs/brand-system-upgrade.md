# HITRO Brand System Upgrade

## Philosophy: "Ultra-Class Communication + Zero Duplication"

**Problem:** Assets rozrzucone (Drive, Slack, Email). Brandbook w 3 miejscach. Komunikacja "premium badge" brzmi tanio.

**Solution:** Brand Directory (centralne miejsce), inteligentne wykrywanie Brandbook, Asset Health Score, concierge tone, kontekstowy upsell konsultacji.

---

## 1. My Brands — List View (Upgraded)

```
┌───────────────────────────────────────────────┐
│ My Brands                                      │
├───────────────────────────────────────────────┤
│                                               │
│ [+ Add Brand]                                 │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🏢 Tarnowski Media                       │  │
│ │    [Logo]                                 │  │
│ │                                          │  │
│ │    Asset Health: Complete ✅              │  │
│ │                                          │  │
│ │    Status:                                │  │
│ │      Directory: ✅  Brandbook: 📁  Social: ✅│  │
│ │                                          │  │
│ │    Last updated: 2 days ago               │  │
│ │                                          │  │
│ │    [Open] [Copy Directory Link]           │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 💼 FlowTask                               │  │
│ │    [Logo]                                 │  │
│ │                                          │  │
│ │    Asset Health: Needs work ⚠️            │  │
│ │                                          │  │
│ │    Status:                                │  │
│ │      Directory: ✅  Brandbook: ❌  Social: ✅│  │
│ │                                          │  │
│ │    Last updated: 5 days ago               │  │
│ │                                          │  │
│ │    [Open] [Add Brandbook]                 │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🎓 EduVerse                               │  │
│ │    [Logo]                                 │  │
│ │                                          │  │
│ │    Asset Health: Incomplete ❌            │  │
│ │                                          │  │
│ │    Status:                                │  │
│ │      Directory: ❌  Brandbook: ❌  Social: ⚠️│  │
│ │                                          │  │
│ │    Last updated: Never                    │  │
│ │                                          │  │
│ │    [Set Up Brand]                         │  │
│ └─────────────────────────────────────────┘  │
│                                               │
└───────────────────────────────────────────────┘

Legend:
  ✅ Complete
  ⚠️ Partial / Needs work
  ❌ Missing
  📁 In directory (no separate tab needed)
```

---

### Empty State

```
┌───────────────────────────────────────────────┐
│                                               │
│              [Icon: Brands 🏢]                 │
│                                               │
│         No brands yet                          │
│                                               │
│ Add a brand to speed up production starts.    │
│                                               │
│ A complete brand catalog means:               │
│   • Faster briefing                           │
│   • Fewer revisions                           │
│   • Better quality                            │
│                                               │
│       [Add Your First Brand]                  │
│                                               │
│       [View Example Catalog]                  │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 2. Brand Modal/Page — Tab Structure

### Tabs (Dynamic Visibility):

```
┌───────────────────────────────────────────────┐
│ FlowTask                                       │
├───────────────────────────────────────────────┤
│                                               │
│ [Overview] [Brand Directory] [Identity]       │
│ [People & Contacts] [Consultations]           │
│                                               │
│ Note: No Brandbook tab (it's in Directory)    │
│                                               │
└───────────────────────────────────────────────┘

Rules:
  • Brandbook tab shows ONLY if:
    - brandbook_link exists AND
    - "Brandbook in Directory" checkbox = false

  • If checkbox = true:
    - Hide Brandbook tab
    - Show chip in Directory: "Brandbook: In Directory"
```

---

## 3. Brand Directory Tab (NEW/Extended)

```
┌───────────────────────────────────────────────┐
│ Brand Directory                                │
├───────────────────────────────────────────────┤
│                                               │
│ DIRECTORY URL (Recommended)                   │
│                                               │
│ [Input: https://drive.google.com/...]         │
│                                               │
│ ℹ️ Store logo, fonts, colors, photos, videos, │
│    guidelines, and all reusable assets here.  │
│                                               │
│ Status: ✅ Access granted                     │
│                                               │
│ [Open Directory] [Copy Link] [Request Access] │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ DIRECTORY CONTAINS:                           │
│                                               │
│ ☑️ Logo (SVG/PNG)                             │
│ ☑️ Fonts                                      │
│ ☑️ Colors / brand tokens                      │
│ ☑️ Product photos                             │
│ ☐ Video materials                             │
│ ☑️ Ad examples / inspirations                 │
│ ☑️ Brandbook is in directory                  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ ASSET HEALTH                                  │
│                                               │
│ ████████████░░░░░░ 85/100                     │
│                                               │
│ Status: Mostly Ready                          │
│                                               │
│ Missing:                                      │
│   • Video materials (Medium priority)         │
│                                               │
│ [Complete Directory (2 min)]                  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ QUICK ACTIONS                                 │
│                                               │
│ • Request colleague to complete               │
│   (if Collaborators exist)                    │
│                                               │
│ • Download checklist (PDF)                    │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Validation States

**1. No Directory**
```
⚠️ Brand Directory not set up

Set up a directory to store all brand assets
in one place. This speeds up production starts
and reduces back-and-forth.

[Add Directory URL (30 sec)]
```

**2. Access Denied**
```
⚠️ Directory requires access

We don't have access to your directory yet.

[Grant Access] [Request Access Automatically]
```

**3. Link Changed**
```
⚠️ Directory link changed

Old link: https://drive.google.com/old...
New link: https://drive.google.com/new...

Keep old link in history?
  ☑️ Yes, for audit trail

[Save Changes]
```

---

## 4. Brandbook Tab — Conditional Visibility

### Logic:

```
IF (brandbook_link exists) AND (checkbox "Brandbook in Directory" = FALSE):
  → SHOW Brandbook tab

ELSE IF (checkbox "Brandbook in Directory" = TRUE):
  → HIDE Brandbook tab
  → In Directory tab, show chip:
     "Brandbook: In Directory 📁"
     [Open Directory]

ELSE (no brandbook at all):
  → HIDE Brandbook tab
  → In Overview, show prompt:
     "Brandbook: Missing"
     "This speeds up start and reduces questions."
     [Add Brandbook Link]
```

---

### Brandbook Tab (if visible)

```
┌───────────────────────────────────────────────┐
│ Brandbook                                      │
├───────────────────────────────────────────────┤
│                                               │
│ BRANDBOOK LINK                                │
│                                               │
│ URL: https://www.canva.com/brandbook/...      │
│ Domain: canva.com                             │
│                                               │
│ Last verified: 2 days ago                     │
│ Last updated: 5 days ago                      │
│                                               │
│ [Open Brandbook] [Copy Link] [Update Link]    │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ PREVIEW (if PDF uploaded in future)           │
│                                               │
│ [Thumbnail]                                   │
│                                               │
│ File: brandbook.pdf                           │
│ Size: 2.3 MB                                  │
│                                               │
│ [Download] [Replace]                          │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 5. Overview Tab — Asset Health + Consultation Upsell

```
┌───────────────────────────────────────────────┐
│ Overview                                       │
├───────────────────────────────────────────────┤
│                                               │
│ ASSET HEALTH                                  │
│                                               │
│ ████████████████░░ 85/100                     │
│                                               │
│ Brand Readiness: Mostly Ready                 │
│                                               │
│ Missing 1 element to speed up production:     │
│   • Video materials                           │
│                                               │
│ [Complete Assets (2 min)]                     │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ AUTO-SUGGESTIONS                              │
│                                               │
│ 💡 Add 3 ad examples you like                 │
│    Impact: Helps match style faster           │
│    Time: 30 sec                               │
│    [Add Examples]                             │
│                                               │
│ 💡 Add fonts/colors                           │
│    Impact: Reduces graphic revisions by 30%   │
│    Time: 1 min                                │
│    [Add Identity]                             │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ CONSULTATION UPSELL (if no consultation)      │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ Want your brand to look even stronger?   │  │
│ │                                          │  │
│ │ A specialist will review your assets and │  │
│ │ prep them for production — no chaos.     │  │
│ │                                          │  │
│ │ Options:                                  │  │
│ │                                          │  │
│ │ A) Consultation 1:30h                    │  │
│ │    Quick asset review + action plan      │  │
│ │    $200                                   │  │
│ │    [Book Now]                             │  │
│ │                                          │  │
│ │ B) Workshop 9h                            │  │
│ │    Full brand alignment + content pipeline│  │
│ │    $1,500                                 │  │
│ │    [Book Now]                             │  │
│ │                                          │  │
│ │ [Not Now]                                 │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ SCHEDULED CONSULTATION (if booked)            │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ ✅ Brand Consultation Scheduled           │  │
│ │                                          │  │
│ │ Type: 1:30h Consultation                 │  │
│ │ Date: Jan 15, 2026                        │  │
│ │ Time: 10:00 AM                            │  │
│ │                                          │  │
│ │ Specialist: Anna Wiśniewska              │  │
│ │ [Photo]                                   │  │
│ │ Brand Specialist & Creative Director     │  │
│ │                                          │  │
│ │ Status: ⏳ Awaiting specialist confirmation│  │
│ │                                          │  │
│ │ [Reschedule] [Add Questions]              │  │
│ │ [View Details]                            │  │
│ └─────────────────────────────────────────┘  │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 6. Consultation States & Flow

### State 1: NOT_BOOKED (Upsell Banner)

```
┌───────────────────────────────────────────────┐
│ Want your brand to look even stronger?        │
├───────────────────────────────────────────────┤
│                                               │
│ A specialist will review your assets and prep │
│ them for production — no chaos.               │
│                                               │
│ Options:                                      │
│                                               │
│ A) Consultation 1:30h — $200                  │
│    [Book Now]                                 │
│                                               │
│ B) Workshop 9h — $1,500                       │
│    [Book Now]                                 │
│                                               │
│ [Not Now]                                     │
│                                               │
└───────────────────────────────────────────────┘

Triggers:
  • No consultation booked
  • Brand has gaps (Asset Health < 90)
  • OR brand is complete (upsell workshop)
```

---

### State 2: SCHEDULED (Pending Specialist Confirmation)

```
┌───────────────────────────────────────────────┐
│ ✅ Brand Consultation Scheduled                │
├───────────────────────────────────────────────┤
│                                               │
│ Type: 1:30h Consultation                      │
│ Date: Jan 15, 2026                            │
│ Time: 10:00 AM                                │
│                                               │
│ Specialist: Anna Wiśniewska                   │
│ [Avatar]                                      │
│ Brand Specialist & Creative Director          │
│                                               │
│ Status: ⏳ Awaiting specialist confirmation   │
│                                               │
│ [Reschedule] [Add Questions] [View Details]   │
│                                               │
└───────────────────────────────────────────────┘
```

---

### State 3: CONFIRMED (Irrevocable by Specialist)

```
┌───────────────────────────────────────────────┐
│ ✅ Brand Consultation Confirmed                │
├───────────────────────────────────────────────┤
│                                               │
│ Type: 1:30h Consultation                      │
│ Date: Jan 15, 2026                            │
│ Time: 10:00 AM                                │
│                                               │
│ Specialist: Anna Wiśniewska                   │
│ [Avatar]                                      │
│ Brand Specialist & Creative Director          │
│                                               │
│ Status: ✅ Confirmed                          │
│                                               │
│ Meeting Link:                                 │
│ [Google Meet Link]                            │
│                                               │
│ Pre-meeting prep:                             │
│   • Add questions for specialist (optional)   │
│   • Share any specific challenges             │
│                                               │
│ [Add Questions] [Reschedule] [View Details]   │
│                                               │
└───────────────────────────────────────────────┘
```

---

### State 4: COMPLETED

```
┌───────────────────────────────────────────────┐
│ ✅ Brand Consultation Completed                │
├───────────────────────────────────────────────┤
│                                               │
│ Completed: Jan 15, 2026                       │
│ Specialist: Anna Wiśniewska                   │
│                                               │
│ Follow-up actions:                            │
│   • Update directory with new assets          │
│   • Add brand guidelines (Anna sent template) │
│   • Review color palette suggestions          │
│                                               │
│ [View Summary] [Download Materials]           │
│                                               │
│ Rate this consultation:                       │
│ ⭐⭐⭐⭐⭐                                       │
│                                               │
└───────────────────────────────────────────────┘

Banner: Hidden after completion (or minimal card)
```

---

### State 5: MISSED_BY_SPECIALIST (No-Show)

```
┌───────────────────────────────────────────────┐
│ ⚠️ Consultation Issue                          │
├───────────────────────────────────────────────┤
│                                               │
│ We sincerely apologize — our specialist didn't│
│ make it to the scheduled consultation.        │
│                                               │
│ We're prioritizing a new time slot for you.   │
│                                               │
│ Compensation:                                 │
│   • +15 min bonus time (gratis)               │
│   • Priority scheduling                       │
│   • Same price (no extra charge)              │
│                                               │
│ [Choose New Time] [Contact PM]                │
│                                               │
└───────────────────────────────────────────────┘

PM sees:
  P0 Action: "Reschedule consultation + offer bonus"
  
Specialist:
  Internal note logged
  May affect reliability score
```

---

### State 6: MISSED_BY_CLIENT (No-Show)

```
┌───────────────────────────────────────────────┐
│ ⚠️ Consultation Missed                         │
├───────────────────────────────────────────────┤
│                                               │
│ It looks like the consultation didn't happen. │
│                                               │
│ No worries — you can reschedule at no extra   │
│ charge.                                       │
│                                               │
│ [Choose New Time]                             │
│                                               │
│ Note: After 2 reschedules, a small fee may    │
│ apply for future changes.                     │
│                                               │
└───────────────────────────────────────────────┘

Rules:
  • First 2 reschedules: Free
  • 3rd+ reschedule: Optional fee (communicated)
  • Payment status: RESCHEDULE_ALLOWED
```

---

## 7. Specialist Confirmation Modal (Irrevocable)

**Before specialist clicks "Confirm":**

```
┌───────────────────────────────────────────────┐
│ Confirm Consultation Participation?            │
├───────────────────────────────────────────────┤
│                                               │
│ Brand: FlowTask                               │
│ Client: John Doe                              │
│ Type: 1:30h Consultation                      │
│ Date: Jan 15, 2026                            │
│ Time: 10:00 AM                                │
│                                               │
│ ⚠️ Important:                                  │
│                                               │
│ After confirming:                             │
│   • This reserves the time slot               │
│   • You cannot cancel yourself                │
│   • Changes must go through PM                │
│   • No-show may affect your reliability score│
│                                               │
│ Requirements check:                           │
│   ✅ Availability set                         │
│   ✅ Calendar synced                          │
│   ✅ Profile complete                         │
│                                               │
│ ☐ I understand and confirm my participation  │
│                                               │
│ [Cancel] [Confirm Participation]              │
│                                               │
└───────────────────────────────────────────────┘

Requirements NOT met?
  → Show warning:
     "Please complete availability before confirming"
     [Set Availability]
```

---

## 8. No-Show Detection Flow

### 10 Minutes After Scheduled End:

**Both parties see prompt:**

```
┌───────────────────────────────────────────────┐
│ Did the consultation happen?                   │
├───────────────────────────────────────────────┤
│                                               │
│ Consultation: FlowTask Brand                  │
│ Scheduled: Today, 10:00 AM                    │
│                                               │
│ Please confirm:                               │
│                                               │
│ ○ Yes, it happened                            │
│ ○ No, it didn't happen (no-show)             │
│ ○ Partially (started late / cut short)       │
│                                               │
│ [Submit]                                      │
│                                               │
└───────────────────────────────────────────────┘

Grace period: 10 minutes
```

---

### If Responses Conflict:

**PM sees:**

```
┌───────────────────────────────────────────────┐
│ ⚠️ No-Show Conflict: Consultation #CONS-123   │
├───────────────────────────────────────────────┤
│                                               │
│ Brand: FlowTask                               │
│ Client: John Doe                              │
│ Specialist: Anna Wiśniewska                   │
│                                               │
│ Responses:                                    │
│   • Client says: YES, it happened             │
│   • Specialist says: NO, client no-show       │
│                                               │
│ PM Resolution:                                │
│                                               │
│ ○ It happened                                 │
│ ○ Client no-show                              │
│ ○ Specialist no-show                          │
│ ○ Partial (explain below)                     │
│                                               │
│ Notes:                                        │
│ [textarea]                                    │
│                                               │
│ Actions to take:                              │
│ ☐ Offer reschedule                            │
│ ☐ Grant bonus minutes (+15 min)              │
│ ☐ Issue refund                                │
│ ☐ Mark as complete                            │
│                                               │
│ [Cancel] [Resolve]                            │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 9. Branding & Communication Tone (Upgraded)

### ❌ Avoid (Cheap, Transactional):

- "Premium Badge" / "Premium Client"
- "VIP Access"
- "Gold Member" / "Platinum Tier"
- "Exclusive Offer"
- "Limited Availability"

### ✅ Use (Class, Respect):

- "Concierge Support"
- "Priority Care"
- "Dedicated Specialist"
- "White Glove Service"
- "Personalized Attention"

---

### Microcopy Examples:

**❌ Before:**
```
"Premium clients get priority support"
```

**✅ After:**
```
"We'll take care of this for you"
```

---

**❌ Before:**
```
"Upgrade to VIP for faster response"
```

**✅ After:**
```
"We make this easy — just let us know"
```

---

**❌ Before:**
```
"Premium feature: Dedicated PM"
```

**✅ After:**
```
"You have a dedicated specialist assigned"
```

---

### Tone Guidelines:

**1. Always Respectful**
- Never imply client is "lower tier"
- Avoid creating FOMO (fear of missing out)
- Don't pressure with "limited time" unless true

**2. Always Helpful**
- "We'll handle this" not "You need to upgrade"
- "Let us take care of it" not "Contact support"
- Proactive, not reactive

**3. Always Clear**
- "This takes 30 sec" not "Quick and easy"
- "Reduces revisions by 30%" not "Improves quality"
- Concrete benefits, not vague promises

---

## 10. Upsell / Cross-Sell / Down-Sell (Contextual)

### Trigger 1: No Brandbook, No Directory

```
💡 SUGGESTION

Your brand is missing key assets. A 1:30h
consultation with a specialist can help you
gather and organize everything.

Impact: Faster production start, fewer revisions

[Book Consultation ($200)] [Download Checklist (Free)]
```

**Down-sell option:** Free checklist if they decline

---

### Trigger 2: Assets Complete

```
💡 SUGGESTION

Your brand assets are solid! Want to take it
further? A 9h workshop can align your team on
messaging and build a content pipeline.

Impact: Consistent brand, scalable content

[Book Workshop ($1,500)] [Not Now]
```

**Upsell:** Workshop when brand is ready

---

### Trigger 3: Client Browsing Directory

```
💡 CONTEXTUAL TIP

Organizing assets like this speeds up production.
A specialist can review your directory and suggest
improvements (1:30h session).

[Learn More] [Dismiss]
```

**Soft upsell:** Contextual, not blocking

---

### Trigger 4: Project Starting Soon (< 7 days)

```
⚠️ HEADS UP

Your project starts in 5 days. A quick brand
consultation (1:30h) can ensure we have everything
we need to hit the ground running.

[Book Now] [We're Good]
```

**Urgency:** Real deadline, not artificial

---

## 11. Edge Cases

### Case 1: Brand in Active Project

**Scenario:** Client tries to change Brand Directory while project is active

```
┌───────────────────────────────────────────────┐
│ ⚠️ Brand Used in Active Project                │
├───────────────────────────────────────────────┤
│                                               │
│ This brand is currently used in:              │
│   • Project: Brand Video Q1                   │
│   • Status: In Production                     │
│                                               │
│ Changing the directory may require PM approval│
│ to ensure production isn't disrupted.         │
│                                               │
│ Options:                                      │
│   • Request PM approval for change            │
│   • Wait until project completes              │
│                                               │
│ [Request Approval] [Cancel]                   │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Case 2: Directory Access Denied

```
┌───────────────────────────────────────────────┐
│ ⚠️ Directory Access Required                   │
├───────────────────────────────────────────────┤
│                                               │
│ We don't have access to your directory:       │
│ https://drive.google.com/...                  │
│                                               │
│ Quick fix:                                    │
│   1. Open directory link                      │
│   2. Click "Share"                            │
│   3. Add: production@hitro.video              │
│   4. Grant "Viewer" access                    │
│                                               │
│ Or we can send an access request:             │
│                                               │
│ [Request Access Automatically]                │
│ [I'll Grant Access Manually]                  │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Case 3: Directory Link Changed

```
┌───────────────────────────────────────────────┐
│ Directory Link Changed                         │
├───────────────────────────────────────────────┤
│                                               │
│ Old link:                                     │
│ https://drive.google.com/old...               │
│                                               │
│ New link:                                     │
│ https://drive.google.com/new...               │
│                                               │
│ Keep old link in history?                     │
│ ☑️ Yes, for audit trail                       │
│                                               │
│ Note: Projects using this brand may need      │
│ to be updated.                                │
│                                               │
│ [Save Changes] [Cancel]                       │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Case 4: Brandbook Link Broken

```
┌───────────────────────────────────────────────┐
│ ⚠️ Brandbook Link Not Working                  │
├───────────────────────────────────────────────┤
│                                               │
│ We couldn't access your brandbook:            │
│ https://www.canva.com/brandbook/...           │
│                                               │
│ Possible issues:                              │
│   • Link expired                              │
│   • Access permissions changed                │
│   • File moved or deleted                     │
│                                               │
│ [Update Link] [Check Access] [Remove Link]    │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Case 5: Incomplete During Production

**PM sees alert:**

```
⚠️ Brand Assets Incomplete During Production

Project: Brand Video Q1
Brand: FlowTask
Status: Shoot starts in 2 days

Missing:
  • Logo (high-res)
  • Brand guidelines

Impact: May delay shoot

Actions:
  [Request Assets (1-click)]
  [Proceed with Placeholders (risky)]
  [Delay Shoot (reschedule)]
```

---

## 12. Asset Health Score Calculation

```
Formula:

Directory:        +40 points
Logo:             +15 points
Brandbook:        +15 points
Fonts/Colors:     +10 points
Ad Examples:      +10 points
Social Links:     +10 points

Total: 100 points

Labels:
  90-100: Ready ✅
  70-89:  Mostly Ready ⚠️
  40-69:  Needs Work ⚠️
  0-39:   Incomplete ❌
```

---

### Example Calculation:

```
FlowTask Brand:

✅ Directory set:        +40
✅ Logo present:         +15
❌ No brandbook:          0
✅ Fonts/colors:         +10
☐ Ad examples partial:   +5
✅ Social links:         +10

Total: 80/100

Label: Mostly Ready ⚠️

Missing:
  • Brandbook (High priority, +15 points)
  • Complete ad examples (Medium, +5 points)
```

---

## 13. Best Practices

### For Clients:

**1. Set Up Directory Early**
- One place for all assets
- Faster production starts
- Fewer revisions

**2. Complete Checklist**
- Logo (SVG + PNG)
- Fonts (TTF/OTF files)
- Colors (hex codes)
- Brand guidelines
- 3+ ad examples you like

**3. Grant Access Promptly**
- Add production@hitro.video
- Viewer access is enough
- Keeps project moving

**4. Book Consultation If Unsure**
- 1:30h = Quick review + action plan
- 9h workshop = Full brand alignment
- Better upfront than mid-production

---

### For Specialists:

**1. Confirm Promptly**
- Review consultation request < 24h
- Check availability before confirming
- Remember: Confirmation is irrevocable

**2. Prepare Before Meeting**
- Review brand directory
- Read brandbook if exists
- Note gaps or questions

**3. Document Post-Meeting**
- Key takeaways
- Action items (with owners)
- Follow-up needed

**4. No-Show = Serious**
- Impacts client trust
- Affects reliability score
- Always communicate if issue

---

### For PMs:

**1. Check Brand Health Before Start**
- Review Asset Health Score
- Request missing items early
- Don't assume "they'll send it"

**2. Use Smart Suggestions**
- Trigger upsell contextually
- Don't push if client says no
- Down-sell (free checklist) if declined

**3. Handle No-Shows Fairly**
- Both parties get prompt
- Resolve conflicts quickly
- Compensate fairly (bonus time/reschedule)

**4. Monitor Directory Access**
- Check access status regularly
- Request access if denied
- Alert client if link broken

---

## 14. Future Enhancements

1. **AI Asset Analysis** — Scan directory, suggest missing items
2. **Auto-Extract from Brandbook** — Parse PDF, extract colors/fonts
3. **Version Control** — Track directory changes over time
4. **Brand Templates** — Pre-fill from similar brands
5. **Asset Usage Report** — What assets used in which projects
6. **Consultation Recordings** — Auto-record & transcribe sessions
7. **Follow-Up Automation** — Auto-create tasks from consultation notes

---

*HITRO Brand System — One place, zero duplication, ultra-class.* 🏢✨
