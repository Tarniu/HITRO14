/**
 * OUTCOME WORKSHOP DEMO PAGE
 * 
 * Interaktywna demonstracja systemu Outcome Workshop
 * Dostępna przez /?demo=outcome-workshop
 * 
 * Pokazuje:
 * - Wszystkie statusy warsztatu (scheduled/missed/completed/etc.)
 * - Flow booking + reschedule
 * - Integrację z Outcome Plan
 * - PM checklist
 */

import { useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { 
  Sparkles, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  Clock,
  User,
  Target,
  Book,
  Zap
} from 'lucide-react';
import { WorkshopUpsellBanner } from '../components/workshop/WorkshopUpsellBanner';
import { WorkshopStatusCard } from '../components/workshop/WorkshopStatusCard';
import { WorkshopBookingModal } from '../components/workshop/WorkshopBookingModal';
import { WorkshopRescheduleModal } from '../components/workshop/WorkshopRescheduleModal';
import { WorkshopPMChecklist } from '../components/workshop/WorkshopPMChecklist';
import { CalendarSyncPrompt } from '../components/workshop/CalendarSyncPrompt';
import { 
  WorkshopOrder, 
  WorkshopOrderStatus,
  DEFAULT_WORKSHOP_PACKAGES 
} from '../types/workshopTypes';
import { Order } from '../App';
import { toast } from 'sonner';

type DemoScenario = 
  | 'upsell_outcome_plan'
  | 'upsell_brand'
  | 'workshop_scheduled'
  | 'workshop_starting_soon'
  | 'workshop_missed'
  | 'workshop_completed'
  | 'pm_checklist'
  | 'calendar_sync';

const DEMO_SCENARIOS: Array<{
  id: DemoScenario;
  name: { pl: string; en: string };
  description: { pl: string; en: string };
  icon: any;
  color: string;
}> = [
  {
    id: 'upsell_outcome_plan',
    name: { pl: 'Upsell: Outcome Plan brakuje', en: 'Upsell: Outcome Plan missing' },
    description: { 
      pl: 'Klient widzi propozycję warsztatu w Outcome Plan Tab', 
      en: 'Client sees workshop suggestion in Outcome Plan Tab' 
    },
    icon: Target,
    color: 'from-indigo-500 to-purple-500'
  },
  {
    id: 'upsell_brand',
    name: { pl: 'Upsell: Brand niepełny', en: 'Upsell: Brand incomplete' },
    description: { 
      pl: 'Klient widzi propozycję Brand Setup Workshop', 
      en: 'Client sees Brand Setup Workshop suggestion' 
    },
    icon: Sparkles,
    color: 'from-pink-500 to-rose-500'
  },
  {
    id: 'workshop_scheduled',
    name: { pl: 'Warsztat zaplanowany', en: 'Workshop scheduled' },
    description: { 
      pl: 'Klient ma zaplanowany warsztat za 3 dni', 
      en: 'Client has scheduled workshop in 3 days' 
    },
    icon: Calendar,
    color: 'from-blue-500 to-indigo-500'
  },
  {
    id: 'workshop_starting_soon',
    name: { pl: 'Warsztat za chwilę', en: 'Workshop starting soon' },
    description: { 
      pl: 'Warsztat zaczyna się za 10 minut', 
      en: 'Workshop starts in 10 minutes' 
    },
    icon: Clock,
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'workshop_missed',
    name: { pl: 'Nieobecność (No-show)', en: 'Missed (No-show)' },
    description: { 
      pl: 'Klient nie przyszedł - może przełożyć bez płatności', 
      en: 'Client missed - can reschedule without payment' 
    },
    icon: AlertCircle,
    color: 'from-orange-500 to-yellow-500'
  },
  {
    id: 'workshop_completed',
    name: { pl: 'Warsztat ukończony', en: 'Workshop completed' },
    description: { 
      pl: 'Warsztat zakończony z notatkami', 
      en: 'Workshop completed with notes' 
    },
    icon: CheckCircle,
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'pm_checklist',
    name: { pl: 'PM Checklist', en: 'PM Checklist' },
    description: { 
      pl: 'Co PM ma zrobić po warsztacie', 
      en: 'What PM should do after workshop' 
    },
    icon: Book,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'calendar_sync',
    name: { pl: 'Synchronizacja kalendarza', en: 'Calendar sync' },
    description: { 
      pl: 'Setup integracji z Google/Teams/Apple', 
      en: 'Setup integration with Google/Teams/Apple' 
    },
    icon: Zap,
    color: 'from-purple-500 to-indigo-500'
  }
];

// Mock order for demos
const createMockOrder = (scenario: DemoScenario): Order => {
  const baseOrder: Partial<Order> = {
    id: 'demo_order_1',
    projectName: 'Demo Project',
    status: 'in_progress',
    createdAt: new Date().toISOString()
  };
  
  if (scenario === 'upsell_outcome_plan') {
    return {
      ...baseOrder,
      outcomePlan: {
        status: 'MISSING'
      }
    } as Order;
  }
  
  if (scenario === 'upsell_brand') {
    return {
      ...baseOrder,
      brand: {
        id: 'brand_1',
        name: 'Demo Brand',
        directory: {} // Empty directory
      }
    } as Order;
  }
  
  // Scenarios with workshop
  const workshop: WorkshopOrder = {
    id: 'workshop_demo_1',
    projectId: 'demo_project_1',
    orderId: 'demo_order_1',
    brandId: 'brand_1',
    brandName: 'Demo Brand',
    
    packageType: 'outcome_sprint_60',
    duration: 60,
    price: 399,
    currency: 'PLN',
    
    status: scenario === 'workshop_scheduled' ? 'scheduled'
      : scenario === 'workshop_starting_soon' ? 'starting_soon'
      : scenario === 'workshop_missed' ? 'missed'
      : scenario === 'workshop_completed' ? 'completed'
      : 'scheduled',
    
    isPaid: true,
    paidAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    paymentMethod: 'card',
    
    paidMinutesTotal: 60,
    paidMinutesUsed: scenario === 'workshop_completed' ? 60 : 0,
    paidMinutesRemaining: scenario === 'workshop_completed' ? 0 : 60,
    
    scheduledDate: scenario === 'workshop_starting_soon' 
      ? new Date().toISOString().split('T')[0]
      : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    scheduledTime: scenario === 'workshop_starting_soon' 
      ? new Date(Date.now() + 10 * 60 * 1000).toTimeString().slice(0, 5)
      : '10:00',
    scheduledTimezone: 'Europe/Warsaw',
    scheduledDateFormatted: 'poniedziałek, 20 stycznia 2025',
    
    specialistId: 'pm_1',
    specialistName: 'Anna Kowalska',
    specialistRole: 'Senior Producer',
    specialistAvatar: 'https://i.pravatar.cc/150?img=1',
    
    clientId: 'client_1',
    clientName: 'Jan Nowak',
    clientEmail: 'jan.nowak@example.com',
    clientPhone: '+48 123 456 789',
    
    clientNotes: 'Chcę omówić KPI i tracking dla kampanii LinkedIn',
    
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    meetingPlatform: 'google_meet',
    
    completedAt: scenario === 'workshop_completed' 
      ? new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      : undefined,
    
    summary: scenario === 'workshop_completed' 
      ? `Workshop notes - Outcome Sprint (60 min)

=== BUSINESS GOAL ===
Client wants to generate demo calls for their B2B SaaS product.
Target: 50 demo calls per month.

=== KPIs ===
Primary KPI: Demo call conversion rate (goal: 3-5%)
Secondary KPIs: View-through rate (>60%), CTR (>3%)

=== CHANNELS ===
- LinkedIn Ads (main)
- Landing page (hero video)
- YouTube (SEO)

=== CTA ===
Primary: "Book a demo" button

=== TRACKING ===
- UTM tags ready (GA4)
- LinkedIn pixel installed
- Need to set up: HubSpot demo form tracking`
      : undefined,
    
    missedAt: scenario === 'workshop_missed' 
      ? new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      : undefined,
    
    rescheduleCount: 0,
    rescheduleHistory: [],
    maxReschedules: 3,
    
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'client_1'
  };
  
  return {
    ...baseOrder,
    workshopOrder: workshop
  } as Order;
};

export default function OutcomeWorkshopDemoPage() {
  const { language } = useI18n();
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>('upsell_outcome_plan');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [mockOrder, setMockOrder] = useState<Order>(() => createMockOrder('upsell_outcome_plan'));
  
  const handleScenarioChange = (scenario: DemoScenario) => {
    setSelectedScenario(scenario);
    setMockOrder(createMockOrder(scenario));
  };
  
  const handleBookingComplete = (workshop: WorkshopOrder) => {
    toast.success(language === 'pl' ? 'Warsztat zarezerwowany!' : 'Workshop booked!');
    setShowBookingModal(false);
    setMockOrder(prev => ({
      ...prev,
      workshopOrder: workshop
    }));
  };
  
  const handleRescheduleComplete = (workshop: WorkshopOrder) => {
    toast.success(language === 'pl' ? 'Termin zmieniony!' : 'Rescheduled!');
    setShowRescheduleModal(false);
    setMockOrder(prev => ({
      ...prev,
      workshopOrder: workshop
    }));
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl text-gray-900">
                {language === 'pl' ? 'Outcome Workshop - Demo' : 'Outcome Workshop - Demo'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {language === 'pl' 
                  ? 'Interaktywna demonstracja systemu strategicznych konsultacji' 
                  : 'Interactive demo of strategic consultation system'}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar - Scenario Selector */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-28">
              <h2 className="text-lg text-gray-900 mb-4">
                {language === 'pl' ? 'Wybierz scenariusz' : 'Choose scenario'}
              </h2>
              
              <div className="space-y-2">
                {DEMO_SCENARIOS.map(scenario => {
                  const Icon = scenario.icon;
                  const isActive = selectedScenario === scenario.id;
                  
                  return (
                    <button
                      key={scenario.id}
                      onClick={() => handleScenarioChange(scenario.id)}
                      className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${scenario.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 mb-1">
                          {scenario.name[language]}
                        </p>
                        <p className="text-xs text-gray-600">
                          {scenario.description[language]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              
              {/* Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  {language === 'pl'
                    ? 'Ta demo pokazuje różne stany systemu Outcome Workshop. Kliknij scenariusz, aby zobaczyć odpowiedni widok.'
                    : 'This demo shows different states of the Outcome Workshop system. Click a scenario to see the corresponding view.'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Scenario Title */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-2">
                {(() => {
                  const scenario = DEMO_SCENARIOS.find(s => s.id === selectedScenario)!;
                  const Icon = scenario.icon;
                  return (
                    <>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${scenario.color} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl text-gray-900">
                          {scenario.name[language]}
                        </h2>
                        <p className="text-sm text-gray-600 mt-0.5">
                          {scenario.description[language]}
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
            
            {/* Scenario Content */}
            <div className="space-y-6">
              {/* Upsell scenarios */}
              {(selectedScenario === 'upsell_outcome_plan' || selectedScenario === 'upsell_brand') && (
                <>
                  <WorkshopUpsellBanner
                    order={mockOrder}
                    location={selectedScenario === 'upsell_outcome_plan' ? 'outcome_plan_tab' : 'brand_modal'}
                    onBookClick={() => setShowBookingModal(true)}
                  />
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 mb-1">
                          {language === 'pl' ? 'Zasada: Nie spam' : 'Rule: No spam'}
                        </p>
                        <p className="text-sm text-blue-700">
                          {language === 'pl'
                            ? 'Belka pokazuje się tylko gdy ma sens (Outcome Plan brakuje, Brand niepełny, Brief pusty). Jeśli workshop już opłacony → belka znika.'
                            : 'Banner shows only when it makes sense (Outcome Plan missing, Brand incomplete, Brief empty). If workshop already paid → banner disappears.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
              
              {/* Workshop status scenarios */}
              {['workshop_scheduled', 'workshop_starting_soon', 'workshop_missed', 'workshop_completed'].includes(selectedScenario) && mockOrder.workshopOrder && (
                <>
                  <WorkshopStatusCard
                    workshop={mockOrder.workshopOrder}
                    onReschedule={() => setShowRescheduleModal(true)}
                    onJoinMeeting={() => {
                      toast.success(language === 'pl' ? 'Otwieranie spotkania...' : 'Opening meeting...');
                    }}
                    onAddMaterials={() => {
                      toast.info(language === 'pl' ? 'Modal dodawania materiałów' : 'Add materials modal');
                    }}
                    onViewSummary={() => {
                      toast.info(language === 'pl' ? 'Pełna notatka z warsztatu' : 'Full workshop summary');
                    }}
                  />
                  
                  {/* Reschedule info */}
                  {selectedScenario === 'workshop_missed' && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-orange-900 mb-1">
                            {language === 'pl' ? 'Reschedule bez płatności' : 'Reschedule without payment'}
                          </p>
                          <p className="text-sm text-orange-700">
                            {language === 'pl'
                              ? 'Klient nie przyszedł? Nic się nie stało. Może wybrać nowy termin bez dopłat w ramach opłaconego pakietu. Limit: 3 reschedule.'
                              : 'Client didn\'t show? No problem. Can choose new date without payment within paid package. Limit: 3 reschedules.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              
              {/* PM Checklist scenario */}
              {selectedScenario === 'pm_checklist' && mockOrder.workshopOrder && (
                <>
                  <WorkshopPMChecklist
                    workshop={mockOrder.workshopOrder}
                    onGenerateOutcomePlan={() => {
                      toast.success(language === 'pl' ? 'Outcome Plan wygenerowany!' : 'Outcome Plan generated!');
                    }}
                    onSendSummary={() => {
                      toast.success(language === 'pl' ? 'Notatka wysłana!' : 'Summary sent!');
                    }}
                  />
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-900 mb-1">
                          {language === 'pl' ? 'Auto-Outcome Plan' : 'Auto-Outcome Plan'}
                        </p>
                        <p className="text-sm text-green-700">
                          {language === 'pl'
                            ? 'System może automatycznie utworzyć draft Outcome Plan z notatek warsztatu. PM tylko weryfikuje i wysyła do klienta.'
                            : 'System can automatically create Outcome Plan draft from workshop notes. PM only reviews and sends to client.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
              
              {/* Calendar Sync scenario */}
              {selectedScenario === 'calendar_sync' && (
                <>
                  <CalendarSyncPrompt
                    userId="pm_1"
                    onConnect={(provider) => {
                      toast.success(
                        language === 'pl' 
                          ? `Połączono z ${provider === 'google' ? 'Google Calendar' : provider === 'microsoft' ? 'Microsoft Teams' : 'Apple Calendar'}!` 
                          : `Connected to ${provider === 'google' ? 'Google Calendar' : provider === 'microsoft' ? 'Microsoft Teams' : 'Apple Calendar'}!`
                      );
                    }}
                  />
                  
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Zap className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-purple-900 mb-1">
                          {language === 'pl' ? 'Automatyczne kalendarze' : 'Automatic calendars'}
                        </p>
                        <p className="text-sm text-purple-700">
                          {language === 'pl'
                            ? 'Po połączeniu, każdy nowy warsztat automatycznie wpada do kalendarza PM. Klient dostaje zaproszenie (.ics). Reschedule → kalendarz się aktualizuje.'
                            : 'After connection, each new workshop automatically goes to PM calendar. Client receives invite (.ics). Reschedule → calendar updates.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            {/* System Info */}
            <div className="bg-gradient-to-br from-gray-900 to-indigo-900 rounded-2xl p-8 text-white">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Book className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl mb-2">
                    {language === 'pl' ? 'Dokumentacja systemu' : 'System documentation'}
                  </h3>
                  <p className="text-white/80 text-sm">
                    {language === 'pl'
                      ? 'Kompletna dokumentacja znajduje się w /docs/workshops/'
                      : 'Complete documentation available in /docs/workshops/'}
                  </p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <p className="text-sm font-medium mb-2">📖 outcome-workshop.md</p>
                  <p className="text-xs text-white/70">
                    {language === 'pl' ? 'Główna dokumentacja systemu' : 'Main system documentation'}
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <p className="text-sm font-medium mb-2">🔄 reschedule-policy.md</p>
                  <p className="text-xs text-white/70">
                    {language === 'pl' ? 'Polityka reschedule bez płatności' : 'Reschedule without payment policy'}
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <p className="text-sm font-medium mb-2">📅 calendar-sync.md</p>
                  <p className="text-xs text-white/70">
                    {language === 'pl' ? 'Integracje kalendarzy' : 'Calendar integrations'}
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <p className="text-sm font-medium mb-2">🎯 workshop-to-outcome-plan.md</p>
                  <p className="text-xs text-white/70">
                    {language === 'pl' ? 'Auto-generowanie Outcome Plan' : 'Auto-generate Outcome Plan'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modals */}
      {showBookingModal && (
        <WorkshopBookingModal
          projectId="demo_project_1"
          orderId="demo_order_1"
          brandName="Demo Brand"
          onClose={() => setShowBookingModal(false)}
          onComplete={handleBookingComplete}
        />
      )}
      
      {showRescheduleModal && mockOrder.workshopOrder && (
        <WorkshopRescheduleModal
          workshop={mockOrder.workshopOrder}
          onClose={() => setShowRescheduleModal(false)}
          onComplete={handleRescheduleComplete}
        />
      )}
    </div>
  );
}
