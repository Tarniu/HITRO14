/**
 * HITRO UI KIT
 * 
 * Brand Pillars:
 * - KLASA I SZACUNEK: Zero słów premium/vip/level-up, dyskretne oznaczenia
 * - SPOKÓJ I PRZEWIDYWALNOŚĆ: Jasne komunikaty, pewne, uspokajające
 * - PIĘKNO I MINIMALIZM: Dużo światła, oddech, czytelna typografia
 * - PERFORMANS I PROFESJONALIZM: Wszystko o dowiezieniu
 * 
 * Voice: "spokojny profesjonalny producent" + "concierge"
 * Formuła copy: Co się dzieje + Dlaczego + Co dalej (1 CTA)
 */

import { ReactNode } from 'react';
import { ServiceLevel } from '../../App';
import { CheckCircle, AlertCircle, Info, Sparkles, Shield } from 'lucide-react';

// ============================================
// SERVICE LEVEL BADGE
// Dyskretny, dla PROJEKTU nie użytkownika
// ============================================

type ServiceLevelBadgeProps = {
  level: ServiceLevel;
  language?: 'pl' | 'en';
  showTooltip?: boolean;
};

export function ServiceLevelBadge({ level, language = 'pl', showTooltip = false }: ServiceLevelBadgeProps) {
  const config = {
    STANDARD: {
      label: { pl: 'Standard', en: 'Standard' },
      icon: CheckCircle,
      className: 'bg-gray-100 text-gray-700 border border-gray-300',
      iconColor: 'text-gray-600',
      tooltip: {
        pl: 'Obsługa Standard: profesjonalna realizacja z pełną transparentnością',
        en: 'Standard service: professional delivery with full transparency'
      }
    },
    CONCIERGE: {
      label: { pl: 'Concierge', en: 'Concierge' },
      icon: Sparkles,
      className: 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-900 border border-indigo-300',
      iconColor: 'text-indigo-600',
      tooltip: {
        pl: 'Tryb Concierge: dedykowany opiekun + priorytet potwierdzeń + szybsza koordynacja',
        en: 'Concierge mode: dedicated manager + priority confirmations + faster coordination'
      }
    },
    EXECUTIVE: {
      label: { pl: 'Executive', en: 'Executive' },
      icon: Shield,
      className: 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-900 border border-amber-400',
      iconColor: 'text-amber-700',
      tooltip: {
        pl: 'Tryb Executive: najwyższa priorytetyzacja + dedykowany zespół + maksymalna elastyczność',
        en: 'Executive mode: highest priority + dedicated team + maximum flexibility'
      }
    }
  };

  const { label, icon: Icon, className, iconColor, tooltip } = config[level];

  return (
    <div className="relative group inline-flex">
      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${className}`}>
        <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
        <span>{label[language]}</span>
      </div>
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
          {tooltip[language]}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
}

// ============================================
// NEXT BEST ACTION CARD
// Główna karta "Co teraz" na każdym dashboardzie
// ============================================

type NextBestActionCardProps = {
  title: string;
  description: string;
  reason: string;
  ctaLabel: string;
  ctaAction: () => void;
  variant?: 'info' | 'action' | 'critical';
  language?: 'pl' | 'en';
};

export function NextBestActionCard({
  title,
  description,
  reason,
  ctaLabel,
  ctaAction,
  variant = 'action',
  language = 'pl'
}: NextBestActionCardProps) {
  const variants = {
    info: {
      bg: 'bg-blue-50 border-blue-200',
      icon: Info,
      iconColor: 'text-blue-600',
      buttonClass: 'bg-blue-600 hover:bg-blue-700'
    },
    action: {
      bg: 'bg-amber-50 border-amber-200',
      icon: AlertCircle,
      iconColor: 'text-amber-600',
      buttonClass: 'bg-amber-600 hover:bg-amber-700'
    },
    critical: {
      bg: 'bg-red-50 border-red-200',
      icon: AlertCircle,
      iconColor: 'text-red-600',
      buttonClass: 'bg-red-600 hover:bg-red-700'
    }
  };

  const { bg, icon: Icon, iconColor, buttonClass } = variants[variant];

  return (
    <div className={`p-6 rounded-xl border-2 ${bg}`}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
        </div>
        <div className="flex-1">
          {/* Co się dzieje */}
          <h3 className="text-lg text-gray-900 mb-2">{title}</h3>
          
          {/* Dlaczego to ważne */}
          <p className="text-sm text-gray-700 mb-3">{reason}</p>
          
          {/* Szczegóły (opcjonalnie) */}
          {description && (
            <p className="text-sm text-gray-600 mb-4">{description}</p>
          )}
          
          {/* Co masz zrobić teraz (1 CTA) */}
          <button
            onClick={ctaAction}
            className={`px-6 py-2.5 ${buttonClass} text-white rounded-lg transition-colors font-medium`}
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// ALERT BANNER
// Info / Action needed / Critical - wspierający ton
// ============================================

type AlertBannerProps = {
  variant: 'info' | 'action' | 'critical';
  title: string;
  message: string;
  cta?: {
    label: string;
    action: () => void;
  };
  onDismiss?: () => void;
};

export function AlertBanner({ variant, title, message, cta, onDismiss }: AlertBannerProps) {
  const variants = {
    info: {
      bg: 'bg-blue-50 border-blue-200',
      icon: Info,
      iconColor: 'text-blue-600',
      textColor: 'text-blue-900'
    },
    action: {
      bg: 'bg-amber-50 border-amber-300',
      icon: AlertCircle,
      iconColor: 'text-amber-600',
      textColor: 'text-amber-900'
    },
    critical: {
      bg: 'bg-red-50 border-red-200',
      icon: AlertCircle,
      iconColor: 'text-red-600',
      textColor: 'text-red-900'
    }
  };

  const { bg, icon: Icon, iconColor, textColor } = variants[variant];

  return (
    <div className={`p-4 rounded-lg border ${bg}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <h4 className={`font-medium ${textColor} mb-1`}>{title}</h4>
          <p className="text-sm text-gray-700">{message}</p>
          {cta && (
            <button
              onClick={cta.action}
              className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-700 underline"
            >
              {cta.label}
            </button>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================
// PRODUCTION MANAGER NOTE
// "Opiekun produkcji mówi" - osobista notatka
// ============================================

type ProductionManagerNoteProps = {
  managerName: string;
  managerAvatar?: string;
  message: string;
  cta?: {
    label: string;
    action: () => void;
  };
  language?: 'pl' | 'en';
};

export function ProductionManagerNote({
  managerName,
  managerAvatar,
  message,
  cta,
  language = 'pl'
}: ProductionManagerNoteProps) {
  const heading = language === 'pl' ? 'Opiekun produkcji' : 'Production Manager';

  return (
    <div className="p-6 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200">
      <div className="flex items-start gap-4">
        {managerAvatar ? (
          <img
            src={managerAvatar}
            alt={managerName}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-medium">
            {managerName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{heading}</p>
          <p className="font-medium text-gray-900 mb-2">{managerName}</p>
          <p className="text-sm text-gray-700 mb-4 leading-relaxed">{message}</p>
          {cta && (
            <button
              onClick={cta.action}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 underline"
            >
              {cta.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// STATUS INDICATOR
// Minimalistyczny status (jak śledzenie paczki)
// ============================================

type StatusIndicatorProps = {
  status: string;
  label: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
};

export function StatusIndicator({ status, label, description, variant = 'default' }: StatusIndicatorProps) {
  const variants = {
    default: {
      dot: 'bg-gray-400',
      text: 'text-gray-900',
      desc: 'text-gray-600'
    },
    success: {
      dot: 'bg-green-500',
      text: 'text-green-900',
      desc: 'text-green-700'
    },
    warning: {
      dot: 'bg-amber-500',
      text: 'text-amber-900',
      desc: 'text-amber-700'
    },
    error: {
      dot: 'bg-red-500',
      text: 'text-red-900',
      desc: 'text-red-700'
    }
  };

  const { dot, text, desc } = variants[variant];

  return (
    <div className="flex items-start gap-3">
      <div className={`w-2 h-2 rounded-full ${dot} mt-2`} />
      <div>
        <p className={`font-medium ${text}`}>{label}</p>
        {description && <p className={`text-sm ${desc} mt-1`}>{description}</p>}
      </div>
    </div>
  );
}

// ============================================
// SECTION HEADING
// Czytelny heading z dużym odechem
// ============================================

type SectionHeadingProps = {
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
};

export function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-2xl text-gray-900 mb-2">{title}</h2>
        {subtitle && <p className="text-gray-600 max-w-2xl">{subtitle}</p>}
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
