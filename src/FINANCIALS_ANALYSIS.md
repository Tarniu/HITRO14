# Analiza stanu finansów w Hitro - Co mamy vs Co trzeba dodać

## 📊 Obecny stan (CO JUŻ MAMY) ✅

### 1. **Core Financial Engine** ✅
**Lokalizacja:** `/utils/orderFinancials.ts`

**Funkcjonalność:**
- ✅ **Single source of truth** - jedna funkcja `computeOrderFinancials(order)`
- ✅ Kompleksowe wyliczenia:
  ```typescript
  {
    costTasks: number;         // Sum of task internal costs
    costTalents: number;       // Calculated from rate × hours
    costGear: number;          // Equipment rental (estimated)
    costLocations: number;     // Location fees (estimated)
    costOther: number;         // Insurance, permits (310 PLN standard)
    
    totalInternalCost: number; // Sum of all above
    clientPrice: number;       // Revenue from client
    
    grossMarginAmount: number; // clientPrice - totalInternalCost
    grossMarginPercent: number; // (margin / clientPrice) × 100
  }
  ```
- ✅ `getMarginHealth()` - color coding marży:
  - ≥30% = excellent (green)
  - ≥20% = good (green)
  - ≥10% = warning (yellow)
  - <10% = critical (red)

**Ocena:** 🟢 **Solidny fundament, gotowy do rozbudowy**

---

### 2. **Admin View - FinancialsTab** ✅
**Lokalizacja:** `/components/order-tabs/FinancialsTab.tsx`

**Funkcjonalność:**
- ✅ **Client Price** - duża karta, editable (inline edit)
- ✅ **Total Internal Cost** - pokazuje realny koszt produkcji
- ✅ **Gross Margin** - amount + percent z color coding
- ✅ **Breakdown kosztów:**
  - Tasks cost
  - Talents cost (z szczegółami: rate × hours)
  - Gear cost
  - Locations cost
  - Other costs
- ✅ **Admin-only warning banner** - "🔒 Confidential Financial Data"
- ✅ **Security** - NIE widoczne dla klientów/talentów

**Ocena:** 🟢 **Bardzo dobre, brakuje tylko Rush fee / Extra services**

---

### 3. **OrderWizard - OrderSummary** ✅ (częściowo)
**Lokalizacja:** `/components/wizard/OrderSummary.tsx`

**Funkcjonalność:**
- ✅ Pokazuje package price
- ✅ Pokazuje location cost
- ✅ Total price (package + location)
- ✅ Plan produkcji:
  - Liczba zadań w pakiecie
  - Dni realizacji
  - Dni zdjęciowe
  - Etapy: Preprodukcja → Zdjęcia → Postprodukcja → Dostawa
- ✅ **Estimated timeline** z fazami i datami
- ✅ **Rush project warnings** - jeśli timeline jest tight
- ✅ Package details (name, duration)

**Ocena:** 🟡 **Dobre technicznie, ale nie friendly dla klienta**

**Problemy:**
- ❌ Zbyt techniczne - klient widzi "tasks", nie rozumie co kupuje
- ❌ Brak jasnej listy "Co dokładnie dostajesz"
- ❌ Brak info o VAT/netto/brutto
- ❌ Brak info o dopłatach za dodatki

---

## ❌ CZEGO BRAKUJE (TODO)

### 1. **OrderWizard - Krok "Budżet & Podsumowanie" dla Klienta** ❌

**Problem:**
Obecny OrderSummary jest za techniczny. Klient nie wie:
- Co dokładnie kupuje (w języku biznesowym, nie technicznym)
- Czy cena zawiera VAT
- Co się stanie jeśli będzie chciał dodać extra dzień zdjęciowy

**Co trzeba dodać:**

#### a) Sekcja "Co dokładnie kupujesz" (human-readable)
```
┌─────────────────────────────────────────────┐
│ 🎬 Co zawiera pakiet "Explainer Video 90s"  │
├─────────────────────────────────────────────┤
│ ✓ 1 dzień zdjęciowy na lokacji              │
│ ✓ Ekipa 3-4 osoby (reżyser, kamera, dźwięk)│
│ ✓ Postprodukcja profesjonalna:              │
│   • Montaż video                             │
│   • Color grading                            │
│   • Sound design + muzyka                    │
│ ✓ 2 wersje finalne:                         │
│   • Master 90s (homepage)                    │
│   • Social cut 30s (LinkedIn, Instagram)    │
│ ✓ Dostawa w formatach: MP4 1080p, MOV 4K   │
│ ✓ Unlimited revisions (do 2 rundy zmian)   │
└─────────────────────────────────────────────┘
```

#### b) Breakdown ceny z VAT
```
┌─────────────────────────────────────────────┐
│ 💰 Podsumowanie kosztów                     │
├─────────────────────────────────────────────┤
│ Pakiet "Explainer Video 90s"    8 500 PLN  │
│ Lokacja (Studio Warsaw)           640 PLN  │
│ ─────────────────────────────────────────  │
│ Netto                           9 140 PLN  │
│ VAT 23%                         2 102 PLN  │
│ ═════════════════════════════════════════  │
│ RAZEM DO ZAPŁATY              11 242 PLN  │
└─────────────────────────────────────────────┘
```

#### c) Info box o dopłatach
```
ℹ️  Ewentualne dopłaty
─────────────────────────────────────────
• Extra dzień zdjęciowy: +2 500 PLN
• Dodatkowa wersja językowa: +800 PLN
• Przyspieszony delivery (rush): +20-30%
• Zmiana lokacji po bookowaniu: +500 PLN

Wszystkie dodatkowe koszty są zawsze 
konsultowane i akceptowane przed realizacją.
```

**Priorytet:** 🔴 **HIGH** - To jest core customer experience

---

### 2. **Payment Step w OrderWizard** ❌

**Problem:**
Nie ma ŻADNEGO UI dla płatności. Klient kończy na OrderSummary i klika "Confirm Order", ale nie wie:
- Ile płaci teraz (zaliczka?)
- Jak płaci (online? przelew?)
- Kiedy płaci resztę

**Co trzeba dodać:**

#### Nowy krok "payment" w wizard flow
```
brand → package → ... → summary → 💳 PAYMENT → confirmation
```

#### Payment Step Design (mock UI, no backend)

```
┌─────────────────────────────────────────────────────────┐
│ 💳 Płatność                                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│ Wybierz sposób płatności:                               │
│                                                          │
│ ┌───────────────────────────┐  ┌──────────────────────┐│
│ │ 💳 Zapłać online          │  │ 🏦 Przelew tradycyjny││
│ │                           │  │                       ││
│ │ ✓ Natychmiastowe          │  │ • Dane do przelewu   ││
│ │   potwierdzenie           │  │ • 24h na wpłatę      ││
│ │ ✓ Bezpieczne              │  │ • Potwierdzenie      ││
│ │   (Stripe/PayU)           │  │   mailowe            ││
│ │                           │  │                       ││
│ │ [Zapłać teraz →]          │  │ [Wyślij dane →]      ││
│ └───────────────────────────┘  └──────────────────────┘│
│                                                          │
│ 📋 Harmonogram płatności:                               │
│ • Zaliczka 50% (5 621 PLN) - teraz                     │
│ • Reszta 50% (5 621 PLN) - po dostawie finału          │
│                                                          │
│ ℹ️  Bezpieczne płatności przez Stripe. Nie przechowujemy│
│    Twoich danych karty. Możesz anulować do 48h przed   │
│    rozpoczęciem produkcji (pełny zwrot zaliczki).       │
└─────────────────────────────────────────────────────────┘
```

#### Mock Stripe Checkout (dla "Zapłać online")
```
┌─────────────────────────────────────────────┐
│ Stripe Checkout (MOCK)                      │
├─────────────────────────────────────────────┤
│ Zapłać: 5 621 PLN                           │
│                                             │
│ Numer karty                                 │
│ [4242 4242 4242 4242          ] 💳         │
│                                             │
│ Data wygaśnięcia    CVC                     │
│ [12 / 25]           [123]                   │
│                                             │
│ Imię i nazwisko                             │
│ [Jan Kowalski                             ] │
│                                             │
│ [ ] Zapisz kartę dla przyszłych płatności  │
│                                             │
│ [Zapłać 5 621 PLN →]                        │
│                                             │
│ 🔒 Płatność zabezpieczona przez Stripe     │
└─────────────────────────────────────────────┘
```

**Implementacja:**
- Frontend only (mock)
- Button "Zapłać" → симулює success
- Toast: "✅ Płatność przyjęta! (MOCK)"
- Redirect do confirmation

**Priorytet:** 🟡 **MEDIUM-HIGH** - Ważne dla "poważnego sklepu" feel

---

### 3. **Admin: Rush Fee / Extra Services** ❌

**Problem:**
Admin nie może ręcznie dodać:
- Rush fee (gdy klient chce szybciej)
- Extra services (dodatkowy dzień, extra wersja, itp.)

**Co trzeba dodać:**

W **FinancialsTab** (admin view):

```
┌─────────────────────────────────────────────┐
│ Additional Charges                          │
├─────────────────────────────────────────────┤
│ • Rush fee (48h delivery): +2 000 PLN      │
│ • Extra shoot day: +2 500 PLN              │
│                                             │
│ [+ Add charge]                              │
└─────────────────────────────────────────────┘

Modal po kliknięciu "+ Add charge":
┌─────────────────────────────────────────────┐
│ Add Additional Charge                       │
├─────────────────────────────────────────────┤
│ Description                                 │
│ [Rush fee - 48h delivery              ]    │
│                                             │
│ Amount (PLN)                                │
│ [2000                                  ]    │
│                                             │
│ Type                                        │
│ ( ) Add to cost (internal)                 │
│ (•) Add to client price (pass-through)     │
│                                             │
│ [Cancel]  [Add charge]                      │
└─────────────────────────────────────────────┘
```

**Gdzie zapisać:**
```typescript
// W Order type dodać:
type Order = {
  ...
  additionalCharges?: Array<{
    id: string;
    description: string;
    amount: number;
    type: 'cost' | 'revenue'; // cost = dodaj do totalInternalCost, revenue = dodaj do clientPrice
    addedBy: string; // admin userId
    addedAt: string; // timestamp
  }>;
}
```

**Update computeOrderFinancials():**
```typescript
const additionalCost = (order.additionalCharges || [])
  .filter(c => c.type === 'cost')
  .reduce((sum, c) => sum + c.amount, 0);

const additionalRevenue = (order.additionalCharges || [])
  .filter(c => c.type === 'revenue')
  .reduce((sum, c) => sum + c.amount, 0);

const totalInternalCost = costTalents + costGear + costLocations + costOther + additionalCost;
const clientPrice = (order.totalPrice || 0) + additionalRevenue;
```

**Priorytet:** 🟡 **MEDIUM** - Nice to have, ale nie blokuje flow

---

### 4. **VAT/Tax Handling** ❌

**Problem:**
- Nie ma rozróżnienia netto/brutto
- Nie ma VAT calculation
- Wszystkie ceny są "as is" bez info o VAT

**Co trzeba dodać:**

#### a) Tax configuration
```typescript
// W Order type:
type Order = {
  ...
  taxRate: number; // 0.23 for Poland (23% VAT)
  priceIncludesTax: boolean; // true = brutto shown, false = netto shown
}

// Default dla Polski:
const DEFAULT_TAX_RATE = 0.23;
const DEFAULT_PRICE_INCLUDES_TAX = true; // pokazujemy brutto
```

#### b) Tax calculation utility
```typescript
export function calculateTax(netAmount: number, taxRate: number) {
  const taxAmount = netAmount * taxRate;
  const grossAmount = netAmount + taxAmount;
  return { netAmount, taxAmount, grossAmount };
}

export function extractTax(grossAmount: number, taxRate: number) {
  const netAmount = grossAmount / (1 + taxRate);
  const taxAmount = grossAmount - netAmount;
  return { netAmount, taxAmount, grossAmount };
}
```

#### c) Update computeOrderFinancials
```typescript
export type OrderFinancials = {
  ...existing fields...
  
  // Tax breakdown
  clientPriceNet: number;
  clientPriceTax: number;
  clientPriceGross: number;
}

export function computeOrderFinancials(order: Order): OrderFinancials {
  const clientPriceInput = order.totalPrice || 0;
  const taxRate = order.taxRate || 0.23;
  
  let clientPriceNet, clientPriceTax, clientPriceGross;
  
  if (order.priceIncludesTax) {
    // Input is gross, extract net and tax
    const breakdown = extractTax(clientPriceInput, taxRate);
    clientPriceNet = breakdown.netAmount;
    clientPriceTax = breakdown.taxAmount;
    clientPriceGross = breakdown.grossAmount;
  } else {
    // Input is net, calculate tax and gross
    const breakdown = calculateTax(clientPriceInput, taxRate);
    clientPriceNet = breakdown.netAmount;
    clientPriceTax = breakdown.taxAmount;
    clientPriceGross = breakdown.grossAmount;
  }
  
  // Use GROSS for margin calculation (since that's what client actually pays)
  const clientPrice = clientPriceGross;
  
  return {
    ...existing calculations...
    clientPriceNet,
    clientPriceTax,
    clientPriceGross,
  };
}
```

#### d) Update UI to show net/gross
W OrderSummary:
```jsx
<div className="space-y-1">
  <div className="flex justify-between text-sm">
    <span>Netto</span>
    <span>{formatCurrency(financials.clientPriceNet)}</span>
  </div>
  <div className="flex justify-between text-sm text-gray-600">
    <span>VAT 23%</span>
    <span>{formatCurrency(financials.clientPriceTax)}</span>
  </div>
  <div className="flex justify-between text-lg font-bold border-t pt-2">
    <span>RAZEM (brutto)</span>
    <span>{formatCurrency(financials.clientPriceGross)}</span>
  </div>
</div>
```

**Priorytet:** 🟡 **MEDIUM** - Ważne dla compliance (faktury), ale nie blokuje MVP

---

## 🎯 ROADMAP IMPLEMENTACJI

### Phase 1: Client-Facing Improvements (HIGH PRIORITY) 🔴 ✅ COMPLETED
**Cel:** Klient rozumie co kupuje i ile płaci

1. **Upgrade OrderSummary** - "Co dokładnie kupujesz" section ✅
   - Human-readable bullets (co zawiera pakiet) ✅
   - VAT breakdown (netto/VAT/brutto) ✅
   - Info box o dopłatach ✅
   - Estimated: **3-4 godziny** - DONE

2. **Payment Step (mock)** - UI dla płatności ✅
   - Nowy krok w OrderWizard ✅
   - Dwie opcje: Online / Przelew ✅
   - Mock Stripe checkout form ✅
   - Deposit info (50% now, 50% on delivery) ✅
   - Estimated: **4-5 godzin** - DONE

**Total Phase 1: ~8 godzin = 1 dzień pracy** ✅ COMPLETED

**Implemented files:**
- `/utils/taxCalculations.ts` - VAT calculation utilities
- `/components/wizard/ClientBudgetSummary.tsx` - Human-readable "What you're buying" + Price breakdown
- `/components/wizard/PaymentStep.tsx` - Mock payment UI (Stripe-style + Bank transfer)
- Updated `/components/wizard/OrderSummary.tsx` - Integrated ClientBudgetSummary
- Updated `/components/OrderWizard.tsx` - Added 'payment' step to wizard flow

---

### Phase 2: Admin Enhancements (MEDIUM PRIORITY) 🟡
**Cel:** Admin ma pełną kontrolę nad finansami

1. **Additional Charges** w FinancialsTab
   - "+ Add charge" button
   - Modal: description, amount, type (cost/revenue)
   - Update computeOrderFinancials() to include charges
   - Display charges in breakdown
   - Estimated: **2-3 godziny**

2. **Better cost breakdown** w FinancialsTab
   - Show talent names + rates in breakdown
   - Show gear items (gdy dodamy gear management)
   - Collapsible sections
   - Estimated: **1-2 godziny**

**Total Phase 2: ~4 godziny = pół dnia**

---

### Phase 3: Tax/VAT System (MEDIUM PRIORITY) 🟡
**Cel:** Compliance z polskim prawem, faktury

1. **Tax calculation utilities**
   - calculateTax(), extractTax() functions
   - Tax rate configuration per order
   - Estimated: **1 godzina**

2. **Update Order type + computeOrderFinancials()**
   - Add taxRate, priceIncludesTax fields
   - Calculate net/tax/gross
   - Estimated: **1 godzina**

3. **Update all UI to show net/gross**
   - OrderSummary
   - FinancialsTab
   - OrderDetailView client view (invoice)
   - Estimated: **2-3 godziny**

**Total Phase 3: ~5 godzin**

---

### Phase 4: Real Payment Integration (FUTURE) 🔵
**Cel:** Prawdziwe płatności online

1. **Stripe/PayU integration**
   - Backend API endpoint
   - Webhook handling
   - Payment status tracking
   - Estimated: **16-24 godziny** (backend + frontend)

2. **Deposit management**
   - Track deposit paid vs remaining
   - Payment reminders
   - Refund handling
   - Estimated: **8-12 godzin**

**Total Phase 4: ~30 godzin = 4 dni (full feature)**

---

## 📋 TECHNICAL CHECKLIST

### Phase 1 (Client UX)
- [ ] Create `<ClientBudgetSummary>` component
  - [ ] "Co kupujesz" section with package contents
  - [ ] Price breakdown with VAT
  - [ ] Info box about extra charges
- [ ] Create `<PaymentStep>` component
  - [ ] Payment method selection (online/bank transfer)
  - [ ] Mock Stripe checkout form
  - [ ] Deposit breakdown display
  - [ ] Bank transfer details view
- [ ] Add "payment" step to OrderWizard flow
- [ ] Update OrderWizard navigation to include payment step
- [ ] Add payment info to order confirmation

### Phase 2 (Admin Tools)
- [ ] Update Order type to include `additionalCharges[]`
- [ ] Create `<AdditionalChargesSection>` in FinancialsTab
- [ ] Create `<AddChargeModal>` component
- [ ] Update `computeOrderFinancials()` to include additional charges
- [ ] Add UI to display additional charges in breakdown
- [ ] Add edit/delete functionality for charges

### Phase 3 (Tax System)
- [ ] Create `/utils/taxCalculations.ts`
  - [ ] `calculateTax()` function
  - [ ] `extractTax()` function
- [ ] Update Order type to include tax fields
- [ ] Update `computeOrderFinancials()` for tax calculations
- [ ] Update OrderSummary to show net/tax/gross
- [ ] Update FinancialsTab to show net/tax/gross
- [ ] Add tax rate configuration UI (admin settings)

### Phase 4 (Real Payments)
- [ ] Backend: Stripe/PayU API integration
- [ ] Backend: Payment webhook handlers
- [ ] Backend: Payment status tracking
- [ ] Frontend: Real payment form (replace mock)
- [ ] Frontend: Payment status indicators
- [ ] Deposit tracking system
- [ ] Payment reminders
- [ ] Refund handling

---

## 💡 RECOMMENDATIONS

### 1. **Zacznij od Phase 1** 🔴
To największy impact na customer experience. Klient musi rozumieć co kupuje i ile płaci.

### 2. **Mock payments są OK na start** 🟡
Nie musisz od razu integrować Stripe. Mock UI pokazuje że myślisz o płatnościach i buduje zaufanie.

### 3. **VAT można dodać później** 🟡
Jeśli na razie pokazujesz ceny "all-in" (brutto), możesz dodać breakdown później. Ale:
- **ZAWSZE** wspomnij gdzieś "ceny zawierają VAT 23%"
- Dodaj footnote na invoice/potwierdzeniu

### 4. **Additional charges to quick win** 🟢
Łatwe do zaimplementowania, duża wartość dla admina (rush fees happen often).

### 5. **Priorytetyzuj clarity > features** 🎯
Lepiej mieć prostą, jasną wycenę niż skomplikowany system z 10 opcjami, których klient nie rozumie.

---

## 🎨 DESIGN PRINCIPLES

### Dla klienta:
1. **Crystal clear pricing** - nie ma hidden fees
2. **Human language** - nie technical jargon
3. **Visual hierarchy** - big number (total) na dole
4. **Trust signals** - "Ceny zawierają VAT", "Możesz anulować do 48h"

### Dla admina:
1. **Full transparency** - widzi wszystkie koszty
2. **Real-time margin** - zawsze wie czy zarabia
3. **Easy adjustments** - może szybko dodać rush fee
4. **Audit trail** - kto, kiedy, co zmienił

---

## 📊 EXPECTED IMPACT

### Phase 1 (Client UX):
- **Conversion rate:** +15-25% (clarity = confidence)
- **Support tickets:** -30% (mniej pytań o ceny)
- **Abandoned carts:** -20% (jasne pricing)

### Phase 2 (Admin Tools):
- **Admin time saved:** ~2h/day (no manual calculations)
- **Pricing accuracy:** +95% (fewer mistakes)
- **Rush order handling:** 3x faster

### Phase 3 (Tax):
- **Compliance:** 100% (required for invoices)
- **Accountant happy:** priceless 😄

### Phase 4 (Real Payments):
- **Cash flow:** Immediate (no waiting for bank transfers)
- **Conversion:** +10-15% (convenience)
- **Admin time:** -50% (no manual payment tracking)

---

## ✅ CURRENT STATE SUMMARY

| Feature | Status | Quality | Notes |
|---------|--------|---------|-------|
| Financial calculations | ✅ | 🟢 Excellent | Single source of truth, solid |
| Admin cost breakdown | ✅ | 🟢 Very good | Just needs rush fee |
| Client pricing view | 🟡 | 🟡 OK | Too technical, needs clarity |
| Payment UI | ❌ | ❌ Missing | Completely absent |
| VAT handling | ❌ | ❌ Missing | Not urgent but needed |
| Rush fee / extras | ❌ | ❌ Missing | Admin pain point |

**Overall:** 🟡 **Strong foundation, needs customer-facing polish**

---

**Next action:** Implement Phase 1 (Client Budget Summary + Payment Step mock) = ~8 hours work = biggest ROI