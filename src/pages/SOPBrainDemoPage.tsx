/**
 * SOP Brain Demo Page
 * Full integration demo for all new features
 */

import { useState } from 'react';
import { 
  Mic, 
  Activity, 
  PlayCircle, 
  Sparkles,
  BookOpen,
  Store,
  Settings,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../components/ui/utils';

// Import new components
import { MobileCaptureScreen } from '../components/capture';
import { ActivityFeed } from '../components/activity-feed';
import { SOPRunView } from '../components/sop-run';
import { AISuggestionsInbox } from '../components/ai-manager';

// Import hooks
import { useBackendHealth } from '../hooks/useSopBrain';

// Mock data
import { MOCK_EVENTS, MOCK_RUN, MOCK_SUGGESTIONS, MOCK_PROJECTS } from './sopBrainMockData';

type DemoSection = 'overview' | 'capture' | 'feed' | 'run' | 'ai' | 'library' | 'marketplace';

interface SectionConfig {
  id: DemoSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const SECTIONS: SectionConfig[] = [
  { id: 'capture', label: 'Capture', icon: Mic, description: 'Mobile-first voice & media capture' },
  { id: 'feed', label: 'Activity Feed', icon: Activity, description: 'Project timeline & events' },
  { id: 'run', label: 'SOP Run', icon: PlayCircle, description: 'Process execution view' },
  { id: 'ai', label: 'AI Manager', icon: Sparkles, description: 'Suggestions & approvals' },
  { id: 'library', label: 'SOP Library', icon: BookOpen, description: 'Template management' },
  { id: 'marketplace', label: 'Marketplace', icon: Store, description: 'Template sharing (soon)' },
];

export function SOPBrainDemoPage() {
  const [activeSection, setActiveSection] = useState<DemoSection>('overview');
  const [showCaptureFullscreen, setShowCaptureFullscreen] = useState(false);
  
  const { data: health, isLoading: healthLoading } = useBackendHealth();

  const renderSection = () => {
    switch (activeSection) {
      case 'capture':
        return (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Mobile Capture</h2>
              <p className="text-gray-600">Voice notes, photos, check-ins</p>
            </div>
            <Button 
              className="w-full mb-4"
              onClick={() => setShowCaptureFullscreen(true)}
            >
              <Mic className="h-4 w-4 mr-2" />
              Otwórz Capture (Fullscreen)
            </Button>
            <p className="text-sm text-gray-500 text-center">
              Demo pokazuje mobile-first interfejs z offline queue.
            </p>
          </div>
        );

      case 'feed':
        return (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Activity Feed</h2>
              <p className="text-gray-600">Timeline projektu z filtrami</p>
            </div>
            <ActivityFeed
              events={MOCK_EVENTS}
              showFilters={true}
              showAISummary={true}
              aiSummary="Dziś zespół zakończył 3 kroki w procesie Wedding Photo. Zgłoszono jedną blokadę (brak sprzętu), która została rozwiązana po 2 godzinach. AI sugeruje przyspieszenie kroku Color Grading."
            />
          </div>
        );

      case 'run':
        return (
          <SOPRunView
            run={MOCK_RUN}
            pendingApprovals={[]}
            onStartStep={(stepId) => console.log('Start step:', stepId)}
            onCompleteStep={(stepId) => console.log('Complete step:', stepId)}
            onReportBlocker={(stepId) => console.log('Report blocker:', stepId)}
            onResolveBlocker={(stepId) => console.log('Resolve blocker:', stepId)}
          />
        );

      case 'ai':
        return (
          <AISuggestionsInbox
            suggestions={MOCK_SUGGESTIONS}
            onApprove={(id, notes) => console.log('Approve:', id, notes)}
            onReject={(id, reason) => console.log('Reject:', id, reason)}
            onEdit={(id) => console.log('Edit:', id)}
          />
        );

      case 'library':
        return (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">SOP Library</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Zarządzanie szablonami SOP, wersjonowanie, publikowanie.
              Integracja z backend /templates API.
            </p>
            <Button variant="outline" className="mt-6" disabled>
              Coming Soon
            </Button>
          </div>
        );

      case 'marketplace':
        return (
          <div className="text-center py-12">
            <Store className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Marketplace</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Cross-tenant template sharing, ratings, instalacja.
              Integracja z backend /learning/marketplace API.
            </p>
            <Button variant="outline" className="mt-6" disabled>
              Coming Soon
            </Button>
          </div>
        );

      default:
        return (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map(section => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:shadow-lg hover:border-blue-300 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      'h-12 w-12 rounded-xl flex items-center justify-center',
                      section.id === 'ai' ? 'bg-purple-100' :
                      section.id === 'capture' ? 'bg-blue-100' :
                      section.id === 'run' ? 'bg-green-100' :
                      'bg-gray-100'
                    )}>
                      <Icon className={cn(
                        'h-6 w-6',
                        section.id === 'ai' ? 'text-purple-600' :
                        section.id === 'capture' ? 'text-blue-600' :
                        section.id === 'run' ? 'text-green-600' :
                        'text-gray-600'
                      )} />
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{section.label}</h3>
                  <p className="text-sm text-gray-600">{section.description}</p>
                </button>
              );
            })}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              {activeSection !== 'overview' && (
                <button
                  onClick={() => setActiveSection('overview')}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  SOP Brain Demo
                </h1>
                {activeSection !== 'overview' && (
                  <p className="text-xs text-gray-500">
                    {SECTIONS.find(s => s.id === activeSection)?.label}
                  </p>
                )}
              </div>
            </div>
            
            {/* Backend status */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={cn(
                  'h-2 w-2 rounded-full',
                  healthLoading ? 'bg-yellow-500 animate-pulse' :
                  health?.status === 'ok' ? 'bg-green-500' : 'bg-red-500'
                )} />
                <span className="text-xs text-gray-500">
                  Backend: {health?.status === 'ok' ? 'Connected' : 'Offline'}
                </span>
              </div>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeSection === 'overview' && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              AI Manager / SOP Brain
            </h2>
            <p className="text-gray-600 max-w-2xl">
              Demo nowych funkcji: capture feed, SOP runs, AI suggestions, marketplace.
              Wszystkie komponenty są gotowe do integracji z istniejącym dashboardem.
            </p>
          </div>
        )}
        
        {renderSection()}
      </main>

      {/* Fullscreen capture */}
      {showCaptureFullscreen && (
        <MobileCaptureScreen
          userId="demo-user"
          userName="Demo User"
          tenantId="demo-tenant"
          recentProjects={MOCK_PROJECTS}
          activeSteps={[]}
          onClose={() => setShowCaptureFullscreen(false)}
        />
      )}
    </div>
  );
}

export default SOPBrainDemoPage;
