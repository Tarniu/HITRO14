import { useState, useEffect } from 'react';
import { Calendar, Clock, Phone, Video, Users, MessageCircle, X, Edit, CheckCircle, AlertCircle, Wrench } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { useUnifiedConsultations } from '../../hooks/useUnifiedConsultations';
import { CallsVisibilityExplainer } from './CallsVisibilityExplainer';
import { UnifiedConsultationCard } from './UnifiedConsultationCard';
import { CallsDataInspector } from './CallsDataInspector';
import { TimeSyncPill } from './TimeSyncPill';
import { User } from '../../types/core';

type ScheduledCallsListProps = {
  user: User; // Changed from userId: string
};

export function ScheduledCallsList({ user }: ScheduledCallsListProps) {
  const { language } = useI18n();
  const [viewMode, setViewMode] = useState<'upcoming' | 'history'>('upcoming');
  
  // DEV MODE: Data Inspector & Time Sync
  const [devMode, setDevMode] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [mockServerTime, setMockServerTime] = useState<Date | null>(null);
  
  // Keyboard shortcut: Shift+D to toggle dev mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === 'D') {
        setDevMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Use unified consultations hook
  const { 
    consultations, 
    upcoming, 
    past, 
    loading, 
    error, 
    emptyReason,
    reload 
  } = useUnifiedConsultations(user);
  
  const displayConsultations = viewMode === 'upcoming' ? upcoming : past;

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
        </div>
      </Card>
    );
  }

  if (displayConsultations.length === 0) {
    return (
      <CallsVisibilityExplainer
        viewMode={viewMode}
        upcomingCount={upcoming.length}
        pastCount={past.length}
        emptyReason={emptyReason}
        onSwitchView={setViewMode}
        onReload={reload}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* DEV MODE: Subtle hint when not active */}
      {!devMode && (
        <div className="fixed bottom-4 right-4 z-40 opacity-20 hover:opacity-100 transition-opacity">
          <div className="text-xs text-gray-400 bg-white px-3 py-1.5 rounded-full shadow border border-gray-200">
            Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px] font-mono">Shift+D</kbd> for dev tools
          </div>
        </div>
      )}
      
      {/* DEV MODE: Toggle button */}
      {devMode && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {/* Data Inspector Button */}
          <button
            onClick={() => setInspectorOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg shadow-lg hover:bg-gray-800 transition-colors"
          >
            <Wrench className="w-4 h-4" />
            <span className="text-sm font-medium">Data Inspector</span>
            <span className="text-xs bg-yellow-500 text-black px-1.5 py-0.5 rounded">
              {consultations.length}
            </span>
          </button>
          
          {/* Mock Server Time Controls */}
          <div className="bg-gray-900 text-white rounded-lg shadow-lg p-3 space-y-2">
            <div className="text-xs font-medium mb-2">Mock Server Time</div>
            <div className="flex gap-2">
              <button
                onClick={() => setMockServerTime(new Date())}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
              >
                Now
              </button>
              <button
                onClick={() => {
                  const future = new Date();
                  future.setDate(future.getDate() + 7);
                  setMockServerTime(future);
                }}
                className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs"
              >
                +7d
              </button>
              <button
                onClick={() => {
                  const past = new Date();
                  past.setDate(past.getDate() - 7);
                  setMockServerTime(past);
                }}
                className="px-2 py-1 bg-orange-600 hover:bg-orange-700 rounded text-xs"
              >
                -7d
              </button>
              <button
                onClick={() => setMockServerTime(null)}
                className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-xs"
              >
                Clear
              </button>
            </div>
          </div>
          
          {/* Close DEV mode */}
          <button
            onClick={() => setDevMode(false)}
            className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700 transition-colors"
          >
            Close DEV (Shift+D)
          </button>
        </div>
      )}
      
      {/* DEV MODE: Time Sync Pill */}
      {devMode && <TimeSyncPill mockServerTime={mockServerTime || undefined} />}
      
      {/* DEV MODE: Data Inspector Drawer */}
      {devMode && (
        <CallsDataInspector
          consultations={consultations}
          isOpen={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
        />
      )}
      
      {/* View Mode Toggle */}
      <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-lg w-fit">
        <button
          onClick={() => setViewMode('upcoming')}
          className={`px-4 py-2 rounded-md text-sm transition-colors ${
            viewMode === 'upcoming'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {language === 'pl' ? 'Nadchodzące' : 'Upcoming'}
          {upcoming.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs">
              {upcoming.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setViewMode('history')}
          className={`px-4 py-2 rounded-md text-sm transition-colors ${
            viewMode === 'history'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {language === 'pl' ? 'Historia' : 'History'}
          {past.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full text-xs">
              {past.length}
            </span>
          )}
        </button>
      </div>
      
      {/* Consultations List */}
      <AnimatePresence>
        {displayConsultations.map((consultation) => (
          <UnifiedConsultationCard
            key={consultation.id}
            consultation={consultation}
            onJoinMeeting={(link) => window.open(link, '_blank')}
            onViewDetails={(id) => console.log('View details:', id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}