/**
 * MOCK ACTIVITY EVENTS
 * 
 * Przykładowe eventy do testowania Activity Feed System
 * Pokazują różne scenariusze: płatność, rush, konsultacja no-show, brief missing, crew proposed, legal share
 */

import { ActivityEvent } from '../types/activityFeed';

export const MOCK_ACTIVITY_EVENTS: ActivityEvent[] = [
  // ============================================================================
  // TODAY - Recent events
  // ============================================================================

  // 1. Payment required (ACTION_REQUIRED, pinned)
  {
    id: 'evt_001',
    eventType: 'PAYMENT_REQUIRED',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    summaryPL: 'Wymagana płatność, żeby ruszyć z produkcją',
    summaryEN: 'Payment required to start production',
    detailsPL: 'Opłać do 28.12.2025. Po płatności natychmiast aktywujemy harmonogram.',
    detailsEN: 'Pay by Dec 28, 2025. Once paid, we activate your timeline immediately.',
    ctaLabelPL: 'Opłać teraz',
    ctaLabelEN: 'Pay now',
    ctaDeepLink: '/payment/proj_001',
    isPinned: true,
    isRead: false,
    metadata: {
      amount: '5000 PLN',
      dueAt: '2025-12-28',
    },
  },

  // 2. Brief required (ACTION_REQUIRED)
  {
    id: 'evt_002',
    eventType: 'BRIEF_REQUIRED',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'PM',
    actorName: 'Kasia Nowak',
    actorAvatar: 'https://i.pravatar.cc/150?img=5',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    summaryPL: 'Potrzebujemy krótkiego briefu, żeby dowieźć właściwy efekt',
    summaryEN: 'We need a quick brief to deliver the right outcome',
    detailsPL: 'Uzupełnij 3 pola: cel, odbiorca, kluczowe message. Zajmie <2 min.',
    detailsEN: 'Fill 3 fields: goal, audience, key messages. Takes <2 min.',
    ctaLabelPL: 'Uzupełnij brief',
    ctaLabelEN: 'Complete brief',
    ctaDeepLink: '/project/proj_001/brief',
    isRead: false,
  },

  // 3. PM assigned (SUCCESS)
  {
    id: 'evt_003',
    eventType: 'PM_ASSIGNED',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6h ago
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: 'Opiekun produkcji Kasia Nowak został przypisany',
    summaryEN: 'Production manager Kasia Nowak has been assigned',
    detailsPL: 'Opiekun skontaktuje się w ciągu 24h roboczych.',
    detailsEN: 'Your PM will reach out within 24 business hours.',
    ctaLabelPL: 'Poznaj opiekuna',
    ctaLabelEN: 'Meet your PM',
    ctaDeepLink: '/team/kasia-nowak',
    isRead: true,
    metadata: {
      pmName: 'Kasia Nowak',
      pmId: 'pm_001',
    },
  },

  // ============================================================================
  // YESTERDAY
  // ============================================================================

  // 4. Rush detected (ACTION_REQUIRED)
  {
    id: 'evt_004',
    eventType: 'RUSH_DETECTED',
    timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), // yesterday
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: 'Wybrany termin jest zbyt szybki — projekt byłby już w toku',
    summaryEN: 'Your deadline is too soon — the project would already be in progress',
    detailsPL: 'Wybierz: przesunięcie terminu (rekomendowane) lub tryb ekspresowy.',
    detailsEN: 'Choose: reschedule (recommended) or switch to Rush mode.',
    ctaLabelPL: 'Zobacz propozycje',
    ctaLabelEN: 'View options',
    ctaDeepLink: '/project/proj_002/schedule',
    isRead: true,
  },

  // 5. Crew proposed (INFO)
  {
    id: 'evt_005',
    eventType: 'CREW_PROPOSED',
    timestamp: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'PM',
    actorName: 'Tomasz Wiśniewski',
    actorAvatar: 'https://i.pravatar.cc/150?img=12',
    severity: 'INFO',
    visibility: ['CLIENT'],
    summaryPL: 'Proponowani wykonawcy Twojego projektu są gotowi',
    summaryEN: 'Your proposed crew is ready',
    detailsPL: 'Możesz zmienić skład do momentu startu projektu.',
    detailsEN: 'You can change the lineup until the project starts.',
    ctaLabelPL: 'Zobacz ekipę',
    ctaLabelEN: 'View crew',
    ctaDeepLink: '/project/proj_002/crew',
    isRead: true,
    metadata: {
      crewCount: 5,
    },
  },

  // 6. Consultation no-show (ACTION_REQUIRED)
  {
    id: 'evt_006',
    eventType: 'CONSULTATION_NO_SHOW_CLIENT',
    timestamp: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_003',
    orderNumber: 'HITRO-2025-003',
    actorType: 'PM',
    actorName: 'Anna Kowalska',
    actorAvatar: 'https://i.pravatar.cc/150?img=10',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT', 'PM'],
    summaryPL: 'Nie udało się połączyć na konsultacji',
    summaryEN: 'We missed you on the consultation call',
    detailsPL: 'Masz opłacone: 60 min (300 PLN). Wybierz nowy termin — bez dopłat.',
    detailsEN: 'Already paid: 60 min (300 PLN). Pick a new slot — no extra charge.',
    ctaLabelPL: 'Umów nowy termin',
    ctaLabelEN: 'Reschedule',
    ctaDeepLink: '/consultation/reschedule/proj_003',
    isRead: false,
    metadata: {
      minutes: 60,
      amount: '300 PLN',
    },
  },

  // ============================================================================
  // THIS WEEK
  // ============================================================================

  // 7. Asset uploaded (SUCCESS, batched)
  {
    id: 'evt_007',
    eventType: 'ASSET_UPLOADED',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'CLIENT',
    actorName: 'Ty',
    severity: 'SUCCESS',
    visibility: ['PM', 'CLIENT'],
    summaryPL: 'Logo dodany',
    summaryEN: 'Logo uploaded',
    isRead: true,
    batchedEventsCount: 3,
    groupingKey: 'ASSET_UPLOADED:proj_001',
    dedupeWindowMinutes: 30,
    metadata: {
      assetType: 'Logo',
    },
  },

  // 8. Milestone started (INFO)
  {
    id: 'evt_008',
    eventType: 'MILESTONE_STARTED',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: 'Rozpoczęto: Pre-production',
    summaryEN: 'Started: Pre-production',
    detailsPL: 'Planowany czas: 5 dni.',
    detailsEN: 'Estimated time: 5 days.',
    isRead: true,
    metadata: {
      milestone: 'Pre-production',
      estimatedDays: 5,
    },
  },

  // 9. Legal doc shared (INFO)
  {
    id: 'evt_009',
    eventType: 'LEGAL_DOC_SHARED_WITH_CLIENT',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_003',
    orderNumber: 'HITRO-2025-003',
    actorType: 'PM',
    actorName: 'Anna Kowalska',
    actorAvatar: 'https://i.pravatar.cc/150?img=10',
    severity: 'INFO',
    visibility: ['CLIENT'],
    summaryPL: 'Dokument prawny udostępniony: Umowa produkcyjna',
    summaryEN: 'Legal document shared: Production Agreement',
    ctaLabelPL: 'Otwórz',
    ctaLabelEN: 'Open',
    ctaDeepLink: '/documents/production-agreement',
    isRead: true,
    metadata: {
      docType: 'Umowa produkcyjna',
    },
  },

  // 10. Task completed (SUCCESS, batched)
  {
    id: 'evt_010',
    eventType: 'TASK_COMPLETED',
    timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'TALENT',
    actorName: 'Michał Kamień',
    actorAvatar: 'https://i.pravatar.cc/150?img=15',
    severity: 'SUCCESS',
    visibility: ['CLIENT', 'PM'],
    summaryPL: 'Ukończono: Scenariusz ✅',
    summaryEN: 'Completed: Script ✅',
    isRead: true,
    batchedEventsCount: 2,
    groupingKey: 'TASK_COMPLETED:proj_002',
    dedupeWindowMinutes: 10,
    metadata: {
      taskName: 'Scenariusz',
    },
  },

  // ============================================================================
  // OLDER (2+ weeks ago)
  // ============================================================================

  // 11. Order created (INFO)
  {
    id: 'evt_011',
    eventType: 'ORDER_CREATED',
    timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM', 'ADMIN'],
    summaryPL: 'Zamówienie HITRO-2025-001 zostało utworzone',
    summaryEN: 'Order HITRO-2025-001 has been created',
    detailsPL: 'Rozpocznij od uzupełnienia briefu lub opłacenia projektu.',
    detailsEN: 'Start by completing the brief or paying for the project.',
    ctaLabelPL: 'Otwórz zamówienie',
    ctaLabelEN: 'Open order',
    ctaDeepLink: '/order/HITRO-2025-001',
    isRead: true,
  },

  // 12. Heartbeat update (INFO)
  {
    id: 'evt_012',
    eventType: 'HEARTBEAT_UPDATE',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // yesterday
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM'],
    summaryPL: 'Status: wszystko zgodnie z planem',
    summaryEN: 'Status: on track',
    detailsPL: 'Aktualnie: Pre-production. Następne: Production.',
    detailsEN: 'Now: Pre-production. Next: Production.',
    isRead: true,
    dedupeWindowMinutes: 1440, // 24h
    metadata: {
      milestone: 'Pre-production',
      nextMilestone: 'Production',
    },
  },

  // 13. Rights risk detected (RISK)
  {
    id: 'evt_013',
    eventType: 'RIGHTS_RISK_DETECTED',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    projectId: 'proj_003',
    orderNumber: 'HITRO-2025-003',
    actorType: 'PM',
    actorName: 'Anna Kowalska',
    actorAvatar: 'https://i.pravatar.cc/150?img=10',
    severity: 'RISK',
    visibility: ['PM', 'ADMIN'],
    summaryPL: 'Wykryto ryzyko praw autorskich',
    summaryEN: 'Rights risk detected',
    detailsPL: 'Problem: Brak zgody na wizerunek. Wymaga naprawy przed publikacją.',
    detailsEN: 'Issue: Missing image rights consent. Needs fix before publication.',
    ctaLabelPL: 'Napraw',
    ctaLabelEN: 'Fix',
    ctaDeepLink: '/legal/rights-risk/proj_003',
    isRead: true,
    metadata: {
      issue: 'Brak zgody na wizerunek',
    },
  },

  // 14. Additional cost proposed (ACTION_REQUIRED)
  {
    id: 'evt_014',
    eventType: 'ADDITIONAL_COST_PROPOSED',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12h ago
    projectId: 'proj_002',
    orderNumber: 'HITRO-2025-002',
    actorType: 'PM',
    actorName: 'Tomasz Wiśniewski',
    actorAvatar: 'https://i.pravatar.cc/150?img=12',
    severity: 'ACTION_REQUIRED',
    visibility: ['CLIENT'],
    summaryPL: 'Proponowany dodatkowy koszt: 1200 PLN',
    summaryEN: 'Additional cost proposed: 1200 PLN',
    detailsPL: 'Powód: Dodatkowy dzień zdjęciowy dla lokacji zewnętrznych. Zatwierdź lub odrzuć do 29.12.2025.',
    detailsEN: 'Reason: Extra shooting day for outdoor locations. Approve or reject by Dec 29, 2025.',
    ctaLabelPL: 'Zatwierdź / Odrzuć',
    ctaLabelEN: 'Approve / Reject',
    ctaDeepLink: '/project/proj_002/additional-costs',
    isRead: false,
    metadata: {
      amount: '1200 PLN',
      reason: 'Dodatkowy dzień zdjęciowy dla lokacji zewnętrznych',
      dueAt: '2025-12-29',
    },
  },

  // 15. Client feedback overdue (RISK)
  {
    id: 'evt_015',
    eventType: 'CLIENT_FEEDBACK_OVERDUE',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8h ago
    projectId: 'proj_001',
    orderNumber: 'HITRO-2025-001',
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'RISK',
    visibility: ['CLIENT'],
    summaryPL: 'Czekamy na Twój feedback',
    summaryEN: 'Waiting for your feedback',
    detailsPL: 'Termin minął 2 dni temu. To opóźnia projekt.',
    detailsEN: 'Due 2 days ago. This is delaying the project.',
    ctaLabelPL: 'Odpowiedz',
    ctaLabelEN: 'Respond',
    ctaDeepLink: '/project/proj_001/feedback',
    isRead: false,
    isPinned: true,
    metadata: {
      daysOverdue: 2,
    },
  },
];

// Helper to get events for specific project
export function getEventsForProject(projectId: string): ActivityEvent[] {
  return MOCK_ACTIVITY_EVENTS.filter((e) => e.projectId === projectId);
}

// Helper to get events for specific user role
export function getEventsForRole(role: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN'): ActivityEvent[] {
  return MOCK_ACTIVITY_EVENTS.filter((e) => e.visibility.includes(role));
}
