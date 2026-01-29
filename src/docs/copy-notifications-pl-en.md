# Notification Copy Templates (PL/EN)

> **Premium concierge copywriting dla wszystkich notyfikacji**
> 
> Zasady: Klasa i Szacunek, Spokój i Przewidywalność, zero "premium badge", zero dark patterns

---

## 📋 Format Template

Każda notyfikacja składa się z:

1. **Title** - 1 linia, co się dzieje
2. **Body** - 1-2 linie, szczegóły
3. **CTA** - clear action button
4. **Why it matters** - dlaczego to ważne (opcjonalnie)
5. **Estimated duration** - "~30 sek" (dla action-required)

---

## 💳 PAYMENT_REQUIRED (P0)

### NUDGE

**PL:**
```
Title: Płatność wymagana
Body: Opłać zamówienie, aby zespół mógł wystartować.
CTA: Opłać teraz
Why it matters: Produkcja czeka na płatność. Każdy dzień opóźnienia przesuwa termin dostawy.
Duration: ~2 min
```

**EN:**
```
Title: Payment required
Body: Pay for the order so the team can start.
CTA: Pay now
Why it matters: Production is waiting for payment. Every day of delay shifts the delivery date.
Duration: ~2 min
```

### ESCALATE (po 2h)

**PL:**
```
Title: Pilne: płatność wymagana
Body: Opłać zamówienie, aby zespół mógł wystartować. To pilne – produkcja czeka na płatność. Każdy dzień opóźnienia przesuwa termin dostawy.
CTA: Opłać teraz
Duration: ~2 min
```

**EN:**
```
Title: Urgent: payment required
Body: Pay for the order so the team can start. This is urgent – production is waiting for payment. Every day of delay shifts the delivery date.
CTA: Pay now
Duration: ~2 min
```

### RESCUE (po 8h)

**PL:**
```
Title: Projekt czeka na płatność
Body: Opłać zamówienie lub wybierz jedną z opcji pomocy.
CTA: Opłać teraz
Why it matters: Możemy pomóc: zmień termin realizacji, zmniejsz zakres projektu lub skontaktuj się z opiekunem.
Options:
  - Opłać teraz
  - Zmień termin (+3 dni)
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: Project waiting for payment
Body: Pay for the order or choose a help option.
CTA: Pay now
Why it matters: We can help: reschedule delivery, reduce project scope, or contact your PM.
Options:
  - Pay now
  - Reschedule (+3 days)
  - Contact PM
```

---

## 📜 RIGHTS_LICENSE_PAYMENT_REQUIRED (P0)

### NUDGE

**PL:**
```
Title: Płatność za licencję wymagana
Body: Opłać licencję, aby aktorzy mogli rozpocząć pracę.
CTA: Opłać licencję
Why it matters: Bez opłaconej licencji aktorzy nie mogą rozpocząć pracy. Projekt zablokowany.
Duration: ~2 min
```

**EN:**
```
Title: License payment required
Body: Pay for the license so actors can start work.
CTA: Pay license
Why it matters: Without paid license, actors cannot start work. Project is blocked.
Duration: ~2 min
```

---

## ⚡ RUSH_DETECTED (P0)

### NUDGE

**PL:**
```
Title: Termin realizacji wymaga trybu ekspresowego
Body: Termin jest bardzo napięty. Wybierz: zmień termin lub zgłoś ekspres.
CTA: Wybierz opcję
Why it matters: Standardowa produkcja nie zmieści się w terminie. Decyzja wymagana w 24h.
Duration: ~1 min
```

**EN:**
```
Title: Delivery requires rush mode
Body: Timeline is very tight. Choose: change deadline or request rush.
CTA: Choose option
Why it matters: Standard production won't fit the deadline. Decision required within 24h.
Duration: ~1 min
```

### ESCALATE (po 2h)

**PL:**
```
Title: Pilne: decyzja o trybie ekspresowym
Body: Termin jest bardzo napięty. Wybierz: zmień termin lub zgłoś ekspres. To pilne – standardowa produkcja nie zmieści się w terminie. Decyzja wymagana w 24h.
CTA: Wybierz opcję
```

**EN:**
```
Title: Urgent: rush mode decision required
Body: Timeline is very tight. Choose: change deadline or request rush. This is urgent – standard production won't fit the deadline. Decision required within 24h.
CTA: Choose option
```

### RESCUE (po 8h)

**PL:**
```
Title: Ostatnia szansa na decyzję o rush
Body: Sugerujemy: przełóż termin o 3 dni robocze lub zatwierdź tryb ekspresowy (+30%).
CTA: Wybierz opcję
Options:
  - Zmień termin (+3 dni robocze)
  - Zatwierdź rush (+30%)
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: Last chance for rush decision
Body: We suggest: postpone deadline by 3 business days or approve rush mode (+30%).
CTA: Choose option
Options:
  - Reschedule (+3 business days)
  - Approve rush (+30%)
  - Contact PM
```

---

## 📋 BRIEF_REQUIRED (P1)

### NUDGE

**PL:**
```
Title: Uzupełnij brief
Body: Wypełnij 3 brakujące pola lub umów konsultację ze specjalistą.
CTA: Uzupełnij brief
Why it matters: Zespół czeka na kompletny brief, aby móc zaplanować produkcję.
Duration: ~5 min
```

**EN:**
```
Title: Complete the brief
Body: Fill in 3 missing fields or schedule a consultation with a specialist.
CTA: Complete brief
Why it matters: Team is waiting for complete brief to plan production.
Duration: ~5 min
```

### ESCALATE (po 24h)

**PL:**
```
Title: Brief wciąż niekompletny
Body: Wypełnij 3 brakujące pola lub umów konsultację ze specjalistą. Zespół czeka na kompletny brief, aby móc zaplanować produkcję.
CTA: Uzupełnij brief
Alternative CTA: Umów konsultację (gratis)
```

**EN:**
```
Title: Brief still incomplete
Body: Fill in 3 missing fields or schedule a consultation with a specialist. Team is waiting for complete brief to plan production.
CTA: Complete brief
Alternative CTA: Book consultation (free)
```

### RESCUE (po 48h)

**PL:**
```
Title: Pomożemy z briefem
Body: Pomożemy Ci: umów 15-min konsultację (gratis) lub wypełnimy brief razem w 1 kliknięcie.
CTA: Umów konsultację
Options:
  - Umów 15-min konsultację (gratis)
  - Wypełnij brief z pomocą asystenta
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: We'll help with the brief
Body: We can help: book 15-min consultation (free) or fill the brief together in 1 click.
CTA: Book consultation
Options:
  - Book 15-min consultation (free)
  - Fill brief with assistant
  - Contact PM
```

---

## 📎 ASSET_MISSING_BLOCKER (P1)

### NUDGE

**PL:**
```
Title: Brakujące pliki
Body: Dodaj brakujące pliki: {missingAssets}.
CTA: Dodaj pliki
Why it matters: Zespół nie może kontynuować bez tych plików. Każdy dzień opóźnienia przesuwa termin.
Duration: ~3 min
```

**EN:**
```
Title: Missing assets
Body: Add missing files: {missingAssets}.
CTA: Add files
Why it matters: Team cannot continue without these files. Every day of delay shifts the deadline.
Duration: ~3 min
```

### ESCALATE (po 24h)

**PL:**
```
Title: Projekt czeka na pliki
Body: Dodaj brakujące pliki: {missingAssets}. Zespół nie może kontynuować bez tych plików. Każdy dzień opóźnienia przesuwa termin.
CTA: Dodaj pliki
```

**EN:**
```
Title: Project waiting for files
Body: Add missing files: {missingAssets}. Team cannot continue without these files. Every day of delay shifts the deadline.
CTA: Add files
```

### RESCUE (po 48h)

**PL:**
```
Title: Pilne: brakujące pliki
Body: Potrzebujesz pomocy z plikami?
CTA: Dodaj pliki
Options:
  - Dodaj pliki teraz
  - Potrzebuję pomocy z przygotowaniem
  - Zmień termin (+2 dni)
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: Urgent: missing files
Body: Need help with the files?
CTA: Add files
Options:
  - Add files now
  - Need help preparing
  - Reschedule (+2 days)
  - Contact PM
```

---

## ✓ TASK_APPROVAL_REQUIRED (P1)

### NUDGE

**PL:**
```
Title: Zatwierdź wykonane zadanie
Body: Wykonawca czeka na Twoją akceptację: {taskName}.
CTA: Zatwierdź
Why it matters: Zespół czeka na Twoją decyzję, aby przejść do kolejnego etapu.
Duration: ~30 sek
```

**EN:**
```
Title: Approve completed task
Body: Talent is waiting for your approval: {taskName}.
CTA: Approve
Why it matters: Team is waiting for your decision to move to the next stage.
Duration: ~30 sec
```

### ESCALATE (po 24h)

**PL:**
```
Title: Zatwierdzenie wciąż czeka
Body: Wykonawca czeka na Twoją akceptację: {taskName}. Zespół czeka na Twoją decyzję, aby przejść do kolejnego etapu.
CTA: Zatwierdź
Alternative CTA: Dodaj komentarz
```

**EN:**
```
Title: Approval still pending
Body: Talent is waiting for your approval: {taskName}. Team is waiting for your decision to move to the next stage.
CTA: Approve
Alternative CTA: Add comment
```

### RESCUE (po 48h)

**PL:**
```
Title: Możemy działać dalej?
Body: Możemy działać dalej bez tego feedbacku – potwierdź jednym kliknięciem.
CTA: Zatwierdź i kontynuuj
Options:
  - Zatwierdź i kontynuuj
  - Dodaj feedback
  - Zmień termin review (+1 dzień)
```

**EN:**
```
Title: Can we proceed?
Body: We can proceed without this feedback – confirm with one click.
CTA: Approve & continue
Options:
  - Approve & continue
  - Add feedback
  - Reschedule review (+1 day)
```

---

## 💰 ADDITIONAL_COST_PROPOSED (P0)

### NUDGE

**PL:**
```
Title: Dodatkowy koszt wymaga decyzji
Body: Zatwierdź lub odrzuć propozycję: {costAmount} {currency}.
CTA: Przejrzyj
Why it matters: Zespół czeka na Twoją decyzję, aby kontynuować produkcję.
Duration: ~1 min
```

**EN:**
```
Title: Additional cost requires decision
Body: Approve or reject proposal: {costAmount} {currency}.
CTA: Review
Why it matters: Team is waiting for your decision to continue production.
Duration: ~1 min
```

### ESCALATE (po 2h)

**PL:**
```
Title: Pilne: decyzja o dodatkowym koszcie
Body: Zatwierdź lub odrzuć propozycję: {costAmount} {currency}. To pilne – zespół czeka na Twoją decyzję, aby kontynuować produkcję.
CTA: Przejrzyj
```

**EN:**
```
Title: Urgent: additional cost decision
Body: Approve or reject proposal: {costAmount} {currency}. This is urgent – team is waiting for your decision to continue production.
CTA: Review
```

### RESCUE (po 8h)

**PL:**
```
Title: Projekt wstrzymany – czeka na decyzję
Body: Jeśli nie zdecydujesz w 24h, projekt będzie wstrzymany. Potrzebujesz pomocy?
CTA: Przejrzyj propozycję
Options:
  - Zatwierdź koszt
  - Odrzuć i zaproponuj alternatywę
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: Project paused – waiting for decision
Body: If no decision in 24h, project will be paused. Need help?
CTA: Review proposal
Options:
  - Approve cost
  - Reject & propose alternative
  - Contact PM
```

---

## ❌ CONSULTATION_NO_SHOW (P1)

### NUDGE

**PL:**
```
Title: Nie dotarłeś na konsultację
Body: Umów nowy termin bez ponownej płatności (prepaid).
CTA: Umów termin
Why it matters: Konsultacja jest już opłacona. Możesz ją przełożyć bez dodatkowych kosztów.
Duration: ~1 min
```

**EN:**
```
Title: You missed the consultation
Body: Schedule a new time without additional payment (prepaid).
CTA: Reschedule
Why it matters: Consultation is already paid for. You can reschedule at no extra cost.
Duration: ~1 min
```

---

## 👥 CREW_PROPOSED (P1)

### NUDGE

**PL:**
```
Title: Poznaj swoją ekipę
Body: Przejrzyj proponowanych wykonawców przed startem produkcji.
CTA: Zobacz ekipę
Why it matters: To ostatni moment na sugestie lub zmiany przed startem.
Duration: ~2 min
```

**EN:**
```
Title: Meet your crew
Body: Review proposed talent before production starts.
CTA: View crew
Why it matters: This is the last chance for suggestions or changes before start.
Duration: ~2 min
```

---

## ⏰ CLIENT_UNRESPONSIVE (P1 → PM/Admin)

### NUDGE (do PM/Admin)

**PL:**
```
Title: Klient nie odpowiada od 48h
Body: Projekt {projectName} czeka na decyzję klienta.
CTA: Zobacz playbook
Why it matters: Deadline za {daysUntilDeadline} dni. Wybierz akcję: proceed / reschedule / scope cut.
```

**EN:**
```
Title: Client unresponsive for 48h
Body: Project {projectName} is waiting for client decision.
CTA: View playbook
Why it matters: Deadline in {daysUntilDeadline} days. Choose action: proceed / reschedule / scope cut.
```

### RESCUE (do klienta - ostatnia próba)

**PL:**
```
Title: Ostatnia szansa na feedback
Body: Czy możemy działać dalej bez reszty feedbacku? Projekt czeka na Twoją decyzję.
CTA: Potwierdź kontynuację
Options:
  - Tak, działajcie dalej
  - Poczekajcie, dodam feedback
  - Skontaktuj się z opiekunem
```

**EN:**
```
Title: Last chance for feedback
Body: Can we proceed without remaining feedback? Project is waiting for your decision.
CTA: Confirm continuation
Options:
  - Yes, proceed
  - Wait, I'll add feedback
  - Contact PM
```

---

## 📧 EMAIL TEMPLATES

### Email Header (wszystkie)

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>{notificationTitle}</title>
</head>
<body style="font-family: -apple-system, system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
  
  <!-- Logo -->
  <div style="margin-bottom: 32px;">
    <h1 style="font-size: 24px; font-weight: 700; margin: 0; color: #000;">HITRO</h1>
  </div>

  <!-- Content -->
  {emailContent}

  <!-- Footer -->
  <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #e5e5e5; font-size: 12px; color: #737373;">
    <p>Ten email został wysłany, ponieważ jesteś częścią projektu w HITRO.</p>
    <p><a href="{unsubscribeUrl}" style="color: #404040; text-decoration: underline;">Zarządzaj powiadomieniami</a></p>
  </div>

</body>
</html>
```

### Email Body Template

```html
<h2 style="font-size: 20px; font-weight: 600; margin: 0 0 16px 0; color: #000;">
  {title}
</h2>

<p style="font-size: 16px; line-height: 24px; margin: 0 0 24px 0; color: #404040;">
  {message}
</p>

<!-- Why it matters (opcjonalnie) -->
<div style="background: #f5f5f5; border-left: 4px solid #000; padding: 16px; margin: 0 0 24px 0;">
  <p style="font-size: 13px; font-weight: 600; margin: 0 0 8px 0; color: #404040;">
    Dlaczego to ważne:
  </p>
  <p style="font-size: 13px; line-height: 20px; margin: 0; color: #404040;">
    {whyItMatters}
  </p>
</div>

<!-- CTA Button -->
<a href="{actionUrl}" style="display: inline-block; background: #000; color: #fff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 500; font-size: 16px;">
  {ctaLabel}
</a>

<!-- Duration -->
<p style="font-size: 12px; margin: 16px 0 0 0; color: #737373;">
  {estimatedDuration}
</p>
```

---

## 📱 PUSH NOTIFICATION TEMPLATES

**Format (max 160 znaków):**

```
HITRO: {title}
{shortMessage}
{deepLink}
```

**Przykłady:**

**PL:**
```
HITRO: Płatność wymagana
Opłać zamówienie, aby zespół mógł wystartować. Zajmie ~2 min.
```

**EN:**
```
HITRO: Payment required
Pay for the order so the team can start. Takes ~2 min.
```

---

## 💬 SMS TEMPLATES (tylko P0)

**Format (max 160 znaków, zawsze z krótkim linkiem):**

```
HITRO: {title}. {shortMessage} {shortLink}
```

**Przykłady:**

**PL:**
```
HITRO: Płatność wymagana. Opłać zamówienie - zespół czeka. https://hit.ro/p/abc123
```

**EN:**
```
HITRO: Payment required. Pay now - team is waiting. https://hit.ro/p/abc123
```

---

## ✅ Zasady copywritingu

### DO ✅

- **Jasność**: 1 linia tytuł, 1-2 linie szczegóły
- **Akcja**: zawsze clear CTA
- **Dlaczego**: "Why it matters" wyjaśnia powód
- **Czas**: "~30 sek", "~2 min" - pokazuje że to szybkie
- **Pomoc**: rescue zawsze oferuje opcje pomocy
- **Spokój**: ton concierge, pomocny, bez presji

### DON'T ❌

- ❌ Nie straszenie ("Your project will be cancelled!")
- ❌ Nie "premium client" ani "VIP"
- ❌ Nie CAPS LOCK (poza akronimami)
- ❌ Nie fake urgency ("LAST CHANCE!!!")
- ❌ Nie emoji spam (max 1 emoji w tytule jeśli pasuje)
- ❌ Nie jargon bez wyjaśnienia

### Tone of Voice

**Formal but friendly:**
```
❌ Hej! Zapłać szybko! ⚡💸
✅ Płatność wymagana. Opłać zamówienie, aby zespół mógł wystartować.
```

**Professional but human:**
```
❌ Payment transaction required to proceed with production workflow.
✅ Pay for the order so the team can start.
```

**Helpful but respectful:**
```
❌ You forgot to pay AGAIN! Click now or we'll cancel!
✅ Projekt czeka na płatność. Potrzebujesz pomocy? Skontaktuj się z opiekunem.
```

---

## 🎯 Personalizacja

### Dostępne zmienne

```typescript
{
  orderNumber: string;         // ORD-2024-001
  projectName: string;          // Brand Campaign Q1
  taskName: string;             // Final Approval
  cost: number;                 // 1200
  currency: string;             // PLN
  missingAssets: string;        // logo.svg, brand-guidelines.pdf
  deadline: string;             // 2024-12-31
  daysUntilDeadline: number;    // 3
  pmName: string;               // Anna Kowalska
  recipientName: string;        // Jan
  recipientEmail: string;       // client@example.com
}
```

### Użycie w copy

```
Wypełnij 3 brakujące pola: {missingFields}
Wykonawca {talentName} czeka na Twoją akceptację
Deadline za {daysUntilDeadline} dni
Koszt: {cost} {currency}
```

---

## 📊 A/B Testing Ideas

**Variant A (direct):**
```
Title: Płatność wymagana
CTA: Opłać teraz
```

**Variant B (benefit-focused):**
```
Title: Wystartuj produkcję
CTA: Opłać i wystartuj
```

**Variant C (time-focused):**
```
Title: 2 min do startu produkcji
CTA: Opłać (2 min)
```

Track: CTR, conversion rate, time to action.

---

**Last updated:** December 2024  
**Version:** 1.0.0  
**Maintained by:** HITRO Content Team
