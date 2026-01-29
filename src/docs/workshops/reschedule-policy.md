# RESCHEDULE POLICY - Outcome Workshop

**Version**: 1.0.0  
**Last Updated**: 2025-12-26

---

## Overview

System Outcome Workshop pozwala klientom przełożyć termin spotkania **bez ponownej płatności** w ramach opłaconego pakietu. To kluczowa część "concierge experience" - dajemy klientom swobodę, nie karząc za zmiany planów.

---

## Core Principles

### 1. No Payment Required

Klient płaci raz za pakiet (np. 60 min za 399 PLN). Może wykorzystać te minuty w dowolnym terminie - reschedule nie kosztuje extra.

**Dlaczego?**
- Życie się zdarza - ludzie chorują, mają nagłe spotkania
- Wolimy przełożony warsztat niż missed (no-show)
- Trust > Control - klient czuje się szanowany

### 2. Reasonable Limits

**Maksymalnie 3 reschedule** na jeden pakiet.

**Dlaczego limit?**
- Chronimy czas PM/Producer
- Zapobiegamy "endless rescheduling"
- Motywujemy do finalizacji

**Co po 3×?**
- System blokuje dalsze reschedule
- Klient może:
  - Kupić nowy pakiet
  - Poprosić o manual override (admin)

### 3. Advance Notice (24h)

Klient musi przełożyć **minimum 24h przed** spotkaniem.

**Dlaczego?**
- PM potrzebuje czasu na reorganizację kalendarza
- Slot może zostać przekazany innemu klientowi
- Respect dla czasu PM

**Wyjątek**: Jeśli klient missed (no-show) → może przełożyć bez 24h notice.

---

## Use Cases

### ✅ Case 1: Planned Reschedule (Standard)

**Scenario**:
- Klient ma warsztat 15 stycznia, 10:00
- 10 stycznia (5 dni przed) decyduje przełożyć

**Flow**:
1. Klient klika "Zmień termin"
2. System sprawdza:
   - `rescheduleCount < 3` ✅
   - `hoursUntil > 24` ✅
3. Pokazuje modal z info: "Masz opłacone 60 minut - wybierz nowy termin"
4. Klient wybiera nowy termin (np. 22 stycznia, 14:00)
5. System:
   - Aktualizuje `workshop.scheduledDate/Time`
   - `rescheduleCount++` (teraz = 1)
   - Dodaje entry do `rescheduleHistory`
   - Aktualizuje kalendarz PM
   - Wysyła nowe potwierdzenie

**Result**: ✅ Reschedule successful

---

### ✅ Case 2: Missed (No-show) → Reschedule

**Scenario**:
- Klient miał warsztat 15 stycznia, 10:00
- Nie przyszedł (no-show)
- Status → `missed`

**Flow**:
1. Klient widzi kartę:
   ```
   ⚠️ Nie dotarłeś na spotkanie
      Nic się nie stało. Wybierz nowy termin — bez dopłat.
      
      [Umów nowy termin]
   ```
2. Klient klika "Umów nowy termin"
3. System sprawdza:
   - `isPaid` ✅
   - `rescheduleCount < 3` ✅
   - **NIE** sprawdza 24h notice (bo missed)
4. Pokazuje modal reschedule
5. Klient wybiera nowy termin
6. System:
   - Status → `scheduled`
   - `rescheduleCount++`
   - Aktualizuje kalendarz
   - Wysyła potwierdzenie

**Result**: ✅ Reschedule successful (bez kary)

---

### ✅ Case 3: Multiple Reschedules (Within Limit)

**Scenario**:
- Klient przełożył 2 razy już
- Chce przełożyć 3ci raz (ostatni dozwolony)

**Flow**:
1. Klient klika "Zmień termin"
2. System sprawdza:
   - `rescheduleCount = 2` (limit = 3) ✅
3. Pokazuje modal z info:
   ```
   ℹ️ To Twoje ostatnie przełożenie
      Masz opłacone 60 minut. To będzie Twoje ostatnie przełożenie 
      (3/3). Wybierz termin, który na pewno Ci pasuje.
   ```
4. Klient wybiera termin
5. System:
   - `rescheduleCount++` (teraz = 3)
   - Aktualizuje termin

**Result**: ✅ Reschedule successful (last one)

---

### ❌ Case 4: Exceeded Limit

**Scenario**:
- Klient przełożył już 3 razy
- Chce przełożyć 4ty raz

**Flow**:
1. Klient klika "Zmień termin"
2. System sprawdza:
   - `rescheduleCount = 3` (limit = 3) ❌
3. Pokazuje error modal:
   ```
   ❌ Nie można przełożyć warsztatu
      Osiągnąłeś limit przełożeń (3/3). Opcje:
      
      - Zrealizuj warsztat w obecnym terminie
      - Kup nowy pakiet warsztatu
      - Skontaktuj się z opiekunem (manual override)
      
      [Zamknij]  [Kontakt z opiekunem]
   ```

**Result**: ❌ Reschedule blocked

**Opcje klienta**:
- Zrealizować warsztat w obecnym terminie
- Kupić nowy pakiet (pełna cena)
- Poprosić o admin override (wyjątek)

---

### ❌ Case 5: Too Late (<24h)

**Scenario**:
- Klient ma warsztat jutro o 10:00
- Dziś o 15:00 chce przełożyć (tylko 19h przed)

**Flow**:
1. Klient klika "Zmień termin"
2. System sprawdza:
   - `hoursUntil = 19` (<24h) ❌
3. Pokazuje error modal:
   ```
   ❌ Zbyt późno na przełożenie
      Musisz przełożyć minimum 24h przed spotkaniem. 
      
      Opcje:
      - Zrealizuj warsztat w obecnym terminie
      - Skontaktuj się z opiekunem (urgent reschedule)
      
      [Zamknij]  [Kontakt z opiekunem]
   ```

**Result**: ❌ Reschedule blocked

**Wyjątek**: Admin może ręcznie przełożyć (if PM agrees).

---

## Technical Implementation

### Check Function

```typescript
function canRescheduleWorkshop(workshop: WorkshopOrder): {
  canReschedule: boolean;
  reason?: string;
} {
  // 1. Check if paid
  if (!workshop.isPaid) {
    return {
      canReschedule: false,
      reason: 'Workshop must be paid first'
    };
  }
  
  // 2. Check reschedule limit
  if (workshop.rescheduleCount >= WORKSHOP_RESCHEDULE_POLICY.maxReschedules) {
    return {
      canReschedule: false,
      reason: `Maximum reschedules (${WORKSHOP_RESCHEDULE_POLICY.maxReschedules}) reached`
    };
  }
  
  // 3. Check valid state
  const validStates: WorkshopOrderStatus[] = [
    'scheduled',
    'missed', // Can reschedule after no-show
    'rescheduled'
  ];
  
  if (!validStates.includes(workshop.status)) {
    return {
      canReschedule: false,
      reason: 'Workshop cannot be rescheduled in current state'
    };
  }
  
  // 4. Check advance notice (if scheduled, not missed)
  if (workshop.status === 'scheduled' && workshop.scheduledDate && workshop.scheduledTime) {
    const scheduledDateTime = new Date(`${workshop.scheduledDate}T${workshop.scheduledTime}`);
    const now = new Date();
    const hoursUntil = (scheduledDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntil < WORKSHOP_RESCHEDULE_POLICY.advanceNoticeHours) {
      return {
        canReschedule: false,
        reason: `Must reschedule at least ${WORKSHOP_RESCHEDULE_POLICY.advanceNoticeHours}h before`
      };
    }
  }
  
  return { canReschedule: true };
}
```

### Reschedule Entry

```typescript
type WorkshopRescheduleEntry = {
  id: string;
  fromDate: string; // Old date
  fromTime: string; // Old time
  toDate: string;   // New date
  toTime: string;   // New time
  reason?: string;  // Optional reason (from client)
  rescheduledBy: string; // User ID (client or PM)
  rescheduledByName: string;
  rescheduledAt: string; // ISO datetime
};

// Example:
{
  id: 'rsch_001',
  fromDate: '2025-01-15',
  fromTime: '10:00',
  toDate: '2025-01-22',
  toTime: '14:00',
  reason: 'Unexpected meeting',
  rescheduledBy: 'client_123',
  rescheduledByName: 'Jan Kowalski',
  rescheduledAt: '2025-01-10T15:30:00Z'
}
```

### Update Workshop

```typescript
function rescheduleWorkshop(
  workshop: WorkshopOrder,
  newDate: string,
  newTime: string,
  reason?: string
): WorkshopOrder {
  const rescheduleEntry: WorkshopRescheduleEntry = {
    id: `reschedule_${Date.now()}`,
    fromDate: workshop.scheduledDate || '',
    fromTime: workshop.scheduledTime || '',
    toDate: newDate,
    toTime: newTime,
    reason,
    rescheduledBy: currentUserId,
    rescheduledByName: currentUserName,
    rescheduledAt: new Date().toISOString()
  };
  
  return {
    ...workshop,
    status: 'scheduled',
    scheduledDate: newDate,
    scheduledTime: newTime,
    scheduledDateFormatted: formatDate(newDate),
    rescheduleCount: workshop.rescheduleCount + 1,
    rescheduleHistory: [...workshop.rescheduleHistory, rescheduleEntry],
    updatedAt: new Date().toISOString()
  };
}
```

---

## Notifications

### On Reschedule

**Email** (to Client):
```
Subject: Warsztat przełożony - [Project Name]

Cześć [Client Name],

Twój warsztat został przełożony:

Stary termin: poniedziałek, 15 stycznia 2025 • 10:00
Nowy termin: poniedziałek, 22 stycznia 2025 • 14:00

Pakiet: Outcome Sprint (60 min)
Prowadzący: Anna Kowalska • Senior Producer

Link do spotkania: [meeting link]

Pamiętaj:
- Możesz jeszcze przełożyć 2 razy bez dopłat
- Przełożenie musi być min. 24h przed spotkaniem

Pozdrawiam,
[System]
```

**Email** (to PM):
```
Subject: Workshop rescheduled - [Client Name]

[Client Name] rescheduled their workshop:

Old: Mon, Jan 15, 2025 • 10:00
New: Mon, Jan 22, 2025 • 14:00

Package: Outcome Sprint (60 min)
Reschedule count: 1/3

Calendar updated automatically.
```

**SMS** (to Client):
```
HITRO: Twój warsztat przełożony na 22.01.2025, 14:00. 
Potwierdzenie na email. Link do spotkania: [short link]
```

---

## Analytics

### Track Events

```typescript
// On reschedule
trackWorkshopEvent('workshop_rescheduled', workshop, {
  rescheduleCount: workshop.rescheduleCount,
  reason: rescheduleEntry.reason,
  daysBefore: calculateDaysBefore(workshop.scheduledDate, newDate)
});

// On reschedule limit reached
trackWorkshopEvent('workshop_reschedule_limit_reached', workshop, {
  totalReschedules: 3
});

// On missed + rescheduled
trackWorkshopEvent('workshop_missed_rescheduled', workshop, {
  missedDate: workshop.missedAt,
  newDate: newDate
});
```

### Metrics

1. **Reschedule Rate**: `workshops_rescheduled / workshops_scheduled`
   - Target: <30%

2. **Avg Reschedule Count**: `sum(rescheduleCount) / workshops_rescheduled`
   - Target: <1.5

3. **Late Reschedule Attempts**: `reschedule_blocked_24h / total_reschedule_attempts`
   - Target: <10%

4. **Limit Exceeded Rate**: `reschedule_blocked_limit / total_reschedule_attempts`
   - Target: <5%

5. **Missed → Rescheduled Rate**: `missed_then_rescheduled / total_missed`
   - Target: >70%

---

## Admin Override

### When to Use

PM/Admin może ręcznie override policy w przypadkach:
- Siła wyższa (choroba, wypadek)
- Błąd systemu (double booking)
- VIP client (strategic override)

### How to Override

```typescript
function adminOverrideReschedule(
  workshop: WorkshopOrder,
  newDate: string,
  newTime: string,
  reason: string,
  adminId: string
): WorkshopOrder {
  // Bypass all checks
  const rescheduleEntry: WorkshopRescheduleEntry = {
    id: `reschedule_admin_${Date.now()}`,
    fromDate: workshop.scheduledDate || '',
    fromTime: workshop.scheduledTime || '',
    toDate: newDate,
    toTime: newTime,
    reason: `[ADMIN OVERRIDE] ${reason}`,
    rescheduledBy: adminId,
    rescheduledByName: 'Admin Override',
    rescheduledAt: new Date().toISOString()
  };
  
  return {
    ...workshop,
    status: 'scheduled',
    scheduledDate: newDate,
    scheduledTime: newTime,
    rescheduleHistory: [...workshop.rescheduleHistory, rescheduleEntry],
    updatedAt: new Date().toISOString()
    // Note: rescheduleCount NOT incremented for admin override
  };
}
```

---

## Edge Cases

### 1. PM nie jest dostępny w nowym terminie

**Problem**: Klient wybiera termin, ale PM ma już spotkanie.

**Solution**:
- System sprawdza PM calendar availability przed pokazaniem slotów
- Jeśli konflikt → slot wyszarzony + tooltip "PM niedostępny"
- Jeśli PM calendar nie zsynchronizowany → pokazuje wszystkie sloty + warning

### 2. Klient reschedule podczas "starting soon"

**Problem**: Workshop za 10 min, klient chce przełożyć.

**Solution**:
- System blokuje (24h policy)
- Pokazuje: "Za późno - spotkanie zaczyna się za chwilę. Dołącz lub skontaktuj się z opiekunem."

### 3. Klient reschedule na sobotę/niedzielę

**Problem**: PM nie pracuje w weekendy.

**Solution**:
- System generuje sloty tylko dla dni roboczych (Mon-Fri)
- Sobota/niedziela nie pokazują się w kalendarzu

### 4. Klient missed → reschedule → missed again

**Problem**: Klient przełożył po no-show, ale znów nie przyszedł.

**Solution**:
- Status → `missed` again
- `rescheduleCount++` (dalej liczy się do limitu)
- Może przełożyć jeszcze raz (jeśli <3)
- Po 3 missedach → system sugeruje "Czy na pewno chcesz ten warsztat?"

---

## Best Practices

### For Clients

1. **Planuj z wyprzedzeniem** - wybierz termin, który na pewno Ci pasuje
2. **Przełóż wcześnie** - minimum 24h przed (lepiej 48h+)
3. **Limit 3× to hint** - jeśli przełożyłeś 2×, trzeci raz powinien być finalny
4. **Missed? Nie panikuj** - możesz wybrać nowy termin bez kary

### For PMs

1. **Monitor reschedule patterns** - jeśli klient przełożył 2×, przypilnuj 3ci termin
2. **Be flexible for missed** - życie się zdarza, nie karać klienta
3. **Use admin override sparingly** - tylko w wyjątkowych sytuacjach
4. **Sync calendar** - żeby sloty były accurate

### For System

1. **Show empathy** - nie używaj karnego języka ("exceeded limit" → "osiągnąłeś dostępne przełożenia")
2. **Suggest alternatives** - jeśli blocked → "Kontakt z opiekunem" / "Kup nowy pakiet"
3. **Track metrics** - monitoruj reschedule rate (jeśli >40% → investigate why)

---

**Created**: 2025-12-26  
**Version**: 1.0.0  
**Status**: Production Ready ✅
