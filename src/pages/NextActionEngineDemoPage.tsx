/**
 * NEXT ACTION ENGINE DEMO PAGE
 * 
 * Pokazuje wszystkie stany i warianty Next Action Cards
 * URL: /?demo=next-action-engine
 */

import { useState } from 'react';
import { NextActionStack } from '../components/client/NextActionStack';
import { NextActionCard, NextActionCardData } from '../components/client/NextActionCard';
import { Order } from '../types/core';
import { mapEventToNextActionCard } from '../services/nextActionEngineV2';
import { ArrowLeft } from 'lucide-react';

export function NextActionEngineDemoPage({ onBack }: { onBack: () => void }) {
  const [selectedScenario, setSelectedScenario] = useState<string>('all');

  const mockOrder: Order = {
    id: 'order_demo_001',
    orderNumber: 'PRJ-2025-001',
    packageName: 'Brand Video Production',
    status: 'in_progress',
    currentStage: 'preprod',
    createdAt: new Date().toISOString(),
    expectedEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    paymentStatus: 'PENDING',
    productionManagerName: 'Anna Kowalska',
    productionManagerAvatar: undefined,
    tasks: [],
    brief: {
      completenessScore: 45,
      briefStatus: 'DRAFT',
    },
  } as Order;

  // ============================================================================
  // SCENARIOS
  // ============================================================================

  const scenarios: Record<string, NextActionCardData[]> = {
    // Scenario 1: Nieopłacony projekt
    payment: [
      mapEventToNextActionCard('PAYMENT_REQUIRED', mockOrder, {
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
    ],

    // Scenario 2: Rush decision
    rush: [
      mapEventToNextActionCard('RUSH_DETECTED', mockOrder)!,
    ],

    // Scenario 3: Brief incomplete
    brief: [
      mapEventToNextActionCard('BRIEF_REQUIRED', mockOrder, {
        dueAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
        briefCompleteness: 0,
      })!,
    ],

    // Scenario 4: Task approval
    approval: [
      mapEventToNextActionCard('TASK_APPROVAL_REQUIRED', mockOrder, {
        taskName: 'Scenariusz wersja 1',
        taskId: 'task_001',
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
    ],

    // Scenario 5: Additional cost
    additionalCost: [
      mapEventToNextActionCard('ADDITIONAL_COST_PROPOSED', mockOrder, {
        amount: '2,500 PLN',
        reason: 'Dodatkowy dzień zdjęciowy w lokacji zagranicznej',
        feeId: 'fee_001',
        dueAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
    ],

    // Scenario 6: Consultation no-show
    consultationNoShow: [
      mapEventToNextActionCard('CONSULTATION_NO_SHOW_CLIENT', mockOrder, {
        minutes: 60,
        amount: '500 PLN',
      })!,
    ],

    // Scenario 7: Crew proposed
    crew: [
      mapEventToNextActionCard('CREW_PROPOSED', mockOrder)!,
    ],

    // Scenario 8: Invite collaborators
    invite: [
      mapEventToNextActionCard('INVITE_COLLABORATORS_SUGGESTED', mockOrder)!,
    ],

    // Scenario 9: Legal doc shared
    legal: [
      mapEventToNextActionCard('LEGAL_DOC_SHARED_WITH_CLIENT', mockOrder, {
        docName: 'Umowa o wykonanie filmu',
        docId: 'doc_001',
      })!,
    ],

    // Scenario 10: License payment
    license: [
      mapEventToNextActionCard('RIGHTS_LICENSE_PAYMENT_REQUIRED', mockOrder, {
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
    ],

    // Scenario 11: Multiple critical actions
    multiple: [
      mapEventToNextActionCard('PAYMENT_REQUIRED', mockOrder, {
        dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
      mapEventToNextActionCard('BRIEF_REQUIRED', mockOrder, {
        dueAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toLocaleDateString('pl-PL'),
      })!,
      mapEventToNextActionCard('CREW_PROPOSED', mockOrder)!,
    ],

    // Scenario 12: All card types
    all: [
      mapEventToNextActionCard('PAYMENT_REQUIRED', mockOrder)!,
      mapEventToNextActionCard('RUSH_DETECTED', mockOrder)!,
      mapEventToNextActionCard('BRIEF_REQUIRED', mockOrder)!,
      mapEventToNextActionCard('TASK_APPROVAL_REQUIRED', mockOrder, { taskName: 'Scenariusz' })!,
      mapEventToNextActionCard('CREW_PROPOSED', mockOrder)!,
      mapEventToNextActionCard('INVITE_COLLABORATORS_SUGGESTED', mockOrder)!,
    ].filter(Boolean),
  };

  // Get current scenario actions
  const currentActions = scenarios[selectedScenario] || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Wróć</span>
          </button>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">Next Action Engine - Demo</h1>
            <p className="text-gray-600 mt-1">
              Wszystkie stany i warianty kart akcji dla klientów
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Scenario Selector */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <h2 className="font-bold text-gray-900 mb-4">Wybierz scenariusz:</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.keys(scenarios).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedScenario(key)}
                className={`
                  px-4 py-3 rounded-lg border-2 font-medium transition-all text-left
                  ${selectedScenario === key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                {getScenarioLabel(key)}
              </button>
            ))}
          </div>
        </div>

        {/* Next Action Stack */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            NextActionStack (max 3 karty):
          </h2>
          <NextActionStack
            actions={currentActions}
            maxCards={3}
            onActionClick={(actionId) => {
              console.log('Action clicked:', actionId);
              alert(`Kliknięto akcję: ${actionId}`);
            }}
          />
        </div>

        {/* Individual Cards */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Wszystkie karty w scenariuszu (indywidualnie):
          </h2>
          <div className="space-y-6">
            {currentActions.map((action, index) => (
              <div key={action.id}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                    Karta #{index + 1}
                  </span>
                  <span className="text-sm text-gray-600">
                    Type: {action.type}
                  </span>
                  <span className="text-sm text-gray-600">
                    Severity: {action.severity}
                  </span>
                </div>
                <NextActionCard
                  action={action}
                  onPrimaryClick={() => {
                    console.log('Primary CTA:', action.primaryCTA.label);
                    alert(`Primary CTA: ${action.primaryCTA.label}\nDeep link: ${action.primaryCTA.deepLink}`);
                  }}
                  onSecondaryClick={action.secondaryCTA ? () => {
                    console.log('Secondary CTA:', action.secondaryCTA!.label);
                    alert(`Secondary CTA: ${action.secondaryCTA!.label}\nDeep link: ${action.secondaryCTA!.deepLink}`);
                  } : undefined}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Card States */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Card States (OPEN, IN_PROGRESS, DONE, BLOCKED):
          </h2>
          <div className="space-y-6">
            {/* OPEN */}
            <div>
              <p className="text-sm text-gray-600 mb-2">Status: OPEN</p>
              <NextActionCard
                action={{
                  ...currentActions[0],
                  status: 'OPEN',
                }}
              />
            </div>

            {/* DONE */}
            <div>
              <p className="text-sm text-gray-600 mb-2">Status: DONE</p>
              <NextActionCard
                action={{
                  ...currentActions[0],
                  status: 'DONE',
                }}
              />
            </div>

            {/* BLOCKED */}
            <div>
              <p className="text-sm text-gray-600 mb-2">Status: BLOCKED</p>
              <NextActionCard
                action={{
                  ...currentActions[0],
                  status: 'BLOCKED',
                  whatHappensIfNot: 'Czeka na opłacenie projektu',
                }}
              />
            </div>
          </div>
        </div>

        {/* Documentation */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h2 className="font-bold text-gray-900 mb-3">📚 Dokumentacja</h2>
          <p className="text-gray-700 mb-4">
            Pełna dokumentacja Next Action Engine dostępna w:
          </p>
          <code className="bg-white px-4 py-2 rounded border border-blue-200 text-sm font-mono block">
            /docs/next-action-engine.md
          </code>
          <p className="text-sm text-gray-600 mt-4">
            Obejmuje: mapowanie eventów, reguły priorytetyzacji, deep linking, copy guidelines, testing scenarios.
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getScenarioLabel(key: string): string {
  const labels: Record<string, string> = {
    all: 'Wszystkie (6 kart)',
    payment: 'Płatność wymagana',
    rush: 'Rush decision',
    brief: 'Brief niepełny',
    approval: 'Task approval',
    additionalCost: 'Dodatkowy koszt',
    consultationNoShow: 'Consultation no-show',
    crew: 'Crew proposed',
    invite: 'Invite collaborators',
    legal: 'Legal doc shared',
    license: 'License payment',
    multiple: 'Multiple (3 karty)',
  };
  return labels[key] || key;
}
