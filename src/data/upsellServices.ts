/**
 * UPSELL SERVICES - Premium dodatkowe usługi
 */

import { UpsellService } from '../types/core';

export const upsellServices: UpsellService[] = [
  {
    id: 'upsell_feedback_concierge',
    type: 'FEEDBACK_CONCIERGE',
    title: 'Feedback Concierge',
    tagline: 'Zbieramy i porządkujemy feedback za Ciebie',
    description: 'HITRO zbiera feedback od wszystkich stakeholderów (Twojego zespołu, klientów występujących w filmie, itp.), porządkuje go i przekazuje zespołowi w skonsolidowanej formie. Oszczędzasz czas i unikasz chaosu.',
    price: 1200,
    pricingModel: 'PER_PROJECT',
    benefits: [
      'Zbieramy feedback od max 5 osób',
      'Konsolidujemy i priorytetyzujemy uwagi',
      'Przekazujemy zespołowi w uporządkowanej formie',
      'Raportujemy Ci podsumowanie',
      'Oszczędzasz ~3-5h własnego czasu'
    ],
    triggerContexts: ['FEEDBACK_CHAOS', 'MULTIPLE_STAKEHOLDERS'],
    ctaLabel: 'Dodaj Feedback Concierge',
    available: true,
    createdAt: '2025-12-01T00:00:00Z'
  },
  {
    id: 'upsell_creative_consulting',
    type: 'CREATIVE_CONSULTING',
    title: 'Creative Consulting',
    tagline: 'Senior producent pomaga doprecyzować scope',
    description: 'Doświadczony producent HITRO pomaga Ci doprecyzować brief, wybrać najlepsze rozwiązania kreatywne i uniknąć kosztownych zmian później. Idealne dla projektów z niejasnym scope lub gdy potrzebujesz drugiej opinii.',
    price: 1500,
    pricingModel: 'PER_PROJECT',
    benefits: [
      '2-4h pracy z senior producentem',
      'Pomoc w doprecyzowaniu briefu',
      'Kreatywne doradztwo (styl, format, podejście)',
      'Review materiałów referencyjnych',
      'Unikasz kosztownych zmian w trakcie projektu'
    ],
    triggerContexts: ['BRIEF_INCOMPLETE', 'SCOPE_CONFUSION'],
    ctaLabel: 'Dodaj Creative Consulting',
    available: true,
    createdAt: '2025-12-01T00:00:00Z'
  },
  {
    id: 'upsell_rush_guarantee',
    type: 'RUSH_GUARANTEE',
    title: 'Rush Guarantee',
    tagline: 'Priorytet + SLA po Twojej stronie',
    description: 'Projekt dostaje najwyższy priorytet, zespół pracuje z maksymalnym zaangażowaniem. Gwarantujemy czas reakcji na Twój feedback (24h) i przyspieszamy wszystkie etapy. Wymaga jednak szybkich decyzji po Twojej stronie.',
    price: 3000,
    pricingModel: 'PER_PROJECT',
    benefits: [
      'Najwyższy priorytet w całym HITRO',
      'Dedykowany PM 24/7',
      'Gwarantowany czas reakcji: 24h',
      'Przyspieszone wszystkie etapy',
      'Wymaga: Twój feedback w max 24h, szybkie decyzje'
    ],
    triggerContexts: ['TIMELINE_RISK'],
    ctaLabel: 'Dodaj Rush Guarantee',
    available: true,
    createdAt: '2025-12-01T00:00:00Z'
  }
];

// Get upsell services for specific trigger context
export function getUpsellServicesForContext(
  context: 'BRIEF_INCOMPLETE' | 'FEEDBACK_CHAOS' | 'TIMELINE_RISK' | 'SCOPE_CONFUSION' | 'MULTIPLE_STAKEHOLDERS'
): UpsellService[] {
  return upsellServices.filter(service =>
    service.available && service.triggerContexts.includes(context)
  );
}
