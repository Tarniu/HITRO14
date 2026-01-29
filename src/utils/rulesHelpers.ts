/**
 * HITRO v1.0.0 "Concierge" — Rules of the Game Helpers
 * SLA, no-show policy, decline reasons, FAQ
 */

export type DeclineReason =
  | 'no_time'
  | 'schedule_conflict'
  | 'out_of_scope'
  | 'low_budget'
  | 'short_deadline'
  | 'logistics'
  | 'other';

export interface RuleCardData {
  id: string;
  titlePL: string;
  titleEN: string;
  descriptionPL: string[];
  descriptionEN: string[];
  icon: string; // Lucide icon name
  learnMorePL?: string;
  learnMoreEN?: string;
}

/**
 * Rule Cards Data
 */
export const RULE_CARDS: RuleCardData[] = [
  {
    id: 'response_sla',
    titlePL: 'SLA odpowiedzi na oferty',
    titleEN: 'Response SLA for offers',
    descriptionPL: [
      'W dzień roboczy prosimy o odpowiedź do 2h.',
      'W nocy — najpóźniej do 09:00.',
      'Brak odpowiedzi = oferta może przejść do innego Talenta.',
    ],
    descriptionEN: [
      'During business hours, please respond within 2 hours.',
      'At night — by 09:00 at the latest.',
      'No response = offer may go to another Talent.',
    ],
    icon: 'Clock',
    learnMorePL: `**Jak to działa?**

Gdy dostaniesz ofertę projektu, prosimy o szybką odpowiedź:
- W godzinach 09:00–21:00 (dni robocze): odpowiedź do 2h
- W nocy (21:00–09:00) lub weekendy: odpowiedź do 09:00 następnego dnia roboczego

**Co jeśli nie odpowiem?**
- Oferta automatycznie przechodzi do następnego Talenta w kolejce
- To nie jest kara — po prostu dbamy o tempo projektów

**Wyłączenia:**
- Tryb "Unavailable" w ustawieniach — wtedy nie dostaniesz ofert
- Blackout dates (urlopy) — oferty pomijają Cię automatycznie`,
    learnMoreEN: `**How does it work?**

When you receive a project offer, we ask for a quick response:
- During 09:00–21:00 (business days): response within 2 hours
- At night (21:00–09:00) or weekends: response by 09:00 the next business day

**What if I don't respond?**
- The offer automatically goes to the next Talent in the queue
- This is not a penalty — we simply care about project pace

**Exceptions:**
- "Unavailable" mode in settings — you won't receive offers
- Blackout dates (vacations) — offers skip you automatically`,
  },
  {
    id: 'priority_rule',
    titlePL: 'Priorytet projektów',
    titleEN: 'Project priority',
    descriptionPL: [
      'Wcześniej przyjęte projekty mają pierwszeństwo przed nowymi.',
      'To gwarantuje terminowość i fair play.',
    ],
    descriptionEN: [
      'Earlier accepted projects take precedence over new ones.',
      'This guarantees timeliness and fair play.',
    ],
    icon: 'TrendingUp',
    learnMorePL: `**Dlaczego to ważne?**

Jeśli zaakceptowałeś projekt z deadline'em 15.01, a 10.01 dostaniesz ofertę projektu z deadline'em 12.01, system:
- Pokaże Ci konflikt terminów
- Zasugeruje odrzucenie nowej oferty (lub przeniesienie starszego projektu)
- Nie pozwoli na overbooking bez Twojej świadomej decyzji

**Co daje to Tobie?**
- Chroni Twój czas i reputację
- Klienci wiedzą, że dostają 100% Twojej uwagi
- Brak chaosu z nakładającymi się projektami

**Wyjątki:**
- Możesz ręcznie odrzucić starszy projekt (z podaniem powodu)
- PM może pomóc w przełożeniu tasków w wyjątkowych sytuacjach`,
    learnMoreEN: `**Why is this important?**

If you accepted a project with a deadline of Jan 15, and on Jan 10 you get an offer for a project with a deadline of Jan 12, the system will:
- Show you the schedule conflict
- Suggest declining the new offer (or moving the older project)
- Not allow overbooking without your conscious decision

**What does this give you?**
- Protects your time and reputation
- Clients know they get 100% of your attention
- No chaos with overlapping projects

**Exceptions:**
- You can manually decline an older project (with a reason)
- PM can help reschedule tasks in exceptional situations`,
  },
  {
    id: 'what_blocks_work',
    titlePL: 'Co może blokować start tasków',
    titleEN: 'What can block task start',
    descriptionPL: [
      'Task może być zablokowany przez: płatność klienta, brak briefu, brak assetów albo brak akceptacji.',
      'Zawsze pokażemy Ci jasny powód blokady.',
    ],
    descriptionEN: [
      'A task can be blocked by: client payment, missing brief, missing assets, or missing approval.',
      'We will always show you a clear reason for the block.',
    ],
    icon: 'ShieldAlert',
    learnMorePL: `**Rodzaje blokad (zawsze widoczne w UI):**

🔴 **Blocked by Payment**
Klient nie zapłacił jeszcze za projekt. Nie możesz zacząć pracy.

🟡 **Blocked by Brief**
Brak pełnego briefu od klienta. PM prosi klienta o uzupełnienie.

🟠 **Blocked by Assets**
Brakują assety (materiały źródłowe, loga, napisy). PM koordynuje dostawę.

🔵 **Blocked by Approval**
Czekamy na akceptację klienta (np. storyboard, draft). Nie możesz iść dalej bez "OK".

**Co robisz w przypadku blokady?**
- Nic — PM automatycznie dostaje powiadomienie
- Widzisz status "Blocked" w Dashboard
- Gdy blokada zniknie, dostaniesz powiadomienie "Ready to start"

**Czy blokada wpływa na deadline?**
- Tak — deadline automatycznie przesuwa się o czas blokady
- Twój czas nie jest tracony`,
    learnMoreEN: `**Types of blocks (always visible in UI):**

🔴 **Blocked by Payment**
Client has not paid for the project yet. You cannot start work.

🟡 **Blocked by Brief**
Missing full brief from client. PM asks client to complete it.

🟠 **Blocked by Assets**
Missing assets (source materials, logos, texts). PM coordinates delivery.

🔵 **Blocked by Approval**
Waiting for client approval (e.g., storyboard, draft). You cannot proceed without "OK".

**What do you do in case of a block?**
- Nothing — PM automatically gets notified
- You see "Blocked" status in Dashboard
- When the block is removed, you'll get a "Ready to start" notification

**Does the block affect the deadline?**
- Yes — deadline automatically shifts by the block time
- Your time is not wasted`,
  },
  {
    id: 'acceptance_commitment',
    titlePL: 'Akceptacja = zobowiązanie',
    titleEN: 'Acceptance = commitment',
    descriptionPL: [
      'Gdy akceptujesz projekt, zobowiązujesz się dowieźć wszystkie swoje taski.',
      'Wyjątki losowe/zdrowotne — zgłaszasz, a PM robi swap.',
    ],
    descriptionEN: [
      'When you accept a project, you commit to delivering all your tasks.',
      'Random/health exceptions — you report, and PM makes a swap.',
    ],
    icon: 'Handshake',
    learnMorePL: `**Co oznacza "akceptacja"?**

Klikając "Accept offer", deklarujesz:
- Masz czas na wykonanie tasków w deadline
- Twoje umiejętności pasują do zakresu pracy
- Nie masz konfliktów z innymi projektami

**Co jeśli coś się stanie?**
- Choroba, wypadek, siła wyższa — jak najszybciej piszesz do PM
- PM znajdzie zastępstwo (talent swap)
- Nie jesteś karany za losowe wydarzenia (ale musisz zgłosić ASAP)

**Co NIE jest losowym wyjątkiem?**
- "Zapomniałem o innym projekcie"
- "Nie ma mi się chce"
- "Zmieniłem zdanie"

W takich przypadkach reputacja może ucierpieć (ale nie karzemy od razu — PM najpierw rozmawia).

**Dobra praktyka:**
Jeśli masz wątpliwości — zapytaj PM przed akceptacją oferty.`,
    learnMoreEN: `**What does "acceptance" mean?**

By clicking "Accept offer", you declare:
- You have time to complete tasks by the deadline
- Your skills match the scope of work
- You have no conflicts with other projects

**What if something happens?**
- Illness, accident, force majeure — write to PM ASAP
- PM will find a replacement (talent swap)
- You are not penalized for random events (but you must report ASAP)

**What is NOT a random exception?**
- "I forgot about another project"
- "I don't feel like it"
- "I changed my mind"

In such cases, reputation may suffer (but we don't punish immediately — PM talks first).

**Good practice:**
If you have doubts — ask PM before accepting the offer.`,
  },
  {
    id: 'no_show_policy',
    titlePL: 'No-show i przełożenia (fair)',
    titleEN: 'No-show and reschedules (fair)',
    descriptionPL: [
      'Jeśli nie pojawisz się na callu/planie bez uprzedzenia, wpływa to na reputację i może ograniczyć kolejne oferty.',
      'W razie problemu — kliknij "Reschedule" jak najszybciej.',
    ],
    descriptionEN: [
      'If you don\'t show up for a call/shoot without notice, it affects your reputation and may limit future offers.',
      'In case of a problem — click "Reschedule" as soon as possible.',
    ],
    icon: 'UserX',
    learnMorePL: `**No-show = nie pojawienie się bez uprzedzenia**

**Konsekwencje (stopniowe, fair):**

1️⃣ **Pierwsze no-show:**
- Warning + obowiązkowe potwierdzenie "Rozumiem konsekwencje"
- Brak ograniczeń w ofertach
- PM rozmawia z Tobą, aby zrozumieć sytuację

2️⃣ **Drugie no-show (w ciągu 3 miesięcy):**
- Ograniczenie ofert na 7 dni
- Badge "Low reliability" (widoczny tylko dla admina)
- PM rozmawia + możliwy plan naprawczy

3️⃣ **Trzecie no-show (w ciągu 6 miesięcy):**
- Review przez admina
- Możliwe zawieszenie konta na 14–30 dni
- Wymagany "reliability training" (krótki kurs)

**Jak uniknąć no-show?**
- Używaj "Reschedule" w Dashboard (nawet na 1h przed)
- Pisz do PM natychmiast, jeśli coś się dzieje
- Ustawiaj alerty w kalendarzu

**Uwaga:**
Wyjątki losowe (szpital, wypadek) — nie są liczone jako no-show, jeśli zgłosisz je jak najszybciej.`,
    learnMoreEN: `**No-show = not showing up without notice**

**Consequences (gradual, fair):**

1️⃣ **First no-show:**
- Warning + mandatory confirmation "I understand the consequences"
- No limitations on offers
- PM talks to you to understand the situation

2️⃣ **Second no-show (within 3 months):**
- Offer limitation for 7 days
- Badge "Low reliability" (visible only to admin)
- PM talks + possible improvement plan

3️⃣ **Third no-show (within 6 months):**
- Admin review
- Possible account suspension for 14–30 days
- Required "reliability training" (short course)

**How to avoid no-show?**
- Use "Reschedule" in Dashboard (even 1 hour before)
- Write to PM immediately if something happens
- Set alerts in your calendar

**Note:**
Random exceptions (hospital, accident) — not counted as no-show if you report them ASAP.`,
  },
  {
    id: 'decline_reasons',
    titlePL: 'Odmowy i powody',
    titleEN: 'Declines and reasons',
    descriptionPL: [
      'Możesz odrzucić ofertę — poprosimy tylko o krótki powód.',
      'Powody służą do ulepszania dopasowań (admin widzi statystyki).',
    ],
    descriptionEN: [
      'You can decline an offer — we only ask for a brief reason.',
      'Reasons are used to improve matching (admin sees statistics).',
    ],
    icon: 'XCircle',
    learnMorePL: `**Dlaczego pytamy o powód?**

Nie po to, żeby Cię oceniać — po to, żeby lepiej dopasowywać oferty.

**Przykład:**
Jeśli często odrzucasz oferty z powodem "Za niski budżet", admin wie, że:
- Twój minimum rate jest za niski w systemie
- Albo dostajesz oferty poniżej Twojego tier'u
→ System dostosuje matching, żebyś dostawał lepsze oferty.

**Lista powodów (wybierasz jako chipy):**
- Brak czasu
- Konflikt terminów
- Poza zakresem kompetencji
- Za niski budżet
- Zbyt krótki deadline
- Logistyka/wyjazd
- Inne (krótka notatka)

**Co widzi admin?**
- Statystyki zagregowane (np. "30% odrzuceń z powodu budżetu")
- NIE widzi konkretnych projektów ani klientów

**Co widzi klient?**
- Tylko "Declined by Talent" (bez powodu)
- Nie ma dostępu do Twoich statystyk

**Czy odmowa wpływa na reputację?**
- Nie, jeśli odrzucasz rozsądnie (np. 1–2 na 10 ofert)
- Tak, jeśli odrzucasz 80%+ ofert (wtedy admin sprawdza, co się dzieje)`,
    learnMoreEN: `**Why do we ask for a reason?**

Not to judge you — to better match offers.

**Example:**
If you often decline offers with the reason "Low budget", admin knows that:
- Your minimum rate is too low in the system
- Or you get offers below your tier
→ System adjusts matching so you get better offers.

**Reason list (you choose as chips):**
- No time
- Schedule conflict
- Out of scope
- Low budget
- Short deadline
- Logistics/travel
- Other (short note)

**What does admin see?**
- Aggregated statistics (e.g., "30% declines due to budget")
- DOES NOT see specific projects or clients

**What does client see?**
- Only "Declined by Talent" (without reason)
- No access to your statistics

**Does declining affect reputation?**
- No, if you decline reasonably (e.g., 1–2 out of 10 offers)
- Yes, if you decline 80%+ offers (then admin checks what's happening)`,
  },
];

/**
 * Decline Reasons
 */
export const DECLINE_REASONS = {
  no_time: {
    labelPL: 'Brak czasu',
    labelEN: 'No time',
  },
  schedule_conflict: {
    labelPL: 'Konflikt terminów',
    labelEN: 'Schedule conflict',
  },
  out_of_scope: {
    labelPL: 'Poza zakresem kompetencji',
    labelEN: 'Out of scope',
  },
  low_budget: {
    labelPL: 'Za niski budżet',
    labelEN: 'Low budget',
  },
  short_deadline: {
    labelPL: 'Zbyt krótki deadline',
    labelEN: 'Short deadline',
  },
  logistics: {
    labelPL: 'Logistyka/wyjazd',
    labelEN: 'Logistics/travel',
  },
  other: {
    labelPL: 'Inne',
    labelEN: 'Other',
  },
};

/**
 * FAQ Data
 */
export const RULES_FAQ = [
  {
    id: 'faq_1',
    questionPL: 'Co jeśli nie mogę odpowiedzieć na ofertę w 2h?',
    questionEN: 'What if I can\'t respond to an offer within 2 hours?',
    answerPL: 'Ustaw status "Unavailable" w Dashboard lub dodaj blackout dates. Wtedy system nie będzie wysyłał Ci ofert.',
    answerEN: 'Set your status to "Unavailable" in Dashboard or add blackout dates. Then the system won\'t send you offers.',
  },
  {
    id: 'faq_2',
    questionPL: 'Czy mogę odrzucić projekt po akceptacji?',
    questionEN: 'Can I decline a project after accepting it?',
    answerPL: 'Tak, ale wpływa to na reputację. W wyjątkowych sytuacjach (choroba, siła wyższa) napisz do PM — znajdzie zastępstwo bez konsekwencji.',
    answerEN: 'Yes, but it affects your reputation. In exceptional situations (illness, force majeure), write to PM — they will find a replacement without consequences.',
  },
  {
    id: 'faq_3',
    questionPL: 'Jak działa "Reschedule"?',
    questionEN: 'How does "Reschedule" work?',
    answerPL: 'W Dashboard przy każdym tasku/callu masz przycisk "Reschedule". Klikniesz → wybierasz nowy termin → PM dostaje powiadomienie i akceptuje/odrzuca.',
    answerEN: 'In Dashboard, next to each task/call you have a "Reschedule" button. Click → choose new date → PM gets notified and accepts/declines.',
  },
  {
    id: 'faq_4',
    questionPL: 'Co jeśli task jest zablokowany przez klienta?',
    questionEN: 'What if a task is blocked by the client?',
    answerPL: 'Deadline automatycznie przesuwa się o czas blokady. Nie tracisz czasu ani reputacji. Dostaniesz powiadomienie, gdy blokada zniknie.',
    answerEN: 'Deadline automatically shifts by the block time. You don\'t lose time or reputation. You\'ll get a notification when the block is removed.',
  },
  {
    id: 'faq_5',
    questionPL: 'Czy odmowa oferty wpływa na ranking?',
    questionEN: 'Does declining an offer affect ranking?',
    answerPL: 'Nie, jeśli odrzucasz rozsądnie (1–2 na 10). System widzi powód i dostosowuje matching. Jeśli odrzucasz 80%+ ofert, admin sprawdzi, co się dzieje.',
    answerEN: 'No, if you decline reasonably (1–2 out of 10). System sees the reason and adjusts matching. If you decline 80%+ offers, admin will check what\'s happening.',
  },
];

/**
 * Get XP for accepting rules
 */
export function getRulesAcceptedXP(): number {
  return 10;
}

/**
 * Check if rules are accepted
 */
export function areRulesAccepted(
  rulesOfTheGame?: { rulesAccepted?: boolean; acceptedAt?: string }
): boolean {
  return !!(rulesOfTheGame?.rulesAccepted && rulesOfTheGame?.acceptedAt);
}

/**
 * Get blocker preview data (for "What blocks work" card)
 */
export const BLOCKER_PREVIEW_DATA = {
  blockedByPayment: {
    titlePL: 'Zablokowane: Płatność',
    titleEN: 'Blocked: Payment',
    descriptionPL: 'Klient nie zapłacił jeszcze za projekt',
    descriptionEN: 'Client has not paid for the project yet',
    color: 'red',
    icon: 'CreditCard',
  },
  blockedByBrief: {
    titlePL: 'Zablokowane: Brief',
    titleEN: 'Blocked: Brief',
    descriptionPL: 'Brak pełnego briefu od klienta',
    descriptionEN: 'Missing full brief from client',
    color: 'yellow',
    icon: 'FileText',
  },
  blockedByAssets: {
    titlePL: 'Zablokowane: Assety',
    titleEN: 'Blocked: Assets',
    descriptionPL: 'Brakują materiały źródłowe',
    descriptionEN: 'Missing source materials',
    color: 'orange',
    icon: 'Image',
  },
  blockedByApproval: {
    titlePL: 'Zablokowane: Akceptacja',
    titleEN: 'Blocked: Approval',
    descriptionPL: 'Czekamy na akceptację klienta',
    descriptionEN: 'Waiting for client approval',
    color: 'blue',
    icon: 'CheckCircle2',
  },
};
