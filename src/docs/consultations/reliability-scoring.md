# Brand Consultation: Reliability Scoring System

## Cel

Utrzymać wysoką jakość konsultacji poprzez transparentny system oceny niezawodności talentów, który:
- **Chroni klientów** przed zawodnymi talentami
- **Motywuje talenty** do punktualności i profesjonalizmu
- **Nie karze za jednorazowe wypadki losowe**
- **Jest automatyczny i obiektywny**

---

## Metryki Niezawodności

Każdy talent ma następujące metryki (aktualizowane w czasie rzeczywistym):

```typescript
type TalentReliabilityMetrics = {
  // Główne metryki
  onTimeRate: number;              // % punktualnych sesji (0-100)
  noShowCount: number;             // Liczba no-show w ostatnich 90 dniach
  lateCount: number;               // Liczba spóźnień w ostatnich 90 dniach
  totalConsultations: number;      // Łączna liczba konsultacji (all time)
  
  // Dodatkowe metryki
  emergencyCount: number;          // Liczba zgłoszonych emergency (ostatnie 90 dni)
  averageLateMinutes: number;      // Średnie spóźnienie w minutach
  lastNoShowDate?: string;         // Data ostatniego no-show
  lastLateDate?: string;           // Data ostatniego spóźnienia
  
  // Statusy
  probationUntil?: string;         // Data końca probation (jeśli aktywna)
  isOnProbation: boolean;          // Czy jest na probation
  qualityReviewRequired: boolean;  // Czy wymaga quality review
  canTakeConsultations: boolean;   // Czy może brać nowe konsultacje
  
  // Historia (ostatnie 12 miesięcy)
  monthlyStats: Array<{
    month: string;                 // "2025-01"
    totalConsultations: number;
    onTime: number;
    late: number;
    noShow: number;
  }>;
}
```

---

## Reliability Badge (Publiczne)

Badge widoczny dla klientów przy wyborze specjalisty:

| Badge | Kryteria | Ikona | Opis dla klienta |
|-------|----------|-------|------------------|
| **Wysoka** | onTimeRate > 95% | ⭐⭐⭐ | "Zawsze punktualny/a i niezawodny/a" |
| **Średnia** | onTimeRate 85-95% | ⭐⭐ | "Niezawodny/a, rzadkie opóźnienia" |
| **Weryfikowana** | onTimeRate < 85% lub probation | ⭐ | "W trakcie weryfikacji jakości" |
| **Nowy** | totalConsultations < 5 | 🆕 | "Nowy specjalista (< 5 konsultacji)" |

**Ważne**: 
- Badge jest uproszczony — klienci NIE widzą szczegółów (np. liczby no-show)
- Nie chcemy "publicznego shame'u", ale klient ma prawo wiedzieć o niezawodności
- Badge aktualizowany co godzinę (nie na żywo)

---

## Obliczanie On-Time Rate

```typescript
function calculateOnTimeRate(talent: Talent): number {
  // Bierzemy konsultacje z ostatnich 90 dni
  const consultations = getConsultations(talent.id, { last: 90, unit: 'days' });
  
  if (consultations.length === 0) {
    return 100; // Brak danych = benefit of the doubt
  }
  
  const onTime = consultations.filter(c => 
    c.sessionStatus === 'Completed' && 
    (!c.lateBy || c.lateBy === 0)
  ).length;
  
  const total = consultations.filter(c =>
    c.sessionStatus === 'Completed' ||
    c.sessionStatus === 'TalentLate' ||
    c.sessionStatus === 'TalentNoShow'
  ).length;
  
  return total > 0 ? Math.round((onTime / total) * 100) : 100;
}
```

**Punktualność = Completed bez spóźnienia**

Nie liczymy:
- `ClientNoShow` (nie wina talenta)
- `Rescheduled` z > 12h notice (fair reschedule)
- `Cancelled` z emergency (wyjątkowa sytuacja)

---

## Automatyczne Konsekwencje

### Level 1: Pierwsze No-Show

**Trigger**: `TalentNoShow` po raz pierwszy w ciągu 90 dni

**Konsekwencje**:
1. Wpis w logu jakości (internal)
2. **Probation na 14 dni**:
   - Talent może brać konsultacje
   - PM musi zaakceptować każde przypisanie
   - System wymaga backup talent "on standby"
3. Email do talenta (fair tone):
   ```
   Witaj [Imię],
   
   Zauważyliśmy, że nie dołączyłeś/aś do konsultacji [data].
   
   Jeśli wydarzyła się nagła sytuacja — skontaktuj się z PM.
   
   Przez najbliższe 14 dni Twoje konsultacje będą wymagały dodatkowej akceptacji PM.
   
   Jeśli masz pytania, jesteśmy do dyspozycji.
   
   — Zespół HITRO
   ```
4. `reliabilityMetrics.isOnProbation = true`
5. `reliabilityMetrics.probationUntil = +14 days`

**Payout**: 0 PLN za konsultację

---

### Level 2: Drugie No-Show (w ciągu 60 dni)

**Trigger**: Drugi `TalentNoShow` w ciągu 60 dni

**Konsekwencje**:
1. **Quality Review Required**:
   - PM automatycznie przypisany do przeglądu
   - Talent NIE może brać nowych konsultacji do czasu review
2. **Probation przedłużona do 30 dni**
3. **Rozmowa 1-on-1 z PM**:
   - PM kontaktuje się z talentem
   - Talent wyjaśnia sytuację
   - PM decyduje: warning vs. temporary block
4. Email z informacją:
   ```
   Witaj [Imię],
   
   To już drugie no-show w krótkim czasie.
   
   PM [Imię PM] skontaktuje się z Tobą w ciągu 24h w celu omówienia sytuacji.
   
   Tymczasowo wstrzymujemy przypisywanie nowych konsultacji.
   
   — Zespół HITRO
   ```

**Możliwe decyzje PM**:
- **Warning**: Probation 30 dni, można wznowić konsultacje
- **Temporary Block**: Blokada konsultacji na 30 dni
- **Role Restriction**: Usunięcie z roli Brand Specialist (można pracować jako Producer/Editor)

**Payout**: 0 PLN

---

### Level 3: Trzecie No-Show (w ciągu 90 dni)

**Trigger**: Trzeci `TalentNoShow` w ciągu 90 dni

**Konsekwencje**:
1. **Automatyczna blokada konsultacji na 6 miesięcy**
2. **Usunięcie z listy Certified Brand Specialists**
3. **PM decyduje o dalszej współpracy**:
   - Możliwa blokada konta
   - Możliwe przeniesienie do innych ról (non-client-facing)
4. Email z ostatecznym ostrzeżeniem:
   ```
   Witaj [Imię],
   
   Po trzecim no-show w krótkim czasie, zmusiliśmy się czasowo zawiesić Twoje konto jako Brand Specialist.
   
   Możesz nadal pracować w innych rolach (Producer, Editor, etc.), ale konsultacje z klientami są zawieszone na 6 miesięcy.
   
   PM [Imię PM] skontaktuje się z Tobą w celu omówienia dalszej współpracy.
   
   — Zespół HITRO
   ```

**Payout**: 0 PLN + możliwa kara umowna (jeśli w umowie)

---

## Konsekwencje dla Spóźnień (Late)

Spóźnienia są **mniej surowe** niż no-show, ale też mają konsekwencje:

### Late (5-10 min)

**Konsekwencje**:
1. Wpis w metrykach (`lateCount++`)
2. **Payout**: 90% (jeśli konsultacja dokończona)
3. Ostrzeżenie email (po 3 spóźnieniach w 30 dni):
   ```
   Witaj [Imię],
   
   Zauważyliśmy kilka spóźnień w ostatnim czasie.
   
   Pamiętaj, że klienci rezerwują czas z wyprzedzeniem — punktualność jest kluczowa.
   
   Jeśli masz problemy z zarządzaniem czasem, zgłoś się do PM po pomoc.
   
   — Zespół HITRO
   ```

### Late (10+ min) → No-Show

Jeśli spóźnienie > 10 min → traktowane jako `TalentNoShow` (patrz Level 1/2/3)

---

## Probation — Co to znaczy?

Podczas **Probation**:

1. ✅ Talent może brać konsultacje
2. ⚠️ Każda konsultacja wymaga akceptacji PM
3. ⚠️ System automatycznie przypisuje backup talent "on standby"
4. ⚠️ Nie dostaje automatycznych konsultacji premium
5. ⚠️ Badge zmienia się na "Weryfikowana" (1 gwiazdka)

**Probation kończy się**:
- Po upływie czasu (14/30 dni)
- **I** po minimum 2 konsultacjach bez problemów

Jeśli podczas probation wystąpi kolejny problem → automatycznie Level 2 lub 3.

---

## Quality Review — Przebieg

**Trigger**:
- 2 no-show w 60 dni
- 5+ late w 30 dni
- Skargi klientów (3+ negative feedback)

**Proces**:
1. PM dostaje alert "Quality Review Required"
2. PM kontaktuje się z talentem (email + telefon)
3. Rozmowa 1-on-1:
   - Talent wyjaśnia sytuację
   - PM ocenia: czy to wypadek losowy, czy pattern
4. PM decyduje:
   - **Pass**: Probation 14 dni, potem normalnie
   - **Warning**: Probation 30 dni + coaching
   - **Temporary Block**: Blokada konsultacji na 30-90 dni
   - **Permanent Block**: Usunięcie z Brand Consultations (na zawsze)

**Dokumentacja**:
- PM zapisuje notatki z rozmowy
- System loguje decyzję
- Talent dostaje email z podsumowaniem

---

## Emergency Request — Jak działa?

**Kiedy talent używa "Emergency"**:

1. Talent klika przycisk **"Emergency"** w konsultacji
2. Modal pojawia się:
   ```
   ┌─────────────────────────────────────────────────┐
   │ ⚠️ Emergency Request                             │
   │                                                 │
   │ Opisz krótko sytuację (PM zostanie powiadomiony │
   │ natychmiast):                                   │
   │                                                 │
   │ [Textarea: np. "Wypadek samochodowy w drodze    │
   │ na konsultację"]                                │
   │                                                 │
   │ [Wyślij (PM dostanie alert w 1 min)]            │
   └─────────────────────────────────────────────────┘
   ```
3. PM dostaje alert SMS + Email natychmiast
4. PM kontaktuje się z talentem + klientem
5. PM decyduje o konsekwencjach:
   - Jeśli prawdziwa emergency (wypadek, choroba) → **Payout 50%** + brak wpływu na reliability score
   - Jeśli "wymówka" → **Payout 0%** + no-show w metrykach

**Ważne**: Emergency nie chroni przed konsekwencjami, ale daje szansę wyjaśnienia + PM może złagodzić kary.

---

## Payout Rules (Automatyczne)

| Scenariusz | Payout | Wpływ na reliability score |
|------------|--------|----------------------------|
| **Completed** (on time) | 100% | ✅ Pozytywny (on-time++) |
| **Completed** (late 1-5 min) | 95% | ⚠️ Neutralny (tolerancja) |
| **Completed** (late 5-10 min) | 90% | ⚠️ Negatywny (late++) |
| **TalentNoShow** | 0% | ❌ Bardzo negatywny (no-show++) |
| **ClientNoShow** | 100% | ✅ Neutralny (nie wina talenta) |
| **RecoveredWithBackup** (original) | 0% | ❌ Bardzo negatywny (no-show++) |
| **RecoveredWithBackup** (backup) | 100% | ✅ Bardzo pozytywny (hero++) |
| **Rescheduled** (talent, > 12h notice) | 100% (przy dokończeniu) | ✅ Neutralny (fair) |
| **Rescheduled** (talent, < 12h notice) | 0% | ⚠️ Negatywny (late++) |
| **Emergency** (approved by PM) | 50% | ⚠️ Neutralny (PM decision) |
| **Emergency** (rejected by PM) | 0% | ❌ Negatywny (no-show++) |

---

## UI dla Talenta — Reliability Dashboard

Talent widzi swoje metryki w profilu:

```
┌──────────────────────────────────────────────────┐
│ 📊 Niezawodność Konsultacji                      │
│                                                  │
│ On-time rate: 96.4% ⭐⭐⭐ (Wysoka)                │
│                                                  │
│ Ostatnie 90 dni:                                 │
│ • Punktualne: 27                                 │
│ • Spóźnione: 1 (średnio 3 min)                   │
│ • No-show: 0                                     │
│                                                  │
│ Status: Aktywny ✅                                │
│                                                  │
│ [Zobacz szczegóły]                               │
└──────────────────────────────────────────────────┘
```

**Jeśli na probation**:
```
┌──────────────────────────────────────────────────┐
│ ⚠️ Status: Probation (14 dni pozostało)          │
│                                                  │
│ Przyczyna: No-show w konsultacji z Tarnowski    │
│ Media (6 stycznia 2025)                          │
│                                                  │
│ Co to oznacza:                                   │
│ • Twoje konsultacje wymagają akceptacji PM       │
│ • Badge: "Weryfikowana" ⭐                        │
│ • Po 2 konsultacjach bez problemów — normalnie   │
│                                                  │
│ [Kontakt z PM] [Zobacz szczegóły]                │
└──────────────────────────────────────────────────┘
```

---

## UI dla Klienta — Wybór Specjalisty

Klient widzi badge przy wyborze specjalisty:

```
┌────────────────────────────────────────────────┐
│ 👤 Anna Wiśniewska                             │
│ Brand Specialist & Creative Director          │
│                                                │
│ Niezawodność: Wysoka ⭐⭐⭐                      │
│ Doświadczenie: 42 konsultacje                  │
│                                                │
│ [Wybierz specjalistę]                          │
└────────────────────────────────────────────────┘
```

**Jeśli badge "Weryfikowana"**:
```
┌────────────────────────────────────────────────┐
│ 👤 Paweł Nowak                                 │
│ Brand Specialist                               │
│                                                │
│ Niezawodność: Weryfikowana ⭐                   │
│ Doświadczenie: 15 konsultacji                  │
│                                                │
│ ℹ️ "W trakcie weryfikacji jakości"             │
│                                                │
│ [Wybierz specjalistę]                          │
└────────────────────────────────────────────────┘
```

Klient **nie widzi** szczegółów (no-show count, late count) — tylko uproszczony badge.

---

## Backend API

### 1. Get Talent Reliability

```
GET /api/talents/:talentId/reliability
```

**Response**:
```json
{
  "talentId": "talent-brand-specialist-1",
  "badge": "Wysoka",
  "metrics": {
    "onTimeRate": 96.4,
    "totalConsultations": 28,
    "noShowCount": 0,
    "lateCount": 1,
    "averageLateMinutes": 3,
    "isOnProbation": false,
    "canTakeConsultations": true
  },
  "monthlyStats": [
    {
      "month": "2025-01",
      "totalConsultations": 8,
      "onTime": 7,
      "late": 1,
      "noShow": 0
    }
  ]
}
```

### 2. Record Event (Automatic)

```
POST /api/consultations/:id/record-event
```

**Request**:
```json
{
  "eventType": "no-show",
  "minutesLate": 10
}
```

**Response**:
```json
{
  "success": true,
  "updatedMetrics": {
    "onTimeRate": 94.2,
    "noShowCount": 1,
    "probationUntil": "2025-01-20T00:00:00Z"
  },
  "consequencesApplied": [
    "probation_14_days",
    "payout_zero",
    "email_sent"
  ]
}
```

### 3. Request Emergency

```
POST /api/consultations/:id/request-emergency
```

**Request**:
```json
{
  "talentId": "talent-brand-specialist-1",
  "reason": "Wypadek samochodowy w drodze na konsultację"
}
```

**Response**:
```json
{
  "success": true,
  "emergencyId": "emergency-123",
  "pmNotified": true,
  "estimatedResponseTime": "5 minutes"
}
```

---

## Algorytm: Decyzja PM o Emergency

PM dostaje dashboard:

```
┌──────────────────────────────────────────────────┐
│ 🚨 Emergency Request                              │
│                                                  │
│ Talent: Anna Wiśniewska                          │
│ Consultation: Tarnowski Media (6.01, 10:00)      │
│                                                  │
│ Reason: "Wypadek samochodowy w drodze"           │
│                                                  │
│ History:                                         │
│ • Total consultations: 28                        │
│ • No-show count: 0                               │
│ • Emergency count: 0 (first time)                │
│ • On-time rate: 96.4%                            │
│                                                  │
│ 🤖 AI Recommendation: APPROVE (likely genuine)    │
│                                                  │
│ Actions:                                         │
│ [Approve: 50% payout + no reliability impact]    │
│ [Reject: 0% payout + no-show recorded]           │
│ [Call talent: +48 XXX XXX XXX]                   │
└──────────────────────────────────────────────────┘
```

**AI pomaga PM decydować**:
- Jeśli pierwszy emergency + wysoka reliability → `APPROVE`
- Jeśli powtarzające się emergencies → `REJECT` (pattern)
- Jeśli talent ma historię no-show → `REJECT`

---

## Testing Checklist

- [ ] On-time rate obliczany poprawnie (ostatnie 90 dni)
- [ ] Badge aktualizowany po każdym evencie
- [ ] Pierwsza no-show → probation 14 dni
- [ ] Druga no-show → quality review + block
- [ ] Trzecia no-show → 6-month block
- [ ] Payout = 0 dla no-show
- [ ] Payout = 90% dla late (5-10 min)
- [ ] Emergency request wysyła alert do PM
- [ ] PM może approve/reject emergency
- [ ] Probation kończy się po czasie + 2 OK consultations
- [ ] Talent widzi swoje metryki w profilu
- [ ] Klient widzi badge przy wyborze specjalisty

---

## Fairness Rules

1. **Nie karanie za jednorazowe wypadki losowe**
   - Pierwsze no-show → tylko probation (nie block)
   - Emergency request → szansa wyjaśnienia

2. **Transparentność**
   - Talent widzi swoje metryki w czasie rzeczywistym
   - Klient widzi uproszczony badge (nie szczegóły)

3. **Możliwość odbudowy reputacji**
   - Po probation można wrócić do "Wysoka"
   - On-time rate liczony za ostatnie 90 dni (nie cały czas)

4. **PM może interweniować**
   - PM może złagodzić kary w wyjątkowych sytuacjach
   - PM może approve emergency request

5. **Automatyzacja = obiektywność**
   - System automatycznie oblicza metryki
   - Brak "ręcznych decyzji" (poza emergency)

---

## Future Enhancements

1. **AI Prediction**: Przewiduj ryzyko no-show przed przypisaniem
2. **Coaching Program**: Auto-send tips dla talentów na probation
3. **Positive Incentives**: Bonus payout za perfect on-time streak
4. **Client Feedback**: Włącz opinie klientów do reliability score
5. **Real-time Monitoring**: Live countdown do konsultacji z alerts
