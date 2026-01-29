/**
 * NEXT ACTION DASHBOARD - Prototyp dashboardu z Next Action Engine
 * 
 * Pokazuje:
 * - Next Best Action Card (główne działanie)
 * - Project Health & Progress
 * - Project Blockers
 * 
 * Użyj tego w widoku projektu lub głównym dashboardzie
 */

import { useMemo } from 'react';
import { Order, ViewMode } from '../../types/core';
import { generateNextActions } from '../../services/nextActionEngine';
import { NextBestActionCard } from './NextBestActionCard';
import { ProjectHealthBar } from './ProjectHealthBar';
import { ProjectBlockersCard } from './ProjectBlockersCard';
import { toast } from 'sonner';

type NextActionDashboardProps = {
  order: Order;
  viewMode: ViewMode;
  userId?: string;
  compact?: boolean; // Mniejsza wersja dla OrderOverview
  onNavigateToTab?: (tabName: string) => void; // Callback do nawigacji między zakładkami
};

export function NextActionDashboard({ order, viewMode, userId, compact = false, onNavigateToTab }: NextActionDashboardProps) {
  // Generate next actions using the engine
  const nextActionResult = useMemo(() => {
    return generateNextActions(order, viewMode, userId);
  }, [order, viewMode, userId]);

  // Handle action click
  const handleActionClick = (action: any) => {
    console.log('Action clicked:', action);

    // Navigate to target
    if (action.ctaTarget) {
      const target = action.ctaTarget;
      
      if (target.screen === 'payment') {
        // Navigate to payment
        toast.info('Przekierowanie do płatności...', {
          description: 'Za chwilę zostaniesz przeniesiony do strony płatności.'
        });
      } else if (target.screen === 'order-details') {
        // Navigate to order details with specific tab
        if (onNavigateToTab && target.tab) {
          onNavigateToTab(target.tab);
          toast.success('Przełączono zakładkę', {
            description: `Przechodzisz do: ${target.tab}`,
            duration: 2000,
          });
        } else {
          toast.info('Otwieranie projektu...', {
            description: `Przechodzisz do zakładki ${target.tab || 'overview'}.`
          });
        }
      } else {
        toast.info('Akcja w przygotowaniu', {
          description: 'Ta funkcjonalność zostanie wkrótce uruchomiona.'
        });
      }
    }
  };

  // Handle blocker click
  const handleBlockerClick = (blocker: any) => {
    console.log('Blocker clicked:', blocker);
    
    if (blocker.actionTarget) {
      const target = blocker.actionTarget;
      
      // Check if it's a tab navigation
      if (target.screen === 'order-details' && target.tab) {
        if (onNavigateToTab) {
          onNavigateToTab(target.tab);
          toast.success('Przełączono zakładkę', {
            description: blocker.actionLabel || 'Rozwiązywanie problemu...',
            duration: 2000,
          });
        }
      } else {
        toast.info('Rozwiązujemy blocker...', {
          description: `Przechodzisz do: ${blocker.actionLabel}`
        });
      }
    }
  };

  if (compact) {
    // Compact version for embedding in OrderOverview
    return (
      <div className="space-y-4">
        {/* Next Best Action */}
        <NextBestActionCard
          primaryAction={nextActionResult.primaryAction}
          secondaryActions={nextActionResult.secondaryActions}
          onActionClick={handleActionClick}
        />

        {/* Health bar - compact */}
        <ProjectHealthBar
          health={nextActionResult.projectHealth}
          healthLabel={nextActionResult.projectHealthLabel}
          progress={nextActionResult.projectProgress}
          compact={true}
        />

        {/* Blockers if any */}
        {nextActionResult.blockingIssues.length > 0 && (
          <ProjectBlockersCard
            blockers={nextActionResult.blockingIssues}
            viewMode={viewMode}
            onBlockerClick={handleBlockerClick}
          />
        )}
      </div>
    );
  }

  // Full version for dedicated dashboard
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {viewMode === 'client' && 'Co teraz możesz zrobić?'}
          {viewMode === 'talent' && 'Twoje najważniejsze zadanie'}
          {(viewMode === 'admin' || viewMode === 'production_manager') && 'Najważniejsze rzeczy do ogarnięcia'}
        </h2>
        <p className="text-gray-600">
          {viewMode === 'client' && 'Twoja decyzja jest potrzebna, żeby ruszyć dalej 👇'}
          {viewMode === 'talent' && 'Zadanie gotowe do startu – możesz zacząć pracę'}
          {(viewMode === 'admin' || viewMode === 'production_manager') && 'Projekty wymagające Twojej uwagi'}
        </p>
      </div>

      {/* Next Best Action */}
      <NextBestActionCard
        primaryAction={nextActionResult.primaryAction}
        secondaryActions={nextActionResult.secondaryActions}
        onActionClick={handleActionClick}
      />

      {/* Project Health & Progress */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Status projektu</h3>
        <ProjectHealthBar
          health={nextActionResult.projectHealth}
          healthLabel={nextActionResult.projectHealthLabel}
          progress={nextActionResult.projectProgress}
          compact={false}
        />
      </div>

      {/* Blockers */}
      {nextActionResult.blockingIssues.length > 0 && (
        <ProjectBlockersCard
          blockers={nextActionResult.blockingIssues}
          viewMode={viewMode}
          onBlockerClick={handleBlockerClick}
        />
      )}

      {/* Gamification Stats (if available) */}
      {nextActionResult.streakDays && nextActionResult.streakDays > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center">
              <span className="text-3xl">🔥</span>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {nextActionResult.streakDays} dni z rzędu aktywności!
              </h3>
              <p className="text-gray-700">
                Jesteś na fali – tak trzymaj! Regularna praca to klucz do sukcesu.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* On-time performance badge */}
      {nextActionResult.onTimePercentage && nextActionResult.onTimePercentage >= 80 && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-3xl">⚡</span>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {nextActionResult.onTimePercentage}% terminowości!
              </h3>
              <p className="text-gray-700">
                {viewMode === 'talent' && 'Jesteś wzorem punktualności. To buduje zaufanie w HITRO.'}
                {viewMode === 'client' && 'Szybko odpowiadasz na prośby. Dzięki temu projekty idą sprawnie.'}
                {(viewMode === 'admin' || viewMode === 'production_manager') && 'Projekty dowożone na czas. Świetna robota!'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}