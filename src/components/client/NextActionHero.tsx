/**
 * NEXT ACTION HERO - Najważniejsza sekcja dashboardu
 * 
 * Pokazuje JEDNĄ konkretną akcję, którą klient ma teraz zrobić:
 * - Tytuł (1 zdanie, max 120 znaków)
 * - "Dlaczego to ważne" (max 1 linijka)
 * - "Do kiedy" (konkretny termin)
 * - "Co się stanie jeśli nie" (delikatnie, bez straszenia)
 * - Duży CTA: "Zrób to teraz (15-60 sek)"
 * - Secondary CTA: "Mam pytanie"
 * - Ikona typu: Payment / Approval / Feedback / Upload / Schedule / Confirm
 */

import { 
  CreditCard, 
  CheckCircle, 
  MessageCircle, 
  Upload, 
  Calendar, 
  CheckSquare,
  Clock,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { Order } from '../../types/core';

type NextActionType = 
  | 'payment'
  | 'approval'
  | 'feedback'
  | 'assets'
  | 'schedule'
  | 'confirm'
  | 'brief'
  | 'none';

type NextAction = {
  type: NextActionType;
  title: string;
  why: string;
  deadline?: string;
  consequence: string;
  ctaLabel: string;
  ctaDuration?: string; // e.g., "30 sek"
  secondaryCtaLabel?: string;
  icon: React.ReactNode;
  priority: 'critical' | 'high' | 'medium' | 'low';
  onPrimaryClick: () => void;
  onSecondaryClick?: () => void;
};

type NextActionHeroProps = {
  order?: Order;
  onPayClick: () => void;
  onApproveClick: () => void;
  onFeedbackClick: () => void;
  onUploadClick: () => void;
  onScheduleClick: () => void;
  onBriefClick: () => void;
  onAskQuestion: () => void;
};

export function NextActionHero({
  order,
  onPayClick,
  onApproveClick,
  onFeedbackClick,
  onUploadClick,
  onScheduleClick,
  onBriefClick,
  onAskQuestion,
}: NextActionHeroProps) {
  const nextAction = determineNextAction(order, {
    onPayClick,
    onApproveClick,
    onFeedbackClick,
    onUploadClick,
    onScheduleClick,
    onBriefClick,
    onAskQuestion,
  });

  if (nextAction.type === 'none') {
    return (
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-8">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Nie masz teraz nic do zrobienia ✅
            </h2>
            <p className="text-lg text-gray-700 mb-1">
              {order?.productionManagerName 
                ? `Zespół ${order.productionManagerName} pracuje nad projektem.` 
                : 'Zespół pracuje nad projektem.'}
            </p>
            <p className="text-sm text-gray-600">
              Najbliższy milestone: {getNextMilestoneLabel(order)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const priorityColors = getPriorityColors(nextAction.priority);

  return (
    <div className={`${priorityColors.bg} border-2 ${priorityColors.border} rounded-2xl p-8`}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-gray-600 uppercase mb-2">
          Co jest teraz potrzebne od Ciebie (1 rzecz)
        </h2>
      </div>

      <div className="flex items-start gap-6">
        {/* Icon */}
        <div className={`flex-shrink-0 w-20 h-20 ${priorityColors.iconBg} rounded-2xl flex items-center justify-center`}>
          <div className={priorityColors.iconColor}>
            {nextAction.icon}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Title */}
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            {nextAction.title}
          </h3>

          {/* Why */}
          <div className="mb-3">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Dlaczego to ważne:</span> {nextAction.why}
            </p>
          </div>

          {/* Deadline */}
          {nextAction.deadline && (
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-gray-600" />
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Do kiedy:</span> {nextAction.deadline}
              </p>
            </div>
          )}

          {/* Consequence */}
          <div className="flex items-start gap-2 mb-6 p-3 bg-white/60 rounded-lg border border-gray-200">
            <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Co się stanie jeśli nie:</span> {nextAction.consequence}
            </p>
          </div>

          {/* CTAs */}
          <div className="flex items-center gap-3">
            <button
              onClick={nextAction.onPrimaryClick}
              className={`
                px-6 py-3 rounded-lg font-bold transition-all flex items-center gap-2
                ${priorityColors.buttonBg} ${priorityColors.buttonText} ${priorityColors.buttonHover}
              `}
            >
              {nextAction.ctaLabel}
              {nextAction.ctaDuration && (
                <span className="text-sm opacity-80">({nextAction.ctaDuration})</span>
              )}
            </button>

            {nextAction.onSecondaryClick && (
              <button
                onClick={nextAction.onSecondaryClick}
                className="px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-all flex items-center gap-2"
              >
                <HelpCircle className="w-5 h-5" />
                {nextAction.secondaryCtaLabel || 'Mam pytanie'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// RULE TABLE: Determine Next Action based on Order state
// ============================================================================

function determineNextAction(
  order: Order | undefined,
  handlers: {
    onPayClick: () => void;
    onApproveClick: () => void;
    onFeedbackClick: () => void;
    onUploadClick: () => void;
    onScheduleClick: () => void;
    onBriefClick: () => void;
    onAskQuestion: () => void;
  }
): NextAction {
  if (!order) {
    return {
      type: 'none',
      title: 'Nie masz teraz aktywnego projektu',
      why: 'Utwórz nowe zamówienie, aby rozpocząć',
      consequence: '',
      ctaLabel: 'Stwórz zamówienie',
      icon: <CheckCircle className="w-10 h-10" />,
      priority: 'low',
      onPrimaryClick: () => {},
    };
  }

  // Priority 1: Rush decision (if order has rush flag and no decision)
  if ((order as any).isRush && !(order as any).rushDecision) {
    return {
      type: 'schedule',
      title: 'Wybierz: zmień termin albo zaakceptuj projekt ekspresowy',
      why: 'Twój wybrany termin wymaga trybu ekspresowego, co wiąże się z dodatkowymi kosztami.',
      deadline: 'Najlepiej dzisiaj',
      consequence: 'Bez decyzji nie potwierdzimy harmonogramu i nie zarezerwujemy zespołu.',
      ctaLabel: 'Podejmij decyzję',
      ctaDuration: '30 sek',
      secondaryCtaLabel: 'Porozmawiaj z opiekunem',
      icon: <Calendar className="w-10 h-10" />,
      priority: 'critical',
      onPrimaryClick: handlers.onScheduleClick,
      onSecondaryClick: handlers.onAskQuestion,
    };
  }

  // Priority 2: Payment required
  if (order.paymentStatus !== 'PAID' && order.status === 'pending_payment') {
    const deadline = order.expectedEndDate 
      ? `Do ${new Date(order.expectedEndDate).toLocaleDateString('pl-PL')}` 
      : 'Najlepiej dziś';
    
    return {
      type: 'payment',
      title: 'Twoje zamówienie czeka na opłatę, żebyśmy mogli wystartować',
      why: 'Dopiero po opłacie blokujemy zasoby i uruchamiamy produkcję.',
      deadline,
      consequence: `Jeśli opłata nie wpłynie w ciągu 48h, poprosimy o nowy termin startu.`,
      ctaLabel: 'Opłać teraz',
      ctaDuration: '30 sek',
      secondaryCtaLabel: 'Pytanie o płatność',
      icon: <CreditCard className="w-10 h-10" />,
      priority: 'critical',
      onPrimaryClick: handlers.onPayClick,
      onSecondaryClick: handlers.onAskQuestion,
    };
  }

  // Priority 3: Missing or incomplete brief
  if (!order.brief || (order.brief.completenessScore || 0) < 70 || order.brief.briefStatus !== 'APPROVED') {
    return {
      type: 'brief',
      title: 'Uzupełnij brief: cel / grupa docelowa / key messages',
      why: 'Pełny brief pozwala nam lepiej dopasować zespół i zminimalizować poprawki.',
      deadline: 'Do 24h',
      consequence: 'Bez pełnego briefu możemy zaproponować konsultację ze specjalistą.',
      ctaLabel: 'Uzupełnij brief',
      ctaDuration: '60 sek',
      secondaryCtaLabel: 'Umów konsultację briefu',
      icon: <CheckSquare className="w-10 h-10" />,
      priority: 'high',
      onPrimaryClick: handlers.onBriefClick,
      onSecondaryClick: handlers.onScheduleClick,
    };
  }

  // Priority 4: Approval required (script/storyboard/cut)
  const pendingApprovals = getPendingApprovals(order);
  if (pendingApprovals.length > 0) {
    const approval = pendingApprovals[0];
    return {
      type: 'approval',
      title: `Potrzebujemy Twojej akceptacji: ${approval}`,
      why: 'Bez tego nie możemy przejść do kolejnego etapu.',
      deadline: `Do ${new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL')}`,
      consequence: 'Brak decyzji = automatyczne przesunięcie harmonogramu.',
      ctaLabel: 'Zatwierdź teraz',
      ctaDuration: '45 sek',
      secondaryCtaLabel: 'Wyślij feedback',
      icon: <CheckCircle className="w-10 h-10" />,
      priority: 'high',
      onPrimaryClick: handlers.onApproveClick,
      onSecondaryClick: handlers.onFeedbackClick,
    };
  }

  // Priority 5: Waiting for client feedback
  if (order.status === 'in_progress' && hasClientFeedbackPending(order)) {
    return {
      type: 'feedback',
      title: 'Czekamy na feedback do wersji v1',
      why: 'Bez Twoich uwag nie ruszymy z finalizacją.',
      deadline: `Do ${new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL')}`,
      consequence: 'Jeśli nie dostaniemy feedbacku, zapytamy o zgodę na kontynuację.',
      ctaLabel: 'Dodaj feedback',
      ctaDuration: '45 sek',
      secondaryCtaLabel: 'Potwierdź: działajcie dalej',
      icon: <MessageCircle className="w-10 h-10" />,
      priority: 'high',
      onPrimaryClick: handlers.onFeedbackClick,
      onSecondaryClick: handlers.onAskQuestion,
    };
  }

  // Priority 6: Missing assets
  const missingAssets = getMissingAssets(order);
  if (missingAssets.length > 0) {
    return {
      type: 'assets',
      title: `Brakuje materiałów: ${missingAssets.join(', ')}`,
      why: 'To przyspieszy pracę i uchroni przed poprawkami.',
      deadline: 'Do 48h',
      consequence: 'Jeśli nie dostaniemy assetów, zaproponujemy wariant awaryjny.',
      ctaLabel: 'Dodaj assety',
      ctaDuration: '60 sek',
      secondaryCtaLabel: 'Nie mam - zaproponuj alternatywę',
      icon: <Upload className="w-10 h-10" />,
      priority: 'medium',
      onPrimaryClick: handlers.onUploadClick,
      onSecondaryClick: handlers.onAskQuestion,
    };
  }

  // No action needed
  return {
    type: 'none',
    title: 'Nie masz teraz nic do zrobienia ✅',
    why: '',
    consequence: '',
    ctaLabel: '',
    icon: <CheckCircle className="w-10 h-10" />,
    priority: 'low',
    onPrimaryClick: () => {},
  };
}

// Helper functions
function getPendingApprovals(order: Order): string[] {
  const approvals: string[] = [];
  
  // Check tasks for client approvals
  (order.tasks || []).forEach((task) => {
    if (
      (task.ownerType === 'CLIENT' || task.taskOwnerType === 'CLIENT') &&
      task.status === 'IN_PROGRESS' &&
      task.name.toLowerCase().includes('akceptacja')
    ) {
      approvals.push(task.name);
    }
  });

  return approvals;
}

function hasClientFeedbackPending(order: Order): boolean {
  return (order.tasks || []).some(
    (task) =>
      (task.ownerType === 'CLIENT' || task.taskOwnerType === 'CLIENT') &&
      task.status === 'IN_PROGRESS' &&
      task.name.toLowerCase().includes('feedback')
  );
}

function getMissingAssets(order: Order): string[] {
  const missing: string[] = [];
  
  // Check if brand directory is missing
  if (!order.brandId && !(order as any).brandAssets) {
    missing.push('Brand directory');
  }

  // Check if logo is missing
  if (!(order as any).logo) {
    missing.push('Logo');
  }

  return missing;
}

function getNextMilestoneLabel(order?: Order): string {
  if (!order) return 'Brak aktywnego projektu';
  
  switch (order.currentStage) {
    case 'preprod':
      return 'Start produkcji';
    case 'production':
      return 'Sesja zdjęciowa';
    case 'postprod':
      return 'Montaż i edycja';
    case 'delivery':
      return 'Odbiór projektu';
    default:
      return 'W toku';
  }
}

function getPriorityColors(priority: 'critical' | 'high' | 'medium' | 'low') {
  switch (priority) {
    case 'critical':
      return {
        bg: 'bg-gradient-to-r from-red-50 to-rose-50',
        border: 'border-red-300',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        buttonBg: 'bg-red-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-red-700',
      };
    case 'high':
      return {
        bg: 'bg-gradient-to-r from-orange-50 to-amber-50',
        border: 'border-orange-300',
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        buttonBg: 'bg-orange-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-orange-700',
      };
    case 'medium':
      return {
        bg: 'bg-gradient-to-r from-blue-50 to-indigo-50',
        border: 'border-blue-300',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        buttonBg: 'bg-blue-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-blue-700',
      };
    default:
      return {
        bg: 'bg-gradient-to-r from-gray-50 to-slate-50',
        border: 'border-gray-300',
        iconBg: 'bg-gray-100',
        iconColor: 'text-gray-600',
        buttonBg: 'bg-gray-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-gray-700',
      };
  }
}
