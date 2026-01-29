# 🔄 MIGRATION GUIDE: PMAcceptanceModal → OfferDecisionScreen

Guide do migracji z **starego PMAcceptanceModal** na **nowy OfferDecisionScreen**.

---

## 📋 EXECUTIVE SUMMARY

**Old component:** `/components/pm/PMAcceptanceModal.tsx`  
**New component:** `/components/pm/OfferDecisionScreen.tsx`  

**Why migrate?**
- ✅ **Better UX:** 60-90s decision time (vs 5-10 min reading full brief)
- ✅ **More context:** 9 info cards vs 4 in old modal
- ✅ **Risk detection:** Auto-generated risk chips (6 types)
- ✅ **Deep Dive:** Optional 6-tab detailed view
- ✅ **Apple-like design:** Premium, clean, professional
- ✅ **Mobile optimized:** Full responsive layout

**Migration time:** 15 minutes per integration point

---

## 🔍 COMPARISON

### Old PMAcceptanceModal:

```tsx
<PMAcceptanceModal
  order={order}
  pmId={pmId}
  pmName={pmName}
  currentUnits={currentUnits}
  maxUnits={maxUnits}
  compensationAmount={compensation.baseFee.totalFee}
  compensationCurrency={compensation.baseFee.currency}
  offerDeadline={new Date(order.pmOfferDeadline)}
  activeOrders={activeOrders}
  onAccept={handleAccept}
  onDecline={handleDecline}
  onClose={handleClose}
/>
```

**What it shows:**
- ✅ SLA Timer
- ✅ Risk Summary Chips
- ✅ Capacity Meter
- ✅ Load Score Breakdown
- ✅ Compensation Breakdown
- ✅ Basic project details (4 fields)
- ✅ Decline form

**What it doesn't show:**
- ❌ Scope quick view
- ❌ Gates & missing inputs
- ❌ Team coordination preview
- ❌ Brief preview
- ❌ Deep dive details
- ❌ Risk chip tooltips
- ❌ Action buttons on gates

---

### New OfferDecisionScreen:

```tsx
<OfferDecisionScreen
  order={order}
  pmId={pmId}
  pmName={pmName}
  currentUnits={currentUnits}
  maxUnits={maxUnits}
  onAccept={handleAccept}
  onDecline={handleDecline}
  onClose={handleClose}
/>
```

**What it shows (Decision Snapshot):**
- ✅ SLA Timer (enhanced with urgency states)
- ✅ PM Compensation Card (base + success fees)
- ✅ Capacity Meter (current + after preview)
- ✅ Project Identity Header (client, type, meta)
- ✅ Risk Chips Row (auto-generated, 6 types)
- ✅ Scope Quick View (deliverables, complexity)
- ✅ Gates & Missing Inputs (5-item checklist)
- ✅ Team Coordination Preview (crew, coordination level)
- ✅ Brief Preview (3-line summary)

**What it adds (Deep Dive):**
- ✅ 6 tabs: Brief, Logistics, Scope, Risks, Client, Legal
- ✅ Back to Snapshot navigation
- ✅ Full details without leaving screen

**Better:**
- ✅ No need to pass `compensationAmount` & `compensationCurrency` (auto-calculated)
- ✅ No need to pass `offerDeadline` separately (reads from `order.pmOfferDeadline`)
- ✅ No need to pass `activeOrders` (not used)

---

## 🚀 STEP-BY-STEP MIGRATION

### Step 1: Update Import

**Before:**
```tsx
import { PMAcceptanceModal } from './components/pm/PMAcceptanceModal';
```

**After:**
```tsx
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
```

---

### Step 2: Update Props

**Before:**
```tsx
<PMAcceptanceModal
  order={order}
  pmId={pmId}
  pmName={pmName}
  currentUnits={currentUnits}
  maxUnits={maxUnits}
  compensationAmount={compensation.baseFee.totalFee}  // ❌ Remove
  compensationCurrency={compensation.baseFee.currency} // ❌ Remove
  offerDeadline={new Date(order.pmOfferDeadline)}     // ❌ Remove
  activeOrders={activeOrders}                         // ❌ Remove
  onAccept={handleAccept}
  onDecline={handleDecline}
  onClose={handleClose}
/>
```

**After:**
```tsx
<OfferDecisionScreen
  order={order}
  pmId={pmId}
  pmName={pmName}
  currentUnits={currentUnits}
  maxUnits={maxUnits}
  onAccept={handleAccept}
  onDecline={handleDecline}
  onClose={handleClose}
/>
```

**Removed props:**
- `compensationAmount` → Auto-calculated from `order.productionManagerCompensationComplete`
- `compensationCurrency` → Auto-calculated
- `offerDeadline` → Auto-read from `order.pmOfferDeadline`
- `activeOrders` → Not needed

---

### Step 3: Ensure Order Has Required Fields

New component expects more Order fields. Check that you have:

```tsx
// Required for SLA timer
order.pmOfferDeadline: string;        // ISO timestamp
order.pmOfferTimezone?: string;       // e.g., "Europe/Warsaw"

// Required for compensation
order.productionManagerCompensationComplete?: PMCompensationComplete;

// Required for capacity
order.cachedLoadScore?: number;       // 0-100
order.cachedCapacityUnits?: number;   // 1-5

// Recommended for risk detection
order.rushDelivery?: boolean;
order.briefQuality?: 'COMPLETE' | 'INCOMPLETE';
order.scopeRisk?: 'LOW' | 'MEDIUM' | 'HIGH';
order.customScope?: boolean;
order.brandAssets?: Array<{ type: string, url: string }>;
order.locationStatus?: 'CONFIRMED' | 'PENDING' | 'TBD';
order.location?: string;
order.approvers?: Array<{ name: string, email: string }>;
order.paymentMethod?: string;

// Recommended for team preview
order.crewRequirements?: Array<{ role: string, required?: boolean }>;
order.selectedTalents?: Array<{ talentId: string, role: string }>;

// Recommended for brief preview
order.brief?: {
  projectGoal?: string;
  targetAudience?: string;
  keyMessage?: string;
  description?: string;
  industry?: string;
};
```

---

### Step 4: Calculate Compensation (if not already)

**Before showing offer:**

```tsx
import { calculatePMCompensation } from './services/compensationCalculatorService';

// Calculate compensation
const compensation = calculatePMCompensation(
  order,
  undefined, // Optional: custom base fee ranges
  undefined, // Optional: custom success fee percentages
  language   // 'pl' | 'en'
);

// Attach to order
order.productionManagerCompensationComplete = compensation;
```

---

### Step 5: Calculate Capacity (if not already)

**Before showing offer:**

```tsx
import { calculateLoadScore } from './services/pmLoadScoreService';

// Calculate load score
const loadScore = calculateLoadScore(order);

// Attach to order
order.cachedLoadScore = loadScore.totalScore;        // 0-100
order.cachedCapacityUnits = loadScore.capacityUnits; // 1-5
```

---

### Step 6: Test

**Test scenarios:**

1. **Accept flow:**
   - Click "Accept Project"
   - Checkbox appears
   - Confirm → Success toast

2. **Decline flow:**
   - Click "Decline"
   - Select reason
   - Add note (if "Other")
   - Confirm → Success toast

3. **Capacity overflow:**
   - Set `currentUnits = 5`, `project = 3 units`
   - Accept button should be DISABLED
   - Warning message appears

4. **SLA timer:**
   - Set `pmOfferDeadline` to 30 min from now
   - Timer should countdown in real-time
   - Turns orange at <1h

5. **Deep Dive:**
   - Click "Deep Dive" button
   - Tabs appear (6 tabs)
   - Click "← Back to Snapshot"
   - Returns to main view

6. **Mobile:**
   - Test on 375px width
   - Single column layout
   - Sticky action bar at bottom

---

## 🔄 MIGRATION EXAMPLES

### Example 1: TalentDashboard

**Before:**
```tsx
// In TalentDashboard.tsx
import { PMAcceptanceModal } from './components/pm/PMAcceptanceModal';

function TalentDashboard() {
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Order | null>(null);
  
  const handleAccept = () => {
    // API call
    setShowOfferModal(false);
  };
  
  return (
    <>
      {/* Dashboard content */}
      
      {showOfferModal && selectedOffer && (
        <PMAcceptanceModal
          order={selectedOffer}
          pmId={currentUser.id}
          pmName={currentUser.name}
          currentUnits={4}
          maxUnits={6}
          compensationAmount={2500}
          compensationCurrency="PLN"
          offerDeadline={new Date(selectedOffer.pmOfferDeadline)}
          activeOrders={activeOrders}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={() => setShowOfferModal(false)}
        />
      )}
    </>
  );
}
```

**After:**
```tsx
// In TalentDashboard.tsx
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
import { calculatePMCompensation } from './services/compensationCalculatorService';
import { calculateLoadScore } from './services/pmLoadScoreService';

function TalentDashboard() {
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Order | null>(null);
  
  const handleAccept = () => {
    // API call
    setShowOfferModal(false);
  };
  
  // Prepare offer before showing
  const prepareOffer = (order: Order) => {
    // Calculate compensation
    const compensation = calculatePMCompensation(order, undefined, undefined, language);
    order.productionManagerCompensationComplete = compensation;
    
    // Calculate capacity
    const loadScore = calculateLoadScore(order);
    order.cachedLoadScore = loadScore.totalScore;
    order.cachedCapacityUnits = loadScore.capacityUnits;
    
    setSelectedOffer(order);
    setShowOfferModal(true);
  };
  
  return (
    <>
      {/* Dashboard content */}
      
      {showOfferModal && selectedOffer && (
        <OfferDecisionScreen
          order={selectedOffer}
          pmId={currentUser.id}
          pmName={currentUser.name}
          currentUnits={4}
          maxUnits={6}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={() => setShowOfferModal(false)}
        />
      )}
    </>
  );
}
```

---

### Example 2: AdminDashboard (PM Assignment)

**Before:**
```tsx
// In AdminDashboard.tsx - Manual PM assignment
const assignPMToProject = (order: Order, pmId: string) => {
  // Show old modal for PM to accept/decline
  // ...
};
```

**After:**
```tsx
// In AdminDashboard.tsx - Manual PM assignment
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';

const [showPMOfferModal, setShowPMOfferModal] = useState(false);
const [assignmentOrder, setAssignmentOrder] = useState<Order | null>(null);
const [assignmentPM, setAssignmentPM] = useState<{ id: string; name: string; currentUnits: number } | null>(null);

const assignPMToProject = async (order: Order, pm: { id: string; name: string; currentUnits: number }) => {
  // Prepare order
  const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
  order.productionManagerCompensationComplete = compensation;
  
  const loadScore = calculateLoadScore(order);
  order.cachedLoadScore = loadScore.totalScore;
  order.cachedCapacityUnits = loadScore.capacityUnits;
  
  // Set SLA deadline (2h from now or next 09:00)
  order.pmOfferDeadline = calculateSLADeadline().toISOString();
  order.pmOfferSentAt = new Date().toISOString();
  
  // Show modal
  setAssignmentOrder(order);
  setAssignmentPM(pm);
  setShowPMOfferModal(true);
};

return (
  <>
    {/* Admin dashboard content */}
    
    {showPMOfferModal && assignmentOrder && assignmentPM && (
      <OfferDecisionScreen
        order={assignmentOrder}
        pmId={assignmentPM.id}
        pmName={assignmentPM.name}
        currentUnits={assignmentPM.currentUnits}
        maxUnits={6}
        onAccept={() => {
          // API: Assign PM to order
          setShowPMOfferModal(false);
        }}
        onDecline={(reason, reasonText) => {
          // API: Log decline + reassign
          setShowPMOfferModal(false);
        }}
        onClose={() => setShowPMOfferModal(false)}
      />
    )}
  </>
);
```

---

## ⚠️ BREAKING CHANGES

### 1. Props Removed

**Old props no longer accepted:**
- `compensationAmount: number` → Auto-calculated
- `compensationCurrency: string` → Auto-calculated
- `offerDeadline: Date` → Auto-read from `order.pmOfferDeadline`
- `activeOrders: Order[]` → Not used

**Migration:** Remove these props from your component calls.

---

### 2. Order.pmOfferDeadline Type Change

**Old:** Expected `Date` object passed separately  
**New:** Expected `string` (ISO timestamp) in `order.pmOfferDeadline`

**Migration:**
```tsx
// Before
offerDeadline={new Date(order.pmOfferDeadline)}

// After
order.pmOfferDeadline = new Date().toISOString(); // Set as ISO string
// Component reads directly from order
```

---

### 3. Compensation Must Be Pre-Calculated

**Old:** Passed as simple number + currency  
**New:** Must be full `PMCompensationComplete` object

**Migration:**
```tsx
// Before showing offer:
const compensation = calculatePMCompensation(order, undefined, undefined, language);
order.productionManagerCompensationComplete = compensation;
```

---

### 4. Load Score Must Be Pre-Calculated

**Old:** Not required  
**New:** Required for capacity meter

**Migration:**
```tsx
// Before showing offer:
const loadScore = calculateLoadScore(order);
order.cachedLoadScore = loadScore.totalScore;
order.cachedCapacityUnits = loadScore.capacityUnits;
```

---

## ✅ MIGRATION CHECKLIST

For each integration point:

- [ ] Update import: `PMAcceptanceModal` → `OfferDecisionScreen`
- [ ] Remove props: `compensationAmount`, `compensationCurrency`, `offerDeadline`, `activeOrders`
- [ ] Add `calculatePMCompensation()` call before showing offer
- [ ] Add `calculateLoadScore()` call before showing offer
- [ ] Ensure `order.pmOfferDeadline` is ISO string
- [ ] Test accept flow
- [ ] Test decline flow
- [ ] Test capacity overflow
- [ ] Test SLA timer
- [ ] Test Deep Dive
- [ ] Test mobile (375px)

---

## 🐛 COMMON MIGRATION ISSUES

### Issue 1: "Cannot read property 'baseFee' of undefined"

**Cause:** `order.productionManagerCompensationComplete` not set

**Fix:**
```tsx
const compensation = calculatePMCompensation(order, undefined, undefined, language);
order.productionManagerCompensationComplete = compensation;
```

---

### Issue 2: SLA timer shows "Invalid Date"

**Cause:** `order.pmOfferDeadline` is not valid ISO string

**Fix:**
```tsx
// Set deadline as ISO string
order.pmOfferDeadline = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
```

---

### Issue 3: Capacity meter shows 0/0

**Cause:** `order.cachedCapacityUnits` not set

**Fix:**
```tsx
const loadScore = calculateLoadScore(order);
order.cachedCapacityUnits = loadScore.capacityUnits;
```

---

### Issue 4: No risk chips appear

**Cause:** Order fields for risk detection not set

**Fix:**
```tsx
// Set risk-related fields:
order.rushDelivery = true;
order.briefQuality = 'INCOMPLETE';
order.scopeRisk = 'MEDIUM';
order.brandAssets = [];
order.locationStatus = 'TBD';
```

---

### Issue 5: Brief preview shows "Not provided"

**Cause:** `order.brief` not set

**Fix:**
```tsx
order.brief = {
  projectGoal: 'Explain product to customers',
  targetAudience: 'Small business owners',
  keyMessage: 'Save time with automation',
  description: 'Full brief text...',
  industry: 'SaaS'
};
```

---

## 📚 DEPRECATION TIMELINE

**Current (Jan 2026):**
- ✅ OfferDecisionScreen fully implemented
- ✅ PMAcceptanceModal still works (not deprecated yet)
- ✅ Both can coexist

**Feb 2026:**
- ⚠️ PMAcceptanceModal marked as deprecated
- ⚠️ Migration recommended

**Mar 2026:**
- ❌ PMAcceptanceModal removed from codebase
- ✅ All integrations must use OfferDecisionScreen

**Action:** Migrate now to avoid breaking changes!

---

## 🎯 SUMMARY

**Migration is simple:**

1. Change import: `PMAcceptanceModal` → `OfferDecisionScreen`
2. Remove 4 props: `compensationAmount`, `compensationCurrency`, `offerDeadline`, `activeOrders`
3. Add 2 calculations: `calculatePMCompensation()`, `calculateLoadScore()`
4. Test 6 scenarios: accept, decline, capacity, SLA, deep dive, mobile

**Benefits:**
- ✅ Better UX (60-90s decisions)
- ✅ More context (9 info cards)
- ✅ Risk detection (auto chips)
- ✅ Deep dive (6 tabs)
- ✅ Apple-like design
- ✅ Mobile optimized

**Time:** 15 minutes per integration point

---

**Questions? Check `/PM_OFFER_DECISION_QUICK_REFERENCE.md` for usage guide!** 🚀
