/**
 * NEXT ACTION CARD
 * 
 * Karta z jedną konkretną akcją dla klienta:
 * - Severity: ACTION_REQUIRED, PAYMENT, APPROVAL, INFO, RISK
 * - Status: OPEN, IN_PROGRESS, DONE, BLOCKED
 * - Fields: title, why, deadline, whatHappensIfNot, primaryCTA, secondaryCTA
 * - Confidence tag, time to complete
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
  HelpCircle,
  ArrowRight,
  Users,
  FileText,
  Zap,
  ShieldAlert,
  Info,
  AlertTriangle,
  XCircle
} from 'lucide-react';

export type NextActionSeverity = 
  | 'ACTION_REQUIRED'
  | 'PAYMENT'
  | 'APPROVAL'
  | 'INFO'
  | 'RISK';

export type NextActionStatus = 
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'DONE'
  | 'BLOCKED';

export type NextActionCardData = {
  id: string;
  type: string; // Event type
  severity: NextActionSeverity;
  status: NextActionStatus;
  title: string;
  why: string;
  deadline?: string;
  whatHappensIfNot: string;
  primaryCTA: {
    label: string;
    deepLink: string;
    onClick: () => void;
  };
  secondaryCTA?: {
    label: string;
    deepLink: string;
    onClick: () => void;
  };
  confidenceTag?: string; // "Rekomendowane", "Pilne", "Opcjonalne"
  timeToComplete?: string; // "15s", "2m", "5m", "15-60s"
  iconType?: 'payment' | 'approval' | 'brief' | 'assets' | 'schedule' | 'crew' | 'legal' | 'consult' | 'info';
  createdAt: string;
};

type NextActionCardProps = {
  action: NextActionCardData;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  showConfidence?: boolean;
  compact?: boolean;
};

export function NextActionCard({
  action,
  onPrimaryClick,
  onSecondaryClick,
  showConfidence = true,
  compact = false,
}: NextActionCardProps) {
  const colors = getSeverityColors(action.severity);
  const icon = getIconForType(action.iconType || 'info');

  // Done state - show with check and fade out
  if (action.status === 'DONE') {
    return (
      <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6 opacity-75 transition-all">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{action.title}</h3>
            <p className="text-sm text-gray-600">Gotowe ✅</p>
          </div>
        </div>
      </div>
    );
  }

  // Blocked state
  if (action.status === 'BLOCKED') {
    return (
      <div className="bg-gray-100 border-2 border-gray-300 rounded-xl p-6 opacity-75">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
            <XCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-gray-300 text-gray-700 rounded text-xs font-medium">
                Zablokowane
              </span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{action.title}</h3>
            <p className="text-sm text-gray-700 mb-3">{action.why}</p>
            {action.whatHappensIfNot && (
              <p className="text-sm text-gray-600 italic">
                Czeka na: {action.whatHappensIfNot}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Normal/In Progress state
  return (
    <div className={`${colors.bg} border-2 ${colors.border} rounded-xl ${compact ? 'p-5' : 'p-6'} transition-all hover:shadow-lg`}>
      {/* Top badges */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {action.confidenceTag && showConfidence && (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors.badgeBg} ${colors.badgeText}`}>
              {action.confidenceTag}
            </span>
          )}
          {action.deadline && (
            <div className="flex items-center gap-1 text-gray-700">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-medium">{action.deadline}</span>
            </div>
          )}
        </div>
        {action.timeToComplete && (
          <span className="px-2 py-1 bg-white/60 rounded text-xs font-medium text-gray-700">
            {action.timeToComplete}
          </span>
        )}
      </div>

      <div className="flex items-start gap-4">
        {/* Icon */}
        {!compact && (
          <div className={`flex-shrink-0 w-14 h-14 ${colors.iconBg} rounded-xl flex items-center justify-center`}>
            <div className={colors.iconColor}>
              {icon}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <h3 className={`${compact ? 'text-lg' : 'text-xl'} font-bold text-gray-900 mb-2`}>
            {action.title}
          </h3>

          {/* Why */}
          <div className="mb-3">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Dlaczego to ważne:</span> {action.why}
            </p>
          </div>

          {/* Consequence */}
          {action.whatHappensIfNot && !compact && (
            <div className="flex items-start gap-2 mb-4 p-3 bg-white/60 rounded-lg border border-gray-200">
              <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Co się stanie jeśli nie:</span> {action.whatHappensIfNot}
              </p>
            </div>
          )}

          {/* CTAs */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={onPrimaryClick || action.primaryCTA.onClick}
              className={`
                ${compact ? 'px-4 py-2 text-sm' : 'px-5 py-2.5'}
                rounded-lg font-bold transition-all flex items-center gap-2
                ${colors.buttonBg} ${colors.buttonText} ${colors.buttonHover}
              `}
            >
              {action.primaryCTA.label}
              <ArrowRight className="w-4 h-4" />
            </button>

            {action.secondaryCTA && (
              <button
                onClick={onSecondaryClick || action.secondaryCTA.onClick}
                className={`
                  ${compact ? 'px-4 py-2 text-sm' : 'px-5 py-2.5'}
                  bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-medium 
                  hover:bg-gray-50 transition-all flex items-center gap-2
                `}
              >
                <HelpCircle className="w-4 h-4" />
                {action.secondaryCTA.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getSeverityColors(severity: NextActionSeverity) {
  switch (severity) {
    case 'PAYMENT':
    case 'ACTION_REQUIRED':
      return {
        bg: 'bg-gradient-to-r from-red-50 to-rose-50',
        border: 'border-red-300',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        buttonBg: 'bg-red-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-red-700',
        badgeBg: 'bg-red-100',
        badgeText: 'text-red-700',
      };
    case 'APPROVAL':
      return {
        bg: 'bg-gradient-to-r from-orange-50 to-amber-50',
        border: 'border-orange-300',
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        buttonBg: 'bg-orange-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-orange-700',
        badgeBg: 'bg-orange-100',
        badgeText: 'text-orange-700',
      };
    case 'RISK':
      return {
        bg: 'bg-gradient-to-r from-yellow-50 to-orange-50',
        border: 'border-yellow-400',
        iconBg: 'bg-yellow-100',
        iconColor: 'text-yellow-700',
        buttonBg: 'bg-yellow-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-yellow-700',
        badgeBg: 'bg-yellow-100',
        badgeText: 'text-yellow-800',
      };
    case 'INFO':
      return {
        bg: 'bg-gradient-to-r from-blue-50 to-indigo-50',
        border: 'border-blue-300',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        buttonBg: 'bg-blue-600',
        buttonText: 'text-white',
        buttonHover: 'hover:bg-blue-700',
        badgeBg: 'bg-blue-100',
        badgeText: 'text-blue-700',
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
        badgeBg: 'bg-gray-100',
        badgeText: 'text-gray-700',
      };
  }
}

function getIconForType(type: string) {
  switch (type) {
    case 'payment':
      return <CreditCard className="w-7 h-7" />;
    case 'approval':
      return <CheckCircle className="w-7 h-7" />;
    case 'brief':
      return <CheckSquare className="w-7 h-7" />;
    case 'assets':
      return <Upload className="w-7 h-7" />;
    case 'schedule':
      return <Calendar className="w-7 h-7" />;
    case 'crew':
      return <Users className="w-7 h-7" />;
    case 'legal':
      return <FileText className="w-7 h-7" />;
    case 'consult':
      return <MessageCircle className="w-7 h-7" />;
    case 'info':
      return <Info className="w-7 h-7" />;
    default:
      return <Zap className="w-7 h-7" />;
  }
}

// ============================================================================
// SKELETON & EMPTY STATE
// ============================================================================

export function NextActionSkeleton() {
  return (
    <div className="bg-gray-100 border-2 border-gray-200 rounded-xl p-6 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-14 h-14 bg-gray-300 rounded-xl" />
        <div className="flex-1 space-y-3">
          <div className="h-6 bg-gray-300 rounded w-3/4" />
          <div className="h-4 bg-gray-300 rounded w-full" />
          <div className="h-4 bg-gray-300 rounded w-5/6" />
          <div className="flex gap-3 mt-4">
            <div className="h-10 bg-gray-300 rounded w-32" />
            <div className="h-10 bg-gray-300 rounded w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function NextActionEmptyState() {
  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-8">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Nie masz teraz nic do zrobienia ✅
          </h2>
          <p className="text-lg text-gray-700 mb-1">
            Zespół pracuje nad projektem. Odezwiemy się, gdy będziemy czegoś potrzebować.
          </p>
          <p className="text-sm text-gray-600">
            Możesz sprawdzić postęp projektu lub napisać do opiekuna produkcji.
          </p>
        </div>
      </div>
    </div>
  );
}
