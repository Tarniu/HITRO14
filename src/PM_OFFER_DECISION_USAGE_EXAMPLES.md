# 💡 PM OFFER DECISION - USAGE EXAMPLES

Praktyczne przykłady użycia PM Offer Decision Screen w różnych scenariuszach.

---

## 📚 TABLE OF CONTENTS

1. [Basic Usage](#basic-usage)
2. [Integration with TalentDashboard](#integration-with-talentdashboard)
3. [Integration with AdminDashboard](#integration-with-admindashboard)
4. [Automatic PM Assignment](#automatic-pm-assignment)
5. [Manual PM Assignment](#manual-pm-assignment)
6. [Capacity Override Flow](#capacity-override-flow)
7. [SLA Monitoring & Auto-Reassign](#sla-monitoring--auto-reassign)
8. [Email Notifications](#email-notifications)
9. [Analytics Tracking](#analytics-tracking)
10. [Custom Risk Rules](#custom-risk-rules)

---

## 1. BASIC USAGE

### Simple Implementation:

```tsx
import { useState } from 'react';
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
import { calculatePMCompensation } from './services/compensationCalculatorService';
import { calculateLoadScore } from './services/pmLoadScoreService';
import { Order } from './types/core';

function MyComponent() {
  const [showOffer, setShowOffer] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const prepareAndShowOffer = (rawOrder: Order) => {
    // 1. Calculate compensation
    const compensation = calculatePMCompensation(rawOrder, undefined, undefined, 'pl');
    rawOrder.productionManagerCompensationComplete = compensation;
    
    // 2. Calculate capacity
    const loadScore = calculateLoadScore(rawOrder);
    rawOrder.cachedLoadScore = loadScore.totalScore;
    rawOrder.cachedCapacityUnits = loadScore.capacityUnits;
    
    // 3. Show modal
    setOrder(rawOrder);
    setShowOffer(true);
  };

  const handleAccept = async () => {
    // API call
    await fetch(`/api/pm/offers/${order.id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ pmId: 'pm-001' })
    });
    
    setShowOffer(false);
  };

  const handleDecline = async (reason: string, reasonText?: string) => {
    // API call
    await fetch(`/api/pm/offers/${order.id}/decline`, {
      method: 'POST',
      body: JSON.stringify({ pmId: 'pm-001', reason, reasonText })
    });
    
    setShowOffer(false);
  };

  return (
    <>
      <button onClick={() => prepareAndShowOffer(myOrder)}>
        Show Offer
      </button>

      {showOffer && order && (
        <OfferDecisionScreen
          order={order}
          pmId="pm-001"
          pmName="Jan Kowalski"
          currentUnits={4}
          maxUnits={6}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={() => setShowOffer(false)}
        />
      )}
    </>
  );
}
```

---

## 2. INTEGRATION WITH TALENTDASHBOARD

### PM sees new offer notification:

```tsx
// In TalentDashboard.tsx
import { useState, useEffect } from 'react';
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';
import { calculatePMCompensation } from './services/compensationCalculatorService';
import { calculateLoadScore } from './services/pmLoadScoreService';
import { toast } from 'sonner';

function TalentDashboard({ user }: { user: ExtendedUserProfile }) {
  const [pendingOffers, setPendingOffers] = useState<Order[]>([]);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Order | null>(null);
  
  // Fetch pending offers (PM role only)
  useEffect(() => {
    if (user.talentProfile?.canBeProductionManager) {
      fetchPendingOffers();
    }
  }, [user]);

  const fetchPendingOffers = async () => {
    const response = await fetch(`/api/pm/offers?pmId=${user.id}&status=PENDING`);
    const offers = await response.json();
    
    // Prepare each offer
    const preparedOffers = offers.map((order: Order) => {
      const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
      order.productionManagerCompensationComplete = compensation;
      
      const loadScore = calculateLoadScore(order);
      order.cachedLoadScore = loadScore.totalScore;
      order.cachedCapacityUnits = loadScore.capacityUnits;
      
      return order;
    });
    
    setPendingOffers(preparedOffers);
    
    // Show toast if new offers
    if (preparedOffers.length > 0) {
      toast.info(`Masz ${preparedOffers.length} nowych ofert do rozpatrzenia!`);
    }
  };

  const openOffer = (offer: Order) => {
    setSelectedOffer(offer);
    setShowOfferModal(true);
  };

  const handleAccept = async () => {
    if (!selectedOffer) return;
    
    try {
      await fetch(`/api/pm/offers/${selectedOffer.id}/accept`, {
        method: 'POST',
        body: JSON.stringify({ pmId: user.id })
      });
      
      toast.success('Projekt zaakceptowany!');
      fetchPendingOffers(); // Refresh
      setShowOfferModal(false);
    } catch (error) {
      toast.error('Błąd akceptacji');
    }
  };

  const handleDecline = async (reason: string, reasonText?: string) => {
    if (!selectedOffer) return;
    
    try {
      await fetch(`/api/pm/offers/${selectedOffer.id}/decline`, {
        method: 'POST',
        body: JSON.stringify({ 
          pmId: user.id, 
          reason, 
          reasonText 
        })
      });
      
      toast.success('Projekt odrzucony');
      fetchPendingOffers(); // Refresh
      setShowOfferModal(false);
    } catch (error) {
      toast.error('Błąd odrzucenia');
    }
  };

  // Calculate current PM capacity
  const currentUnits = user.talentProfile?.pmCurrentCapacityUnits || 0;
  const maxUnits = user.talentProfile?.pmMaxCapacityUnits || 6;

  return (
    <div>
      {/* Dashboard header */}
      
      {/* Pending Offers Widget */}
      {pendingOffers.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-purple-900 mb-4">
            🔔 Nowe oferty ({pendingOffers.length})
          </h2>
          
          <div className="space-y-3">
            {pendingOffers.map((offer) => (
              <div key={offer.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">{offer.packageName}</div>
                  <div className="text-sm text-gray-600">
                    {offer.clientName} • {offer.cachedCapacityUnits} units
                  </div>
                  <div className="text-xs text-gray-500">
                    SLA: {new Date(offer.pmOfferDeadline).toLocaleString('pl-PL')}
                  </div>
                </div>
                
                <button
                  onClick={() => openOffer(offer)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Zobacz ofertę
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Rest of dashboard */}
      
      {/* Offer Modal */}
      {showOfferModal && selectedOffer && (
        <OfferDecisionScreen
          order={selectedOffer}
          pmId={user.id}
          pmName={user.name}
          currentUnits={currentUnits}
          maxUnits={maxUnits}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={() => setShowOfferModal(false)}
        />
      )}
    </div>
  );
}
```

---

## 3. INTEGRATION WITH ADMINDASHBOARD

### Admin manually assigns PM to project:

```tsx
// In AdminDashboard.tsx
import { useState } from 'react';
import { OfferDecisionScreen } from './components/pm/OfferDecisionScreen';

function AdminDashboard() {
  const [showPMOfferModal, setShowPMOfferModal] = useState(false);
  const [assignmentOrder, setAssignmentOrder] = useState<Order | null>(null);
  const [assignmentPM, setAssignmentPM] = useState<{ 
    id: string; 
    name: string; 
    currentUnits: number;
    maxUnits: number;
  } | null>(null);

  const manuallyAssignPM = async (order: Order, pm: typeof assignmentPM) => {
    // Prepare order
    const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
    order.productionManagerCompensationComplete = compensation;
    
    const loadScore = calculateLoadScore(order);
    order.cachedLoadScore = loadScore.totalScore;
    order.cachedCapacityUnits = loadScore.capacityUnits;
    
    // Set SLA deadline
    order.pmOfferDeadline = calculateSLADeadline().toISOString();
    order.pmOfferSentAt = new Date().toISOString();
    order.pmOfferTimezone = 'Europe/Warsaw';
    
    // Show modal
    setAssignmentOrder(order);
    setAssignmentPM(pm);
    setShowPMOfferModal(true);
    
    // Send notification to PM
    await sendPMOfferNotification(pm.id, order.id);
  };

  const handlePMAccept = async () => {
    if (!assignmentOrder || !assignmentPM) return;
    
    // Update order
    await fetch(`/api/orders/${assignmentOrder.id}/assign-pm`, {
      method: 'POST',
      body: JSON.stringify({
        pmId: assignmentPM.id,
        status: 'ACCEPTED'
      })
    });
    
    toast.success(`PM ${assignmentPM.name} zaakceptował projekt!`);
    setShowPMOfferModal(false);
  };

  const handlePMDecline = async (reason: string, reasonText?: string) => {
    if (!assignmentOrder || !assignmentPM) return;
    
    // Log decline reason
    await fetch(`/api/orders/${assignmentOrder.id}/pm-decline`, {
      method: 'POST',
      body: JSON.stringify({
        pmId: assignmentPM.id,
        reason,
        reasonText,
        timestamp: new Date().toISOString()
      })
    });
    
    toast.warning(`PM ${assignmentPM.name} odrzucił projekt. Powód: ${reason}`);
    setShowPMOfferModal(false);
    
    // Auto-trigger reassignment
    autoReassignPM(assignmentOrder);
  };

  return (
    <div>
      {/* Admin dashboard content */}
      
      {/* PM Assignment Modal */}
      {showPMOfferModal && assignmentOrder && assignmentPM && (
        <OfferDecisionScreen
          order={assignmentOrder}
          pmId={assignmentPM.id}
          pmName={assignmentPM.name}
          currentUnits={assignmentPM.currentUnits}
          maxUnits={assignmentPM.maxUnits}
          onAccept={handlePMAccept}
          onDecline={handlePMDecline}
          onClose={() => setShowPMOfferModal(false)}
        />
      )}
    </div>
  );
}
```

---

## 4. AUTOMATIC PM ASSIGNMENT

### Auto-assign best-fit PM when order is created:

```tsx
// In services/pmAutoAssignService.ts
import { calculateLoadScore } from './pmLoadScoreService';
import { calculatePMCompensation } from './compensationCalculatorService';

export async function autoAssignPMToOrder(order: Order): Promise<void> {
  // 1. Calculate order requirements
  const loadScore = calculateLoadScore(order);
  order.cachedLoadScore = loadScore.totalScore;
  order.cachedCapacityUnits = loadScore.capacityUnits;
  
  // 2. Find best-fit PM
  const pm = await findBestPM({
    requiredUnits: loadScore.capacityUnits,
    skills: order.crewRequirements?.map(c => c.role) || [],
    rushDelivery: order.rushDelivery || false
  });
  
  if (!pm) {
    // No PM available - escalate to admin
    await escalateToAdmin(order, 'NO_PM_AVAILABLE');
    return;
  }
  
  // 3. Calculate compensation
  const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
  order.productionManagerCompensationComplete = compensation;
  
  // 4. Set SLA deadline
  const slaDeadline = calculateSLADeadline();
  order.pmOfferDeadline = slaDeadline.toISOString();
  order.pmOfferSentAt = new Date().toISOString();
  order.pmOfferTimezone = pm.timezone || 'Europe/Warsaw';
  
  // 5. Update order status
  order.productionManagerAssignmentStatus = 'PENDING_PM_ACCEPTANCE';
  order.productionManagerId = pm.id;
  order.productionManagerName = pm.name;
  
  await updateOrder(order);
  
  // 6. Send notification to PM
  await sendPMOfferEmail(pm.id, order.id);
  await sendPMOfferSlack(pm.id, order.id);
  
  // 7. Schedule SLA expiry check
  scheduleJob({
    jobId: `sla-check-${order.id}`,
    runAt: slaDeadline,
    action: 'CHECK_PM_OFFER_SLA',
    params: { orderId: order.id, pmId: pm.id }
  });
}

async function findBestPM(criteria: {
  requiredUnits: number;
  skills: string[];
  rushDelivery: boolean;
}): Promise<{ id: string; name: string; timezone: string } | null> {
  // Fetch all eligible PMs
  const pms = await fetch('/api/pms?eligible=true').then(r => r.json());
  
  // Filter by capacity
  const availablePMs = pms.filter((pm: any) => {
    const currentUnits = pm.currentCapacityUnits || 0;
    const maxUnits = pm.maxCapacityUnits || 6;
    return (currentUnits + criteria.requiredUnits) <= maxUnits;
  });
  
  if (availablePMs.length === 0) return null;
  
  // Score each PM
  const scored = availablePMs.map((pm: any) => {
    let score = 0;
    
    // Skill match (30%)
    const matchingSkills = pm.skills?.filter((s: string) => 
      criteria.skills.includes(s)
    ).length || 0;
    score += (matchingSkills / Math.max(criteria.skills.length, 1)) * 30;
    
    // Capacity headroom (40%)
    const headroom = (pm.maxCapacityUnits - pm.currentCapacityUnits - criteria.requiredUnits);
    score += (headroom / pm.maxCapacityUnits) * 40;
    
    // Performance (20%)
    score += (pm.performanceScore || 80) / 100 * 20;
    
    // Rush preference (10%)
    if (criteria.rushDelivery && pm.preferences?.acceptsRush) {
      score += 10;
    }
    
    return { pm, score };
  });
  
  // Sort by score (descending)
  scored.sort((a, b) => b.score - a.score);
  
  return scored[0].pm;
}
```

---

## 5. MANUAL PM ASSIGNMENT

### Admin picks specific PM for project:

```tsx
// In components/admin/ManualPMAssignment.tsx
function ManualPMAssignment({ order }: { order: Order }) {
  const [selectedPM, setSelectedPM] = useState<string | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [availablePMs, setAvailablePMs] = useState<any[]>([]);
  
  useEffect(() => {
    fetchAvailablePMs();
  }, [order]);
  
  const fetchAvailablePMs = async () => {
    const loadScore = calculateLoadScore(order);
    
    const response = await fetch(`/api/pms?capacity_available=${loadScore.capacityUnits}`);
    const pms = await response.json();
    
    setAvailablePMs(pms);
  };
  
  const assignPM = async (pmId: string) => {
    const pm = availablePMs.find(p => p.id === pmId);
    
    // Prepare order
    const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
    order.productionManagerCompensationComplete = compensation;
    
    const loadScore = calculateLoadScore(order);
    order.cachedLoadScore = loadScore.totalScore;
    order.cachedCapacityUnits = loadScore.capacityUnits;
    
    // Set SLA
    order.pmOfferDeadline = calculateSLADeadline().toISOString();
    order.pmOfferSentAt = new Date().toISOString();
    
    // Update order
    await fetch(`/api/orders/${order.id}/assign-pm`, {
      method: 'POST',
      body: JSON.stringify({ pmId: pm.id })
    });
    
    toast.success(`Wysłano ofertę do ${pm.name}`);
    setShowOfferModal(false);
  };
  
  return (
    <div>
      <h3>Wybierz PM:</h3>
      
      <div className="space-y-2">
        {availablePMs.map(pm => (
          <div key={pm.id} className="border p-4 rounded flex items-center justify-between">
            <div>
              <div className="font-medium">{pm.name}</div>
              <div className="text-sm text-gray-600">
                Capacity: {pm.currentCapacityUnits}/{pm.maxCapacityUnits} units
              </div>
              <div className="text-sm text-gray-600">
                Performance: {pm.performanceScore}/100
              </div>
            </div>
            
            <button
              onClick={() => assignPM(pm.id)}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Przypisz
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 6. CAPACITY OVERRIDE FLOW

### PM requests override when over capacity:

```tsx
// In components/pm/CapacityOverrideRequest.tsx
function CapacityOverrideRequest({ 
  order, 
  pmId, 
  currentUnits, 
  maxUnits 
}: {
  order: Order;
  pmId: string;
  currentUnits: number;
  maxUnits: number;
}) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const requestOverride = async () => {
    setSubmitting(true);
    
    try {
      await fetch(`/api/pm/capacity-override`, {
        method: 'POST',
        body: JSON.stringify({
          pmId,
          orderId: order.id,
          currentUnits,
          maxUnits,
          requiredUnits: order.cachedCapacityUnits,
          afterAcceptance: currentUnits + order.cachedCapacityUnits!,
          reason,
          timestamp: new Date().toISOString()
        })
      });
      
      toast.success('Prośba o override wysłana do admina');
      
      // Send notification to admin
      await sendAdminNotification({
        type: 'CAPACITY_OVERRIDE_REQUEST',
        pmId,
        pmName: 'PM Name',
        orderId: order.id,
        orderName: order.packageName,
        reason
      });
      
    } catch (error) {
      toast.error('Błąd wysyłania prośby');
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
      <h3 className="font-bold text-orange-900 mb-4">
        Prośba o override capacity
      </h3>
      
      <div className="mb-4 text-sm text-orange-800">
        <div>Twoje obciążenie: {currentUnits}/{maxUnits} units</div>
        <div>Ten projekt: +{order.cachedCapacityUnits} units</div>
        <div className="font-semibold">
          Po akceptacji: {currentUnits + order.cachedCapacityUnits!}/{maxUnits} units
          (przekroczenie o {(currentUnits + order.cachedCapacityUnits!) - maxUnits})
        </div>
      </div>
      
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Dlaczego chcesz zaakceptować ten projekt pomimo przekroczenia limitu?"
        rows={4}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
      />
      
      <button
        onClick={requestOverride}
        disabled={!reason.trim() || submitting}
        className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
      >
        {submitting ? 'Wysyłanie...' : 'Wyślij prośbę do admina'}
      </button>
    </div>
  );
}

// Admin approves override:
async function approveCapacityOverride(overrideId: string) {
  await fetch(`/api/pm/capacity-override/${overrideId}/approve`, {
    method: 'POST'
  });
  
  // Update PM's max capacity temporarily
  await fetch(`/api/pms/${pmId}/update-capacity`, {
    method: 'POST',
    body: JSON.stringify({
      maxUnits: newMaxUnits, // e.g., 8 instead of 6
      temporaryUntil: calculateExpiryDate(order) // Reset after project ends
    })
  });
  
  toast.success('Override zatwierdzony - PM może teraz zaakceptować projekt');
}
```

---

## 7. SLA MONITORING & AUTO-REASSIGN

### Background job checks SLA expiry:

```tsx
// In services/slaCronJob.ts
export async function checkPMOfferSLAs() {
  const now = new Date();
  
  // Find offers with expired SLA
  const expiredOffers = await fetch(`/api/pm/offers?sla_status=EXPIRED`).then(r => r.json());
  
  for (const order of expiredOffers) {
    console.log(`SLA expired for order ${order.orderNumber}, PM ${order.productionManagerId}`);
    
    // Log expiry
    await logPMAssignmentEvent(order.id, {
      type: 'SLA_EXPIRED',
      pmId: order.productionManagerId,
      timestamp: now.toISOString()
    });
    
    // Auto-reassign to next PM
    await autoReassignPM(order);
  }
}

async function autoReassignPM(order: Order) {
  // Find next best PM (excluding previous PM)
  const excludePMs = order.pmAssignmentHistory?.map(h => h.pmId) || [];
  
  const nextPM = await findBestPM({
    requiredUnits: order.cachedCapacityUnits!,
    skills: order.crewRequirements?.map(c => c.role) || [],
    rushDelivery: order.rushDelivery || false,
    exclude: excludePMs
  });
  
  if (!nextPM) {
    // No more PMs available - escalate to admin
    await escalateToAdmin(order, 'NO_PM_AVAILABLE_AFTER_REASSIGN');
    return;
  }
  
  // Prepare new offer
  const compensation = calculatePMCompensation(order, undefined, undefined, 'pl');
  order.productionManagerCompensationComplete = compensation;
  
  // Set new SLA
  const newDeadline = calculateSLADeadline();
  order.pmOfferDeadline = newDeadline.toISOString();
  order.pmOfferSentAt = new Date().toISOString();
  order.productionManagerId = nextPM.id;
  order.productionManagerName = nextPM.name;
  
  await updateOrder(order);
  
  // Notify new PM
  await sendPMOfferEmail(nextPM.id, order.id);
  
  // Notify admin
  await sendAdminNotification({
    type: 'PM_AUTO_REASSIGNED',
    orderId: order.id,
    previousPM: order.pmAssignmentHistory?.[order.pmAssignmentHistory.length - 1]?.pmId,
    newPM: nextPM.id,
    reason: 'SLA_EXPIRED'
  });
}
```

---

## 8. EMAIL NOTIFICATIONS

### Send email when offer assigned:

```tsx
// In services/emailService.ts
export async function sendPMOfferEmail(pmId: string, orderId: string) {
  const pm = await fetchPM(pmId);
  const order = await fetchOrder(orderId);
  
  // Calculate time left
  const deadline = new Date(order.pmOfferDeadline);
  const now = new Date();
  const hoursLeft = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60));
  
  const emailData = {
    to: pm.email,
    subject: `🔔 Nowa oferta projektu: ${order.orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #7c3aed;">Nowa oferta projektu</h1>
        
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h2 style="margin-top: 0;">${order.packageName}</h2>
          <p><strong>Klient:</strong> ${order.clientName}</p>
          <p><strong>Wynagrodzenie:</strong> ${order.productionManagerCompensationComplete.projectedMin.toLocaleString()} - ${order.productionManagerCompensationComplete.projectedMax.toLocaleString()} PLN</p>
          <p><strong>Obciążenie:</strong> +${order.cachedCapacityUnits} units</p>
          <p><strong>Deadline:</strong> ${new Date(order.expectedEndDate).toLocaleDateString('pl-PL')}</p>
        </div>
        
        <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="margin: 0;"><strong>⏰ Masz ${hoursLeft}h na odpowiedź</strong></p>
          <p style="margin: 5px 0 0 0; font-size: 14px; color: #92400e;">
            SLA deadline: ${deadline.toLocaleString('pl-PL')}
          </p>
        </div>
        
        <a href="${process.env.APP_URL}/pm/offers/${order.id}" 
           style="display: inline-block; background: #7c3aed; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          Zobacz ofertę i podejmij decyzję
        </a>
        
        <p style="margin-top: 30px; font-size: 12px; color: #6b7280;">
          Jeśli nie odpowiesz do deadline, projekt zostanie automatycznie przypisany innemu PM.
        </p>
      </div>
    `
  };
  
  await sendEmail(emailData);
}

// Offer accepted:
export async function sendPMOfferAcceptedEmail(orderId: string) {
  const order = await fetchOrder(orderId);
  
  // Email to client
  await sendEmail({
    to: order.clientEmail,
    subject: `✅ Projekt ${order.orderNumber} zaakceptowany`,
    html: `
      <h1>Świetna wiadomość!</h1>
      <p>${order.productionManagerName} zaakceptował Twój projekt.</p>
      <p>Rozpoczynamy pracę!</p>
    `
  });
  
  // Email to admin
  await sendEmail({
    to: 'admin@hitro.pl',
    subject: `PM zaakceptował projekt ${order.orderNumber}`,
    html: `PM ${order.productionManagerName} zaakceptował projekt ${order.orderNumber}.`
  });
}

// Offer declined:
export async function sendPMOfferDeclinedEmail(orderId: string, reason: string, reasonText?: string) {
  const order = await fetchOrder(orderId);
  
  // Email to admin ONLY (not client)
  await sendEmail({
    to: 'admin@hitro.pl',
    subject: `❌ PM odrzucił projekt ${order.orderNumber}`,
    html: `
      <h1>PM odrzucił projekt</h1>
      <p><strong>PM:</strong> ${order.productionManagerName}</p>
      <p><strong>Projekt:</strong> ${order.orderNumber} (${order.packageName})</p>
      <p><strong>Powód:</strong> ${reason}</p>
      ${reasonText ? `<p><strong>Notatka:</strong> ${reasonText}</p>` : ''}
      <p>Automatycznie przypisujemy projekt innemu PM...</p>
    `
  });
}
```

---

## 9. ANALYTICS TRACKING

### Track PM decision metrics:

```tsx
// In services/analyticsService.ts
export function trackPMOfferEvent(event: string, data: any) {
  // Send to analytics platform (e.g., Mixpanel, Amplitude)
  analytics.track(event, {
    ...data,
    timestamp: Date.now(),
    userAgent: navigator.userAgent,
    viewport: `${window.innerWidth}x${window.innerHeight}`
  });
}

// When offer shown:
trackPMOfferEvent('pm_offer_shown', {
  orderId: order.id,
  orderNumber: order.orderNumber,
  pmId: pmId,
  pmName: pmName,
  capacityUnits: order.cachedCapacityUnits,
  currentUnits: currentUnits,
  maxUnits: maxUnits,
  afterUnits: currentUnits + order.cachedCapacityUnits,
  isOverCapacity: (currentUnits + order.cachedCapacityUnits) > maxUnits,
  riskCount: riskChips.length,
  gatesReady: completeGatesCount,
  totalGates: 5,
  rushDelivery: order.rushDelivery,
  compensation: {
    min: order.productionManagerCompensationComplete.projectedMin,
    max: order.productionManagerCompensationComplete.projectedMax,
    currency: order.productionManagerCompensationComplete.baseFee.currency
  }
});

// When PM accepts:
trackPMOfferEvent('pm_offer_accepted', {
  orderId: order.id,
  pmId: pmId,
  decisionTimeSeconds: Math.floor((Date.now() - offerShownAt) / 1000),
  viewedDeepDive: deepDiveOpened,
  capacityAfter: currentUnits + order.cachedCapacityUnits
});

// When PM declines:
trackPMOfferEvent('pm_offer_declined', {
  orderId: order.id,
  pmId: pmId,
  decisionTimeSeconds: Math.floor((Date.now() - offerShownAt) / 1000),
  reason: declineReason,
  hasCustomNote: !!declineReasonText,
  riskCount: riskChips.length,
  viewedDeepDive: deepDiveOpened
});

// When PM opens Deep Dive:
trackPMOfferEvent('pm_offer_deep_dive_opened', {
  orderId: order.id,
  pmId: pmId,
  timeBeforeOpenSeconds: Math.floor((Date.now() - offerShownAt) / 1000)
});

// When PM switches tabs in Deep Dive:
trackPMOfferEvent('pm_offer_deep_dive_tab', {
  orderId: order.id,
  pmId: pmId,
  tab: activeTab,
  timeOnPreviousTab: tabStartTime ? Date.now() - tabStartTime : null
});

// Dashboard to track:
/*
Metrics to monitor:
- Avg decision time (target: <2 min)
- Acceptance rate (target: >70%)
- Deep Dive usage (% of offers)
- Most common decline reasons
- Over-capacity decline rate
- SLA expiry rate (target: <5%)
- Time-to-decision by risk count
- Time-to-decision by gates ready
*/
```

---

## 10. CUSTOM RISK RULES

### Add custom risk detection:

```tsx
// In components/pm/CustomRiskChipsRow.tsx
import { RiskChipsRow } from './RiskChipsRow';

export function CustomRiskChipsRow({ 
  order, 
  language 
}: { 
  order: Order; 
  language: 'pl' | 'en' 
}) {
  // Add custom risk logic
  const customRisks: RiskChip[] = [];
  
  // Example: High-value client (>50k PLN) = extra care needed
  if (order.totalPrice && order.totalPrice > 50000) {
    customRisks.push({
      type: 'HIGH_VALUE_CLIENT',
      label: language === 'pl' ? 'Wysoka wartość' : 'High value',
      icon: DollarSign,
      color: 'orange',
      tooltip: language === 'pl' 
        ? 'Klient premium - wymagana szczególna dbałość o jakość'
        : 'Premium client - extra care required'
    });
  }
  
  // Example: First-time client = higher risk
  if (order.isFirstProject) {
    customRisks.push({
      type: 'FIRST_TIME_CLIENT',
      label: language === 'pl' ? 'Nowy klient' : 'New client',
      icon: UserPlus,
      color: 'gray',
      tooltip: language === 'pl'
        ? 'Pierwszy projekt z tym klientem - ustal oczekiwania wcześnie'
        : 'First project with this client - set expectations early'
    });
  }
  
  // Example: Complex legal requirements
  if (order.distributionChannels?.includes('TV') || order.distributionChannels?.includes('Cinema')) {
    customRisks.push({
      type: 'COMPLEX_LEGAL',
      label: language === 'pl' ? 'Złożone licensing' : 'Complex licensing',
      icon: Scale,
      color: 'red',
      tooltip: language === 'pl'
        ? 'Dystrybucja TV/Kino wymaga zaawansowanego licensingu'
        : 'TV/Cinema distribution requires advanced licensing'
    });
  }
  
  // Example: Tight margin (low profit)
  const estimatedCost = calculateProjectCost(order);
  const profit = order.totalPrice! - estimatedCost;
  const margin = (profit / order.totalPrice!) * 100;
  
  if (margin < 20) {
    customRisks.push({
      type: 'LOW_MARGIN',
      label: language === 'pl' ? 'Niska marża' : 'Low margin',
      icon: TrendingDown,
      color: 'orange',
      tooltip: language === 'pl'
        ? `Marża ${margin.toFixed(0)}% - uważaj na przekroczenia budżetu`
        : `${margin.toFixed(0)}% margin - watch for budget overruns`
    });
  }
  
  // Merge with default risks
  return <RiskChipsRow order={order} language={language} customRisks={customRisks} />;
}
```

---

## 🎓 BEST PRACTICES

1. **Always calculate before showing:**
   - Call `calculatePMCompensation()` first
   - Call `calculateLoadScore()` first
   - Set `pmOfferDeadline` as ISO string

2. **Handle capacity overflow gracefully:**
   - Show clear warning message
   - Provide override request flow
   - Never allow silent overload

3. **Track all events:**
   - Offer shown
   - Accepted/Declined
   - Deep Dive opened
   - Tab switches
   - Helps optimize UX

4. **Send timely notifications:**
   - Instant: Offer assigned
   - 30min before SLA: Reminder
   - On SLA expiry: Auto-reassign
   - After accept/decline: Confirmations

5. **Monitor SLA compliance:**
   - Target: <5% expiry rate
   - If high: adjust SLA rules or PM availability

6. **Provide escape hatches:**
   - Admin override (capacity)
   - Admin escalation (unclear scope)
   - Decline with reason (always allowed)

---

**More questions? Check `/PM_OFFER_DECISION_QUICK_REFERENCE.md`!** 🚀
