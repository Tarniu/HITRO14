import { MessageCircle, Calendar, AlertCircle, RefreshCw, UserCircle, Sparkles } from 'lucide-react';
import { EmptyReason } from '../../hooks/useUnifiedConsultations';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';

type CallsVisibilityExplainerProps = {
  viewMode: 'upcoming' | 'history';
  upcomingCount: number;
  pastCount: number;
  emptyReason: EmptyReason;
  onSwitchView: (mode: 'upcoming' | 'history') => void;
  onReload: () => void;
  onOpenWizard?: () => void;
  onOpenSchedule?: () => void;
  onOpenProfile?: () => void;
  onContactSupport?: () => void;
};

export function CallsVisibilityExplainer({
  viewMode,
  upcomingCount,
  pastCount,
  emptyReason,
  onSwitchView,
  onReload,
  onOpenWizard,
  onOpenSchedule,
  onOpenProfile,
  onContactSupport
}: CallsVisibilityExplainerProps) {
  const { language } = useI18n();
  
  // TRUE_EMPTY variant
  if (emptyReason === 'TRUE_EMPTY' && upcomingCount === 0 && pastCount === 0) {
    return (
      <Card className="p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-indigo-600" />
          </div>
          
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' ? 'Brak umówionych rozmów' : 'No scheduled calls'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {language === 'pl' 
              ? 'Umów rozmowę z producentem podczas tworzenia projektu lub z poziomu zamówienia.'
              : 'Schedule a call with a producer when creating a project or from an order.'}
          </p>
          
          <div className="flex flex-col gap-2">
            {onOpenWizard && (
              <button
                onClick={onOpenWizard}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Sparkles className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Zacznij nowy projekt' : 'Start new project'}
              </button>
            )}
            
            {onOpenSchedule && (
              <button
                onClick={onOpenSchedule}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Calendar className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Umów rozmowę' : 'Schedule a call'}
              </button>
            )}
          </div>
        </div>
      </Card>
    );
  }
  
  // PAST_ONLY variant - has consultations but all in history
  if (emptyReason === 'PAST_ONLY' || (viewMode === 'upcoming' && upcomingCount === 0 && pastCount > 0)) {
    return (
      <Card className="p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-orange-600" />
          </div>
          
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' 
              ? 'Masz konsultacje, ale nie są już "nadchodzące"' 
              : 'You have consultations, but they\'re not "upcoming"'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-2 leading-relaxed">
            {language === 'pl' 
              ? 'Widzisz tylko nadchodzące rozmowy. Przełącz na historię, aby zobaczyć poprzednie konsultacje.'
              : 'You\'re viewing only upcoming calls. Switch to history to see past consultations.'}
          </p>
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-sm text-blue-700 mb-6">
            <Calendar className="w-3.5 h-3.5" />
            {language === 'pl' 
              ? `${pastCount} ${pastCount === 1 ? 'konsultacja' : 'konsultacji'} w historii`
              : `${pastCount} consultation${pastCount === 1 ? '' : 's'} in history`}
          </div>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={() => onSwitchView('history')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {language === 'pl' ? 'Pokaż historię rozmów' : 'Show call history'}
            </button>
            
            {onOpenSchedule && (
              <button
                onClick={onOpenSchedule}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {language === 'pl' ? 'Umów nowy termin' : 'Schedule new call'}
              </button>
            )}
          </div>
        </div>
      </Card>
    );
  }
  
  // STATUS_MISMATCH variant
  if (emptyReason === 'STATUS_MISMATCH') {
    return (
      <Card className="p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-amber-600" />
          </div>
          
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' 
              ? 'Konsultacja czeka na potwierdzenie' 
              : 'Consultation awaiting confirmation'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {language === 'pl' 
              ? 'Jest umówiona, ale ma status "Awaiting". Nadal powinna być widoczna — odświeżamy reguły wyświetlania.'
              : 'It\'s scheduled but has "Awaiting" status. It should still be visible — refreshing display rules.'}
          </p>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={onReload}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Odśwież listę' : 'Refresh list'}
            </button>
            
            {onContactSupport && (
              <button
                onClick={onContactSupport}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {language === 'pl' ? 'Skontaktuj się z opiekunem' : 'Contact support'}
              </button>
            )}
          </div>
        </div>
      </Card>
    );
  }
  
  // OWNERSHIP_MISMATCH variant
  if (emptyReason === 'OWNERSHIP_MISMATCH') {
    return (
      <Card className="p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserCircle className="w-8 h-8 text-purple-600" />
          </div>
          
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' 
              ? 'Konsultacja w systemie, ale nie przypisana do konta' 
              : 'Consultation in system but not assigned to account'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {language === 'pl' 
              ? 'Widzimy konsultację w systemie, ale nie jest przypisana do Twojego konta. To zwykle kwestia powiązania z e-mailem lub firmą. Naprawimy to automatycznie.'
              : 'We see a consultation in the system, but it\'s not assigned to your account. This is usually a matter of linking with email or company. We\'ll fix it automatically.'}
          </p>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={onReload}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {language === 'pl' ? 'Zgłoś i napraw' : 'Report and fix'}
            </button>
            
            {onOpenProfile && (
              <button
                onClick={onOpenProfile}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {language === 'pl' ? 'Zobacz dane konta' : 'View account data'}
              </button>
            )}
          </div>
        </div>
      </Card>
    );
  }
  
  // SYNC_ERROR variant
  if (emptyReason === 'SYNC_ERROR') {
    return (
      <Card className="p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' 
              ? 'Nie udało się pobrać konsultacji' 
              : 'Failed to load consultations'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {language === 'pl' 
              ? 'Sprawdź połączenie i spróbuj ponownie.'
              : 'Check your connection and try again.'}
          </p>
          
          <button
            onClick={onReload}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            {language === 'pl' ? 'Spróbuj ponownie' : 'Try again'}
          </button>
        </div>
      </Card>
    );
  }
  
  // Fallback
  return null;
}
