# RECOVERY & CLIENT MESSAGING SYSTEM

**Friendly & transparent communication w sytuacjach ryzyka/opóźnień**

## 📋 Overview

System Recovery & Client Messaging rozwiązuje problem komunikacji z klientem w trudnych sytuacjach:

### **Problem:**
- Klient nie wie co robić gdy projekt się opóźnia
- Brak konkretnych opcji recovery - tylko "czekamy" lub "rush"
- Technical jargon straszy klienta zamiast pomagać
- PM nie ma narzędzi do proponowania rozwiązań

### **Rozwiązanie:**
- **Project Health Layer** - 1 status + 1 wyjaśnienie + 1 CTA
- **Recovery Options Panel** - konkretne propozycje z wpływem na termin i koszt
- **Upsell Services** - dodatkowe usługi premium w odpowiednim kontekście
- **Friendly & Fair** - ukrywamy responsibility panel, pokazujemy tylko rozwiązania

---

## Project Health Layer

### **4 statusy (widoczne dla klienta):**

1. **ON_TRACK** ✅ - "Wszystko idzie zgodnie z planem!"
2. **AWAITING_CLIENT** ⏳ - "Czekamy na Twoją decyzję"
3. **AT_RISK** ⚠️ - "Projekt wymaga uwagi"
4. **RUSH_REQUIRED** 🚨 - "Wymagane szybkie działanie"

### **Co widzi klient:**

```typescript
{
  status: 'AWAITING_CLIENT',
  explanationForClient: "2 zadania czekają na Twoją decyzję - opóźnia to projekt o 3 dni.",
  ctaLabel: "Zobacz zadania",
  ctaAction: 'REVIEW_MATERIALS',
  daysToDeadline: 7,
  delayDays: 3
}
```

### **Czego NIE widzi klient:**

- `responsibleParty` (CLIENT / PM / TALENT / ADMIN)
- `internalNotes` (wewnętrzne notatki PM)
- `explanationForPM` (wewnętrzne wyjaśnienie)

**Principle: Client sees SOLUTION, not BLAME**

---

## Recovery Options Panel

### **5 automatycznych propozycji:**

#### **1. Extend Deadline** (zawsze dostępne)
```
Tytuł: "Przesuń termin dostawy"
Wpływ na termin: +7 dni
Wpływ na koszt: 0 zł (bez zmian)
Recommendation: "Najczęściej wybierana opcja. Zachowujemy wysoką jakość."
```

#### **2. Reduce Scope** (jeśli >2 deliverables)
```
Tytuł: "Zmniejsz zakres projektu"
Wpływ na termin: -5 dni (wcześniej)
Wpływ na koszt: -1200 zł (taniej)
Details:
  - Usuwamy: Wersja 9:16, Dodatkowe cutdowns
  - Rundy feedbacku: 3 → 2
```

#### **3. Add Senior Consulting** (zawsze dostępne)
```
Tytuł: "Dodaj Senior Consulting"
Wpływ na termin: -2 dni (wcześniej)
Wpływ na koszt: +1500 zł
Details:
  - 4h pracy z senior producentem
  - Pomoc w kluczowych decyzjach kreatywnych
```

#### **4. Add Additional Person** (jeśli <3 osoby w zespole)
```
Tytuł: "Dodaj dodatkową osobę do zespołu"
Wpływ na termin: -3 dni (wcześniej)
Wpływ na koszt: +2500 zł
Details:
  - Rola: Editor/Assistant
  - Wsparcie w montażu, koloryzacji
```

#### **5. Mark as Rush** (jeśli deadline <7 dni)
```
Tytuł: "Zgłoś jako Rush Priority"
Wpływ na termin: -4 dni (wcześniej)
Wpływ na koszt: +3000 zł
Details:
  - Rush SLA: 48-72h od zatwierdzenia
  - Wymaga od klienta:
    * Szybkie odpowiedzi (max 2h)
    * Feedback w 24h
    * Dostępność do pilnych konsultacji
```

### **Transparentność:**

✅ **CO klient widzi:**
- Finalną kwotę (np. +1500 zł)
- Nowy total cost
- Wpływ na deadline (delta dni)
- Nowy deadline (konkretna data)
- Szczegóły opcji (co dostaje / co traci)

❌ **CZEGO klient NIE widzi:**
- Stawek godzinowych talentów
- Marży HITRO
- Wewnętrznych kosztów (travel, gear rental, etc.)
- Responsibility breakdown

---

## Upsell Services

### **3 premium usługi:**

#### **1. Feedback Concierge** 🎯
```
Price: 1200 zł per project
Trigger: FEEDBACK_CHAOS, MULTIPLE_STAKEHOLDERS

Korzyści:
- Zbieramy feedback od max 5 osób
- Konsolidujemy i priorytetyzujemy uwagi
- Przekazujemy zespołowi w uporządkowanej formie
- Oszczędzasz ~3-5h własnego czasu
```

#### **2. Creative Consulting** 💡
```
Price: 1500 zł per project
Trigger: BRIEF_INCOMPLETE, SCOPE_CONFUSION

Korzyści:
- 2-4h pracy z senior producentem
- Pomoc w doprecyzowaniu briefu
- Kreatywne doradztwo
- Unikasz kosztownych zmian w trakcie projektu
```

#### **3. Rush Guarantee** 🚀
```
Price: 3000 zł per project
Trigger: TIMELINE_RISK

Korzyści:
- Najwyższy priorytet w całym HITRO
- Dedykowany PM 24/7
- Gwarantowany czas reakcji: 24h
- Wymaga: Twój feedback w max 24h
```

### **Kiedy pokazujemy upsell?**

System automatycznie wykrywa kontekst i pokazuje odpowiednie usługi:

- **Brief incomplete (< 70%)** → Creative Consulting
- **Feedback chaos** (multiple stakeholders, slow responses) → Feedback Concierge
- **Timeline risk** (delay > 3 days, deadline < 7 days) → Rush Guarantee
- **Scope confusion** (frequent changes, unclear requirements) → Creative Consulting

---

## Client Messaging Principles

### **1. Plain Language, No Jargon**

❌ BAD:
```
"Critical path dependencies blocked by client review bottleneck.
Forecast reforecasting required. P80 delivery date shifted."
```

✅ GOOD:
```
"2 zadania czekają na Twoją decyzję - opóźnia to projekt o 3 dni.
Kliknij poniżej, żeby je zobaczyć."
```

### **2. SOLUTION, not BLAME**

❌ BAD:
```
"Client nie odpowiada od 5 dni. Opóźnienie wynika z braku feedbacku."
```

✅ GOOD:
```
"Projekt czeka na Twoją decyzję. Im szybciej odpowiesz,
tym pewniej zrealizujemy go w pierwotnym czasie."
```

### **3. 1 CTA, always actionable**

Każdy message ma DOKŁADNIE JEDNO konkretne działanie:

✅ "Zatwierdź materiały teraz" → Otwiera review pack
✅ "Uzupełnij brief" → Otwiera brief tab
✅ "Zobacz opcje recovery" → Otwiera recovery panel
✅ "Opłać projekt" → Otwiera payment view

❌ "Skontaktuj się z nami" (za ogólne)
❌ "Zrób coś" (nie wiadomo co)

### **4. Reassuring Tone**

Zawsze dodaj info box który uspokaja:

```
💡 Nie martw się! Mamy kilka opcji, żeby dotrzymać termin.
   Kliknij powyżej, żeby zobaczyć konkretne propozycje.
```

```
⏱️ Twoja szybka decyzja pomaga utrzymać termin.
   Im szybciej odpowiesz, tym pewniej zrealizujemy projekt.
```

---

## Integracja z systemem

### **1. Calculate Project Health**

```typescript
import { calculateProjectHealth } from './services/projectHealthService';

const projectHealth = calculateProjectHealth(order);
// Returns: { status, explanationForClient, ctaLabel, ctaAction, ... }
```

### **2. Generate Recovery Options**

```typescript
import { generateRecoveryOptions } from './services/recoveryOptionsService';

const recoveryOptions = generateRecoveryOptions(order, projectHealth);
// Returns: array of RecoveryOption
```

### **3. Show Project Health Banner**

```typescript
import { ProjectHealthBanner } from './components/client/ProjectHealthBanner';

<ProjectHealthBanner
  projectHealth={projectHealth}
  onCTAClick={() => {
    // Navigate based on ctaAction
    if (projectHealth.ctaAction === 'VIEW_RECOVERY_OPTIONS') {
      setShowRecoveryPanel(true);
    }
  }}
/>
```

### **4. Show Recovery Options Panel**

```typescript
import { RecoveryOptionsPanel } from './components/client/RecoveryOptionsPanel';

<RecoveryOptionsPanel
  order={order}
  recoveryOptions={recoveryOptions}
  onSelectOption={(option) => {
    // Client selected an option
    // -> Update order
    // -> Request approval if needed
  }}
  onClose={() => setShowRecoveryPanel(false)}
/>
```

### **5. Show Upsell Services**

```typescript
import { UpsellServiceCard } from './components/client/UpsellServiceCard';
import { getUpsellServicesForContext } from './data/upsellServices';

// Detect context
const context = order.brief?.completenessScore < 70 
  ? 'BRIEF_INCOMPLETE' 
  : 'FEEDBACK_CHAOS';

const services = getUpsellServicesForContext(context);

services.map(service => (
  <UpsellServiceCard
    key={service.id}
    service={service}
    onAddToProject={(service) => {
      // Add to project
    }}
  />
))
```

---

## Test Cases

### **Test 1: Project On Track**
```
Given: Order with all tasks on time, brief complete, payment done
When: calculateProjectHealth(order)
Then: status = 'ON_TRACK', CTA = 'Zobacz postęp' (optional)
```

### **Test 2: Client Tasks Overdue**
```
Given: Order with 2 client tasks overdue by 3 days
When: calculateProjectHealth(order)
Then: 
  - status = 'AWAITING_CLIENT'
  - explanation = "2 zadania czekają na Twoją decyzję..."
  - ctaAction = 'REVIEW_MATERIALS'
  - delayDays = 3
```

### **Test 3: Team Tasks Overdue + Tight Deadline**
```
Given: Order with team tasks overdue, 5 days to deadline
When: calculateProjectHealth(order)
Then:
  - status = 'AT_RISK'
  - ctaAction = 'VIEW_RECOVERY_OPTIONS'
  - daysToDeadline = 5
```

### **Test 4: Rush Required**
```
Given: Order with 2 days to deadline, 30% complete
When: calculateProjectHealth(order)
Then:
  - status = 'RUSH_REQUIRED'
  - ctaAction = 'VIEW_RECOVERY_OPTIONS'
```

### **Test 5: Recovery Options Generation**
```
Given: Order AT_RISK with 3 deliverables, 2 team members, 5 days to deadline
When: generateRecoveryOptions(order, projectHealth)
Then: Returns 4 options:
  1. Extend Deadline (+7 days, 0 zł)
  2. Reduce Scope (-5 days, -1200 zł)
  3. Add Senior Consulting (-2 days, +1500 zł)
  4. Add Additional Person (-3 days, +2500 zł)
  Note: MARK_AS_RUSH available only if deadline < 7 days
```

### **Test 6: Upsell Context Detection**
```
Given: Order with brief completeness 55%
When: getUpsellServicesForContext('BRIEF_INCOMPLETE')
Then: Returns [Creative Consulting]

Given: Order with multiple stakeholders giving conflicting feedback
When: getUpsellServicesForContext('FEEDBACK_CHAOS')
Then: Returns [Feedback Concierge]
```

### **Test 7: Client Sees NO Responsibility**
```
Given: ProjectHealth with responsibleParty = 'CLIENT'
When: Rendering ProjectHealthBanner
Then: 
  - responsibleParty field NOT displayed
  - Only shows: explanation, CTA, impact
```

---

## Backend TODO

1. **API endpoint** dla recovery options approval
2. **Email notifications** gdy recovery option zostanie zaproponowana
3. **Audit trail** dla wszystkich recovery decisions
4. **Metrics tracking**:
   - Recovery option acceptance rate
   - Most popular recovery option
   - Time to decision
   - Impact on client satisfaction
5. **A/B testing** messaging variants

---

## Metryki do trackowania

- **Project Health Distribution** - % projektów w każdym statusie
- **Recovery Options Acceptance Rate** - które opcje najczęściej wybierane
- **Time to Recovery Decision** - jak szybko klient decyduje
- **Upsell Conversion Rate** - % klientów dodających premium services
- **Client Satisfaction** po recovery (NPS)
- **PM Time Saved** dzięki automatycznym propozycjom

---

**System zapewnia:**
✅ Friendly & clear communication  
✅ Concrete solutions, not problems  
✅ Transparency (cost/time impact)  
✅ No blame, only action  
✅ Upsell opportunities w odpowiednim kontekście
