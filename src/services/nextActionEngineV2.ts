/**
 * NEXT ACTION ENGINE V2 - Event → NextActionCard Mapping
 * 
 * Rozszerzenie Next Action Engine o:
 * 1. Mapowanie typów eventów na NextActionCard
 * 2. Priority Rules (A-E) zgodnie ze specyfikacją
 * 3. Deep linking system
 * 4. SLA/terminy i badge
 * 5. Blokady międzyakcyjne
 */

import { Order } from '../types/core';
import { EventType } from '../types/activityFeed';
import { NextActionCardData } from '../components/client/NextActionCard';

// ============================================================================
// EVENT → NEXT ACTION CARD MAPPING
// ============================================================================

export function mapEventToNextActionCard(
  eventType: EventType,
  order: Order,
  metadata?: Record<string, any>
): NextActionCardData | null {
  const baseDeadline = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000); // 2 days from now
  
  switch (eventType) {
    // ========================================================================
    // A) PŁATNOŚCI
    // ========================================================================
    
    case 'PAYMENT_REQUIRED':
      return {
        id: `action_payment_${order.id}`,
        type: 'PAYMENT_REQUIRED',
        severity: 'PAYMENT',
        status: 'OPEN',
        title: 'Opłać projekt, żebyśmy mogli wystartować',
        why: 'Bez płatności nie rezerwujemy terminów ani ekipy.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Harmonogram zostanie wstrzymany, a terminy mogą się przesunąć.',
        primaryCTA: {
          label: 'Opłać teraz',
          deepLink: `/project/${order.id}/payments?payNow=true`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Zobacz rozliczenie',
          deepLink: `/project/${order.id}/payments`,
          onClick: () => {},
        },
        confidenceTag: 'Pilne',
        timeToComplete: '30 sek',
        iconType: 'payment',
        createdAt: new Date().toISOString(),
      };
      
    case 'PAYMENT_FAILED':
      return {
        id: `action_payment_retry_${order.id}`,
        type: 'PAYMENT_FAILED',
        severity: 'PAYMENT',
        status: 'OPEN',
        title: 'Płatność nie przeszła — spróbuj ponownie',
        why: 'System płatności odrzucił transakcję.',
        whatHappensIfNot: 'Projekt pozostanie wstrzymany do czasu opłacenia.',
        primaryCTA: {
          label: 'Spróbuj ponownie',
          deepLink: `/project/${order.id}/payments?retry=true`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Zmień metodę',
          deepLink: `/project/${order.id}/payments?methods=true`,
          onClick: () => {},
        },
        confidenceTag: 'Pilne',
        timeToComplete: '2 min',
        iconType: 'payment',
        createdAt: new Date().toISOString(),
      };
      
    case 'RIGHTS_LICENSE_PAYMENT_REQUIRED':
      return {
        id: `action_license_payment_${order.id}`,
        type: 'RIGHTS_LICENSE_PAYMENT_REQUIRED',
        severity: 'PAYMENT',
        status: 'OPEN',
        title: 'Opłać licencje do wizerunku / wykonań',
        why: 'To warunek legalnej eksploatacji filmu.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Nie będziemy mogli dostarczyć projektu bez uregulowania licencji.',
        primaryCTA: {
          label: 'Opłać licencje',
          deepLink: `/project/${order.id}/legal?tab=licenses&pay=true`,
          onClick: () => {},
        },
        confidenceTag: 'Wymagane',
        timeToComplete: '1 min',
        iconType: 'legal',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // B) RUSH / TERMIN ZBY SZYBKI
    // ========================================================================
    
    case 'RUSH_DETECTED':
      return {
        id: `action_rush_${order.id}`,
        type: 'RUSH_DETECTED',
        severity: 'ACTION_REQUIRED',
        status: 'OPEN',
        title: 'Wybrany termin jest zbyt szybki',
        why: 'Projekt musiałby już trwać — zaproponujemy bezpieczne opcje.',
        deadline: 'Najlepiej dzisiaj',
        whatHappensIfNot: 'Przycisk "Dalej" pozostanie zablokowany do wyboru opcji.',
        primaryCTA: {
          label: 'Zmień termin (rekomendowane)',
          deepLink: `/wizard/step/9?resolve=rush&option=reschedule`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Zgłoś jako ekspres',
          deepLink: `/wizard/step/9?resolve=rush&option=rush`,
          onClick: () => {},
        },
        confidenceTag: 'Wymagana decyzja',
        timeToComplete: '30 sek',
        iconType: 'schedule',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // C) BRIEF / BRAK DANYCH
    // ========================================================================
    
    case 'BRIEF_REQUIRED':
      return {
        id: `action_brief_${order.id}`,
        type: 'BRIEF_REQUIRED',
        severity: 'ACTION_REQUIRED',
        status: 'OPEN',
        title: 'Uzupełnij brief w 2 minuty',
        why: 'To pozwala nam dowieźć efekt bez nieporozumień.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Bez briefu możemy zaproponować konsultację.',
        primaryCTA: {
          label: 'Uzupełnij brief',
          deepLink: `/project/${order.id}/brief?focus=missingFields`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Umów konsultację briefu',
          deepLink: `/project/${order.id}/consultation?type=brief`,
          onClick: () => {},
        },
        confidenceTag: 'Rekomendowane',
        timeToComplete: '2 min',
        iconType: 'brief',
        createdAt: new Date().toISOString(),
      };
      
    case 'ASSET_MISSING_BLOCKER':
      return {
        id: `action_assets_${order.id}`,
        type: 'ASSET_MISSING_BLOCKER',
        severity: 'RISK',
        status: 'OPEN',
        title: 'Brakuje materiałów (assetów) do startu',
        why: 'Bez tych plików nie możemy kontynuować prac.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Projekt zostanie wstrzymany do czasu dostarczenia materiałów.',
        primaryCTA: {
          label: 'Dodaj teraz',
          deepLink: `/project/${order.id}/files?missing=true`,
          onClick: () => {},
        },
        confidenceTag: 'Pilne',
        timeToComplete: '3 min',
        iconType: 'assets',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // D) AKCEPTACJE I DECYZJE
    // ========================================================================
    
    case 'TASK_APPROVAL_REQUIRED':
      return {
        id: `action_approval_${metadata?.taskId || order.id}`,
        type: 'TASK_APPROVAL_REQUIRED',
        severity: 'APPROVAL',
        status: 'OPEN',
        title: `Zatwierdź etap: ${metadata?.taskName || 'zadanie'}`,
        why: 'Czekamy na Twoją akceptację, żeby przejść dalej.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Zespół nie będzie mógł kontynuować prac.',
        primaryCTA: {
          label: 'Zatwierdź',
          deepLink: `/project/${order.id}/review?taskId=${metadata?.taskId}`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Dodaj komentarz',
          deepLink: `/project/${order.id}/review?taskId=${metadata?.taskId}&comment=true`,
          onClick: () => {},
        },
        confidenceTag: 'Wymagane',
        timeToComplete: '15-60 sek',
        iconType: 'approval',
        createdAt: new Date().toISOString(),
      };
      
    case 'ADDITIONAL_COST_PROPOSED':
      return {
        id: `action_additional_cost_${order.id}`,
        type: 'ADDITIONAL_COST_PROPOSED',
        severity: 'APPROVAL',
        status: 'OPEN',
        title: `Wymaga decyzji: dodatkowy koszt ${metadata?.amount || ''}`,
        why: `${metadata?.reason || 'Zakres prac wymaga rozszerzenia.'}`,
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Bez decyzji nie będziemy mogli kontynuować danego etapu.',
        primaryCTA: {
          label: 'Zatwierdź',
          deepLink: `/project/${order.id}/payments?tab=extras&approve=${metadata?.feeId}`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Odrzuć',
          deepLink: `/project/${order.id}/payments?tab=extras&reject=${metadata?.feeId}`,
          onClick: () => {},
        },
        confidenceTag: 'Wymagana decyzja',
        timeToComplete: '30 sek',
        iconType: 'payment',
        createdAt: new Date().toISOString(),
      };
      
    case 'BRIEF_REVIEW_REQUESTED':
      return {
        id: `action_brief_review_${order.id}`,
        type: 'BRIEF_REVIEW_REQUESTED',
        severity: 'APPROVAL',
        status: 'OPEN',
        title: 'Opiekun zaproponował zmiany w briefie',
        why: 'To pomoże lepiej dopasować produkcję do Twoich potrzeb.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Zaakceptujemy automatycznie po 48h.',
        primaryCTA: {
          label: 'Zatwierdź',
          deepLink: `/project/${order.id}/brief?review=true`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Zobacz zmiany',
          deepLink: `/project/${order.id}/brief?changes=true`,
          onClick: () => {},
        },
        timeToComplete: '2 min',
        iconType: 'brief',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // E) KONSULTACJE (PŁATNE / BEZPŁATNE)
    // ========================================================================
    
    case 'CONSULTATION_OFFERED':
      return {
        id: `action_consultation_${order.id}`,
        type: 'CONSULTATION_OFFERED',
        severity: 'INFO',
        status: 'OPEN',
        title: 'Umów rozmowę ze specjalistą',
        why: 'Pomożemy doprecyzować brief i wybrać najlepsze rozwiązanie.',
        whatHappensIfNot: 'Możesz uzupełnić brief samodzielnie.',
        primaryCTA: {
          label: 'Umów termin',
          deepLink: `/project/${order.id}/consultation?pickSlot=true`,
          onClick: () => {},
        },
        timeToComplete: '2 min',
        iconType: 'consult',
        createdAt: new Date().toISOString(),
      };
      
    case 'CONSULTATION_BOOKED':
      return {
        id: `action_consultation_booked_${order.id}`,
        type: 'CONSULTATION_BOOKED',
        severity: 'INFO',
        status: 'OPEN',
        title: `Konsultacja zaplanowana: ${metadata?.date || ''}`,
        why: 'Przygotuj pytania i materiały.',
        whatHappensIfNot: 'Możesz dołączyć bez przygotowania.',
        primaryCTA: {
          label: 'Zobacz szczegóły',
          deepLink: `/project/${order.id}/consultation`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Dodaj pytania',
          deepLink: `/project/${order.id}/consultation?addQuestions=true`,
          onClick: () => {},
        },
        timeToComplete: '3 min',
        iconType: 'consult',
        createdAt: new Date().toISOString(),
      };
      
    case 'CONSULTATION_NO_SHOW_CLIENT':
      return {
        id: `action_consultation_noshow_${order.id}`,
        type: 'CONSULTATION_NO_SHOW_CLIENT',
        severity: 'ACTION_REQUIRED',
        status: 'OPEN',
        title: 'Nie udało się połączyć — wybierz nowy termin',
        why: `Masz już opłacone: ${metadata?.minutes || '60'} min (${metadata?.amount || ''}). Nie płacisz drugi raz.`,
        whatHappensIfNot: 'Konsultacja wygaśnie po 30 dniach.',
        primaryCTA: {
          label: 'Umów nowy termin',
          deepLink: `/project/${order.id}/consultation?reschedule=true&prepaid=${metadata?.minutes || '60'}`,
          onClick: () => {},
        },
        confidenceTag: 'Opłacone',
        timeToComplete: '2 min',
        iconType: 'consult',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // F) EKIPY / TALENCI / SPRZĘT
    // ========================================================================
    
    case 'CREW_PROPOSED':
      return {
        id: `action_crew_${order.id}`,
        type: 'CREW_PROPOSED',
        severity: 'INFO',
        status: 'OPEN',
        title: 'Proponowani wykonawcy Twojego projektu',
        why: 'Możesz zmienić skład do startu projektu.',
        whatHappensIfNot: 'Zaakceptujemy automatycznie po 48h.',
        primaryCTA: {
          label: 'Zobacz wykonawców',
          deepLink: `/project/${order.id}/crew?mode=proposed`,
          onClick: () => {},
        },
        timeToComplete: '3 min',
        iconType: 'crew',
        createdAt: new Date().toISOString(),
      };
      
    case 'GEAR_MISSING_RENTAL_PLANNED':
      return {
        id: `action_gear_${order.id}`,
        type: 'GEAR_MISSING_RENTAL_PLANNED',
        severity: 'INFO',
        status: 'OPEN',
        title: 'Sprzęt zostanie dobrany z rentalu',
        why: 'Zapewnimy profesjonalny sprzęt na czas realizacji.',
        whatHappensIfNot: 'Nie będzie wpływu na jakość.',
        primaryCTA: {
          label: 'Zobacz rental',
          deepLink: `/project/${order.id}/gear?rental=true`,
          onClick: () => {},
        },
        timeToComplete: '2 min',
        iconType: 'info',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // G) WSPÓŁPRACOWNICY KLIENTA
    // ========================================================================
    
    case 'INVITE_COLLABORATORS_SUGGESTED':
      return {
        id: `action_invite_${order.id}`,
        type: 'INVITE_COLLABORATORS_SUGGESTED',
        severity: 'INFO',
        status: 'OPEN',
        title: 'Zaproś współpracowników do podglądu projektu',
        why: 'Twój zespół może śledzić postęp i dodawać komentarze.',
        whatHappensIfNot: 'Możesz zaprosić ich później.',
        primaryCTA: {
          label: 'Zaproś osoby',
          deepLink: `/project/${order.id}/access?invite=true`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Ustal role',
          deepLink: `/project/${order.id}/access?roles=true`,
          onClick: () => {},
        },
        timeToComplete: '2 min',
        iconType: 'crew',
        createdAt: new Date().toISOString(),
      };
    
    // ========================================================================
    // H) LEGAL / DOKUMENTY
    // ========================================================================
    
    case 'LEGAL_DOC_SHARED_WITH_CLIENT':
      return {
        id: `action_legal_${order.id}`,
        type: 'LEGAL_DOC_SHARED_WITH_CLIENT',
        severity: 'INFO',
        status: 'OPEN',
        title: `Udostępniono dokument: ${metadata?.docName || 'dokument prawny'}`,
        why: 'Zapoznaj się z dokumentem.',
        whatHappensIfNot: 'Nie wymaga akcji.',
        primaryCTA: {
          label: 'Otwórz dokument',
          deepLink: `/project/${order.id}/legal?doc=${metadata?.docId}`,
          onClick: () => {},
        },
        timeToComplete: '5 min',
        iconType: 'legal',
        createdAt: new Date().toISOString(),
      };
      
    case 'RIGHTS_LICENSE_COST_ESTIMATE_SENT':
      return {
        id: `action_license_estimate_${order.id}`,
        type: 'RIGHTS_LICENSE_COST_ESTIMATE_SENT',
        severity: 'APPROVAL',
        status: 'OPEN',
        title: 'Wymaga akceptacji: wynagrodzenia licencyjne',
        why: 'Wycena obejmuje prawa do wizerunku i wykonań.',
        deadline: `Do: ${metadata?.dueAt || baseDeadline.toLocaleDateString('pl-PL')}`,
        whatHappensIfNot: 'Nie będziemy mogli przejść do publikacji.',
        primaryCTA: {
          label: 'Zatwierdź',
          deepLink: `/project/${order.id}/legal?tab=licenses&approve=true`,
          onClick: () => {},
        },
        secondaryCTA: {
          label: 'Zobacz szczegóły',
          deepLink: `/project/${order.id}/legal?tab=licenses`,
          onClick: () => {},
        },
        confidenceTag: 'Wymagane',
        timeToComplete: '2 min',
        iconType: 'legal',
        createdAt: new Date().toISOString(),
      };
    
    default:
      return null;
  }
}

// ============================================================================
// PRIORITY RULES (A-E)
// ============================================================================

export type NextActionPriority = 
  | 'CRITICAL_BLOCKER'      // 1000+ points - blokuje wszystko
  | 'PAYMENT'               // 900 points
  | 'RUSH_DECISION'         // 800 points
  | 'BLOCKER'               // 700 points
  | 'APPROVAL_REQUIRED'     // 600 points
  | 'CONSULTATION_URGENT'   // 500 points
  | 'CREW_DECISION'         // 400 points
  | 'INVITE_SUGGESTED'      // 300 points
  | 'INFO';                 // 100 points

export function getPriorityScore(eventType: EventType, metadata?: Record<string, any>): number {
  switch (eventType) {
    // Priority 1: PAYMENT_REQUIRED, RIGHTS_LICENSE_PAYMENT_REQUIRED
    case 'PAYMENT_REQUIRED':
    case 'PAYMENT_FAILED':
      return 1000;
    case 'RIGHTS_LICENSE_PAYMENT_REQUIRED':
      return 950;
      
    // Priority 2: RUSH_DETECTED
    case 'RUSH_DETECTED':
      return 900;
      
    // Priority 3: BRIEF_REQUIRED / ASSET_MISSING_BLOCKER
    case 'BRIEF_REQUIRED':
      return metadata?.briefCompleteness === 0 ? 850 : 800;
    case 'ASSET_MISSING_BLOCKER':
      return 800;
      
    // Priority 4: TASK_APPROVAL_REQUIRED / BRIEF_REVIEW_REQUESTED / ADDITIONAL_COST_PROPOSED
    case 'TASK_APPROVAL_REQUIRED':
      return 700;
    case 'BRIEF_REVIEW_REQUESTED':
      return 680;
    case 'ADDITIONAL_COST_PROPOSED':
      return 650;
      
    // Priority 5: CONSULTATION_BOOKING_REQUIRED / CONSULTATION_NO_SHOW_CLIENT
    case 'CONSULTATION_OFFERED':
      return 550;
    case 'CONSULTATION_NO_SHOW_CLIENT':
      return 580;
      
    // Priority 6: CREW_PROPOSED
    case 'CREW_PROPOSED':
      return 500;
      
    // Priority 7: INVITE_COLLABORATORS_SUGGESTED
    case 'INVITE_COLLABORATORS_SUGGESTED':
      return 400;
      
    // INFO / "Heartbeat"
    default:
      return 100;
  }
}

// ============================================================================
// RULE C: Don't show actions blocked by other actions
// ============================================================================

export function isActionBlockedByOther(
  actionType: EventType,
  blockingActions: EventType[]
): boolean {
  // Payment blocks everything except itself
  if (blockingActions.includes('PAYMENT_REQUIRED') || blockingActions.includes('PAYMENT_FAILED')) {
    if (actionType !== 'PAYMENT_REQUIRED' && actionType !== 'PAYMENT_FAILED') {
      // Allow RUSH_DETECTED even if payment is required
      if (actionType === 'RUSH_DETECTED') {
        return false;
      }
      return true;
    }
  }
  
  // Rush decision blocks crew/approve actions
  if (blockingActions.includes('RUSH_DETECTED')) {
    if (actionType === 'CREW_PROPOSED' || actionType === 'TASK_APPROVAL_REQUIRED') {
      return true;
    }
  }
  
  return false;
}

// ============================================================================
// RULE D: SLA/terminy - add "Pilne" badge if < 24h
// ============================================================================

export function addUrgencyBadge(
  action: NextActionCardData,
  deadline?: string
): NextActionCardData {
  if (!deadline) return action;
  
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const hoursUntilDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  if (hoursUntilDeadline < 24 && hoursUntilDeadline > 0) {
    return {
      ...action,
      confidenceTag: 'Pilne',
    };
  }
  
  if (hoursUntilDeadline <= 0) {
    return {
      ...action,
      confidenceTag: 'Przekroczone',
      severity: 'RISK',
    };
  }
  
  return action;
}

// ============================================================================
// RULE E: 15-60 sekund - time to complete estimation
// ============================================================================

export function estimateTimeToComplete(eventType: EventType): string {
  switch (eventType) {
    case 'PAYMENT_REQUIRED':
    case 'PAYMENT_FAILED':
    case 'RUSH_DETECTED':
      return '30 sek';
    case 'TASK_APPROVAL_REQUIRED':
      return '15-60 sek';
    case 'BRIEF_REQUIRED':
      return '2 min';
    case 'CREW_PROPOSED':
    case 'CONSULTATION_NO_SHOW_CLIENT':
    case 'INVITE_COLLABORATORS_SUGGESTED':
      return '2-3 min';
    case 'ASSET_MISSING_BLOCKER':
      return '3-5 min';
    default:
      return '1 min';
  }
}
