# Next Action Engine - Implementation Complete ✅

## 🎯 Co zostało zaimplementowane

### 1. Komponenty UI (Client-side)

**NextActionCard** (`/components/client/NextActionCard.tsx`)
- Warianty severity: PAYMENT, ACTION_REQUIRED, APPROVAL, INFO, RISK
- Warianty status: OPEN, IN_PROGRESS, DONE, BLOCKED
- Full layout z: title, why, deadline, whatHappensIfNot, primaryCTA, secondaryCTA
- Confidence tags, time to complete, ikony per typ akcji

**NextActionStack** (`/components/client/NextActionStack.tsx`)
- Wyświetla max 3 karty jednocześnie
- Pierwsza karta = pełny widok, pozostałe = compact
- Empty state + Skeleton loading state
- Alert jeśli więcej niż 1 karta wymaga uwagi

**NextActionSkeleton & NextActionEmptyState**
- Loading animation z pulse
- Empty state: "Nie masz teraz nic do zrobienia ✅"

### 2. Backend Logic (Services)

**nextActionEngineV2.ts** (`/services/nextActionEngineV2.ts`)
- Mapowanie 15+ typów eventów → NextActionCard
- Priority rules (A-E):
  - Reguła A: Tylko jedna "prawda" na górze
  - Reguła B: Priorytety (1000+ points dla PAYMENT → 100 points dla INFO)
  - Reguła C: Blokady międzyakcyjne
  - Reguła D: SLA/terminy z badge "Pilne"
  - Reguła E: Time to complete (15-60 sek)
- Deep linking system
- Helper functions: getPriorityScore, isActionBlockedByOther, addUrgencyBadge

### 3. Event Catalog Extension

**activityEventCatalog.ts** (`/data/activityEventCatalog.ts`)
- Dodano event: `INVITE_COLLABORATORS_SUGGESTED`
- Copy PL/EN: "Zaproś współpracowników do podglądu projektu"

**activityFeed.ts** (`/types/activityFeed.ts`)
- Dodano typ: `INVITE_COLLABORATORS_SUGGESTED` do EventType union

### 4. Dokumentacja

**next-action-engine.md** (`/docs/next-action-engine.md`)
- Pełna dokumentacja systemu (14 sekcji)
- Algorytm priorytetyzacji
- Mapowanie Event → NextActionCard dla 15+ eventów
- Deep links system
- Copy guidelines (premium concierge tone)
- Testing scenarios
- Future enhancements

### 5. Demo Page

**NextActionEngineDemoPage** (`/pages/NextActionEngineDemoPage.tsx`)
- 12 scenariuszy demo
- Wszystkie stany kart: OPEN, DONE, BLOCKED
- Interaktywne CTA
- Dostęp przez: `/?demo=next-action-engine`

---

## 🚀 Jak Użyć

### Basic Usage

```tsx
import { NextActionStack } from './components/client/NextActionStack';
import { mapEventToNextActionCard } from './services/nextActionEngineV2';

function ClientDashboard({ order }) {
  // Map events to action cards
  const actions = [
    mapEventToNextActionCard('PAYMENT_REQUIRED', order),
    mapEventToNextActionCard('BRIEF_REQUIRED', order, { briefCompleteness: 30 }),
    mapEventToNextActionCard('CREW_PROPOSED', order),
  ].filter(Boolean);
  
  return (
    <NextActionStack 
      actions={actions}
      maxCards={3}
      onActionClick={(actionId) => console.log('Action clicked:', actionId)}
    />
  );
}
```

### With Priority & Blocking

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

---

## 🧪 Testing

### Demo Mode

Otwórz w przeglądarce:
```
http://localhost:5173/?demo=next-action-engine
```

### Dostępne Scenariusze

1. **payment** - Nieopłacony projekt
2. **rush** - Rush decision (termin zbyt szybki)
3. **brief** - Brief incomplete
4. **approval** - Task approval required
5. **additionalCost** - Dodatkowy koszt wymaga decyzji
6. **consultationNoShow** - Consultation no-show
7. **crew** - Crew proposed
8. **invite** - Invite collaborators
9. **legal** - Legal doc shared
10. **license** - License payment required
11. **multiple** - 3 karty jednocześnie
12. **all** - Wszystkie 6+ kart

---

## 📋 Mapowanie Event → NextActionCard

### Płatności (Priority: 1000)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| PAYMENT_REQUIRED | Opłać projekt, żebyśmy mogli wystartować | 30 sek | Opłać teraz |
| PAYMENT_FAILED | Płatność nie przeszła — spróbuj ponownie | 2 min | Spróbuj ponownie |
| RIGHTS_LICENSE_PAYMENT_REQUIRED | Opłać licencje do wizerunku / wykonań | 1 min | Opłać licencje |

### Rush (Priority: 900)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| RUSH_DETECTED | Wybrany termin jest zbyt szybki | 30 sek | Zmień termin (rekomendowane) |

### Brief (Priority: 800)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| BRIEF_REQUIRED | Uzupełnij brief w 2 minuty | 2 min | Uzupełnij brief |
| ASSET_MISSING_BLOCKER | Brakuje materiałów (assetów) do startu | 3 min | Dodaj teraz |

### Akceptacje (Priority: 700)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| TASK_APPROVAL_REQUIRED | Zatwierdź etap: {taskName} | 15-60 sek | Zatwierdź |
| BRIEF_REVIEW_REQUESTED | Opiekun zaproponował zmiany w briefie | 2 min | Zatwierdź |
| ADDITIONAL_COST_PROPOSED | Wymaga decyzji: dodatkowy koszt {amount} | 30 sek | Zatwierdź / Odrzuć |

### Konsultacje (Priority: 500-580)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| CONSULTATION_OFFERED | Umów rozmowę ze specjalistą | 2 min | Umów termin |
| CONSULTATION_BOOKED | Konsultacja zaplanowana: {date} | 3 min | Zobacz szczegóły |
| CONSULTATION_NO_SHOW_CLIENT | Nie udało się połączyć — wybierz nowy termin | 2 min | Umów nowy termin |

### Ekipy (Priority: 500)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| CREW_PROPOSED | Proponowani wykonawcy Twojego projektu | 3 min | Zobacz wykonawców |
| GEAR_MISSING_RENTAL_PLANNED | Sprzęt zostanie dobrany z rentalu | 2 min | Zobacz rental |

### Współpracownicy (Priority: 400)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| INVITE_COLLABORATORS_SUGGESTED | Zaproś współpracowników do podglądu projektu | 2 min | Zaproś osoby |

### Legal (Priority: 600-650)

| Event Type | Title PL | Time | CTA |
|------------|----------|------|-----|
| LEGAL_DOC_SHARED_WITH_CLIENT | Udostępniono dokument: {docName} | 5 min | Otwórz dokument |
| RIGHTS_LICENSE_COST_ESTIMATE_SENT | Wymaga akceptacji: wynagrodzenia licencyjne | 2 min | Zatwierdź |

---

## 🎨 Copy Guidelines

### ✅ Dobre przykłady (Premium Concierge)
- "Opłać projekt, żebyśmy mogli wystartować"
- "Uzupełnij brief w 2 minuty"
- "Zespół czeka na Twoją akceptację"
- "Priorytetowa obsługa"
- "Opiekun produkcji"

### ❌ Złe przykłady
- "Premium client" (unikaj badge "Premium")
- "Proszę opłacić" (za formalne)
- "Wymagane natychmiast" (za agresywne)
- "Bez tego nie ruszymy" (za negatywne)

---

## 🔗 Deep Links

Format:
```
/project/{id}/{tab}?{params}
```

Przykłady:
```
/project/123/payments?payNow=true
/project/123/brief?focus=missingFields
/project/123/consultation?pickSlot=true
/project/123/crew?mode=proposed
/project/123/legal?tab=licenses&pay=true
/wizard/step/9?resolve=rush&option=reschedule
```

---

## 🏗️ Architecture

```
Event Generator → Activity Feed + Next Action Engine
                      ↓                    ↓
                  Feed Events       NextActionCards
                      ↓                    ↓
              ActivityFeedEnhanced  NextActionStack
```

---

## 📦 Files Created/Modified

### Created:
1. `/components/client/NextActionCard.tsx`
2. `/components/client/NextActionStack.tsx`
3. `/services/nextActionEngineV2.ts`
4. `/docs/next-action-engine.md`
5. `/pages/NextActionEngineDemoPage.tsx`
6. `/NEXT_ACTION_ENGINE_IMPLEMENTATION.md` (this file)

### Modified:
1. `/data/activityEventCatalog.ts` - added `INVITE_COLLABORATORS_SUGGESTED`
2. `/types/activityFeed.ts` - added `INVITE_COLLABORATORS_SUGGESTED` to EventType
3. `/App.tsx` - added routing for demo page

---

## ✨ Next Steps

1. **Integracja z Client Mission Control Dashboard**
   - Zamień `NextActionHero` na `NextActionStack`
   - Dodaj real-time event generation

2. **Backend Integration**
   - Webhook z Supabase on event trigger
   - Real-time priority re-calculation
   - Event persistence

3. **Analytics**
   - Track CTA clicks
   - Measure time-to-complete
   - A/B test różnych copy variants

4. **Mobile**
   - Push notifications dla pilnych akcji
   - Responsive design dla mobile

5. **AI Enhancements**
   - GPT-4 generuje personalizowane copy
   - Predictive actions based on user behavior

---

## 🐛 Known Issues

Brak! System gotowy do testowania.

---

## 📞 Support

- **Docs:** `/docs/next-action-engine.md`
- **Demo:** `/?demo=next-action-engine`
- **Issues:** GitHub Issues

---

**Status:** ✅ Implementation Complete
**Date:** 2025-12-26
**Version:** 1.0.0
