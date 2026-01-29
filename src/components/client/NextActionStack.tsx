/**
 * NEXT ACTION STACK
 * 
 * Wyświetla do 3 kart Next Action zgodnie z regułami:
 * - Zawsze pokazuj 1 kartę (najważniejszą)
 * - Pozostałe 0-2 tylko jeśli są krytyczne i niezależne
 * - Max 3 karty jednocześnie
 */

import { NextActionCard, NextActionCardData, NextActionSkeleton, NextActionEmptyState } from './NextActionCard';
import { AlertTriangle } from 'lucide-react';

type NextActionStackProps = {
  actions: NextActionCardData[];
  loading?: boolean;
  onActionClick?: (actionId: string) => void;
  maxCards?: number;
};

export function NextActionStack({
  actions,
  loading = false,
  onActionClick,
  maxCards = 3,
}: NextActionStackProps) {
  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        <NextActionSkeleton />
      </div>
    );
  }

  // No actions - show empty state
  if (actions.length === 0) {
    return <NextActionEmptyState />;
  }

  // Filter out DONE and BLOCKED actions
  const activeActions = actions.filter(
    action => action.status === 'OPEN' || action.status === 'IN_PROGRESS'
  );

  // If no active actions, show empty state
  if (activeActions.length === 0) {
    return <NextActionEmptyState />;
  }

  // Take max number of cards
  const displayActions = activeActions.slice(0, maxCards);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-600 uppercase">
            {displayActions.length === 1 
              ? 'Co jest teraz potrzebne od Ciebie (1 rzecz)'
              : `Co jest teraz potrzebne od Ciebie (${displayActions.length} rzeczy)`
            }
          </h2>
        </div>
        
        {activeActions.length > maxCards && (
          <span className="text-sm text-gray-600">
            +{activeActions.length - maxCards} więcej
          </span>
        )}
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        {displayActions.map((action, index) => (
          <div key={action.id}>
            {/* Priority indicator for 2nd and 3rd cards */}
            {index > 0 && (
              <div className="flex items-center gap-2 mb-2 px-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-gray-700">
                  Również wymaga uwagi
                </span>
              </div>
            )}
            
            <NextActionCard
              action={action}
              compact={index > 0} // First card is full, others are compact
              showConfidence={index === 0} // Only show confidence tag on first card
              onPrimaryClick={() => {
                action.primaryCTA.onClick();
                onActionClick?.(action.id);
              }}
              onSecondaryClick={action.secondaryCTA ? () => {
                action.secondaryCTA!.onClick();
                onActionClick?.(action.id);
              } : undefined}
            />
          </div>
        ))}
      </div>

      {/* Info footer if multiple critical actions */}
      {displayActions.length > 1 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Uwaga:</span> Te działania można wykonać w dowolnej kolejności. 
            Zalecamy zacząć od pierwszego — to zwykle odblokuje resztę projektu.
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HELPER: Generate mock actions for demo
// ============================================================================

export function generateMockActions(): NextActionCardData[] {
  return [
    {
      id: 'action-1',
      type: 'PAYMENT_REQUIRED',
      severity: 'PAYMENT',
      status: 'OPEN',
      title: 'Opłać projekt, żebyśmy mogli wystartować',
      why: 'Bez płatności nie rezerwujemy terminów ani ekipy.',
      deadline: 'Do: 28.12.2025',
      whatHappensIfNot: 'Harmonogram zostanie wstrzymany, a terminy mogą się przesunąć.',
      primaryCTA: {
        label: 'Opłać teraz',
        deepLink: '/project/123/payments?payNow=true',
        onClick: () => console.log('Pay clicked'),
      },
      secondaryCTA: {
        label: 'Zobacz rozliczenie',
        deepLink: '/project/123/payments',
        onClick: () => console.log('View payment clicked'),
      },
      confidenceTag: 'Pilne',
      timeToComplete: '30 sek',
      iconType: 'payment',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'action-2',
      type: 'BRIEF_REQUIRED',
      severity: 'ACTION_REQUIRED',
      status: 'OPEN',
      title: 'Uzupełnij brief w 2 minuty',
      why: 'To pozwala nam dowieźć efekt bez nieporozumień.',
      deadline: 'Do: 29.12.2025',
      whatHappensIfNot: 'Bez briefu możemy zaproponować konsultację.',
      primaryCTA: {
        label: 'Uzupełnij brief',
        deepLink: '/project/123/brief?focus=missingFields',
        onClick: () => console.log('Brief clicked'),
      },
      secondaryCTA: {
        label: 'Umów konsultację briefu',
        deepLink: '/project/123/consultation?type=brief',
        onClick: () => console.log('Consult clicked'),
      },
      confidenceTag: 'Rekomendowane',
      timeToComplete: '2 min',
      iconType: 'brief',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'action-3',
      type: 'CREW_PROPOSED',
      severity: 'INFO',
      status: 'OPEN',
      title: 'Proponowani wykonawcy Twojego projektu',
      why: 'Możesz zmienić skład do startu projektu.',
      whatHappensIfNot: 'Zaakceptujemy automatycznie po 48h.',
      primaryCTA: {
        label: 'Zobacz wykonawców',
        deepLink: '/project/123/crew?mode=proposed',
        onClick: () => console.log('Crew clicked'),
      },
      timeToComplete: '3 min',
      iconType: 'crew',
      createdAt: new Date().toISOString(),
    },
  ];
}
