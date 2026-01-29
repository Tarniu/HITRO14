# Brand Consultation: Modal Nieodwołalnej Akceptacji przez Talenta

## Cel

Zapewnić, że talent w pełni rozumie konsekwencje potwierdzenia konsultacji i że decyzja jest świadoma i nieodwołalna (bez zgody PM/admina).

---

## Trigger

Talent klika przycisk **"Potwierdź konsultację"** / **"Confirm Attendance"** w sekcji Brand Consultations.

---

## Modal (Blocking)

### Struktura

**Tytuł**: „Potwierdzasz prowadzenie konsultacji?"

**Lead** (1 zdanie): „To rezerwuje Twój czas i uruchamia zobowiązania wobec klienta."

**Sekcja: Co to oznacza** (3 bullet points):
1. „Zobowiązujesz się być obecny/a o ustalonej godzinie."
2. „Jeśli potrzebujesz przełożyć — zgłaszasz to najpóźniej **12 godzin wcześniej**."
3. „W razie nieobecności system uruchomi procedurę zastępstwa + zapis w Twojej niezawodności."

**Sekcja: Checkboxy** (wymagane do aktywacji CTA):
- [ ] „Rozumiem, że tej decyzji nie można cofnąć samodzielnie."
- [ ] „Mam pewność co do terminu i dostępności."

**CTA Buttons**:
- **Primary**: "Tak, potwierdzam (decyzja ostateczna)" — disabled dopóki oba checkboxy nie zaznaczone
- **Secondary**: "Wróć" — zamyka modal, nic nie zmienia

**UX detale**:
- Mały tekst (tooltip/info): „Jeśli wydarzy się nagła sytuacja losowa, zgłoś 'Emergency' w konsultacji — opiekun produkcji pomoże."
- Primary CTA ma wyraźny, purpurowy kolor z shadow — wizualnie "ostateczna decyzja"

---

## Logika po potwierdzeniu

Po kliknięciu **"Tak, potwierdzam"**:

1. **Backend call**: `POST /api/consultations/:id/accept-final`
   - Aktualizuje `consultation.confirmedByTalent = true`
   - Zapisuje `consultation.talentAcceptedAt = new Date().toISOString()`
   - Blokuje możliwość "odkliknięcia" przez talenta
   - Aktualizuje status konsultacji na `TalentAccepted`

2. **Notification**:
   - Wysyła powiadomienie do klienta: "Specjalista potwierdził konsultację"
   - Wysyła reminder do talenta 24h przed konsultacją
   - Wysyła reminder do talenta 1h przed konsultacją
   - Wysyła reminder do talenta 15 min przed konsultacją (+ link "Start session")

3. **UI Update**:
   - Badge zmienia się z "Awaiting confirmation" (orange) na "Confirmed" (green)
   - Przycisk "Confirm Attendance" znika
   - Pojawia się informacja o możliwości zgłoszenia emergency

4. **Możliwe akcje po akceptacji**:
   - Talent może tylko zgłosić **"Request Reschedule"** (wymaga powodu + akceptacji PM)
   - Talent może zgłosić **"Emergency"** (natychmiastowy kontakt z PM)
   - Talent NIE może sam anulować ani zmienić terminu

---

## Stany UI

### Przed akceptacją
```
[Badge: Awaiting confirmation (orange)]
[Button: Confirm Attendance (purple, primary)]
```

### Po akceptacji
```
[Badge: Confirmed (green)]
[Info: W razie nagłej sytuacji użyj przycisku "Emergency"]
[Button: Request Reschedule (gray, secondary)]
[Button: Emergency (red, outline)]
```

---

## Copy Guide

### Tytuł
- ✅ "Potwierdzasz prowadzenie konsultacji?"
- ❌ "Czy na pewno chcesz potwierdzić?"
- ❌ "Ostatnia szansa na rezygnację"

### Lead
- ✅ "To rezerwuje Twój czas i uruchamia zobowiązania wobec klienta."
- ❌ "Nie będziesz mógł się wycofać."
- ❌ "Ta decyzja jest nieodwołalna."

### Checkboxy
- ✅ "Rozumiem, że tej decyzji nie można cofnąć samodzielnie."
- ✅ "Mam pewność co do terminu i dostępności."
- ❌ "Akceptuję ryzyko kar"
- ❌ "Rozumiem konsekwencje"

### CTA
- ✅ "Tak, potwierdzam (decyzja ostateczna)"
- ❌ "Potwierdź"
- ❌ "Akceptuję"
- ❌ "OK"

---

## Edge Cases

### 1. Talent klika "Wróć"
- Modal się zamyka
- Nic nie jest zapisane
- Konsultacja pozostaje w stanie "Awaiting confirmation"

### 2. Talent klika poza modal (backdrop)
- Nie zamyka się (blocking modal)
- Wymaga kliknięcia "Wróć" lub "Potwierdź"

### 3. Talent odświeża stronę po potwierdzeniu
- Status "Confirmed" jest już zapisany w bazie
- Modal nie pojawia się ponownie
- UI pokazuje stan "Confirmed"

### 4. Talent próbuje potwierdzić 2× tę samą konsultację
- Backend sprawdza `confirmedByTalent === true`
- Zwraca błąd "Already confirmed"
- Frontend nie pozwala na ponowne kliknięcie (button is hidden)

---

## Backend API Contract

### Endpoint
```
POST /api/consultations/:consultationId/accept-final
```

### Request Body
```json
{
  "talentId": "talent-brand-specialist-1",
  "confirmedAt": "2025-01-02T14:30:00.000Z"
}
```

### Response (Success)
```json
{
  "success": true,
  "consultation": {
    "id": "consultation-123",
    "confirmedByTalent": true,
    "talentAcceptedAt": "2025-01-02T14:30:00.000Z",
    "sessionStatus": "TalentAccepted"
  },
  "message": "Consultation confirmed successfully. Client has been notified."
}
```

### Response (Error - Already Confirmed)
```json
{
  "success": false,
  "error": "ALREADY_CONFIRMED",
  "message": "This consultation has already been confirmed."
}
```

### Response (Error - Too Late)
```json
{
  "success": false,
  "error": "TOO_LATE",
  "message": "Cannot confirm consultation less than 12 hours before start time."
}
```

---

## Testing Checklist

- [ ] Modal pojawia się po kliknięciu "Confirm Attendance"
- [ ] Primary CTA disabled bez zaznaczonych checkboxów
- [ ] Primary CTA enabled po zaznaczeniu obu checkboxów
- [ ] "Wróć" zamyka modal bez zapisywania
- [ ] "Potwierdź" zapisuje w bazie i zmienia status
- [ ] Po potwierdzeniu badge zmienia się na "Confirmed"
- [ ] Po potwierdzeniu przycisk "Confirm Attendance" znika
- [ ] Backend blokuje ponowne potwierdzanie
- [ ] Notyfikacje wysyłane do klienta i talenta

---

## Future Enhancements

1. **Calendar Integration**: Po potwierdzeniu auto-dodaj event do Google Calendar talenta
2. **SMS Confirmation**: Wyślij SMS reminder 1h przed konsultacją
3. **Auto-reschedule**: Jeśli talent nie potwierdzi 24h przed konsultacją, auto-propose reschedule
4. **AI Scheduling**: Sugeruj optymalne sloty bazując na historii punktualności talenta
