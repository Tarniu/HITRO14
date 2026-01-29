/**
 * ACTIVITY EVENT CATALOG
 * 
 * Katalog 75+ typów eventów z copywriting PL/EN
 * Premium, concierge tone
 */

import { EventCopyTemplate } from '../types/activityFeed';

export const EVENT_CATALOG: Record<string, EventCopyTemplate> = {
  // ============================================================================
  // 1) LIFECYCLE ZAMÓWIENIA / PROJEKTU
  // ============================================================================
  
  ORDER_CREATED: {
    eventType: 'ORDER_CREATED',
    summaryPL: 'Zamówienie {orderNumber} zostało utworzone',
    summaryEN: 'Order {orderNumber} has been created',
    detailsPL: 'Rozpocznij od uzupełnienia briefu lub opłacenia projektu.',
    detailsEN: 'Start by completing the brief or paying for the project.',
    ctaLabelPL: 'Otwórz zamówienie',
    ctaLabelEN: 'Open order',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  ORDER_SUBMITTED: {
    eventType: 'ORDER_SUBMITTED',
    summaryPL: 'Zamówienie przekazane do weryfikacji',
    summaryEN: 'Order submitted for review',
    detailsPL: 'Zespół weryfikuje zamówienie i przypisze opiekuna produkcji.',
    detailsEN: 'Team is reviewing the order and will assign a production manager.',
    ctaLabelPL: 'Zweryfikuj',
    ctaLabelEN: 'Review',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
  },

  ORDER_CONFIRMED_BY_CLIENT: {
    eventType: 'ORDER_CONFIRMED_BY_CLIENT',
    summaryPL: 'Klient potwierdził zamówienie',
    summaryEN: 'Client confirmed the order',
    ctaLabelPL: 'Dalej',
    ctaLabelEN: 'Continue',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PM_REQUIRED: {
    eventType: 'PM_REQUIRED',
    summaryPL: 'Wymagane przypisanie opiekuna produkcji',
    summaryEN: 'Production manager assignment required',
    detailsPL: 'Projekt czeka na przypisanie odpowiedzialnego PM.',
    detailsEN: 'Project is waiting for PM assignment.',
    ctaLabelPL: 'Przypisz PM',
    ctaLabelEN: 'Assign PM',
    severity: 'ACTION_REQUIRED',
    visibility: ['PM', 'ADMIN'],
  },

  PM_ASSIGNED: {
    eventType: 'PM_ASSIGNED',
    summaryPL: 'Opiekun produkcji {pmName} został przypisany',
    summaryEN: 'Production manager {pmName} has been assigned',
    detailsPL: 'Opiekun skontaktuje się w ciągu 24h roboczych.',
    detailsEN: 'Your PM will reach out within 24 business hours.',
    ctaLabelPL: 'Poznaj opiekuna',
    ctaLabelEN: 'Meet your PM',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PM_ACCEPTED: {
    eventType: 'PM_ACCEPTED',
    summaryPL: 'Opiekun zaakceptował projekt',
    summaryEN: 'Production manager accepted the project',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PROJECT_READY_TO_START: {
    eventType: 'PROJECT_READY_TO_START',
    summaryPL: 'Projekt gotowy do startu',
    summaryEN: 'Project is ready to start',
    detailsPL: 'Wszystkie warunki spełnione. Czekamy na Twoje potwierdzenie.',
    detailsEN: 'All requirements met. Waiting for your confirmation.',
    ctaLabelPL: 'Potwierdź start',
    ctaLabelEN: 'Confirm start',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PROJECT_STARTED: {
    eventType: 'PROJECT_STARTED',
    summaryPL: 'Projekt wystartował 🚀',
    summaryEN: 'Project has started 🚀',
    detailsPL: 'Zespół rozpoczyna pracę. Najbliższy milestone: {nextMilestone}.',
    detailsEN: 'Team is starting work. Next milestone: {nextMilestone}.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'TALENT', 'PM', 'ADMIN'],
  },

  PROJECT_PAUSED: {
    eventType: 'PROJECT_PAUSED',
    summaryPL: 'Projekt wstrzymany',
    summaryEN: 'Project paused',
    detailsPL: 'Powód: {reason}. Kontynuacja możliwa po uzgodnieniu z opiekunem.',
    detailsEN: 'Reason: {reason}. Can resume after discussion with PM.',
    severity: 'RISK',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PROJECT_RESUMED: {
    eventType: 'PROJECT_RESUMED',
    summaryPL: 'Projekt wznowiony',
    summaryEN: 'Project resumed',
    detailsPL: 'Zespół kontynuuje prace. Nowy termin dostawy: {newDeadline}.',
    detailsEN: 'Team continues work. New delivery date: {newDeadline}.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PROJECT_COMPLETED: {
    eventType: 'PROJECT_COMPLETED',
    summaryPL: 'Projekt ukończony ✅',
    summaryEN: 'Project completed ✅',
    detailsPL: 'Wszystkie pliki gotowe do pobrania.',
    detailsEN: 'All files are ready for download.',
    ctaLabelPL: 'Pobierz',
    ctaLabelEN: 'Download',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  PROJECT_ARCHIVED: {
    eventType: 'PROJECT_ARCHIVED',
    summaryPL: 'Projekt zarchiwizowany',
    summaryEN: 'Project archived',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
  },

  // ============================================================================
  // 2) PŁATNOŚCI, KOSZTY, ZWROTY
  // ============================================================================

  PAYMENT_REQUIRED: {
    eventType: 'PAYMENT_REQUIRED',
    summaryPL: 'Wymagana płatność, żeby ruszyć z produkcją',
    summaryEN: 'Payment required to start production',
    detailsPL: 'Opłać do {dueAt}. Po płatności natychmiast aktywujemy harmonogram.',
    detailsEN: 'Pay by {dueAt}. Once paid, we activate your timeline immediately.',
    ctaLabelPL: 'Opłać teraz',
    ctaLabelEN: 'Pay now',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  PAYMENT_LINK_SENT: {
    eventType: 'PAYMENT_LINK_SENT',
    summaryPL: 'Link do płatności został wysłany',
    summaryEN: 'Payment link has been sent',
    detailsPL: 'Sprawdź e-mail lub użyj przycisku poniżej.',
    detailsEN: 'Check your email or use the button below.',
    ctaLabelPL: 'Otwórz płatność',
    ctaLabelEN: 'Open payment',
    severity: 'INFO',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  PAYMENT_RECEIVED: {
    eventType: 'PAYMENT_RECEIVED',
    summaryPL: 'Płatność {amount} otrzymana ✅',
    summaryEN: 'Payment {amount} received ✅',
    detailsPL: 'Projekt przechodzi do realizacji.',
    detailsEN: 'Project is moving to production.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    filterCategory: 'payments',
  },

  PAYMENT_FAILED: {
    eventType: 'PAYMENT_FAILED',
    summaryPL: 'Płatność nie powiodła się',
    summaryEN: 'Payment failed',
    detailsPL: 'Powód: {reason}. Spróbuj ponownie lub wybierz inną metodę.',
    detailsEN: 'Reason: {reason}. Try again or choose another method.',
    ctaLabelPL: 'Spróbuj ponownie',
    ctaLabelEN: 'Try again',
    severity: 'RISK',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  INVOICE_ISSUED: {
    eventType: 'INVOICE_ISSUED',
    summaryPL: 'Faktura {invoiceNumber} wystawiona',
    summaryEN: 'Invoice {invoiceNumber} issued',
    ctaLabelPL: 'Pobierz fakturę',
    ctaLabelEN: 'Download invoice',
    severity: 'INFO',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  PAYMENT_DUE_SOON: {
    eventType: 'PAYMENT_DUE_SOON',
    summaryPL: 'Płatność zbliża się do terminu',
    summaryEN: 'Payment due soon',
    detailsPL: 'Termin: {dueAt}. Opłać dziś, żeby uniknąć opóźnień.',
    detailsEN: 'Due: {dueAt}. Pay today to avoid delays.',
    ctaLabelPL: 'Opłać',
    ctaLabelEN: 'Pay',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  PAYMENT_OVERDUE: {
    eventType: 'PAYMENT_OVERDUE',
    summaryPL: 'Płatność po terminie',
    summaryEN: 'Payment overdue',
    detailsPL: 'Termin minął {daysOverdue} dni temu. Projekt wstrzymany do opłacenia.',
    detailsEN: 'Due {daysOverdue} days ago. Project paused until payment.',
    ctaLabelPL: 'Opłać natychmiast',
    ctaLabelEN: 'Pay now',
    severity: 'RISK',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  ADDITIONAL_COST_PROPOSED: {
    eventType: 'ADDITIONAL_COST_PROPOSED',
    summaryPL: 'Proponowany dodatkowy koszt: {amount}',
    summaryEN: 'Additional cost proposed: {amount}',
    detailsPL: 'Powód: {reason}. Zatwierdź lub odrzuć do {dueAt}.',
    detailsEN: 'Reason: {reason}. Approve or reject by {dueAt}.',
    ctaLabelPL: 'Zatwierdź / Odrzuć',
    ctaLabelEN: 'Approve / Reject',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  ADDITIONAL_COST_APPROVED: {
    eventType: 'ADDITIONAL_COST_APPROVED',
    summaryPL: 'Dodatkowy koszt zatwierdzony',
    summaryEN: 'Additional cost approved',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    filterCategory: 'payments',
  },

  ADDITIONAL_COST_REJECTED: {
    eventType: 'ADDITIONAL_COST_REJECTED',
    summaryPL: 'Dodatkowy koszt odrzucony',
    summaryEN: 'Additional cost rejected',
    detailsPL: 'Zespół dostosuje zakres prac.',
    detailsEN: 'Team will adjust the scope.',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
    filterCategory: 'payments',
  },

  REFUND_REQUESTED: {
    eventType: 'REFUND_REQUESTED',
    summaryPL: 'Prośba o zwrot {amount}',
    summaryEN: 'Refund requested {amount}',
    detailsPL: 'Weryfikujemy zgodnie z regulaminem. Zwrot w ciągu 5-7 dni.',
    detailsEN: 'Verifying per terms. Refund within 5-7 days.',
    ctaLabelPL: 'Zobacz szczegóły',
    ctaLabelEN: 'View details',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    filterCategory: 'payments',
  },

  REFUND_INITIATED: {
    eventType: 'REFUND_INITIATED',
    summaryPL: 'Zwrot {amount} rozpoczęty',
    summaryEN: 'Refund {amount} initiated',
    detailsPL: 'Środki wrócą na konto w ciągu 5-7 dni roboczych.',
    detailsEN: 'Funds will return within 5-7 business days.',
    severity: 'INFO',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  REFUND_COMPLETED: {
    eventType: 'REFUND_COMPLETED',
    summaryPL: 'Zwrot {amount} zrealizowany ✅',
    summaryEN: 'Refund {amount} completed ✅',
    severity: 'SUCCESS',
    visibility: ['CLIENT'],
    filterCategory: 'payments',
  },

  CANCELLATION_REQUESTED: {
    eventType: 'CANCELLATION_REQUESTED',
    summaryPL: 'Prośba o anulowanie zamówienia',
    summaryEN: 'Order cancellation requested',
    detailsPL: 'Weryfikujemy warunki zwrotu zgodnie z regulaminem.',
    detailsEN: 'Reviewing refund terms per policy.',
    ctaLabelPL: 'Zobacz warunki',
    ctaLabelEN: 'View terms',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  ORDER_CANCELLED_BEFORE_START: {
    eventType: 'ORDER_CANCELLED_BEFORE_START',
    summaryPL: 'Zamówienie anulowane',
    summaryEN: 'Order cancelled',
    detailsPL: 'Zwrot {amount} zgodnie z regulaminem.',
    detailsEN: 'Refund {amount} per policy.',
    severity: 'SUCCESS',
    visibility: ['CLIENT'],
  },

  ORDER_CANCELLED_AFTER_START_PARTIAL: {
    eventType: 'ORDER_CANCELLED_AFTER_START_PARTIAL',
    summaryPL: 'Zamówienie anulowane (częściowy zwrot)',
    summaryEN: 'Order cancelled (partial refund)',
    detailsPL: 'Rozliczenie za wykonane zadania. Zwrot: {amount}.',
    detailsEN: 'Settlement for completed tasks. Refund: {amount}.',
    severity: 'INFO',
    visibility: ['CLIENT'],
  },

  // ============================================================================
  // 3) HARMONOGRAM, RUSH, KONSULTACJE
  // ============================================================================

  DATE_RANGE_EXTENDED_AVAILABLE: {
    eventType: 'DATE_RANGE_EXTENDED_AVAILABLE',
    summaryPL: 'Dostępne dłuższe terminy realizacji',
    summaryEN: 'Extended delivery dates available',
    detailsPL: 'Wybierz wygodniejszy termin bez dopłat.',
    detailsEN: 'Choose a more convenient date at no extra cost.',
    ctaLabelPL: 'Wybierz termin',
    ctaLabelEN: 'Choose date',
    severity: 'INFO',
    visibility: ['CLIENT'],
  },

  RUSH_DETECTED: {
    eventType: 'RUSH_DETECTED',
    summaryPL: 'Wybrany termin jest zbyt szybki — projekt byłby już w toku',
    summaryEN: 'Your deadline is too soon — the project would already be in progress',
    detailsPL: 'Wybierz: przesunięcie terminu (rekomendowane) lub tryb ekspresowy.',
    detailsEN: 'Choose: reschedule (recommended) or switch to Rush mode.',
    ctaLabelPL: 'Zobacz propozycje',
    ctaLabelEN: 'View options',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  RUSH_OPTION_SELECTED: {
    eventType: 'RUSH_OPTION_SELECTED',
    summaryPL: 'Tryb ekspresowy wybrany',
    summaryEN: 'Rush mode selected',
    detailsPL: 'Dodatkowy koszt: {amount}. Projekt priorytetowy.',
    detailsEN: 'Extra cost: {amount}. Project is now prioritized.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  SCHEDULE_UPDATED: {
    eventType: 'SCHEDULE_UPDATED',
    summaryPL: 'Harmonogram zaktualizowany',
    summaryEN: 'Schedule updated',
    detailsPL: 'Nowy termin dostawy: {newDeadline}.',
    detailsEN: 'New delivery date: {newDeadline}.',
    ctaLabelPL: 'Zobacz harmonogram',
    ctaLabelEN: 'View schedule',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  MILESTONE_STARTED: {
    eventType: 'MILESTONE_STARTED',
    summaryPL: 'Rozpoczęto: {milestone}',
    summaryEN: 'Started: {milestone}',
    detailsPL: 'Planowany czas: {estimatedDays} dni.',
    detailsEN: 'Estimated time: {estimatedDays} days.',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  MILESTONE_COMPLETED: {
    eventType: 'MILESTONE_COMPLETED',
    summaryPL: 'Ukończono: {milestone} ✅',
    summaryEN: 'Completed: {milestone} ✅',
    detailsPL: 'Następny etap: {nextMilestone}.',
    detailsEN: 'Next stage: {nextMilestone}.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
  },

  CONSULTATION_OFFERED: {
    eventType: 'CONSULTATION_OFFERED',
    summaryPL: 'Zaproponowano konsultację ze specjalistą',
    summaryEN: 'Consultation with specialist offered',
    detailsPL: 'Pomożemy doprecyzować brief i wybrać najlepsze rozwiązanie.',
    detailsEN: 'We will help refine your brief and choose the best solution.',
    ctaLabelPL: 'Umów termin',
    ctaLabelEN: 'Schedule',
    severity: 'INFO',
    visibility: ['CLIENT'],
  },

  CONSULTATION_BOOKED: {
    eventType: 'CONSULTATION_BOOKED',
    summaryPL: 'Konsultacja zarezerwowana',
    summaryEN: 'Consultation booked',
    detailsPL: 'Termin: {consultationDate}. Link do spotkania wysłany na e-mail.',
    detailsEN: 'Date: {consultationDate}. Meeting link sent to email.',
    ctaLabelPL: 'Zobacz termin',
    ctaLabelEN: 'View details',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM'],
  },

  CONSULTATION_REMINDER_24H: {
    eventType: 'CONSULTATION_REMINDER_24H',
    summaryPL: 'Konsultacja jutro o {time}',
    summaryEN: 'Consultation tomorrow at {time}',
    detailsPL: 'Przygotuj pytania i materiały.',
    detailsEN: 'Prepare your questions and materials.',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM'],
  },

  CONSULTATION_NO_SHOW_CLIENT: {
    eventType: 'CONSULTATION_NO_SHOW_CLIENT',
    summaryPL: 'Nie udało się połączyć na konsultacji',
    summaryEN: 'We missed you on the consultation call',
    detailsPL: 'Masz opłacone: {minutes} min ({amount}). Wybierz nowy termin — bez dopłat.',
    detailsEN: 'Already paid: {minutes} min ({amount}). Pick a new slot — no extra charge.',
    ctaLabelPL: 'Umów nowy termin',
    ctaLabelEN: 'Reschedule',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT', 'PM'],
  },

  CONSULTATION_RESCHEDULED: {
    eventType: 'CONSULTATION_RESCHEDULED',
    summaryPL: 'Konsultacja przełożona',
    summaryEN: 'Consultation rescheduled',
    detailsPL: 'Nowy termin: {newDate}.',
    detailsEN: 'New date: {newDate}.',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM'],
  },

  CONSULTATION_COMPLETED: {
    eventType: 'CONSULTATION_COMPLETED',
    summaryPL: 'Konsultacja zakończona ✅',
    summaryEN: 'Consultation completed ✅',
    detailsPL: 'Notatki i ustalenia dostępne w projekcie.',
    detailsEN: 'Notes and agreements available in project.',
    ctaLabelPL: 'Podsumowanie',
    ctaLabelEN: 'Summary',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM'],
  },

  // ============================================================================
  // 4) BRIEF, PLIKI, ASSETY, KOMENTARZE
  // ============================================================================

  BRIEF_REQUIRED: {
    eventType: 'BRIEF_REQUIRED',
    summaryPL: 'Potrzebujemy krótkiego briefu, żeby dowieźć właściwy efekt',
    summaryEN: 'We need a quick brief to deliver the right outcome',
    detailsPL: 'Uzupełnij 3 pola: cel, odbiorca, kluczowe message. Zajmie <2 min.',
    detailsEN: 'Fill 3 fields: goal, audience, key messages. Takes <2 min.',
    ctaLabelPL: 'Uzupełnij brief',
    ctaLabelEN: 'Complete brief',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
  },

  BRIEF_SUBMITTED: {
    eventType: 'BRIEF_SUBMITTED',
    summaryPL: 'Brief przesłany do weryfikacji',
    summaryEN: 'Brief submitted for review',
    severity: 'SUCCESS',
    visibility: ['PM', 'ADMIN', 'CLIENT'],
  },

  BRIEF_REVIEW_REQUESTED: {
    eventType: 'BRIEF_REVIEW_REQUESTED',
    summaryPL: 'Opiekun zaproponował zmiany w briefie',
    summaryEN: 'PM suggested brief changes',
    detailsPL: 'Przejrzyj sugestie i zatwierdź lub odrzuć.',
    detailsEN: 'Review suggestions and approve or reject.',
    ctaLabelPL: 'Zatwierdź',
    ctaLabelEN: 'Approve',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'approvals',
  },

  BRIEF_CHANGES_PROPOSED: {
    eventType: 'BRIEF_CHANGES_PROPOSED',
    summaryPL: 'Zaproponowano zmiany w briefie',
    summaryEN: 'Brief changes proposed',
    detailsPL: 'Powód: {reason}. Zobacz sugestie.',
    detailsEN: 'Reason: {reason}. View suggestions.',
    ctaLabelPL: 'Zobacz zmiany',
    ctaLabelEN: 'View changes',
    severity: 'INFO',
    visibility: ['CLIENT'],
  },

  ASSET_REQUESTED: {
    eventType: 'ASSET_REQUESTED',
    summaryPL: 'Potrzebujemy materiałów: {assetType}',
    summaryEN: 'We need materials: {assetType}',
    detailsPL: 'Do {dueAt}. To przyspieszy pracę i uchroni przed poprawkami.',
    detailsEN: 'By {dueAt}. This will speed up work and prevent revisions.',
    ctaLabelPL: 'Dodaj asset',
    ctaLabelEN: 'Upload asset',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'files',
  },

  ASSET_UPLOADED: {
    eventType: 'ASSET_UPLOADED',
    summaryPL: '{assetType} dodany',
    summaryEN: '{assetType} uploaded',
    severity: 'SUCCESS',
    visibility: ['PM', 'CLIENT'],
    filterCategory: 'files',
    dedupeWindowMinutes: 30,
  },

  ASSET_MISSING_BLOCKER: {
    eventType: 'ASSET_MISSING_BLOCKER',
    summaryPL: 'Brak materiałów blokuje projekt',
    summaryEN: 'Missing materials are blocking the project',
    detailsPL: 'Potrzebujemy: {assetType}. Bez tego nie ruszymy dalej.',
    detailsEN: 'We need: {assetType}. Can\'t proceed without it.',
    ctaLabelPL: 'Dodaj teraz',
    ctaLabelEN: 'Upload now',
    severity: 'RISK',
    visibility: ['CLIENT'],
    filterCategory: 'files',
  },

  TIMECODE_COMMENT_ADDED: {
    eventType: 'TIMECODE_COMMENT_ADDED',
    summaryPL: 'Dodano komentarz do materiału',
    summaryEN: 'Comment added to material',
    detailsPL: 'Timecode: {timecode}. "{comment}"',
    detailsEN: 'Timecode: {timecode}. "{comment}"',
    ctaLabelPL: 'Otwórz podgląd',
    ctaLabelEN: 'Open preview',
    severity: 'INFO',
    visibility: ['PM', 'CLIENT'],
    dedupeWindowMinutes: 15,
  },

  REVISION_REQUESTED: {
    eventType: 'REVISION_REQUESTED',
    summaryPL: 'Poprawka do wersji {version}',
    summaryEN: 'Revision for version {version}',
    detailsPL: 'Zespół czeka na Twój feedback.',
    detailsEN: 'Team is waiting for your feedback.',
    ctaLabelPL: 'Daj feedback',
    ctaLabelEN: 'Give feedback',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
  },

  REVISION_ACCEPTED: {
    eventType: 'REVISION_ACCEPTED',
    summaryPL: 'Wersja {version} zaakceptowana ✅',
    summaryEN: 'Version {version} accepted ✅',
    severity: 'SUCCESS',
    visibility: ['PM', 'CLIENT'],
  },

  // ============================================================================
  // 5) TASKI, ODPOWIEDZIALNOŚĆ, RYZYKO
  // ============================================================================

  TASK_READY_TO_START: {
    eventType: 'TASK_READY_TO_START',
    summaryPL: 'Zadanie gotowe do startu: {taskName}',
    summaryEN: 'Task ready to start: {taskName}',
    ctaLabelPL: 'Rozpocznij',
    ctaLabelEN: 'Start',
    severity: 'INFO',
    visibility: ['TALENT', 'PM'],
  },

  TASK_STARTED: {
    eventType: 'TASK_STARTED',
    summaryPL: 'Rozpoczęto: {taskName}',
    summaryEN: 'Started: {taskName}',
    severity: 'INFO',
    visibility: ['PM', 'CLIENT'],
    dedupeWindowMinutes: 10,
  },

  TASK_BLOCKED: {
    eventType: 'TASK_BLOCKED',
    summaryPL: 'Zadanie zablokowane: {taskName}',
    summaryEN: 'Task blocked: {taskName}',
    detailsPL: 'Powód: {reason}.',
    detailsEN: 'Reason: {reason}.',
    ctaLabelPL: 'Odblokuj',
    ctaLabelEN: 'Unblock',
    severity: 'RISK',
    visibility: ['PM', 'CLIENT'],
  },

  TASK_AT_RISK_70PCT: {
    eventType: 'TASK_AT_RISK_70PCT',
    summaryPL: 'Zadanie w ryzyku: {taskName}',
    summaryEN: 'Task at risk: {taskName}',
    detailsPL: '70% czasu wykorzystane, 50% pracy. Aktywuj playbook?',
    detailsEN: '70% time used, 50% work done. Activate playbook?',
    ctaLabelPL: 'Playbook',
    ctaLabelEN: 'Playbook',
    severity: 'RISK',
    visibility: ['PM', 'ADMIN'],
  },

  TASK_COMPLETED: {
    eventType: 'TASK_COMPLETED',
    summaryPL: 'Ukończono: {taskName} ✅',
    summaryEN: 'Completed: {taskName} ✅',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM'],
    dedupeWindowMinutes: 10,
  },

  TASK_APPROVAL_REQUIRED: {
    eventType: 'TASK_APPROVAL_REQUIRED',
    summaryPL: 'Wymagana akceptacja: {taskName}',
    summaryEN: 'Approval required: {taskName}',
    detailsPL: 'Zatwierdź do {dueAt}, żeby zespół mógł przejść dalej.',
    detailsEN: 'Approve by {dueAt} so the team can proceed.',
    ctaLabelPL: 'Zatwierdź',
    ctaLabelEN: 'Approve',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'approvals',
  },

  CLIENT_FEEDBACK_OVERDUE: {
    eventType: 'CLIENT_FEEDBACK_OVERDUE',
    summaryPL: 'Czekamy na Twój feedback',
    summaryEN: 'Waiting for your feedback',
    detailsPL: 'Termin minął {daysOverdue} dni temu. To opóźnia projekt.',
    detailsEN: 'Due {daysOverdue} days ago. This is delaying the project.',
    ctaLabelPL: 'Odpowiedz',
    ctaLabelEN: 'Respond',
    severity: 'RISK',
    visibility: ['CLIENT'],
  },

  SCOPE_CUT_PROPOSED: {
    eventType: 'SCOPE_CUT_PROPOSED',
    summaryPL: 'Zaproponowano cięcie zakresu',
    summaryEN: 'Scope cut proposed',
    detailsPL: 'Żeby dotrzymać terminu: {cutOption}.',
    detailsEN: 'To meet the deadline: {cutOption}.',
    ctaLabelPL: 'Wybierz opcję',
    ctaLabelEN: 'Choose option',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'approvals',
  },

  MENTORING_SUGGESTED: {
    eventType: 'MENTORING_SUGGESTED',
    summaryPL: 'Proponujemy mentora dla projektu',
    summaryEN: 'Mentor suggested for project',
    detailsPL: 'Zwiększy to szansę na dotrzymanie terminu.',
    detailsEN: 'This will increase chance of meeting deadline.',
    ctaLabelPL: 'Przypisz mentora',
    ctaLabelEN: 'Assign mentor',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
  },

  TALENT_SWAP_PROPOSED: {
    eventType: 'TALENT_SWAP_PROPOSED',
    summaryPL: 'Proponowana zmiana wykonawcy',
    summaryEN: 'Talent swap proposed',
    detailsPL: 'Powód: {reason}. Nowy wykonawca: {newTalent}.',
    detailsEN: 'Reason: {reason}. New talent: {newTalent}.',
    ctaLabelPL: 'Zatwierdź swap',
    ctaLabelEN: 'Approve swap',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
  },

  // ============================================================================
  // 6) CREW, TALENTY, SPRZĘT, LOGISTYKA
  // ============================================================================

  CREW_PROPOSED: {
    eventType: 'CREW_PROPOSED',
    summaryPL: 'Proponowani wykonawcy Twojego projektu są gotowi',
    summaryEN: 'Your proposed crew is ready',
    detailsPL: 'Możesz zmienić skład do momentu startu projektu.',
    detailsEN: 'You can change the lineup until the project starts.',
    ctaLabelPL: 'Zobacz ekipę',
    ctaLabelEN: 'View crew',
    severity: 'INFO',
    visibility: ['CLIENT'],
    filterCategory: 'crew',
  },

  CREW_CONFIRMED: {
    eventType: 'CREW_CONFIRMED',
    summaryPL: 'Ekipa potwierdzona ✅',
    summaryEN: 'Crew confirmed ✅',
    detailsPL: '{crewCount} wykonawców zatwierdzonych.',
    detailsEN: '{crewCount} talents confirmed.',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM'],
    filterCategory: 'crew',
  },

  TALENT_INVITED: {
    eventType: 'TALENT_INVITED',
    summaryPL: 'Zaproszono wykonawcę: {talentName}',
    summaryEN: 'Talent invited: {talentName}',
    severity: 'INFO',
    visibility: ['TALENT', 'PM'],
    filterCategory: 'crew',
  },

  TALENT_ACCEPTED_PROJECT: {
    eventType: 'TALENT_ACCEPTED_PROJECT',
    summaryPL: '{talentName} zaakceptował projekt',
    summaryEN: '{talentName} accepted the project',
    severity: 'SUCCESS',
    visibility: ['PM', 'CLIENT'],
    filterCategory: 'crew',
  },

  TALENT_DECLINED_PROJECT: {
    eventType: 'TALENT_DECLINED_PROJECT',
    summaryPL: '{talentName} odrzucił projekt',
    summaryEN: '{talentName} declined the project',
    detailsPL: 'Powód: {reason}. Szukamy zastępstwa.',
    detailsEN: 'Reason: {reason}. Looking for replacement.',
    ctaLabelPL: 'Znajdź zastępstwo',
    ctaLabelEN: 'Find replacement',
    severity: 'RISK',
    visibility: ['PM'],
    filterCategory: 'crew',
  },

  GEAR_MISSING_RENTAL_PLANNED: {
    eventType: 'GEAR_MISSING_RENTAL_PLANNED',
    summaryPL: 'Zaplanowano wypożyczenie sprzętu',
    summaryEN: 'Gear rental planned',
    detailsPL: 'Sprzęt: {gearList}. Koszt: {amount}.',
    detailsEN: 'Gear: {gearList}. Cost: {amount}.',
    ctaLabelPL: 'Zobacz rental',
    ctaLabelEN: 'View rental',
    severity: 'INFO',
    visibility: ['PM', 'CLIENT'],
  },

  RENTAL_CONFIRMED: {
    eventType: 'RENTAL_CONFIRMED',
    summaryPL: 'Rental sprzętu potwierdzony',
    summaryEN: 'Gear rental confirmed',
    severity: 'SUCCESS',
    visibility: ['PM'],
  },

  LOGISTICS_ASSIGNED: {
    eventType: 'LOGISTICS_ASSIGNED',
    summaryPL: 'Logistyka przypisana: {logisticsType}',
    summaryEN: 'Logistics assigned: {logisticsType}',
    detailsPL: 'Odpowiedzialny: {assignedTo}.',
    detailsEN: 'Responsible: {assignedTo}.',
    severity: 'INFO',
    visibility: ['PM'],
  },

  // ============================================================================
  // 7) LEGAL & RIGHTS
  // ============================================================================

  LEGAL_DOC_REQUIRED: {
    eventType: 'LEGAL_DOC_REQUIRED',
    summaryPL: 'Wymagany dokument prawny: {docType}',
    summaryEN: 'Legal document required: {docType}',
    detailsPL: 'Dodaj do {dueAt}.',
    detailsEN: 'Add by {dueAt}.',
    ctaLabelPL: 'Dodaj dokument',
    ctaLabelEN: 'Add document',
    severity: 'ACTION_REQUIRED',
    visibility: ['PM', 'ADMIN'],
    filterCategory: 'legal',
  },

  LEGAL_DOC_SHARED_WITH_CLIENT: {
    eventType: 'LEGAL_DOC_SHARED_WITH_CLIENT',
    summaryPL: 'Dokument prawny udostępniony: {docType}',
    summaryEN: 'Legal document shared: {docType}',
    ctaLabelPL: 'Otwórz',
    ctaLabelEN: 'Open',
    severity: 'INFO',
    visibility: ['CLIENT'],
    filterCategory: 'legal',
  },

  LEGAL_DOC_SHARE_CONFIRMATION: {
    eventType: 'LEGAL_DOC_SHARE_CONFIRMATION',
    summaryPL: 'Potwierdzenie udostępnienia dokumentu',
    summaryEN: 'Document share confirmation',
    severity: 'INFO',
    visibility: ['PM', 'ADMIN'],
    filterCategory: 'legal',
  },

  RIGHTS_LICENSE_COST_ESTIMATE_SENT: {
    eventType: 'RIGHTS_LICENSE_COST_ESTIMATE_SENT',
    summaryPL: 'Wycena licencji: {amount}',
    summaryEN: 'License cost estimate: {amount}',
    detailsPL: 'Zakres: {scope}. Zatwierdź do {dueAt}.',
    detailsEN: 'Scope: {scope}. Approve by {dueAt}.',
    ctaLabelPL: 'Zatwierdź',
    ctaLabelEN: 'Approve',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'legal',
  },

  RIGHTS_LICENSE_APPROVED: {
    eventType: 'RIGHTS_LICENSE_APPROVED',
    summaryPL: 'Licencja zatwierdzona ✅',
    summaryEN: 'License approved ✅',
    severity: 'SUCCESS',
    visibility: ['PM', 'CLIENT'],
    filterCategory: 'legal',
  },

  RIGHTS_LICENSE_PAYMENT_REQUIRED: {
    eventType: 'RIGHTS_LICENSE_PAYMENT_REQUIRED',
    summaryPL: 'Wymagana płatność za licencje: {amount}',
    summaryEN: 'License payment required: {amount}',
    ctaLabelPL: 'Opłać licencje',
    ctaLabelEN: 'Pay for licenses',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    filterCategory: 'legal',
  },

  RIGHTS_RISK_DETECTED: {
    eventType: 'RIGHTS_RISK_DETECTED',
    summaryPL: 'Wykryto ryzyko praw autorskich',
    summaryEN: 'Rights risk detected',
    detailsPL: 'Problem: {issue}. Wymaga naprawy przed publikacją.',
    detailsEN: 'Issue: {issue}. Needs fix before publication.',
    ctaLabelPL: 'Napraw',
    ctaLabelEN: 'Fix',
    severity: 'RISK',
    visibility: ['PM', 'ADMIN'],
    filterCategory: 'legal',
  },

  INVITE_COLLABORATORS_SUGGESTED: {
    eventType: 'INVITE_COLLABORATORS_SUGGESTED',
    summaryPL: 'Zaproś współpracowników do podglądu projektu',
    summaryEN: 'Invite collaborators to view project',
    detailsPL: 'Twój zespół może śledzić postęp, dodawać komentarze i zatwierdzać materiały.',
    detailsEN: 'Your team can track progress, add comments, and approve materials.',
    ctaLabelPL: 'Zaproś osoby',
    ctaLabelEN: 'Invite people',
    severity: 'INFO',
    visibility: ['CLIENT'],
  },

  // ============================================================================
  // 8) SYSTEM
  // ============================================================================

  HEARTBEAT_UPDATE: {
    eventType: 'HEARTBEAT_UPDATE',
    summaryPL: 'Status: wszystko zgodnie z planem',
    summaryEN: 'Status: on track',
    detailsPL: 'Aktualnie: {milestone}. Następne: {nextMilestone}.',
    detailsEN: 'Now: {milestone}. Next: {nextMilestone}.',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM'],
    dedupeWindowMinutes: 1440, // 24h
  },
};

// Helper to get event template
export function getEventTemplate(eventType: string): EventCopyTemplate | undefined {
  return EVENT_CATALOG[eventType];
}

// Helper to interpolate variables in copy
export function interpolateEventCopy(
  template: string,
  variables: Record<string, any>
): string {
  let result = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{${key}}`;
    result = result.replace(new RegExp(placeholder, 'g'), String(value));
  });
  
  return result;
}