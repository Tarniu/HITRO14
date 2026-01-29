/**
 * OUTCOME PLAN DEMO PAGE
 * 
 * Pokazuje wszystkie stany i warianty systemu Outcome Plan
 * URL: /?demo=outcome-plan
 */

import { useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertCircle, FileText, Sparkles, Lock, Edit, Eye, XCircle } from 'lucide-react';
import { Order, OutcomePlan, OutcomePlanStatus, BusinessGoalType, KPIType, DistributionChannel, CTAType, TrackingItemType } from '../types/core';
import { OutcomePlanTab } from '../components/outcome-plan/OutcomePlanTab';
import { OutcomeSnapshot } from '../components/outcome-plan/OutcomeSnapshot';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export function OutcomePlanDemoPage() {
  const [selectedScenario, setSelectedScenario] = useState<OutcomePlanStatus>('MISSING');
  const [viewMode, setViewMode] = useState<'client' | 'admin' | 'production_manager'>('client');

  // ============================================================================
  // MOCK ORDERS WITH DIFFERENT OUTCOME PLAN STATES
  // ============================================================================

  const baseOrder: Partial<Order> = {
    id: 'order_demo_001',
    orderNumber: 'PRJ-2025-001',
    packageName: 'B2B SaaS Product Demo',
    status: 'in_progress',
    currentStage: 'preprod',
    createdAt: new Date().toISOString(),
    expectedEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    paymentStatus: 'PAID',
    productionManagerName: 'Anna Kowalska',
    productionManagerAvatar: undefined,
    tasks: [],
    brief: {
      completenessScore: 75,
      briefStatus: 'APPROVED',
    },
  };

  // Scenario 1: MISSING - Brak planu
  const orderMissing: Order = {
    ...baseOrder,
    outcomePlan: undefined,
  } as Order;

  // Scenario 2: DRAFT - Szkic w trakcie wypełniania
  const orderDraft: Order = {
    ...baseOrder,
    outcomePlan: {
      id: 'outcome_draft_001',
      projectId: 'order_demo_001',
      orderId: 'order_demo_001',
      status: 'DRAFT',
      version: 1,
      isLocked: false,
      businessGoal: 'DEMO_CALLS',
      primaryKPI: 'CVR',
      secondaryKPIs: ['CPL', 'ENGAGEMENT_RATE'],
      channels: ['LINKEDIN'],
      primaryCTA: 'BOOK_DEMO',
      trackingItems: [],
      aiDraftUsed: false,
      signatures: [],
      changeLog: [],
      strength: 'WEAK',
      strengthReasons: ['Brakuje szczegółów dotyczących tracking'],
      missingFields: ['trackingItems', 'channelNotes'],
      createdByUserId: 'user_001',
      createdByName: 'Jan Kowalski',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  } as Order;

  // Scenario 3: PARTIAL - Częściowy, brakuje kluczowych elementów
  const orderPartial: Order = {
    ...baseOrder,
    outcomePlan: {
      id: 'outcome_partial_001',
      projectId: 'order_demo_001',
      orderId: 'order_demo_001',
      status: 'PARTIAL',
      version: 1,
      isLocked: false,
      businessGoal: 'DEMO_CALLS',
      businessGoalDescription: 'Zwiększenie liczby demo calls dla nowej funkcji AI Assistant',
      primaryKPI: 'CVR',
      secondaryKPIs: ['CPL', 'ENGAGEMENT_RATE', 'WATCH_TIME'],
      kpiNotes: 'Target CVR: 5%, Target CPL: max 50 PLN',
      channels: ['LINKEDIN', 'YOUTUBE', 'LANDING_PAGE'],
      channelNotes: 'LinkedIn Ads + organiczne posty + dedicated landing page',
      primaryCTA: 'BOOK_DEMO',
      trackingItems: [
        {
          type: 'UTM_READY',
          label: 'UTM parameters ready',
          completed: false,
          required: true,
        },
      ],
      aiDraftUsed: false,
      signatures: [],
      changeLog: [],
      strength: 'GOOD',
      strengthReasons: ['Dobrze zdefiniowany cel', 'KPI jasne'],
      missingFields: ['trackingItems (niekompletne)', 'audience'],
      createdByUserId: 'user_001',
      createdByName: 'Jan Kowalski',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  } as Order;

  // Scenario 4: NEEDS_REVIEW - Gotowy do zatwierdzenia
  const orderNeedsReview: Order = {
    ...baseOrder,
    outcomePlan: {
      id: 'outcome_review_001',
      projectId: 'order_demo_001',
      orderId: 'order_demo_001',
      status: 'NEEDS_REVIEW',
      version: 1,
      isLocked: false,
      businessGoal: 'DEMO_CALLS',
      businessGoalDescription: 'Zwiększenie liczby demo calls dla nowej funkcji AI Assistant z targetem 50 calls/miesiąc',
      primaryKPI: 'CVR',
      secondaryKPIs: ['CPL', 'ENGAGEMENT_RATE', 'WATCH_TIME'],
      kpiNotes: 'Target CVR: 5%, Target CPL: max 50 PLN, Min engagement: 60%',
      channels: ['LINKEDIN', 'YOUTUBE', 'LANDING_PAGE', 'EMAIL'],
      channelNotes: 'LinkedIn Ads (70% budżetu) + YouTube (20%) + Email nurture (10%)',
      primaryCTA: 'BOOK_DEMO',
      ctaNotes: 'CTA button: "Zobacz AI w akcji - umów demo"',
      trackingItems: [
        {
          type: 'UTM_READY',
          label: 'UTM parameters ready',
          completed: true,
          completedAt: new Date().toISOString(),
          required: true,
        },
        {
          type: 'PIXEL_INSTALLED',
          label: 'LinkedIn Pixel installed',
          completed: true,
          completedAt: new Date().toISOString(),
          required: true,
        },
        {
          type: 'EVENT_TRACKING',
          label: 'Event tracking setup',
          completed: false,
          required: true,
        },
        {
          type: 'LANDING_READY',
          label: 'Landing page ready',
          completed: false,
          required: true,
        },
        {
          type: 'CRM_TRACKING',
          label: 'CRM integration',
          completed: true,
          completedAt: new Date().toISOString(),
          required: false,
        },
      ],
      audience: 'Decision makers w B2B SaaS (100-500 employees), role: VP Product, CTO, Head of Engineering',
      targetGeo: 'Poland, CEE',
      targetLanguage: 'PL + EN subtitles',
      offerAngle: 'Free 14-day trial + Free onboarding call',
      distributionBudget: {
        min: 10000,
        max: 25000,
        currency: 'PLN',
      },
      aiDraftUsed: false,
      signatures: [
        {
          userId: 'user_001',
          userName: 'Jan Kowalski',
          userRole: 'CLIENT',
          signedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
      ],
      changeLog: [],
      strength: 'STRONG',
      strengthReasons: [
        'Wszystkie kluczowe pola wypełnione',
        'KPI precyzyjnie zdefiniowane',
        'Tracking gotowy do wdrożenia',
        'Audience jasno określone',
      ],
      missingFields: [],
      createdByUserId: 'user_001',
      createdByName: 'Jan Kowalski',
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  } as Order;

  // Scenario 5: APPROVED - Zatwierdzony
  const orderApproved: Order = {
    ...baseOrder,
    outcomePlan: {
      ...orderNeedsReview.outcomePlan!,
      id: 'outcome_approved_001',
      status: 'APPROVED',
      isLocked: true,
      signatures: [
        {
          userId: 'user_001',
          userName: 'Jan Kowalski',
          userRole: 'CLIENT',
          signedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          ipAddress: '192.168.1.100',
        },
        {
          userId: 'pm_001',
          userName: 'Anna Kowalska',
          userRole: 'PM',
          signedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
          ipAddress: '192.168.1.101',
        },
      ],
      approvedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    },
  } as Order;

  // Scenario 6: OVERRIDDEN - PM wymusił start bez planu
  const orderOverridden: Order = {
    ...baseOrder,
    outcomePlan: {
      id: 'outcome_override_001',
      projectId: 'order_demo_001',
      orderId: 'order_demo_001',
      status: 'OVERRIDDEN',
      version: 1,
      isLocked: true,
      businessGoal: 'BRAND_AWARENESS',
      primaryKPI: 'VIEWS',
      secondaryKPIs: [],
      channels: ['SOCIAL_MEDIA'],
      primaryCTA: 'LEARN_MORE',
      trackingItems: [],
      aiDraftUsed: false,
      signatures: [],
      changeLog: [],
      strength: 'WEAK',
      strengthReasons: [],
      missingFields: [],
      override: {
        reason: 'RUSH_PROJECT',
        reasonCustom: undefined,
        overriddenByUserId: 'pm_001',
        overriddenByName: 'Anna Kowalska',
        overriddenAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        notes: 'Projekt rush - deadline za 7 dni. Plan zostanie uzupełniony po brief consultation.',
      },
      createdByUserId: 'pm_001',
      createdByName: 'Anna Kowalska',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  } as Order;

  // Scenario 7: AI Draft Generated
  const orderWithAIDraft: Order = {
    ...baseOrder,
    outcomePlan: {
      id: 'outcome_ai_001',
      projectId: 'order_demo_001',
      orderId: 'order_demo_001',
      status: 'DRAFT',
      version: 1,
      isLocked: false,
      businessGoal: 'DEMO_CALLS',
      primaryKPI: 'CVR',
      secondaryKPIs: ['CPL', 'WATCH_TIME'],
      channels: ['LINKEDIN', 'YOUTUBE'],
      primaryCTA: 'BOOK_DEMO',
      trackingItems: [
        {
          type: 'UTM_READY',
          label: 'UTM parameters ready',
          completed: false,
          required: true,
        },
        {
          type: 'PIXEL_INSTALLED',
          label: 'Tracking pixel installed',
          completed: false,
          required: true,
        },
      ],
      aiDraft: {
        businessGoal: 'DEMO_CALLS',
        businessGoalReason: 'Analiza strony wskazuje na SaaS B2B model z lejkiem opartym o demo calls',
        primaryKPI: 'CVR',
        secondaryKPIs: ['CPL', 'WATCH_TIME'],
        kpiReason: 'CVR jako primary (konwersja na demo), CPL dla optymalizacji kosztu',
        channels: ['LINKEDIN', 'YOUTUBE'],
        channelsReason: 'B2B audience najbardziej aktywna na LinkedIn. YouTube dla długich formatów.',
        primaryCTA: 'BOOK_DEMO',
        alternativeCTAs: ['SIGN_UP', 'GET_QUOTE'],
        ctaReason: 'Demo call jest głównym krokiem w Twoim lejku sprzedażowym',
        trackingItems: ['UTM_READY', 'PIXEL_INSTALLED', 'EVENT_TRACKING'],
        assumptions: [
          'Lejek oparty o demo calls jako główny conversion point',
          'B2B audience, decision cycle 2-4 tygodnie',
          'Budżet min 10k PLN/msc na distribution',
        ],
        confidence: 'HIGH',
        confidenceReason: 'Jasna struktura SaaS, wyraźny CTA, analiza konkurencji potwierdza model',
        generatedAt: new Date().toISOString(),
      },
      aiDraftUsed: true,
      signatures: [],
      changeLog: [],
      strength: 'GOOD',
      strengthReasons: ['Wygenerowane przez AI', 'Wymaga weryfikacji klienta'],
      missingFields: ['audience', 'targetGeo'],
      createdByUserId: 'user_001',
      createdByName: 'Jan Kowalski',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  } as Order;

  const scenarios: Record<OutcomePlanStatus, Order> = {
    MISSING: orderMissing,
    DRAFT: orderDraft,
    PARTIAL: orderPartial,
    NEEDS_REVIEW: orderNeedsReview,
    APPROVED: orderApproved,
    OVERRIDDEN: orderOverridden,
    ARCHIVED: orderApproved, // Use approved for archived
  };

  const currentOrder = selectedScenario === 'DRAFT' && viewMode === 'client' 
    ? orderWithAIDraft // Show AI Draft in Draft+Client mode
    : scenarios[selectedScenario];

  const handleUpdateOrder = (updates: Partial<Order>) => {
    console.log('Order updated:', updates);
  };

  // ============================================================================
  // SCENARIO DESCRIPTIONS
  // ============================================================================

  const scenarioDescriptions: Record<OutcomePlanStatus, { 
    title: string; 
    description: string; 
    icon: React.ReactNode;
    color: string;
  }> = {
    MISSING: {
      title: 'Brak Planu',
      description: 'Projekt nie ma jeszcze zdefiniowanego Outcome Plan. Klient może stworzyć plan manualnie lub użyć AI Draft.',
      icon: <XCircle className="h-5 w-5" />,
      color: 'text-red-600',
    },
    DRAFT: {
      title: 'Szkic (Draft)',
      description: 'Plan w trakcie wypełniania. Część pól jest uzupełniona, ale brakuje kluczowych elementów. W tym scenariuszu pokazujemy AI Draft.',
      icon: <FileText className="h-5 w-5" />,
      color: 'text-gray-600',
    },
    PARTIAL: {
      title: 'Częściowy (Partial)',
      description: 'Plan częściowo wypełniony. Większość pól jest OK, ale brakuje szczegółów (np. tracking setup, audience).',
      icon: <AlertCircle className="h-5 w-5" />,
      color: 'text-yellow-600',
    },
    NEEDS_REVIEW: {
      title: 'Gotowy do Zatwierdzenia',
      description: 'Plan kompletny i gotowy do podpisania. Klient już podpisał, czeka na approval od PM.',
      icon: <Eye className="h-5 w-5" />,
      color: 'text-blue-600',
    },
    APPROVED: {
      title: 'Zatwierdzony',
      description: 'Plan zatwierdzony przez klienta i PM. Locked - nie można edytować. Produkcja może startować.',
      icon: <CheckCircle2 className="h-5 w-5" />,
      color: 'text-green-600',
    },
    OVERRIDDEN: {
      title: 'Override - Start bez Planu',
      description: 'PM wymusił start produkcji mimo braku planu (np. projekt rush). Soft gate został ominięty.',
      icon: <Lock className="h-5 w-5" />,
      color: 'text-orange-600',
    },
    ARCHIVED: {
      title: 'Zarchiwizowany',
      description: 'Stary plan, zastąpiony nową wersją.',
      icon: <FileText className="h-5 w-5" />,
      color: 'text-gray-400',
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/'}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold">Outcome Plan System - Demo</h1>
              <p className="text-sm text-gray-600 mt-1">
                Kompletny system strategicznego planowania outcome dla projektów filmowych
              </p>
            </div>
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              Production Ready
            </Badge>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar: Scenario Selector */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Wybierz Scenariusz</h2>
              
              <div className="space-y-2 mb-6">
                {(Object.keys(scenarioDescriptions) as OutcomePlanStatus[]).map((status) => {
                  const scenario = scenarioDescriptions[status];
                  const isSelected = selectedScenario === status;
                  
                  return (
                    <button
                      key={status}
                      onClick={() => setSelectedScenario(status)}
                      className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={scenario.color}>
                          {scenario.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm mb-1">
                            {scenario.title}
                          </div>
                          <div className="text-xs text-gray-600 line-clamp-2">
                            {scenario.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-medium mb-3">View Mode</h3>
                <div className="space-y-2">
                  {(['client', 'admin', 'production_manager'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                        viewMode === mode
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {mode === 'client' && '👤 Client View'}
                      {mode === 'admin' && '⚙️ Admin View'}
                      {mode === 'production_manager' && '🎬 PM View'}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Info Card */}
            <Card className="p-6 mt-6 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900 mb-1">
                    System Highlights
                  </h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• AI-powered draft generation</li>
                    <li>• Multi-role approval flow</li>
                    <li>• Soft gates dla produkcji</li>
                    <li>• Strength assessment</li>
                    <li>• Change tracking & versioning</li>
                    <li>• Integration z Brief & Tasks</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content: Outcome Plan Component */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="full" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="full">Full Component</TabsTrigger>
                <TabsTrigger value="snapshot">Snapshot Widget</TabsTrigger>
              </TabsList>

              <TabsContent value="full">
                <Card className="p-6">
                  <div className="mb-4 pb-4 border-b">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-lg font-semibold">
                        Outcome Plan Tab
                      </h2>
                      <Badge variant="outline">
                        {scenarioDescriptions[selectedScenario].title}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {scenarioDescriptions[selectedScenario].description}
                    </p>
                  </div>

                  <OutcomePlanTab
                    order={currentOrder}
                    viewMode={viewMode}
                    onUpdateOrder={handleUpdateOrder}
                  />
                </Card>
              </TabsContent>

              <TabsContent value="snapshot">
                <Card className="p-6">
                  <div className="mb-4 pb-4 border-b">
                    <h2 className="text-lg font-semibold mb-2">
                      Outcome Snapshot Widget
                    </h2>
                    <p className="text-sm text-gray-600">
                      Kompaktowy widget pokazujący stan Outcome Plan w dashboardzie
                    </p>
                  </div>

                  {currentOrder.outcomePlan ? (
                    <OutcomeSnapshot
                      plan={currentOrder.outcomePlan}
                    />
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      Brak planu - snapshot nie jest dostępny
                    </div>
                  )}
                </Card>
              </TabsContent>
            </Tabs>

            {/* Technical Details */}
            <Card className="p-6 mt-6 bg-gray-50">
              <h3 className="font-medium mb-3">Szczegóły Techniczne</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium">Status:</span>{' '}
                  <code className="bg-white px-2 py-0.5 rounded border">
                    {currentOrder.outcomePlan?.status || 'MISSING'}
                  </code>
                </div>
                <div>
                  <span className="font-medium">Strength:</span>{' '}
                  <code className="bg-white px-2 py-0.5 rounded border">
                    {currentOrder.outcomePlan?.strength || 'N/A'}
                  </code>
                </div>
                {currentOrder.outcomePlan?.aiDraftUsed && (
                  <div>
                    <span className="font-medium">AI Draft:</span>{' '}
                    <Badge variant="outline" className="ml-2 bg-purple-50 text-purple-700">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Used
                    </Badge>
                  </div>
                )}
                {currentOrder.outcomePlan?.isLocked && (
                  <div>
                    <span className="font-medium">Locked:</span>{' '}
                    <Badge variant="outline" className="ml-2">
                      <Lock className="h-3 w-3 mr-1" />
                      Yes
                    </Badge>
                  </div>
                )}
                <div>
                  <span className="font-medium">Signatures:</span>{' '}
                  <span className="text-gray-600">
                    {currentOrder.outcomePlan?.signatures.length || 0} / 2
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
