/**
 * SHARED AUTO-QUOTE COMPONENTS
 * 
 * Reusable components for the Auto-Quote flow.
 * Apple-clean design, premium feel.
 */

import { useState } from 'react';
import {
  Sparkles,
  Info,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  X,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { Badge } from '../ui/badge';

// ============================================================================
// CONFIDENCE PILL
// ============================================================================

interface ConfidencePillProps {
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  reason?: string;
  showTooltip?: boolean;
  size?: 'sm' | 'md';
}

export function ConfidencePill({ level, reason, showTooltip = true, size = 'md' }: ConfidencePillProps) {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  
  const config = {
    HIGH: {
      bg: 'bg-green-100',
      text: 'text-green-700',
      label: size === 'sm' ? 'Wysoka' : 'Wysoka pewność',
      description: 'Wycena oparta na weryfikowalnych danych SOP. Finalna cena będzie bliska tej wycenie.',
    },
    MEDIUM: {
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      label: size === 'sm' ? 'Średnia' : 'Średnia pewność',
      description: 'Niektóre założenia wymagają potwierdzenia. Cena może się zmienić o ±10-20%.',
    },
    LOW: {
      bg: 'bg-red-100',
      text: 'text-red-700',
      label: size === 'sm' ? 'Niska' : 'Niska pewność',
      description: 'Brak kluczowych informacji. Traktuj jako szacunek orientacyjny.',
    },
  };
  
  const { bg, text, label, description } = config[level];
  
  return (
    <div className="relative inline-block">
      <button
        onClick={() => showTooltip && setTooltipOpen(!tooltipOpen)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${bg} ${text} ${
          size === 'sm' ? 'text-xs' : 'text-sm'
        } font-medium transition-all ${showTooltip ? 'cursor-pointer hover:opacity-80' : ''}`}
      >
        <span>{label}</span>
        {showTooltip && <Info className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      </button>
      
      {tooltipOpen && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setTooltipOpen(false)}
          />
          <div className="absolute z-50 w-64 p-3 bg-white rounded-lg shadow-lg border border-gray-200 top-full left-0 mt-1">
            <p className="text-sm text-gray-700">{description}</p>
            {reason && (
              <p className="text-sm text-gray-500 mt-2 pt-2 border-t border-gray-100">
                {reason}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// ASSUMPTIONS CHIPS
// ============================================================================

interface Assumption {
  key: string;
  value: string;
  canChange?: boolean;
  impact?: 'cost' | 'time' | 'scope';
}

interface AssumptionsChipsProps {
  assumptions: Assumption[];
  onEdit?: (key: string) => void;
  compact?: boolean;
}

export function AssumptionsChips({ assumptions, onEdit, compact = false }: AssumptionsChipsProps) {
  return (
    <div className={`flex flex-wrap ${compact ? 'gap-1' : 'gap-2'}`}>
      {assumptions.map(assumption => (
        <button
          key={assumption.key}
          onClick={() => assumption.canChange && onEdit?.(assumption.key)}
          disabled={!assumption.canChange}
          className={`inline-flex items-center gap-1.5 rounded-full transition-all ${
            compact ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
          } ${
            assumption.canChange
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer'
              : 'bg-gray-50 text-gray-500'
          }`}
        >
          <span>{assumption.value}</span>
          {assumption.canChange && (
            <ChevronDown className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          )}
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// COST DRIVER CHIP
// ============================================================================

interface CostDriverChipProps {
  label: string;
  impact: 'increase' | 'decrease' | 'neutral';
  percentage?: number;
  onClick?: () => void;
}

export function CostDriverChip({ label, impact, percentage, onClick }: CostDriverChipProps) {
  const config = {
    increase: {
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      icon: TrendingUp,
      sign: '+',
    },
    decrease: {
      bg: 'bg-green-100',
      text: 'text-green-700',
      icon: TrendingDown,
      sign: '-',
    },
    neutral: {
      bg: 'bg-gray-100',
      text: 'text-gray-700',
      icon: Minus,
      sign: '',
    },
  };
  
  const { bg, text, icon: Icon, sign } = config[impact];
  
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${bg} ${text} text-xs font-medium ${
        onClick ? 'hover:opacity-80 cursor-pointer' : ''
      }`}
    >
      <Icon className="w-3 h-3" />
      <span>{label}</span>
      {percentage !== undefined && (
        <span className="font-semibold">{sign}{percentage}%</span>
      )}
    </button>
  );
}

// ============================================================================
// RISK SCANNER BANNER
// ============================================================================

interface RiskScannerBannerProps {
  risks: {
    id: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    action?: string;
  }[];
  onResolve?: (riskId: string) => void;
  onDismiss?: () => void;
}

export function RiskScannerBanner({ risks, onResolve, onDismiss }: RiskScannerBannerProps) {
  const [expanded, setExpanded] = useState(false);
  
  if (risks.length === 0) return null;
  
  const highRisks = risks.filter(r => r.severity === 'HIGH');
  const hasHighRisks = highRisks.length > 0;
  
  return (
    <div className={`rounded-xl border overflow-hidden ${
      hasHighRisks 
        ? 'bg-red-50 border-red-200'
        : 'bg-amber-50 border-amber-200'
    }`}>
      <div 
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className={`w-5 h-5 ${hasHighRisks ? 'text-red-600' : 'text-amber-600'}`} />
          <div>
            <p className={`font-medium ${hasHighRisks ? 'text-red-800' : 'text-amber-800'}`}>
              {risks.length === 1 
                ? risks[0].title
                : `${risks.length} potencjalnych ryzyk wykrytych`
              }
            </p>
            {risks.length > 1 && !expanded && (
              <p className="text-sm text-gray-600 mt-0.5">
                Kliknij, żeby zobaczyć szczegóły
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {onDismiss && (
            <button
              onClick={e => { e.stopPropagation(); onDismiss(); }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </div>
      
      {expanded && risks.length > 1 && (
        <div className="border-t border-gray-200/50 divide-y divide-gray-200/50">
          {risks.map(risk => (
            <div key={risk.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className={`text-xs ${
                  risk.severity === 'HIGH' ? 'bg-red-100 text-red-700' :
                  risk.severity === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {risk.severity}
                </Badge>
                <span className="text-sm text-gray-700">{risk.title}</span>
              </div>
              
              {risk.action && onResolve && (
                <button
                  onClick={() => onResolve(risk.id)}
                  className="text-sm text-purple-600 font-medium hover:underline"
                >
                  {risk.action}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// QUESTION STEPPER
// ============================================================================

interface QuestionStepperProps {
  total: number;
  current: number;
  answered: number[];
}

export function QuestionStepper({ total, current, answered }: QuestionStepperProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const isAnswered = answered.includes(i);
        const isCurrent = i === current;
        
        return (
          <div
            key={i}
            className={`h-2 rounded-full transition-all duration-300 ${
              isCurrent
                ? 'w-8 bg-purple-600'
                : isAnswered
                ? 'w-2 bg-purple-300'
                : 'w-2 bg-gray-200'
            }`}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// IMPACT HINT
// ============================================================================

interface ImpactHintProps {
  message: string;
  variant?: 'info' | 'success' | 'warning';
}

export function ImpactHint({ message, variant = 'info' }: ImpactHintProps) {
  const config = {
    info: { bg: 'bg-purple-50', text: 'text-purple-700', icon: Sparkles },
    success: { bg: 'bg-green-50', text: 'text-green-700', icon: CheckCircle2 },
    warning: { bg: 'bg-amber-50', text: 'text-amber-700', icon: AlertTriangle },
  };
  
  const { bg, text, icon: Icon } = config[variant];
  
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${bg}`}>
      <Icon className={`w-4 h-4 ${text}`} />
      <span className={`text-sm ${text}`}>{message}</span>
    </div>
  );
}

// ============================================================================
// COST BREAKDOWN DRAWER
// ============================================================================

interface CostBreakdownItem {
  label: string;
  amount: number;
  percentage?: number;
  isSubtotal?: boolean;
  children?: CostBreakdownItem[];
}

interface CostBreakdownDrawerProps {
  items: CostBreakdownItem[];
  total: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function CostBreakdownDrawer({ 
  items, 
  total, 
  isOpen, 
  onClose,
  title = 'Rozbicie kosztów'
}: CostBreakdownDrawerProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  const toggleExpand = (label: string) => {
    const newSet = new Set(expandedItems);
    if (newSet.has(label)) {
      newSet.delete(label);
    } else {
      newSet.add(label);
    }
    setExpandedItems(newSet);
  };
  
  if (!isOpen) return null;
  
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 z-40"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[80vh] overflow-hidden">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
        </div>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="overflow-auto max-h-[60vh] p-6">
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index}>
                <div 
                  className={`flex items-center justify-between py-3 ${
                    item.isSubtotal ? 'border-t border-gray-200 pt-4 mt-2' : 'border-b border-gray-100'
                  } ${item.children ? 'cursor-pointer' : ''}`}
                  onClick={() => item.children && toggleExpand(item.label)}
                >
                  <div className="flex items-center gap-2">
                    {item.children && (
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                        expandedItems.has(item.label) ? 'rotate-90' : ''
                      }`} />
                    )}
                    <span className={`${item.isSubtotal ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                      {item.label}
                    </span>
                    {item.percentage !== undefined && (
                      <span className="text-xs text-gray-400">({item.percentage}%)</span>
                    )}
                  </div>
                  <span className={`${item.isSubtotal ? 'font-semibold text-gray-900' : 'font-medium text-gray-900'}`}>
                    {item.amount.toLocaleString()} zł
                  </span>
                </div>
                
                {/* Nested items */}
                {item.children && expandedItems.has(item.label) && (
                  <div className="ml-6 pl-4 border-l-2 border-gray-100">
                    {item.children.map((child, childIndex) => (
                      <div key={childIndex} className="flex items-center justify-between py-2">
                        <span className="text-sm text-gray-600">{child.label}</span>
                        <span className="text-sm font-medium text-gray-700">
                          {child.amount.toLocaleString()} zł
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {/* Total */}
          <div className="flex items-center justify-between pt-6 mt-4 border-t-2 border-gray-900">
            <span className="text-lg font-bold text-gray-900">Suma</span>
            <span className="text-xl font-bold text-gray-900">{total.toLocaleString()} zł</span>
          </div>
        </div>
      </div>
    </>
  );
}

// ============================================================================
// SCHEDULE OPTION CARD
// ============================================================================

interface ScheduleOptionCardProps {
  date: string;
  time: string;
  isPreferred?: boolean;
  isSelected?: boolean;
  isAvailable?: boolean;
  conflictReason?: string;
  onClick?: () => void;
}

export function ScheduleOptionCard({
  date,
  time,
  isPreferred,
  isSelected,
  isAvailable = true,
  conflictReason,
  onClick,
}: ScheduleOptionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!isAvailable}
      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
        isSelected
          ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200'
          : isAvailable
          ? 'border-gray-100 bg-white hover:border-gray-200'
          : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{date}</span>
            {isPreferred && (
              <Badge className="bg-purple-100 text-purple-700 text-xs">Preferowany</Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{time}</span>
          </div>
        </div>
        
        {isSelected && (
          <CheckCircle2 className="w-6 h-6 text-purple-600" />
        )}
        
        {!isAvailable && conflictReason && (
          <div className="flex items-center gap-1 text-amber-600">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs">{conflictReason}</span>
          </div>
        )}
      </div>
    </button>
  );
}

// ============================================================================
// HOLD TIMER
// ============================================================================

interface HoldTimerProps {
  secondsRemaining: number;
  onExpire?: () => void;
}

export function HoldTimer({ secondsRemaining, onExpire: _onExpire }: HoldTimerProps) {
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isLow = secondsRemaining < 300; // Less than 5 minutes
  
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border ${
      isLow
        ? 'bg-red-50 border-red-200'
        : 'bg-purple-50 border-purple-200'
    }`}>
      <div className="flex items-center gap-3">
        <Clock className={`w-5 h-5 ${isLow ? 'text-red-600' : 'text-purple-600'}`} />
        <span className={isLow ? 'text-red-800' : 'text-purple-800'}>
          Termin rezerwowany przez
        </span>
      </div>
      <span className={`font-mono font-bold text-lg ${isLow ? 'text-red-600' : 'text-purple-600'}`}>
        {minutes}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

// ============================================================================
// CHANGE ORDER NOTICE
// ============================================================================

interface ChangeOrderNoticeProps {
  originalAmount: number;
  newAmount: number;
  reason: string;
  onAccept: () => void;
  onReject: () => void;
}

export function ChangeOrderNotice({
  originalAmount,
  newAmount,
  reason,
  onAccept,
  onReject,
}: ChangeOrderNoticeProps) {
  const difference = newAmount - originalAmount;
  const isIncrease = difference > 0;
  
  return (
    <div className="bg-amber-50 rounded-xl border border-amber-200 overflow-hidden">
      <div className="p-4 border-b border-amber-200">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="font-semibold text-amber-800">Zmiana zakresu</h3>
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        <p className="text-sm text-gray-700">{reason}</p>
        
        <div className="flex items-center justify-between py-3 bg-white rounded-lg px-4">
          <div>
            <span className="text-sm text-gray-500">Poprzednia kwota</span>
            <p className="font-medium text-gray-900">{originalAmount.toLocaleString()} zł</p>
          </div>
          <div className="text-right">
            <span className="text-sm text-gray-500">Nowa kwota</span>
            <p className="font-semibold text-gray-900">{newAmount.toLocaleString()} zł</p>
          </div>
        </div>
        
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
          isIncrease ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
        }`}>
          {isIncrease ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span className="text-sm font-medium">
            {isIncrease ? '+' : ''}{difference.toLocaleString()} zł
          </span>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onReject}
            className="flex-1 py-2.5 px-4 border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Odrzuć
          </button>
          <button
            onClick={onAccept}
            className="flex-1 py-2.5 px-4 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-colors"
          >
            Akceptuję
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FINAL SUMMARY CARD
// ============================================================================

interface FinalSummaryCardProps {
  variant: string;
  price: number;
  deliveryDate: string;
  participants: string[];
  deliverables: string[];
  assumptions: string[];
}

export function FinalSummaryCard({
  variant,
  price,
  deliveryDate,
  participants,
  deliverables,
  assumptions,
}: FinalSummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-purple-200 text-sm">Wariant {variant}</p>
            <p className="text-2xl font-bold">{price.toLocaleString()} zł</p>
          </div>
          <div className="text-right">
            <p className="text-purple-200 text-sm">Realizacja do</p>
            <p className="font-semibold">{deliveryDate}</p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Participants */}
        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-2">Uczestnicy</h4>
          <p className="text-gray-900">{participants.join(', ')}</p>
        </div>
        
        {/* Deliverables */}
        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-2">Co otrzymasz</h4>
          <div className="space-y-2">
            {deliverables.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-gray-700">{d}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Assumptions */}
        <div className="pt-4 border-t border-gray-100">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-gray-400 mt-0.5" />
            <p className="text-sm text-gray-500">
              <span className="font-medium">Założenia:</span> {assumptions.join(' / ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default {
  ConfidencePill,
  AssumptionsChips,
  CostDriverChip,
  RiskScannerBanner,
  QuestionStepper,
  ImpactHint,
  CostBreakdownDrawer,
  ScheduleOptionCard,
  HoldTimer,
  ChangeOrderNotice,
  FinalSummaryCard,
};
