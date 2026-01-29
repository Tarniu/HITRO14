import { ArrowRight, AlertTriangle, Zap, Clock, MessageCircle } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { NextBestAction } from '../../utils/setupScoreHelpers';

interface BannerProps {
  onboardingAction?: NextBestAction;
  pendingOffersCount: number;
  startableTasksCount: number;
  blockedTasksCount: number;
  onAction: (type: 'onboarding' | 'offer' | 'task' | 'blocked') => void;
  onDismiss: () => void;
}

export function NextBestActionBanner({ 
  onboardingAction, 
  pendingOffersCount, 
  startableTasksCount, 
  blockedTasksCount,
  onAction,
  onDismiss 
}: BannerProps) {
  const { language } = useI18n();

  // Logic to select the ONE best action
  let content = null;
  let type: 'onboarding' | 'offer' | 'task' | 'blocked' | null = null;

  if (onboardingAction && onboardingAction.priority === 'critical') {
    type = 'onboarding';
    content = {
      icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
      title: language === 'pl' ? 'Wymagane działanie' : 'Action Required',
      message: language === 'pl' ? onboardingAction.title.pl : onboardingAction.title.en,
      cta: language === 'pl' ? 'Napraw teraz' : 'Fix now',
      color: 'bg-red-50 border-red-200 text-red-900',
      ctaColor: 'bg-red-600 hover:bg-red-700 text-white'
    };
  } else if (pendingOffersCount > 0) {
    type = 'offer';
    content = {
      icon: <Clock className="w-5 h-5 text-blue-600" />,
      title: language === 'pl' ? 'Nowa oferta' : 'New Offer',
      message: language === 'pl' 
        ? `Masz ${pendingOffersCount} oczekującą ofertę. Zaakceptuj, aby zablokować termin.` 
        : `You have ${pendingOffersCount} pending offer. Accept to lock the date.`,
      cta: language === 'pl' ? 'Zobacz ofertę' : 'View offer',
      color: 'bg-blue-50 border-blue-200 text-blue-900',
      ctaColor: 'bg-blue-600 hover:bg-blue-700 text-white'
    };
  } else if (startableTasksCount > 0) {
    type = 'task';
    content = {
      icon: <Zap className="w-5 h-5 text-green-600" />,
      title: language === 'pl' ? 'Możesz zaczynać' : 'Can start now',
      message: language === 'pl' 
        ? `Masz ${startableTasksCount} zadań gotowych do realizacji.` 
        : `You have ${startableTasksCount} tasks ready to start.`,
      cta: language === 'pl' ? 'Zacznij pracę' : 'Start work',
      color: 'bg-green-50 border-green-200 text-green-900',
      ctaColor: 'bg-green-600 hover:bg-green-700 text-white'
    };
  } else if (blockedTasksCount > 0) {
    type = 'blocked';
    content = {
      icon: <MessageCircle className="w-5 h-5 text-amber-600" />,
      title: language === 'pl' ? 'Zadania zablokowane' : 'Tasks blocked',
      message: language === 'pl' 
        ? `${blockedTasksCount} zadań czeka na klienta. Przypomnij im?` 
        : `${blockedTasksCount} tasks are waiting on client. Ping them?`,
      cta: language === 'pl' ? 'Wyślij przypomnienie' : 'Ping client',
      color: 'bg-amber-50 border-amber-200 text-amber-900',
      ctaColor: 'bg-amber-600 hover:bg-amber-700 text-white'
    };
  }

  if (!content || !type) return null;

  return (
    <div className={`w-full border-b ${content.color} px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors`}>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-full shadow-sm shrink-0">
          {content.icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm uppercase tracking-wide opacity-80">{content.title}</span>
          </div>
          <p className="font-medium">{content.message}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0">
        <button 
          onClick={onDismiss}
          className="text-sm font-medium opacity-60 hover:opacity-100 transition-opacity px-2"
        >
          {language === 'pl' ? 'Nie teraz' : 'Not now'}
        </button>
        <button 
          onClick={() => onAction(type!)}
          className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors ${content.ctaColor}`}
        >
          {content.cta}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}