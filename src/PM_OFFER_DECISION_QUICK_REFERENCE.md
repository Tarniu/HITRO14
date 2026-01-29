# 🚀 PM OFFER DECISION - QUICK REFERENCE

Quick guide do użycia nowego PM Offer Decision Screen.

---

## 📦 IMPORT

```tsx
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
```

---

## 🎯 BASIC USAGE

```tsx
import { useState } from 'react';
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
import { Order } from './types/core';

function PMDashboard() {
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Order | null>(null);

  // PM state
  const pmId = 'pm-001';
  const pmName = 'Jan Kowalski';
  const currentUnits = 4; // Current PM capacity usage
  const maxUnits = 6;     // PM max capacity

  const handleAccept = async () => {
    // API call: POST /api/pm/offers/:offerId/accept
    await fetch(`/api/pm/offers/${selectedOffer.id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ pmId })
    });
    
    // Update local state
    // ...
    
    setShowOfferModal(false);
  };

  const handleDecline = async (reason: string, reasonText?: string) => {
    // API call: POST /api/pm/offers/:offerId/decline
    await fetch(`/api/pm/offers/${selectedOffer.id}/decline`, {
      method: 'POST',
      body: JSON.stringify({ pmId, reason, reasonText })
    });
    
    // Update local state
    // ...
    
    setShowOfferModal(false);
  };

  const handleClose = () => {
    setShowOfferModal(false);
  };

  return (
    <div>
      {/* Your dashboard content */}
      
      {showOfferModal && selectedOffer && (
        <OfferDecisionScreen
          order={selectedOffer}
          pmId={pmId}
          pmName={pmName}
          currentUnits={currentUnits}
          maxUnits={maxUnits}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
```

---

## 📋 PROPS

```tsx
type OfferDecisionScreenProps = {
  // Order data (required)
  order: Order;
  
  // PM info (required)
  pmId: string;           // PM's user ID
  pmName: string;         // PM's display name
  currentUnits: number;   // PM's current capacity (0-6)
  maxUnits: number;       // PM's max capacity (typically 6)
  
  // Callbacks (required)
  onAccept: () => void;                          // Called when PM accepts
  onDecline: (reason: string, reasonText?: string) => void; // Called when PM declines
  onClose: () => void;                           // Called when modal closes
};
```

---

## 📊 ORDER DATA REQUIREMENTS

Minimal Order fields needed:

```tsx
{
  // Identity (required)
  id: string,
  orderNumber: string,
  clientName: string,
  packageName: string,
  status: ProjectStatus,
  currentStage: ProductionStage,
  createdAt: string,
  updatedAt: string,
  
  // SLA (required for timer)
  pmOfferDeadline: string,        // ISO timestamp
  pmOfferSentAt?: string,         // ISO timestamp
  pmOfferTimezone?: string,       // e.g., "Europe/Warsaw"
  
  // Compensation (required)
  productionManagerCompensationComplete?: PMCompensationComplete,
  
  // Capacity (required)
  cachedLoadScore?: number,       // 0-100
  cachedCapacityUnits?: number,   // 1-5
  
  // Basic info (recommended)
  expectedEndDate?: string,
  totalPrice?: number,
  currency?: string,
  
  // Risk detection (optional but recommended)
  rushDelivery?: boolean,
  briefQuality?: 'COMPLETE' | 'INCOMPLETE',
  scopeRisk?: 'LOW' | 'MEDIUM' | 'HIGH',
  customScope?: boolean,
  
  // Gates (optional but recommended)
  brief?: ProjectBrief,
  brandAssets?: Array<{ type: string, url: string }>,
  locationStatus?: 'CONFIRMED' | 'PENDING' | 'TBD',
  location?: string,
  approvers?: Array<{ name: string, email: string }>,
  paymentMethod?: string,
  
  // Team (optional)
  crewRequirements?: Array<{ role: string, required?: boolean }>,
  selectedTalents?: Array<{ talentId: string, role: string }>,
  
  // Tasks (optional)
  tasks?: OrderTask[],
  
  // Other fields...
}
```

---

## 🔧 CALCULATE COMPENSATION

Before showing offer, calculate PM compensation:

```tsx
import { calculatePMCompensation } from './services/compensationCalculatorService';

const compensation = calculatePMCompensation(
  order,
  undefined, // Optional: custom base fee ranges
  undefined, // Optional: custom success fee percentages
  language   // 'pl' | 'en'
);

// Then attach to order:
order.productionManagerCompensationComplete = compensation;
```

---

## 📈 CALCULATE CAPACITY

Calculate load score & capacity units:

```tsx
import { calculateLoadScore } from './services/pmLoadScoreService';

const loadScore = calculateLoadScore(order);

// Then attach to order:
order.cachedLoadScore = loadScore.totalScore;        // 0-100
order.cachedCapacityUnits = loadScore.capacityUnits; // 1-5
```

---

## 🎨 CUSTOMIZATION

### Change max capacity:

```tsx
const maxUnits = 8; // Instead of default 6
```

### Custom decline reasons:

Edit `/components/pm/OfferDecisionScreen.tsx`:

```tsx
const DECLINE_REASONS = [
  { value: 'CUSTOM_REASON', labelPl: 'Własny powód', labelEn: 'Custom reason' },
  // ... add your reasons
];
```

### Custom risk chips:

Edit `/components/pm/RiskChipsRow.tsx`:

```tsx
// Add new risk type:
if (order.customRiskFlag) {
  risks.push({
    type: 'CUSTOM_RISK',
    label: language === 'pl' ? 'Niestandardowe ryzyko' : 'Custom risk',
    icon: CustomIcon,
    color: 'orange',
    tooltip: 'Your custom tooltip'
  });
}
```

---

## 🧪 TESTING

### Demo page:

```tsx
import PMOfferDecisionDemoPage from './pages/PMOfferDecisionDemoPage';

// Use in your app:
<PMOfferDecisionDemoPage />
```

### Mock data:

```tsx
const mockOrder: Order = {
  id: 'order-001',
  orderNumber: 'HITRO-2025-042',
  clientName: 'TechCorp',
  packageName: 'Explainer Video 1:30',
  status: 'CONFIRMED',
  currentStage: 'BRIEF',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  pmOfferDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  pmOfferTimezone: 'Europe/Warsaw',
  cachedLoadScore: 58,
  cachedCapacityUnits: 3,
  // ... other fields
};
```

---

## 🔔 NOTIFICATIONS

After backend integration, send notifications:

### Email: Offer assigned
```
To: PM
Subject: "Nowa oferta projektu: {orderNumber}"
Body: "Masz {timeLeft} na odpowiedź. Kliknij link aby zobaczyć szczegóły."
CTA: "Zobacz ofertę"
```

### Email: Offer accepted
```
To: Client + Admin
Subject: "Projekt {orderNumber} zaakceptowany przez PM"
Body: "{pmName} zaakceptował projekt. Rozpoczynamy realizację."
```

### Email: Offer declined
```
To: Admin only (NOT client)
Subject: "PM odrzucił projekt {orderNumber}"
Body: "Powód: {reason}. Notatka: {reasonText}"
CTA: "Przypisz innemu PM"
```

### Slack: SLA expiring
```
Channel: #pm-alerts
Message: "@{pmName} ⏰ Oferta {orderNumber} wygasa za 30 minut!"
```

---

## 📊 ANALYTICS

Track these metrics:

```tsx
// On offer shown
analytics.track('pm_offer_shown', {
  orderId: order.id,
  pmId: pmId,
  capacityUnits: loadScore.capacityUnits,
  riskCount: riskChips.length,
  gatesReady: gatesComplete,
  timestamp: Date.now()
});

// On accept
analytics.track('pm_offer_accepted', {
  orderId: order.id,
  pmId: pmId,
  decisionTime: Date.now() - offerShownAt, // seconds
  capacityBefore: currentUnits,
  capacityAfter: currentUnits + loadScore.capacityUnits
});

// On decline
analytics.track('pm_offer_declined', {
  orderId: order.id,
  pmId: pmId,
  decisionTime: Date.now() - offerShownAt,
  reason: declineReason,
  riskCount: riskChips.length
});

// On Deep Dive opened
analytics.track('pm_offer_deep_dive', {
  orderId: order.id,
  pmId: pmId,
  tab: activeTab
});
```

---

## 🐛 TROUBLESHOOTING

### Problem: SLA timer not updating

**Solution:** Check that `order.pmOfferDeadline` is valid ISO timestamp:
```tsx
const deadline = new Date(order.pmOfferDeadline);
if (isNaN(deadline.getTime())) {
  console.error('Invalid deadline:', order.pmOfferDeadline);
}
```

### Problem: Compensation not showing

**Solution:** Ensure `calculatePMCompensation()` was called:
```tsx
if (!order.productionManagerCompensationComplete) {
  order.productionManagerCompensationComplete = calculatePMCompensation(order, undefined, undefined, language);
}
```

### Problem: Capacity meter shows wrong values

**Solution:** Recalculate load score:
```tsx
const loadScore = calculateLoadScore(order);
order.cachedLoadScore = loadScore.totalScore;
order.cachedCapacityUnits = loadScore.capacityUnits;
```

### Problem: Risk chips not appearing

**Solution:** Check Order fields:
```tsx
console.log('Rush:', order.rushDelivery);
console.log('Brief Quality:', order.briefQuality);
console.log('Brand Assets:', order.brandAssets?.length);
console.log('Location Status:', order.locationStatus);
```

### Problem: Accept button disabled

**Solution:** Check capacity overflow:
```tsx
const afterAcceptance = currentUnits + loadScore.capacityUnits;
if (afterAcceptance > maxUnits) {
  // Button will be disabled
  // Show override request CTA
}
```

---

## 🔗 RELATED COMPONENTS

**Reused:**
- `CompensationBreakdown` → Shows PM compensation (base + success fees)
- `CapacityMeter` → Shows capacity usage (current + after)
- `PMAcceptanceModal` → Logic for accept/decline (deprecated, replaced by OfferDecisionScreen)

**New:**
- `SLADecisionTimer` → Real-time countdown
- `ProjectIdentityHeader` → Client + project info
- `RiskChipsRow` → Risk flags
- `ScopeQuickView` → Scope summary
- `GatesMissingInputs` → 5-item checklist
- `TeamCoordinationPreview` → Team needs
- `BriefPreview` → 3-line brief summary

---

## 📚 DOCUMENTATION

**Full docs:**
- `/PM_OFFER_DECISION_IMPLEMENTATION_COMPLETE.md` → Complete implementation guide
- `/PM_OFFER_DECISION_QUICK_REFERENCE.md` → This file

**Related docs:**
- `/PM_CAPACITY_COMPLETE_IMPLEMENTATION.md` → Capacity system
- `/PM_COMPENSATION_IMPLEMENTATION_COMPLETE.md` → Compensation system

---

## ✅ CHECKLIST

Before deploying:

- [ ] `calculatePMCompensation()` called for all offers
- [ ] `calculateLoadScore()` called for all offers
- [ ] `pmOfferDeadline` set (valid ISO timestamp)
- [ ] `currentUnits` tracked for PM (from active projects)
- [ ] `maxUnits` configured per PM (default: 6)
- [ ] Accept/Decline API endpoints ready
- [ ] Email notifications configured
- [ ] Analytics tracking added
- [ ] Mobile tested (375px width)
- [ ] Desktop tested (1440px width)
- [ ] Edge cases handled (expired, over capacity, missing info)

---

**Ready to ship!** 🚀
