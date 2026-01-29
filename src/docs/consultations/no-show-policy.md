# Brand Consultation: No-Show Policy & Recovery Playbook

## Cel

Chronić klienta przed no-show talenta, zapewnić szybkie zastępstwo, i utrzymać wysoką niezawodność talentów — wszystko bez "karzącej" narracji w UI klienta.

---

## Statusy Konsultacji

Konsultacja może mieć następujące statusy:

| Status | Opis | Widoczny dla klienta | Widoczny dla talenta | Widoczny dla PM |
|--------|------|----------------------|----------------------|-----------------|
| `Scheduled` | Zaplanowana, talent jeszcze nie zaakceptował | "Zaplanowana" | "Awaiting confirmation" | "Pending talent accept" |
| `TalentAccepted` | Talent zaakceptował nieodwołalnie | "Potwierdzona" | "Confirmed" | "Confirmed" |
| `StartingSoon` | 15 min przed startem | "Zaczynamy za moment" | "Starts in 15 min" | "Starting soon" |
| `InProgress` | Trwa | "W trakcie" | "In progress" | "In progress" |
| `Completed` | Zakończona sukcesem | "Zakończona" | "Completed" | "Completed" |
| `TalentLate` | Talent się spóźnia (5-10 min) | "Trwa" | "Late - join now!" | "Talent late (T+5min)" |
| `TalentNoShow` | Talent nie pojawił się (>10 min) | "Jesteśmy na tym" | "No-show recorded" | "RECOVERY NEEDED" |
| `ClientNoShow` | Klient nie pojawił się | "Nie dołączyłeś" | "Client no-show" | "Client no-show" |
| `Rescheduled` | Przełożona | "Przełożona" | "Rescheduled" | "Rescheduled" |
| `RecoveredWithBackup` | Uratowana zastępstwem | "Zmiana specjalisty" | "Replaced by backup" | "Recovered" |
| `Cancelled` | Anulowana | "Anulowana" | "Cancelled" | "Cancelled" |

---

## Wykrywanie Nieobecności Talenta (Automatycznie)

### Timeline

**T-15 min**: 
- System zmienia status na `StartingSoon`
- Wysyła push/email/SMS do talenta: "Start za 15 min" + link "Prepare"

**T-5 min**:
- Wysyła kolejny push/SMS: "Start za 5 min" + link **"Start Session"**
- System oczekuje kliknięcia "Start Session"

**T+0 min** (scheduled start):
- Jeśli talent NIE kliknął "Start Session" → monitor przez 5 min

**T+5 min**:
- Jeśli nadal brak kliknięcia "Start Session" → status `TalentLate`
- Alert do PM: "Talent late (5 min)"
- Wysyła SMS do talenta: "Jesteś spóźniony 5 min — dołącz TERAZ"

**T+10 min**:
- Jeśli nadal brak kliknięcia → status `TalentNoShow`
- **Uruchom procedurę ratunkową (Recovery Playbook)**

### Logika wykrywania

```typescript
function checkConsultationStatus(consultation: Consultation) {
  const now = new Date();
  const scheduledTime = new Date(consultation.scheduledDateTime);
  const diffMinutes = (now.getTime() - scheduledTime.getTime()) / (1000 * 60);
  
  // T-15: Reminder
  if (diffMinutes >= -15 && diffMinutes < 0) {
    if (consultation.sessionStatus !== 'StartingSoon') {
      updateStatus(consultation, 'StartingSoon');
      sendReminder(consultation, 'starting-soon');
    }
  }
  
  // T+5: Late
  if (diffMinutes >= 5 && !consultation.startedAt) {
    if (consultation.sessionStatus !== 'TalentLate') {
      updateStatus(consultation, 'TalentLate');
      alertPM(consultation, 'talent-late');
      sendUrgentSMS(consultation.specialistId, 'You are 5 min late');
    }
  }
  
  // T+10: No-show → Recovery
  if (diffMinutes >= 10 && !consultation.startedAt) {
    if (consultation.sessionStatus !== 'TalentNoShow') {
      updateStatus(consultation, 'TalentNoShow');
      initiateRecovery(consultation);
    }
  }
}
```

---

## Procedura Ratunkowa (Recovery Playbook)

### Krok 1: Natychmiastowy komunikat do klienta (Concierge)

**W UI klienta** (spokojny ton, bez blame'u):

```
┌─────────────────────────────────────────────────────┐
│ 🛡️ Jesteśmy na tym                                  │
│                                                     │
│ Opiekun produkcji uruchomił zastępstwo — wrócimy   │
│ do Ciebie w ciągu 10 minut z potwierdzeniem.        │
│                                                     │
│ [Chcę poczekać 10 min] [Przełóż na inny termin]    │
└─────────────────────────────────────────────────────┘
```

**NIE pokazuj**:
- ❌ "Specjalista nie dołączył"
- ❌ "Talent zawalił"
- ❌ "Nieobecność specjalisty"

**Zamiast tego**:
- ✅ "Jesteśmy na tym"
- ✅ "Opiekun produkcji się tym zajmuje"
- ✅ "Wrócimy do Ciebie za chwilę"

---

### Krok 2: Backup Switch (jeśli dostępny)

System szuka zastępstwa według priorytetu:

1. **Priorytet 1**: Certified Brand Specialist dostępny TERAZ (w ciągu 10 min)
   - Query: `SELECT * FROM talents WHERE role='brand_specialist' AND availableNow=true AND reliabilityBadge='Wysoka'`
   
2. **Priorytet 2**: Certified Producer (może poprowadzić podstawowe Brand Setup)
   - Query: `SELECT * FROM talents WHERE role='producer' AND canRunBrandConsultation=true AND availableNow=true`
   
3. **Priorytet 3**: PM/Admin (fallback — prowadzi sam lub reschedule)

#### Jeśli backup dostępny:

**PM UI**:
```
┌─────────────────────────────────────────────────────┐
│ 🚨 TALENT NO-SHOW: Anna Wiśniewska (T+10min)         │
│                                                     │
│ Brand: Tarnowski Media                              │
│ Client: Kamil Tarnowski                             │
│                                                     │
│ 📋 Available Backups:                               │
│ • Marta Kowalska (Brand Specialist, 3 min away)     │
│ • Paweł Nowak (Producer, can start now)             │
│                                                     │
│ [Assign Marta as backup (1-click)]                  │
│ [Reschedule with client]                            │
│ [Call client directly]                              │
└─────────────────────────────────────────────────────┘
```

**Po przypisaniu backup**:
- System wysyła email/SMS do klienta:
  ```
  Witaj Kamil,
  
  Konsultację poprowadzi dziś Marta Kowalska (Brand Specialist).
  Link do spotkania pozostaje ten sam: [link]
  
  Przepraszamy za krótką zwłokę — zaczynamy za 5 minut.
  
  — Zespół HITRO
  ```
  
- Status konsultacji: `RecoveredWithBackup`
- `consultation.backupTalentId = 'talent-backup-1'`
- `consultation.recoveryCompletedAt = new Date().toISOString()`

---

### Krok 3: Brak backupu "na teraz"

Jeśli brak dostępnego zastępstwa W TYM MOMENCIE:

**Automatycznie proponuj reschedule** (bez ponownej płatności):

```
Witaj Kamil,

Przepraszamy — z powodu nieprzewidzianej sytuacji musimy przełożyć konsultację.

Wybierz nowy termin (bez dodatkowych kosztów):
• Jutro, 7 stycznia, 10:00
• Wtorek, 8 stycznia, 14:00
• Środa, 9 stycznia, 09:00

[Wybierz termin] [Chcę sam zaproponować termin]

Jako gest przeprosin oferujemy:
🎁 +15 minut dodatkowej konsultacji (gratis)

— Zespół HITRO
```

**Fairness Credits** (opcjonalnie):
- Dodatkowe 15 min gratis
- Priorytet w kolejce
- Darmowy mini-audit brand assets (wartość 500 PLN)

**Ważne**: To jest gest, nie kara. UI nie wspomina o "karach dla talenta" — to kwestia wewnętrzna.

---

## Konsekwencje dla Talenta (Odpowiedzialność, ale Fair)

### 1. Reliability Score (Internal + Partially Public)

Każdy talent ma metryki:

```typescript
type TalentReliabilityMetrics = {
  onTimeRate: number; // % punktualnych sesji (0-100)
  noShowCount: number; // Liczba no-show w ostatnich 90 dniach
  lateCount: number; // Liczba spóźnień w ostatnich 90 dniach
  totalConsultations: number; // Łączna liczba konsultacji
  emergencyCount: number; // Liczba zgłoszonych emergency
  averageLateMinutes: number; // Średnie spóźnienie w minutach
  lastNoShowDate?: string; // Data ostatniego no-show
  probationUntil?: string; // Data końca probation
  isOnProbation: boolean; // Czy jest na probation
  qualityReviewRequired: boolean; // Czy wymaga quality review
  canTakeConsultations: boolean; // Czy może brać nowe konsultacje
}
```

**Widoczne dla klienta** (uproszczone):
```
┌──────────────────────────────────┐
│ Niezawodność: Wysoka ⭐⭐⭐       │
└──────────────────────────────────┘
```

Możliwe wartości:
- **Wysoka**: On-time rate > 95% (3 gwiazdki)
- **Średnia**: On-time rate 85-95% (2 gwiazdki)
- **Weryfikowana**: On-time rate < 85% lub probation (1 gwiazdka)
- **Nowy**: < 5 konsultacji (bez gwiazdek, "Nowy talent")

---

### 2. Automatyczne Konsekwencje Systemowe

#### Po pierwszym no-show:

1. **Automatyczny wpis w logu jakości**
   ```
   [2025-01-06 10:10] Talent no-show: Anna Wiśniewska (consultation-123)
   Reason: Did not join within 10 minutes
   Client: Tarnowski Media
   Recovery: Backup assigned (Marta Kowalska)
   ```

2. **Probation przez 14 dni**:
   - Talent może brać konsultacje, ALE:
   - PM musi zaakceptować każde przypisanie
   - Nie dostaje automatycznych konsultacji premium
   - System wymaga backup talent "on standby"

3. **Powiadomienie do talenta** (bez oskarżeń):
   ```
   Witaj Anna,
   
   Zauważyliśmy, że nie dołączyłaś do konsultacji z Tarnowski Media (6.01, 10:00).
   
   Jeśli wydarzyła się nagła sytuacja — skontaktuj się z PM.
   
   Przez najbliższe 14 dni Twoje konsultacje będą wymagały dodatkowej akceptacji PM.
   
   Jeśli masz pytania, jesteśmy do dyspozycji.
   
   — Zespół HITRO
   ```

#### Po drugim no-show (w ciągu 60 dni):

1. **Quality Review Required**
   - Automatycznie przypisany PM/QA do przeglądu
   - Talent nie może brać nowych konsultacji do czasu review
   - PM kontaktuje się z talentem: rozmowa 1-on-1

2. **Probation przedłużona do 30 dni**

3. **Możliwa blokada roli Brand Specialist**:
   - Jeśli QA stwierdzi, że to nie był wypadek losowy
   - Talent może nadal pracować w innych rolach (np. producer, editor)
   - Blokada roli: 90 dni

#### Po trzecim no-show (w ciągu 90 dni):

1. **Automatyczna blokada konsultacji na 6 miesięcy**
2. **Usunięcie z listy Certified Brand Specialists**
3. **PM decyduje o dalszej współpracy**

---

### 3. Wynagrodzenie Talenta za Konsultacje

**Prosta, czysta polityka**:

| Scenariusz | Payout |
|------------|--------|
| Consultation `Completed` | 100% |
| `TalentLate` (< 10 min) | 90% (jeśli dokończone) |
| `TalentNoShow` | 0% |
| `ClientNoShow` | 100% (chronimy talent) |
| `RecoveredWithBackup` | 0% dla original talent, 100% dla backup |
| `Rescheduled` (przez talent < 12h notice) | 0% |
| `Rescheduled` (przez talent > 12h notice) | 100% przy dokończeniu |
| `Emergency` (zgłoszone przez talent) | PM decision (zazwyczaj 50%) |

**Ważne**: Brak "ręcznych sporów". System automatycznie liczy payout bazując na statusie.

---

## UI/UX: Co Widzą Role

### Klient

**Karta konsultacji** (przed startem):
```
┌────────────────────────────────────────────────┐
│ 📅 Brand Consultation                          │
│                                                │
│ Środa, 8 stycznia, 10:00                       │
│ Anna Wiśniewska (Brand Specialist)             │
│                                                │
│ [Join meeting]                                 │
└────────────────────────────────────────────────┘
```

**Podczas no-show** (spokojnie, bez blame'u):
```
┌────────────────────────────────────────────────┐
│ 🛡️ Jesteśmy na tym                             │
│                                                │
│ Opiekun produkcji uruchomił zastępstwo —      │
│ wrócimy w ciągu 10 minut.                      │
│                                                │
│ [Poczekam 10 min] [Przełóż termin]             │
└────────────────────────────────────────────────┘
```

**Po recovery** (z backup):
```
┌────────────────────────────────────────────────┐
│ ✅ Gotowe                                       │
│                                                │
│ Konsultację poprowadzi Marta Kowalska.        │
│ Zaczynamy za 3 minuty.                         │
│                                                │
│ [Join meeting]                                 │
└────────────────────────────────────────────────┘
```

---

### Talent

**15 min przed startem**:
```
┌────────────────────────────────────────────────┐
│ ⏰ Start za 15 minut                            │
│                                                │
│ Brand Consultation: Tarnowski Media           │
│ Client: Kamil Tarnowski                        │
│                                                │
│ [Prepare] [View details]                       │
└────────────────────────────────────────────────┘
```

**5 min przed startem**:
```
┌────────────────────────────────────────────────┐
│ 🚀 Start za 5 minut!                            │
│                                                │
│ [START SESSION] ← kliknij, aby rozpocząć       │
│ [Emergency - nie mogę dołączyć]                │
└────────────────────────────────────────────────┘
```

**Jeśli spóźniony** (T+5 min):
```
┌────────────────────────────────────────────────┐
│ ⚠️ Jesteś spóźniony 7 minut                     │
│                                                │
│ Klient czeka — dołącz NATYCHMIAST              │
│                                                │
│ [JOIN NOW]                                     │
│ [Emergency - wyjaśnij PM]                      │
└────────────────────────────────────────────────┘
```

**Po no-show** (zapis):
```
┌────────────────────────────────────────────────┐
│ ❌ No-show recorded                             │
│                                                │
│ Konsultacja została zastąpiona.               │
│ Jeśli to był wypadek losowy, skontaktuj się    │
│ z PM natychmiast.                              │
│                                                │
│ Reliability score: 87% → Probation (14 dni)    │
│                                                │
│ [Contact PM] [View details]                    │
└────────────────────────────────────────────────┘
```

---

### PM/Admin

**Alert no-show** (T+10):
```
┌────────────────────────────────────────────────┐
│ 🚨 TALENT NO-SHOW (T+10 min)                    │
│                                                │
│ Consultation: consultation-123                 │
│ Talent: Anna Wiśniewska                        │
│ Client: Kamil Tarnowski (Tarnowski Media)      │
│                                                │
│ 📋 Available Backups:                          │
│ • Marta Kowalska (3 min away) [Assign]         │
│ • Paweł Nowak (available now) [Assign]         │
│                                                │
│ [Reschedule with client]                       │
│ [Call client: +48 123 456 789]                 │
│ [Send apology note (template)]                 │
│ [Grant goodwill credit: +15 min]               │
└────────────────────────────────────────────────┘
```

**1-click actions**:
1. **Assign backup** → auto-wysyła email/SMS do klienta i backup talenta
2. **Reschedule** → otwiera kalendarz z dostępnymi slotami
3. **Call client** → otwiera dialer
4. **Send apology** → auto-wysyła template email
5. **Grant credit** → dodaje 15 min gratis do konta klienta

---

## Progi Czasowe (Time Thresholds)

| Event | Time | Action |
|-------|------|--------|
| T-24h | 24 hours before | Reminder email to talent |
| T-1h | 1 hour before | Reminder SMS to talent |
| T-15min | 15 min before | Status: `StartingSoon`, SMS + push |
| T-5min | 5 min before | "Start session" button active |
| T+0min | Scheduled start | Monitor for talent join |
| T+5min | 5 min late | Status: `TalentLate`, alert PM |
| T+10min | 10 min late | Status: `TalentNoShow`, **initiate recovery** |
| T+15min | 15 min late | Auto-assign backup (if available) |
| T+20min | 20 min late | Force reschedule (if no backup) |

---

## Payout Rules (Automatyczne)

```typescript
function calculateConsultationPayout(consultation: Consultation): number {
  const baseRate = consultation.type === 'short' ? 500 : 2000; // PLN
  
  switch (consultation.sessionStatus) {
    case 'Completed':
      return baseRate; // 100%
      
    case 'TalentLate':
      if (consultation.lateBy && consultation.lateBy <= 10) {
        return baseRate * 0.9; // 90% if finished
      }
      return 0;
      
    case 'TalentNoShow':
      return 0; // 0%
      
    case 'ClientNoShow':
      return baseRate; // 100% - chronimy talent
      
    case 'RecoveredWithBackup':
      return 0; // Backup gets 100%
      
    case 'Rescheduled':
      if (consultation.rescheduleRequestedBy === 'talent') {
        const hoursNotice = getHoursNotice(consultation);
        return hoursNotice >= 12 ? baseRate : 0;
      }
      return baseRate;
      
    case 'Cancelled':
      if (consultation.emergencyRequested) {
        return baseRate * 0.5; // PM decision, default 50%
      }
      return 0;
      
    default:
      return 0;
  }
}
```

---

## Backend API Endpoints

### 1. Initiate Recovery
```
POST /api/consultations/:id/initiate-recovery
```

**Request**: 
```json
{
  "reason": "TalentNoShow",
  "minutesLate": 10
}
```

**Response**:
```json
{
  "success": true,
  "availableBackups": [
    {
      "talentId": "talent-backup-1",
      "name": "Marta Kowalska",
      "etaMinutes": 3,
      "reliabilityBadge": "Wysoka"
    }
  ],
  "rescheduleSlots": [
    "2025-01-07T10:00:00Z",
    "2025-01-08T14:00:00Z"
  ]
}
```

### 2. Assign Backup
```
POST /api/consultations/:id/assign-backup
```

**Request**:
```json
{
  "backupTalentId": "talent-backup-1",
  "originalTalentId": "talent-brand-specialist-1"
}
```

**Response**:
```json
{
  "success": true,
  "consultation": {
    "sessionStatus": "RecoveredWithBackup",
    "backupTalentId": "talent-backup-1",
    "backupTalentName": "Marta Kowalska",
    "recoveryCompletedAt": "2025-01-06T10:15:00Z"
  },
  "notificationsSent": ["client", "backup-talent", "original-talent", "pm"]
}
```

### 3. Record No-Show
```
POST /api/consultations/:id/record-no-show
```

**Request**:
```json
{
  "noShowType": "talent",
  "minutesLate": 10
}
```

**Response**:
```json
{
  "success": true,
  "talentReliability": {
    "noShowCount": 1,
    "onTimeRate": 94.2,
    "probationUntil": "2025-01-20T00:00:00Z",
    "canTakeConsultations": true
  }
}
```

---

## Testing Checklist

- [ ] T+5min: Status zmienia się na `TalentLate`
- [ ] T+10min: Status zmienia się na `TalentNoShow`
- [ ] T+10min: PM dostaje alert
- [ ] T+10min: Klient widzi "Jesteśmy na tym"
- [ ] Backup assignment działa (1-click)
- [ ] Email/SMS do klienta po przypisaniu backup
- [ ] Reschedule bez ponownej płatności
- [ ] Fairness credits są przyznawane
- [ ] Talent reliability score aktualizowany
- [ ] Payout = 0 dla no-show talenta
- [ ] Probation włączona po pierwszym no-show
- [ ] Quality review triggered po drugim no-show

---

## Future Enhancements

1. **AI Prediction**: Przewiduj ryzyko no-show bazując na historii talenta
2. **Auto-backup Assignment**: System sam wybiera najlepszy backup bez PM
3. **Client Compensation**: Automatyczne credity dla klienta po no-show
4. **Talent Coaching**: Auto-send tips dla talentów na probation
5. **Real-time Monitoring**: Live dashboard PM z countdown do konsultacji
