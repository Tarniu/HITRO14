# HITRO Rights & Likeness Vault

## Philosophy: Protection Through Transparency

The Rights Vault is HITRO's **legal compliance engine** — a comprehensive system that:
- **Tracks every person** appearing in content (image, voice, name)
- **Registers all assets** (music, stock, AI, fonts, graphics)
- **Monitors publishing eligibility** across channels (organic/paid/sponsorship/broadcast)
- **Detects risks automatically** before they become problems
- **Gates production** when legal requirements aren't met
- **Communicates in premium tone** — protective, not scary

---

## Core Concept: The Vault

Think of the Vault as a **legal safe** containing:

1. **Person Likeness Ledger** — Who's in the content, with what permissions
2. **Asset Registry** — What's used, where it's from, proof of licensing
3. **Publishing Eligibility Matrix** — Where can you publish, what's blocking
4. **Risk Engine** — Automatic detection + suggested fixes
5. **Gating System** — Production stops if critical items missing

---

## Visibility & Roles

### Client View: "Can We Publish?"

**What Client Sees:**
- ✅ **Compliance Status** — READY / READY_WITH_RESTRICTIONS / BLOCKED
- 📋 **Pending Items** — Simple list (e.g., "Approve licensing fee")
- 🌐 **Publishing Scope** — Organic (ready) vs Paid Ads (blocked + why)
- 👥 **People Count** — "2 people, 1 consent signed"
- 📦 **Assets Count** — "3 assets, 2 licensed"

**What Client Doesn't See:**
- Talent rate breakdowns
- Internal risk scoring
- PM notes/strategy
- Other project details

**Tone:**
> "To protect your brand legally, we need 2 items (takes 5 min total)."

### Admin/PM View: "Legal Ops Dashboard"

**What PM Sees:**
- 🗂️ **Complete Person Ledger** — All likeness records + restrictions
- 📊 **Eligibility Matrix** — 6 categories x 5 channels grid
- ⚠️ **Active Risks** — Severity + suggested playbooks
- 🎯 **Next Actions** — Prioritized to-do list
- 🔒 **Gating Status** — What's blocked + why
- 📜 **Audit Trail** — All changes logged

---

## Person Likeness System

### Person Roles

| Role | Usage | Example |
|------|-------|---------|
| **ACTOR** | On-camera performance | Lead talent |
| **VOICE_TALENT** | Voice-over | Narrator |
| **MODEL** | Image for ads | Product model |
| **EXTRA** | Background (statysta) | Crowd scenes |
| **INTERVIEWEE** | Documentary subject | Customer testimonial |
| **STAFF** | Client employees | CEO interview |
| **CAMEO** | Brief appearance | Guest spot |
| **CLIENT_COLLABORATOR** | Client's clients/partners | B2B case study |

### Likeness Types

- **IMAGE** — Physical appearance
- **VOICE** — Audio/speech
- **NAME** — Name mention
- **SIGNATURE_STYLE** — Recognizable style/mannerisms

### Release Status

```
MISSING
  → PM creates person record
  → Status: MISSING
  
PENDING_SIGNATURE
  → PM sends release form
  → Status: PENDING_SIGNATURE
  
SIGNED
  → Person signs
  → Status: SIGNED ✅
  
EXPIRED
  → Time/usage limit reached
  → Status: EXPIRED
  
RESTRICTED
  → Special limitations apply
  → Status: RESTRICTED
```

### Usage Rights Structure

**Media Channels:**
- Web, Social, TV, Cinema, Events, Internal, Print, Outdoor, Radio, Podcast

**Usage Types:**
- **Organic** — Owned media (website, social)
- **Paid Ads** — Advertising campaigns
- **Sponsorship** — Sponsored content
- **Broadcast** — TV/Radio

**Territory:**
- Poland, EU, Worldwide, Custom countries

**Duration:**
- Months (3, 6, 12...)
- Years (1, 2, 3...)
- Perpetual
- Specific end date

### Restrictions

People can opt out of:
- Political content
- Alcohol/Tobacco
- Adult content
- AI voice cloning
- Deepfake usage
- Paid advertising

**Example:**
```
Anna Nowak (Model)
  Image: ✅
  Voice: ❌
  
  Can use for:
    ✅ Organic web + social
    ✅ Paid ads
    ❌ Political content
    ❌ Alcohol brands
    ❌ AI cloning
  
  Territory: Poland
  Duration: 2 years
```

---

## Asset Registry

### Asset Types

| Type | Examples |
|------|----------|
| **MUSIC** | Background tracks |
| **SFX** | Sound effects |
| **STOCK_VIDEO** | B-roll footage |
| **STOCK_PHOTO** | Images |
| **FONT** | Typography |
| **GRAPHIC** | Illustrations |
| **LOGO** | Brand logos |
| **BRAND_MATERIAL** | Client-provided |
| **AI_GENERATED_IMAGE** | Midjourney, DALL-E |
| **AI_GENERATED_VOICE** | ElevenLabs |
| **AI_GENERATED_MUSIC** | Soundraw |
| **TEMPLATE** | After Effects templates |

### Asset Sources

| Source | Meaning |
|--------|---------|
| **CLIENT_PROVIDED** | Client gave us this |
| **HITRO_LIBRARY** | Our internal library |
| **LICENSED_VENDOR** | Artlist, Epidemic Sound, etc. |
| **CUSTOM_CREATED** | Made by talent |
| **AI_MODEL** | AI-generated |
| **PUBLIC_DOMAIN** | No copyright |
| **ROYALTY_FREE** | One-time purchase |

### Asset Risk Flags

System automatically flags:

| Risk | Meaning |
|------|---------|
| **MISSING_LICENSE** | No proof of license uploaded |
| **WRONG_SCOPE** | License doesn't cover usage type |
| **PAID_ADS_NOT_ALLOWED** | Can't use in paid advertising |
| **UNKNOWN_ORIGIN** | Source unclear |
| **AI_RESTRICTIONS** | AI model has usage limits |
| **EXPIRED_LICENSE** | License period ended |
| **ATTRIBUTION_REQUIRED** | Must credit creator |
| **TERRITORY_MISMATCH** | Wrong geographic region |
| **DURATION_EXCEEDED** | Used beyond time limit |

### Asset Status

- **OK** — ✅ All clear
- **AT_RISK** — ⚠️ Warning (e.g., missing documentation)
- **BLOCKED** — 🚫 Can't use (critical issue)

### Evidence Requirements

For licensed assets:
1. Upload invoice or license document
2. Provide license URL
3. Add vendor info
4. Note any restrictions

**Example:**
```
Asset: "Upbeat Corporate Music"
Source: Artlist (licensed vendor)
License: Uploaded ✅
Status: AT_RISK

Risk: "Paid ads not allowed"
  → Organic: ✅ OK
  → Paid Ads: 🚫 BLOCKED

Action: "Upgrade license or choose different track"
```

---

## Publishing Eligibility Matrix

### How It Works

6 categories × 5 channels = 30 compliance checks

**Categories:**
1. Likeness & Voice
2. Assets
3. Locations
4. Music
5. AI Usage
6. Releases

**Channels:**
1. Organic Web
2. Organic Social
3. Paid Ads
4. Sponsorship
5. Broadcast

**Each cell:**
- ✅ **OK** — All requirements met
- ⚠️ **AT_RISK** — Warnings (can proceed with caution)
- 🚫 **BLOCKED** — Critical issues (can't proceed)

### Example Matrix

```
                  Organic  Organic  Paid   Sponsor  Broadcast
                  Web      Social   Ads    ship
─────────────────────────────────────────────────────────────
Likeness          ⚠️       ⚠️       🚫      🚫       ✅
Assets            ⚠️       ⚠️       🚫      🚫       🚫
Locations         ✅       ✅       ✅      ✅       ✅
Music             ✅       ✅       🚫      🚫       🚫
AI                ✅       ✅       ✅      ✅       ⚠️
Releases          ⚠️       ⚠️       🚫      🚫       ✅
```

**Reading:**
- Organic publishing: READY (warnings OK)
- Paid Ads: BLOCKED (fix 3 categories)
- Broadcast: MOSTLY READY (1 warning)

---

## Risk Engine

### Automatic Detection

System monitors and auto-detects:

**Likeness Risks:**
- Person in content but no release
- Release pending signature too long
- AI-generated likeness without consent
- Paid ads usage without extended license

**Asset Risks:**
- Asset added but no license proof
- License expired
- Scope mismatch (e.g., paid ads on organic-only license)
- Unknown asset origin

**AI Risks:**
- AI voice without explicit consent
- Deepfake without disclosure
- AI model restrictions violated

**License Risks:**
- Territory exceeded (e.g., Poland-only used worldwide)
- Duration exceeded
- Attribution missing

**Territory Risks:**
- Publishing outside licensed region

**Duration Risks:**
- Using beyond time limit

### Risk Alerts

Each alert contains:

**Details:**
- Type + Severity (CRITICAL/HIGH/MEDIUM/LOW)
- Title + Description
- Impact explanation

**Affected:**
- Channels blocked
- Related people/assets
- Blocks production? Blocks publishing?

**Resolution:**
- Suggested actions (prioritized)
- Assigned to (CLIENT/PM/TALENT)
- Estimated time (e.g., "2 minutes")
- Playbook link (if complex)

**Example:**
```
🚨 CRITICAL: Model Release Not Signed

Description:
Anna Nowak has not signed model release form.

Impact:
Cannot legally use model images in paid advertising
without signed release.

Blocks:
  Production: No
  Publishing: Yes (Paid Ads, Sponsorship)

Actions:
1. [PM] Send release form via email (2 min)
2. [CLIENT] Approve licensing fee to unlock (5 min)

Status: ACTIVE
```

---

## Production Gating

### What Gets Blocked

**Can't start shoot if:**
- Talent release missing (`blocksShootIfMissing = true`)
- Licensing fee unpaid
- Location release missing

**Can't mark "Ready to Publish" if:**
- Any person with `blocksPublishingIfMissing = true` not signed
- Any asset with `status = BLOCKED`
- Critical risks active

**Can't run paid campaign if:**
- Paid ads usage rights not granted
- Licensing fees unpaid
- Music/assets don't allow paid use

### Gate Communication

**To Client:**
```
📅 Publishing Update

We can't proceed with paid advertising yet.

What we need (2 items):
✅ Approve licensing fee — 8,000 PLN
   Takes 5 minutes

✅ Sign talent release
   Already sent to your email

This protects your brand legally.

[Fix Now] [Questions?]
```

**To PM:**
```
🔒 Production Gate Active

Task: Launch Paid Campaign
Status: BLOCKED

Blockers (2):
1. Model licensing fee unpaid
   → Remind client (auto-accept in 28h)

2. Stock music license wrong scope
   → Upgrade license or swap track

[View Full Details]
```

---

## AI Usage Policy

### Tracking AI Usage

When AI tools used:
- ☐ AI Voice
- ☐ AI Image
- ☐ AI Music
- ☐ AI Script
- ☐ AI Stock

### Compliance Requirements

**For AI Voice:**
- Explicit consent from voice source
- No cloning without permission
- Disclosure if required

**For AI Image/Deepfake:**
- Ethical review completed
- No misleading content
- Person consent if likeness used

**For AI in General:**
- Model/vendor logged
- Usage restrictions noted
- Client informed & approved

### Client Communication

✅ **Good:**
> "We use AI tools to enhance quality and efficiency. All usage is ethical, legally compliant, and approved by you."

❌ **Bad:**
> "Warning: AI may violate copyrights"

---

## Integration Points

### 1. Contracts & Legal (PROMPT 3I)

- Vault links to legal docs (`releaseDocId`, `licenseDocId`)
- Auto-updates when doc signed
- Shares gating logic

### 2. Payments & Costs (PROMPT 3G)

- Vault triggers licensing fee creation
- Tracks payment status
- Unblocks when paid

### 3. Outcome Plan (PROMPT 2)

- If Outcome Plan includes Paid Ads → Vault switches to "Paid Ready" mode
- Auto-checks compliance

### 4. Activity Feed

- Events: Person added, Release signed, Asset added, Risk detected

### 5. Notifications

- Risk detected → PM alert
- Gating activated → Client + PM
- Release signed → PM confirmation

---

## Best Practices

### For PM

**1. Add People Early**
- As soon as cast confirmed
- Send releases within 24h

**2. Document Every Asset**
- Upload invoices immediately
- Note restrictions proactively

**3. Run Compliance Checks**
- Before shoot
- Before delivery
- Before launch

**4. Communicate Risks Calmly**
- Always explain impact
- Provide clear fix
- Set realistic timeline

### For Client

**1. Review Licensing Requests Quickly**
- 2-day auto-accept window
- Delays block production

**2. Provide Asset Proof**
- If you supply music/stock
- Upload license docs

**3. Understand Scope**
- Organic ≠ Paid Ads
- Extensions cost more

---

## Future Enhancements

1. **Auto-License Lookup** — Scan asset, detect license automatically
2. **AI Face Detection** — Auto-detect people in footage, prompt for releases
3. **Smart Recommendations** — "This music won't work for paid ads — here are 3 alternatives"
4. **Blockchain Proof** — Immutable licensing records
5. **Real-Time Compliance** — Check during upload, not after

---

*HITRO Rights Vault — Legal protection, automated.* 🔒
