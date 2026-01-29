# Next Action Engine - Dokumentacja Techniczna

## 1. Przegląd Systemu

Next Action Engine to inteligentny system, który analizuje stan projektu i wyświetla klientowi **konkretne akcje** do wykonania, zamiast niejasnych komunikatów typu "potrzebna twoja odpowiedź".

### Kluczowe Zasady:
- **Klient widzi maksymalnie 3 karty akcji jednocześnie**
- **Pierwsza karta = najważniejsza akcja (biggest blocker)**
- **Jasne CTA: 15-60 sekund na wykonanie**
- **Deep linking: precyzyjne linki do właściwego miejsca**
- **Ton: premium concierge, bez słowa "premium"**

---

## 2. Komponenty UI

### 2.1 NextActionCard

Komponent karty z jedną akcją.

**Props:**
```typescript
type NextActionCardData = {
  id: string;
  type: string; // Event type
  severity: 'ACTION_REQUIRED' | 'PAYMENT' | 'APPROVAL' | 'INFO' | 'RISK';
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
  title: string;
  why: string;
  deadline?: string;
  whatHappensIfNot: string;
  primaryCTA: { label: string; deepLink: string; onClick: () => void; };
  secondaryCTA?: { label: string; deepLink: string; onClick: () => void; };
  confidenceTag?: string; // "Rekomendowane", "Pilne", "Opcjonalne"
  timeToComplete?: string; // "15s", "2m", "5m"
  iconType?: 'payment' | 'approval' | 'brief' | 'assets' | 'schedule' | 'crew' | 'legal' | 'consult' | 'info';
  createdAt: string;
};
```

**Warianty severity:**
- `PAYMENT` / `ACTION_REQUIRED` - Czerwony gradient, pilne
- `APPROVAL` - Pomarańczowy gradient, wymaga decyzji
- `RISK` - Żółty gradient, ostrzeżenie
- `INFO` - Niebieski gradient, informacja

**Warianty status:**
- `OPEN` - Normalna karta, wyświetl wszystko
- `IN_PROGRESS` - Pokazuj progress indicator
- `DONE` - Zielona karta z checkmark, fade out po 2 sek
- `BLOCKED` - Szara karta, wyszarzone przyciski

### 2.2 NextActionStack

Komponent stacka (max 3 karty).

**Props:**
```typescript
type NextActionStackProps = {
  actions: NextActionCardData[];
  loading?: boolean;
  onActionClick?: (actionId: string) => void;
  maxCards?: number; // default: 3
};
```

**Reguły wyświetlania:**
1. Zawsze pokazuj minimum 1 kartę (najważniejszą)
2. Pozostałe 0-2 tylko jeśli są krytyczne i niezależne
3. Maksymalnie 3 karty jednocześnie
4. Pierwsza karta = pełny widok, pozostałe = compact

### 2.3 NextActionSkeleton & EmptyState

- **NextActionSkeleton** - loading state z animacją pulse
- **NextActionEmptyState** - komunikat "Nie masz teraz nic do zrobienia ✅"

---

## 3. Algorytm Priorytetyzacji

### 3.1 Reguła A — Tylko jedna "prawda" na górze

Jeśli istnieje jakakolwiek blokada typu płatność / akceptacja / brak briefu → to jest Next Action.

### 3.2 Reguła B — Priorytety (od najwyższego)

```
1000+ points: PAYMENT_REQUIRED, PAYMENT_FAILED
 950 points:  RIGHTS_LICENSE_PAYMENT_REQUIRED
 900 points:  RUSH_DETECTED
 850 points:  BRIEF_REQUIRED (jeśli completeness === 0)
 800 points:  BRIEF_REQUIRED (jeśli completeness < 60), ASSET_MISSING_BLOCKER
 700 points:  TASK_APPROVAL_REQUIRED
 680 points:  BRIEF_REVIEW_REQUESTED
 650 points:  ADDITIONAL_COST_PROPOSED
 580 points:  CONSULTATION_NO_SHOW_CLIENT
 550 points:  CONSULTATION_OFFERED
 500 points:  CREW_PROPOSED
 400 points:  INVITE_COLLABORATORS_SUGGESTED
 100 points:  INFO / "Heartbeat"
```

### 3.3 Reguła C — Nie pokazuj akcji zablokowanych przez inne

**Przykład:**
```typescript
// Nie pokazuj "Zatwierdź ekipę" jeśli:
if (isPaymentBlocking && action === 'CREW_PROPOSED') {
  return false; // Skip this action
}
```

**Blokady:**
- `PAYMENT_REQUIRED` blokuje wszystko oprócz `RUSH_DETECTED`
- `RUSH_DETECTED` blokuje `CREW_PROPOSED`, `TASK_APPROVAL_REQUIRED`

### 3.4 Reguła D — SLA/terminy

```typescript
if (deadline < 24h) {
  action.confidenceTag = 'Pilne';
}

if (deadline < 0) {
  action.confidenceTag = 'Przekroczone';
  action.severity = 'RISK';
}
```

### 3.5 Reguła E — 15-60 sekund

Każda akcja powinna mieć szacowany czas wykonania:

```
Payment: 30 sek
Approval: 15-60 sek
Brief: 2 min
Crew review: 2-3 min
Assets upload: 3-5 min
```

Jeśli działanie normalnie trwa dłużej, system ma je rozbić na "mini-krok" (np. wybór slotu → potem dopiero dłuższe dane).

---

## 4. Mapowanie Event → NextActionCard

### 4.1 Płatności

#### PAYMENT_REQUIRED
```typescript
{
  title: "Opłać projekt, żebyśmy mogli wystartować",
  why: "Bez płatności nie rezerwujemy terminów ani ekipy.",
  deadline: "Do: {dueAt}",
  whatHappensIfNot: "Harmonogram zostanie wstrzymany, a terminy mogą się przesunąć.",
  primaryCTA: "Opłać teraz" → /project/{id}/payments?payNow=true,
  secondaryCTA: "Zobacz rozliczenie" → /project/{id}/payments,
  confidenceTag: "Pilne",
  timeToComplete: "30 sek",
}
```

#### PAYMENT_FAILED
```typescript
{
  title: "Płatność nie przeszła — spróbuj ponownie",
  primaryCTA: "Spróbuj ponownie" → /payments?retry=true,
  secondaryCTA: "Zmień metodę" → /payments?methods=true,
  timeToComplete: "2 min",
}
```

#### RIGHTS_LICENSE_PAYMENT_REQUIRED
```typescript
{
  title: "Opłać licencje do wizerunku / wykonań",
  why: "To warunek legalnej eksploatacji filmu.",
  primaryCTA: "Opłać licencje" → /project/{id}/legal?tab=licenses&pay=true,
  timeToComplete: "1 min",
}
```

### 4.2 Rush / termin zbyt szybki

#### RUSH_DETECTED
```typescript
{
  title: "Wybrany termin jest zbyt szybki",
  why: "Projekt musiałby już trwać — zaproponujemy bezpieczne opcje.",
  deadline: "Najlepiej dzisiaj",
  whatHappensIfNot: "Przycisk 'Dalej' disabled dopóki nie wybierzesz opcji.",
  primaryCTA: "Zmień termin (rekomendowane)" → /wizard/step/9?resolve=rush&option=reschedule,
  secondaryCTA: "Zgłoś jako ekspres" → /wizard/step/9?resolve=rush&option=rush,
  confidenceTag: "Wymagana decyzja",
  timeToComplete: "30 sek",
}
```

**Blokada:** Przycisk "Dalej" w wizard disabled do czasu wybrania opcji.

#### RUSH_OPTION_SELECTED
Karta znika, w feedzie zostaje event + w overview status.

### 4.3 Brief / brak danych

#### BRIEF_REQUIRED
```typescript
{
  title: "Uzupełnij brief w 2 minuty",
  why: "To pozwala nam dowieźć efekt bez nieporozumień.",
  primaryCTA: "Uzupełnij brief" → /project/{id}/brief?focus=missingFields,
  secondaryCTA: "Umów konsultację briefu" → /project/{id}/consultation?type=brief,
  confidenceTag: "Rekomendowane",
  timeToComplete: "2 min",
}
```

**Dodatkowa logika:** Jeśli brief pusty (completeness === 0) → pokaż mini formularz inline (3 pola) na karcie.

#### ASSET_MISSING_BLOCKER
```typescript
{
  title: "Brakuje materiałów (assetów) do startu",
  primaryCTA: "Dodaj teraz" → /project/{id}/files?missing=true,
  timeToComplete: "3 min",
}
```

### 4.4 Akceptacje i decyzje

#### TASK_APPROVAL_REQUIRED
```typescript
{
  title: "Zatwierdź etap: {taskName}",
  primaryCTA: "Zatwierdź" → /project/{id}/review?taskId={taskId},
  secondaryCTA: "Dodaj komentarz" → /project/{id}/review?taskId={taskId}&comment=true,
  timeToComplete: "15-60 sek",
}
```

#### ADDITIONAL_COST_PROPOSED
```typescript
{
  title: "Wymaga decyzji: dodatkowy koszt {amount}",
  why: "{reason}", // zawiera "za co" i "po co"
  primaryCTA: "Zatwierdź" → /project/{id}/payments?tab=extras&approve={id},
  secondaryCTA: "Odrzuć" → /project/{id}/payments?tab=extras&reject={id},
  timeToComplete: "30 sek",
}
```

**Copy musi zawierać:** "za co" i "po co", bez straszenia.

#### BRIEF_REVIEW_REQUESTED
```typescript
{
  title: "Opiekun zaproponował zmiany w briefie",
  primaryCTA: "Zatwierdź" → /project/{id}/brief?review=true,
  secondaryCTA: "Zobacz zmiany" → /project/{id}/brief?changes=true,
}
```

### 4.5 Konsultacje (płatne / bezpłatne)

#### CONSULTATION_OFFERED
```typescript
{
  title: "Umów rozmowę ze specjalistą",
  primaryCTA: "Umów termin" → /project/{id}/consultation?pickSlot=true,
}
```

#### CONSULTATION_BOOKED
```typescript
{
  title: "Konsultacja zaplanowana: {date}",
  primaryCTA: "Zobacz szczegóły" → /project/{id}/consultation,
  secondaryCTA: "Dodaj pytania" → /project/{id}/consultation?addQuestions=true,
}
```

#### CONSULTATION_NO_SHOW_CLIENT
```typescript
{
  title: "Nie udało się połączyć — wybierz nowy termin",
  why: "Masz już opłacone: {minutes} min ({amount}). Nie płacisz drugi raz.",
  primaryCTA: "Umów nowy termin" → /project/{id}/consultation?reschedule=true&prepaid={minutes},
  confidenceTag: "Opłacone",
}
```

**UI:** Opcje 30/120 wyszarzone, 60 min pre-selected (opłacone).

### 4.6 Ekipy / talenci / sprzęt

#### CREW_PROPOSED
```typescript
{
  title: "Proponowani wykonawcy Twojego projektu",
  why: "Możesz zmienić skład do startu projektu.",
  primaryCTA: "Zobacz wykonawców" → /project/{id}/crew?mode=proposed,
}
```

**W karcie:** Pokaż mini listę 3 osób + "Zobacz wszystkich".

#### GEAR_MISSING_RENTAL_PLANNED
```typescript
{
  title: "Sprzęt zostanie dobrany z rentalu",
  primaryCTA: "Zobacz rental" → /project/{id}/gear?rental=true,
}
```

### 4.7 Współpracownicy klienta

#### INVITE_COLLABORATORS_SUGGESTED
```typescript
{
  title: "Zaproś współpracowników do podglądu projektu",
  primaryCTA: "Zaproś osoby" → /project/{id}/access?invite=true,
  secondaryCTA: "Ustal role" → /project/{id}/access?roles=true,
}
```

**Role:** Viewer / Commenter / Decision Maker

### 4.8 Legal / dokumenty

#### LEGAL_DOC_SHARED_WITH_CLIENT
```typescript
{
  title: "Udostępniono dokument: {docName}",
  primaryCTA: "Otwórz dokument" → /project/{id}/legal?doc={docId},
}
```

#### RIGHTS_LICENSE_COST_ESTIMATE_SENT
```typescript
{
  title: "Wymaga akceptacji: wynagrodzenia licencyjne",
  primaryCTA: "Zatwierdź" → /project/{id}/legal?tab=licenses&approve=true,
  secondaryCTA: "Zobacz szczegóły" → /project/{id}/legal?tab=licenses,
}
```

---

## 5. Reguły "znikania" kart

1. **Po wykonaniu CTA** (np. opłaceniu) → karta przechodzi w `DONE` (animacja fade-in z checkmark)
2. **Znika po 2 sekundach**
3. **System natychmiast wybiera kolejną kartę** wg priorytetów
4. **Jeśli brak działań klienta:** pokazuj stan "Nie masz nic do zrobienia" + "Zespół czeka na: {PM verification / crew booking / postproduction}"

---

## 6. Copy Guidelines - Ton Premium "Concierge"

### ✅ Dobre przykłady:
- "Opłać projekt, żebyśmy mogli wystartować"
- "Uzupełnij brief w 2 minuty"
- "Zespół czeka na Twoją akceptację"
- "Priorytetowa obsługa"
- "Opiekun produkcji"

### ❌ Złe przykłady:
- "Premium client" (unikaj badge "Premium")
- "Proszę opłacić" (za formalne)
- "Wymagane natychmiast" (za agresywne)
- "Bez tego nie ruszymy" (za negatywne)

### Zasady:
1. **Unikaj badge "Premium client"**
2. **Zamiast tego:** "Priorytetowa obsługa", "Opiekun produkcji", "Jesteś w dobrych rękach"
3. **Bez straszenia** - zamiast "Projekt zostanie anulowany" → "Harmonogram może się przesunąć"
4. **Konkretne liczby** - "2 minuty", "30 sekund", "Do piątku"

---

## 7. Deep Links - System Linkowania

### Format:
```
/project/{id}/{tab}?{params}
```

### Przykłady:

**Payments:**
```
/project/123/payments?payNow=true
/project/123/payments?retry=true
/project/123/payments?methods=true
/project/123/payments?tab=extras&approve=fee_456
```

**Brief:**
```
/project/123/brief?focus=missingFields
/project/123/brief?review=true
/project/123/brief?changes=true
```

**Consultation:**
```
/project/123/consultation?pickSlot=true
/project/123/consultation?reschedule=true&prepaid=60
/project/123/consultation?addQuestions=true
```

**Crew:**
```
/project/123/crew?mode=proposed
/project/123/crew?member=talent_789
```

**Legal:**
```
/project/123/legal?tab=licenses&pay=true
/project/123/legal?doc=doc_123
/project/123/legal?tab=licenses&approve=true
```

**Wizard (Rush):**
```
/wizard/step/9?resolve=rush&option=reschedule
/wizard/step/9?resolve=rush&option=rush
```

---

## 8. Integracja z Activity Feed

Next Action Engine działa równolegle z Activity Feed:

1. **Activity Feed** = historia wszystkich eventów (chronologicznie)
2. **Next Action Engine** = 1-3 najważniejsze akcje DO ZROBIENIA (priorytet)

**Flow:**
```
Event Generator → Activity Feed + Next Action Engine
                      ↓                    ↓
                  Feed Events       NextActionCards
                      ↓                    ↓
              ActivityFeedEnhanced  NextActionStack
```

---

## 9. Przykłady Użycia

### 9.1 Podstawowe użycie

```tsx
import { NextActionStack } from './components/client/NextActionStack';
import { mapEventToNextActionCard } from './services/nextActionEngineV2';

function ClientDashboard({ order }) {
  // Map events to action cards
  const actions = [
    mapEventToNextActionCard('PAYMENT_REQUIRED', order),
    mapEventToNextActionCard('BRIEF_REQUIRED', order, { briefCompleteness: 30 }),
  ].filter(Boolean);
  
  return (
    <div>
      <NextActionStack 
        actions={actions}
        maxCards={3}
        onActionClick={(actionId) => console.log('Action clicked:', actionId)}
      />
    </div>
  );
}
```

### 9.2 Z priorytetyzacją

```tsx
import { getPriorityScore, isActionBlockedByOther } from './services/nextActionEngineV2';

// Sort by priority
const sortedActions = actions.sort((a, b) => 
  getPriorityScore(b.type) - getPriorityScore(a.type)
);

// Filter blocked actions
const activeActions = sortedActions.filter(action => 
  !isActionBlockedByOther(action.type, sortedActions.map(a => a.type))
);
```

### 9.3 Z SLA badges

```tsx
import { addUrgencyBadge } from './services/nextActionEngineV2';

const actionWithBadge = addUrgencyBadge(
  action,
  new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString() // 12h from now
);
// Result: action.confidenceTag = "Pilne"
```

---

## 10. Testing & QA

### 10.1 Scenarios do przetestowania

1. **Payment flow**
   - PAYMENT_REQUIRED → user pays → card disappears → next action shows
   - PAYMENT_FAILED → retry → success

2. **Rush decision**
   - RUSH_DETECTED → user selects "reschedule" → card disappears
   - RUSH_DETECTED → user selects "rush mode" → PAYMENT_REQUIRED shows

3. **Brief incomplete**
   - BRIEF_REQUIRED (0%) → user fills brief → card disappears
   - BRIEF_REQUIRED (50%) → secondary: "umów konsultację"

4. **Multiple actions**
   - 3 cards: PAYMENT + BRIEF + CREW
   - Payment blocks CREW
   - After payment → CREW unblocks

5. **No actions**
   - All done → "Nie masz teraz nic do zrobienia ✅"

### 10.2 Demo Mode

Dodaj `?demo=next-action` do URL, żeby zobaczyć wszystkie stany:

```tsx
// Generate mock actions for demo
import { generateMockActions } from './components/client/NextActionStack';

if (searchParams.get('demo') === 'next-action') {
  return <NextActionStack actions={generateMockActions()} />;
}
```

---

## 11. Performance Considerations

1. **Lazy loading:** Komponenty NextActionCard/Stack są code-split
2. **Memoization:** Use `useMemo` dla sortowania priorytetów
3. **Debouncing:** Aktualizacje stanu akcji debounced 500ms
4. **Caching:** Priority scores cached per event type

---

## 12. Future Enhancements

1. **AI-powered suggestions:** GPT-4 generuje personalizowane copy
2. **A/B testing:** Test różnych wariantów CTA
3. **Gamification:** XP points za wykonanie akcji
4. **Push notifications:** Mobile push dla pilnych akcji
5. **Voice assistance:** "Alexa, co mam dzisiaj zrobić w HITRO?"

---

## 13. Changelog

**v1.0.0** (2025-12-26)
- Initial implementation
- 15+ event types mapped
- Priority rules A-E
- Deep linking system
- PL/EN copywriting

---

## 14. Support & Contact

**Issues:** GitHub Issues
**Docs:** /docs/next-action-engine.md
**Slack:** #hitro-next-action-engine
**PM:** Michał @ HITRO
