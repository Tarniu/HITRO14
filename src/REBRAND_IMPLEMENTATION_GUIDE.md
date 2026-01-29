# HITRO REBRAND - Implementation Guide
## "Premium" → "Concierge-level service" + Complete Brand Uplift

### ✅ COMPLETED

#### 1. **Data Model Changes** (`/App.tsx`)
- ✅ Added new type: `ServiceLevel = 'STANDARD' | 'CONCIERGE' | 'EXECUTIVE'`
- ✅ Updated `ClientLoyaltyTier`: removed 'PREMIUM', kept 'VIP' for historical data
- ✅ Added `serviceLevel?: ServiceLevel` to `Package` type
- ✅ Added `serviceLevel?: ServiceLevel` to `Order` type

#### 2. **New HITRO UI Kit** (`/components/ui/hitro-ui.tsx`)
Created complete brand-aligned component library:
- ✅ `ServiceLevelBadge` - dyskretny badge dla PROJEKTÓW (nie użytkowników)
- ✅ `NextBestActionCard` - główna karta "Co teraz" (formuła: Co + Dlaczego + CTA)
- ✅ `AlertBanner` - info/action/critical w wspierającym tonie
- ✅ `ProductionManagerNote` - "Opiekun produkcji mówi"
- ✅ `StatusIndicator` - minimalistyczny jak "śledzenie paczki"
- ✅ `SectionHeading` - czytelny z dużym odechem

### 📋 TODO - Critical Changes

#### 3. **Remove "Premium" Badge from Packages**
Files to update:
- `/components/FilmshopPage.tsx` (lines 665-670)
- `/components/OrderWizardV3.tsx` (lines 1146-1151)

**Change:**
```tsx
// REMOVE THIS:
{pkg.isPremium && (
  <div className="px-3 py-1 bg-purple-600 text-white text-xs rounded-full">
    <Sparkles /> Premium
  </div>
)}

// OPTIONALLY ADD (only if package.serviceLevel is CONCIERGE or EXECUTIVE):
{pkg.serviceLevel && pkg.serviceLevel !== 'STANDARD' && (
  <ServiceLevelBadge level={pkg.serviceLevel} language={language} />
)}
```

#### 4. **Update Client Tier System** (`/utils/rewardSystem.ts`)

**Lines 156-164** - Remove PREMIUM tier calculation:
```typescript
// REMOVE:
if (projectsCompleted >= 3 && totalSpent >= 20000 && clientReliabilityScore >= 80) {
  return 'PREMIUM';
}

// UPDATE threshold for VIP to fill the gap:
if (projectsCompleted >= 3 && totalSpent >= 20000 && clientReliabilityScore >= 80) {
  return 'VIP';  // Lowered threshold
}
```

**Lines 189-194** - Remove PREMIUM benefits:
```typescript
// DELETE case 'PREMIUM': { ... }
```

**Lines 234-244** - Remove PREMIUM tier description:
```typescript
// DELETE case 'PREMIUM': { ... }
```

#### 5. **Update Mock Data** (`/data/mockData.ts`)

**Line 127** - Change user tier:
```typescript
// CHANGE:
clientTier: 'PREMIUM',
// TO:
clientTier: 'VIP',
```

**Lines 156-157** - Update reward history:
```typescript
// CHANGE:
description: "You've reached PREMIUM Client status!",
details: { previousTier: 'LOYAL', newTier: 'PREMIUM' }
// TO:
description: "You've reached VIP Client status!",
details: { previousTier: 'LOYAL', newTier: 'VIP' }
```

#### 6. **Update Upsell Service** (`/components/client/UpsellServiceCard.tsx`)

**Line 53** - Remove "Premium" badge:
```tsx
// CHANGE:
<Badge className="bg-purple-600 text-white">
  Premium
</Badge>
// TO:
<Badge className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
  {language === 'pl' ? 'Dedykowana pomoc' : 'Dedicated support'}
</Badge>
```

#### 7. **Update Copy Throughout** - Apply "Calm Professional" Voice

**Pattern to find and replace:**

| ❌ Old (Aggressive/Judging) | ✅ New (Calm/Supportive) |
|---|---|
| "Błąd" | "Coś wymaga korekty" |
| "Brak talent found" | "Nie możemy jeszcze dobrać ekipy" |
| "Musisz..." | "Żeby ruszyć dalej, potrzebujemy..." |
| "Premium user" | "Projekt z obsługą Concierge" |
| "Kara" | "Dodatkowy koszt" / "Zmiana warunków" |

**Files to scan:**
- All `*Toast.tsx` files
- `/components/ClientDashboard.tsx`
- `/components/AdminDashboard.tsx`
- `/components/order/*` (all order-related components)

### 📐 Design System Updates

#### 8. **Typography Scale** (`/styles/globals.css`)
Add large headings with generous line-height:

```css
h1 {
  @apply text-4xl tracking-tight;
  line-height: 1.2;
}

h2 {
  @apply text-2xl;
  line-height: 1.3;
}

h3 {
  @apply text-lg;
  line-height: 1.4;
}

/* Add breathing room */
.hitro-section {
  @apply py-12 px-6;
}

.hitro-card {
  @apply p-6 rounded-xl border border-gray-200 bg-white;
}
```

#### 9. **Color Palette** - Limit to essentials

```css
:root {
  /* Brand accent - spójny dla CTA */
  --color-brand: #4f46e5; /* Indigo */
  
  /* Neutral base - jasne tło + szarości */
  --color-bg: #ffffff;
  --color-bg-subtle: #f9fafb;
  --color-text: #111827;
  --color-text-muted: #6b7280;
  
  /* Action levels */
  --color-info: #3b82f6; /* Blue */
  --color-action: #f59e0b; /* Amber - not harsh orange */
  --color-critical: #ef4444; /* Red - only for real blocks */
  --color-success: #10b981; /* Green */
}
```

### 🎯 Key Screens to Update

#### 10. **Client Dashboard** (`/components/ClientDashboard.tsx`)

Add at top:
```tsx
import { NextBestActionCard, ProductionManagerNote, ServiceLevelBadge } from './ui/hitro-ui';

// In render, BEFORE project cards:
{currentOrders.length > 0 && currentOrders[0] && (
  <div className="mb-8">
    <NextBestActionCard
      title={language === 'pl' ? 'Potrzebna Twoja decyzja' : 'Your decision needed'}
      description={language === 'pl' 
        ? 'Proponujemy ekipę do Twojego projektu.' 
        : 'We propose a team for your project.'}
      reason={language === 'pl'
        ? 'Bez Twojej akceptacji nie możemy uruchomić produkcji.'
        : 'Without your approval we cannot start production.'}
      ctaLabel={language === 'pl' ? 'Przejrzyj propozycję' : 'Review proposal'}
      ctaAction={() => setSelectedOrder(currentOrders[0])}
      variant="action"
      language={language}
    />
  </div>
)}
```

Remove "Premium badge" from user profile display.

#### 11. **Project Overview** - Add "Opiekun produkcji mówi"

```tsx
{order.productionManagerId && (
  <ProductionManagerNote
    managerName={order.productionManagerName || 'Kamil Kowalski'}
    managerAvatar={order.productionManagerAvatar}
    message={language === 'pl'
      ? 'Czekamy na Twoją akceptację ekipy. Kiedy potwierdzisz, zaczynamy casting i rezerwacje.'
      : 'We are waiting for your team approval. Once confirmed, we start casting and bookings.'}
    cta={{
      label: language === 'pl' ? 'Napisz do mnie' : 'Message me',
      action: () => {/* open chat */}
    }}
    language={language}
  />
)}
```

#### 12. **Filmshop Packages** - Apple-style Hero Cards

Update package cards:
- Increase card padding to `p-8`
- Larger cover images
- Cleaner price display
- Add service level indicator ONLY if Concierge/Executive

```tsx
<div className="p-8 bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
  {/* Cover image - larger */}
  <div className="aspect-video rounded-xl overflow-hidden mb-6">
    <img src={pkg.coverImage} className="w-full h-full object-cover" />
  </div>
  
  {/* Title + Service Level */}
  <div className="flex items-start justify-between mb-4">
    <h3 className="text-2xl text-gray-900">{pkg.name}</h3>
    {pkg.serviceLevel && pkg.serviceLevel !== 'STANDARD' && (
      <ServiceLevelBadge level={pkg.serviceLevel} language={language} showTooltip />
    )}
  </div>
  
  {/* Description */}
  <p className="text-gray-600 mb-6 leading-relaxed">{pkg.description}</p>
  
  {/* Deliverables */}
  <ul className="space-y-2 mb-8">
    {pkg.deliverables.map(item => (
      <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
        <CheckCircle className="w-4 h-4 text-green-500" />
        {item}
      </li>
    ))}
  </ul>
  
  {/* Price - clean */}
  <div className="pt-6 border-t border-gray-200">
    <div className="flex items-baseline justify-between">
      <span className="text-3xl text-gray-900">{formatCurrency(pkg.price)}</span>
      <span className="text-gray-600">{pkg.duration} dni</span>
    </div>
  </div>
</div>
```

### 🔍 Quality Checklist

Before deploying, verify:

- [ ] Word "Premium" removed from all user-facing UI (except historical data)
- [ ] ServiceLevel badges show only on PROJECTS, never on users
- [ ] All alerts use calm, supportive tone (never "Błąd", "Musisz")
- [ ] "Next Best Action" cards on all main dashboards
- [ ] Typography has generous line-height and breathing room
- [ ] Color palette limited (no rainbow badges)
- [ ] Production Manager notes added where appropriate
- [ ] Payment/Legal sections have "Twoje rozliczenia" not "Płatności"

### 📦 Package Updates Needed

Add `serviceLevel` to package definitions in `/data/packages.ts`:

```typescript
{
  id: 'brand-video-60s',
  // ... existing fields
  serviceLevel: 'CONCIERGE' as ServiceLevel, // For high-value packages
},
{
  id: 'saas-explainer-90s',
  // ... existing fields
  serviceLevel: 'STANDARD' as ServiceLevel, // Default for most
}
```

### 🚀 Deployment Strategy

**Phase 1 (Critical):**
1. Data model changes ✅ DONE
2. UI Kit creation ✅ DONE
3. Remove "Premium" from Filmshop, OrderWizard
4. Update tier calculation in rewardSystem.ts
5. Update mock data

**Phase 2 (Important):**
6. Add NextBestAction to dashboards
7. Update all microcopy (calm tone)
8. Add ProductionManager notes
9. Update Filmshop to Apple-style

**Phase 3 (Polish):**
10. Typography refinements
11. Color palette standardization
12. Final copy review across all components

---

## Brand Voice Reference

**Formula for every message:**
1. Co się dzieje (1 linia)
2. Dlaczego to ważne (1 linia)
3. Co masz zrobić teraz (1 CTA)

**Example:**
```
❌ Old: "Błąd: Brak dostępności. Musisz uzupełnić kalendarz."

✅ New:
"Nie możemy jeszcze dobrać ekipy."
"Brakuje informacji o Twojej dostępności."
[Uzupełnij kalendarz]
```

**Personality:**
- Spokojny profesjonalny producent
- Concierge tone
- Short sentences
- No corpo-speak
- Always: what's happening + why + what next

---

End of guide. Implement systematically, test each phase before moving to next.
