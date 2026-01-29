/**
 * OUTCOME PLAN COMPONENTS
 * 
 * Atomowe komponenty dla Outcome Plan UI
 */

import React from 'react';
import {
  BusinessGoalType,
  KPIType,
  DistributionChannel,
  CTAType,
  TrackingItem,
  OutcomePlanStatus,
  OutcomePlanSignature
} from '../../types/core';
import {
  BUSINESS_GOAL_LABELS,
  KPI_LABELS,
  CHANNEL_LABELS,
  CTA_LABELS,
  TRACKING_ITEM_LABELS
} from '../../services/outcomePlanService';
import { useI18n } from '../../contexts/I18nContext';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Card } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Lock, 
  FileCheck,
  Info
} from 'lucide-react';

// ============================================================================
// OUTCOME HEADER STATUS
// ============================================================================

interface OutcomeHeaderStatusProps {
  status: OutcomePlanStatus;
  version?: number;
}

export function OutcomeHeaderStatus({ status, version }: OutcomeHeaderStatusProps) {
  const { lang } = useI18n();

  const statusConfig: Record<OutcomePlanStatus, { 
    label: string; 
    color: string; 
    icon: React.ElementType;
  }> = {
    MISSING: {
      label: lang === 'pl' ? 'Brak planu' : 'Missing',
      color: 'bg-gray-100 text-gray-700 border-gray-200',
      icon: XCircle
    },
    DRAFT: {
      label: lang === 'pl' ? 'Szkic' : 'Draft',
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Clock
    },
    PARTIAL: {
      label: lang === 'pl' ? 'Częściowy' : 'Partial',
      color: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: AlertCircle
    },
    NEEDS_REVIEW: {
      label: lang === 'pl' ? 'Do zatwierdzenia' : 'Needs review',
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: FileCheck
    },
    APPROVED: {
      label: lang === 'pl' ? 'Zatwierdzony' : 'Approved',
      color: 'bg-green-50 text-green-700 border-green-200',
      icon: CheckCircle2
    },
    OVERRIDDEN: {
      label: lang === 'pl' ? 'Override' : 'Overridden',
      color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      icon: AlertCircle
    },
    ARCHIVED: {
      label: lang === 'pl' ? 'Zarchiwizowany' : 'Archived',
      color: 'bg-gray-100 text-gray-600 border-gray-200',
      icon: Lock
    }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={`${config.color} border flex items-center gap-1.5`}>
        <Icon className="w-3.5 h-3.5" />
        {config.label}
      </Badge>
      {version && version > 1 && (
        <span className="text-xs text-gray-500">v{version}</span>
      )}
    </div>
  );
}

// ============================================================================
// BUSINESS GOAL SELECT
// ============================================================================

interface BusinessGoalSelectProps {
  value: BusinessGoalType | undefined;
  onChange: (value: BusinessGoalType) => void;
  customValue?: string;
  onCustomChange?: (value: string) => void;
}

export function BusinessGoalSelect({ 
  value, 
  onChange, 
  customValue, 
  onCustomChange 
}: BusinessGoalSelectProps) {
  const { lang } = useI18n();

  return (
    <div className="space-y-2">
      <Label>
        {lang === 'pl' ? 'Cel biznesowy' : 'Business goal'}
        <span className="text-red-500 ml-1">*</span>
      </Label>
      
      <Select value={value} onValueChange={(v) => onChange(v as BusinessGoalType)}>
        <SelectTrigger>
          <SelectValue placeholder={lang === 'pl' ? 'Wybierz cel...' : 'Select goal...'} />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(BUSINESS_GOAL_LABELS) as BusinessGoalType[]).map((goal) => (
            <SelectItem key={goal} value={goal}>
              <div>
                <div>{BUSINESS_GOAL_LABELS[goal][lang]}</div>
                <div className="text-xs text-gray-500">
                  {BUSINESS_GOAL_LABELS[goal].description[lang]}
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value === 'OTHER' && onCustomChange && (
        <input
          type="text"
          value={customValue || ''}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder={lang === 'pl' ? 'Opisz swój cel...' : 'Describe your goal...'}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      )}
    </div>
  );
}

// ============================================================================
// KPI SELECTOR
// ============================================================================

interface KPISelectorProps {
  primaryKPI: KPIType | undefined;
  secondaryKPIs: KPIType[];
  onPrimaryChange: (kpi: KPIType) => void;
  onSecondaryToggle: (kpi: KPIType) => void;
  maxSecondary?: number;
}

export function KPISelector({
  primaryKPI,
  secondaryKPIs,
  onPrimaryChange,
  onSecondaryToggle,
  maxSecondary = 4
}: KPISelectorProps) {
  const { lang } = useI18n();

  return (
    <div className="space-y-4">
      {/* Primary KPI */}
      <div className="space-y-2">
        <Label>
          {lang === 'pl' ? 'Główny KPI' : 'Primary KPI'}
          <span className="text-red-500 ml-1">*</span>
        </Label>
        <Select value={primaryKPI} onValueChange={(v) => onPrimaryChange(v as KPIType)}>
          <SelectTrigger>
            <SelectValue placeholder={lang === 'pl' ? 'Wybierz KPI...' : 'Select KPI...'} />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(KPI_LABELS) as KPIType[]).map((kpi) => (
              <SelectItem key={kpi} value={kpi}>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-2">
                        <span>{KPI_LABELS[kpi][lang]}</span>
                        <Info className="w-3 h-3 text-gray-400" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs max-w-xs">
                        {KPI_LABELS[kpi].description[lang]}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Secondary KPIs */}
      <div className="space-y-2">
        <Label className="text-sm text-gray-600">
          {lang === 'pl' ? 'Dodatkowe KPI' : 'Secondary KPIs'} 
          <span className="text-xs ml-1">({lang === 'pl' ? 'opcjonalne, max' : 'optional, max'} {maxSecondary})</span>
        </Label>
        
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(KPI_LABELS) as KPIType[])
            .filter(kpi => kpi !== primaryKPI)
            .map((kpi) => {
              const isSelected = secondaryKPIs.includes(kpi);
              const isDisabled = !isSelected && secondaryKPIs.length >= maxSecondary;

              return (
                <label
                  key={kpi}
                  className={`
                    flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-colors
                    ${isSelected ? 'bg-blue-50 border-blue-300' : 'border-gray-200 hover:border-gray-300'}
                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => !isDisabled && onSecondaryToggle(kpi)}
                    disabled={isDisabled}
                  />
                  <span className="text-sm">{KPI_LABELS[kpi][lang]}</span>
                </label>
              );
            })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CHANNEL SELECTOR
// ============================================================================

interface ChannelSelectorProps {
  channels: DistributionChannel[];
  onToggle: (channel: DistributionChannel) => void;
}

export function ChannelSelector({ channels, onToggle }: ChannelSelectorProps) {
  const { lang } = useI18n();

  return (
    <div className="space-y-2">
      <Label>
        {lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels'}
        <span className="text-red-500 ml-1">*</span>
      </Label>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {(Object.keys(CHANNEL_LABELS) as DistributionChannel[]).map((channel) => {
          const isSelected = channels.includes(channel);
          const { pl, en, icon } = CHANNEL_LABELS[channel];

          return (
            <button
              key={channel}
              type="button"
              onClick={() => onToggle(channel)}
              className={`
                flex items-center gap-2 px-3 py-2 border rounded-md transition-all
                ${isSelected 
                  ? 'bg-blue-50 border-blue-300 text-blue-700' 
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }
              `}
            >
              <span>{icon}</span>
              <span className="text-sm">{lang === 'pl' ? pl : en}</span>
              {isSelected && <CheckCircle2 className="w-4 h-4 ml-auto" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// CTA SELECTOR
// ============================================================================

interface CTASelectorProps {
  value: CTAType | undefined;
  onChange: (cta: CTAType) => void;
  customValue?: string;
  onCustomChange?: (value: string) => void;
}

export function CTASelector({ 
  value, 
  onChange, 
  customValue, 
  onCustomChange 
}: CTASelectorProps) {
  const { lang } = useI18n();

  return (
    <div className="space-y-2">
      <Label>
        {lang === 'pl' ? 'Główne CTA' : 'Primary CTA'}
        <span className="text-red-500 ml-1">*</span>
      </Label>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {(Object.keys(CTA_LABELS) as CTAType[]).map((cta) => {
          const isSelected = value === cta;
          const label = lang === 'pl' ? CTA_LABELS[cta].pl : CTA_LABELS[cta].en;

          return (
            <button
              key={cta}
              type="button"
              onClick={() => onChange(cta)}
              className={`
                px-3 py-2 border rounded-md transition-all text-sm
                ${isSelected 
                  ? 'bg-blue-50 border-blue-300 text-blue-700' 
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }
              `}
            >
              {label}
            </button>
          );
        })}
      </div>

      {value === 'CUSTOM' && onCustomChange && (
        <input
          type="text"
          value={customValue || ''}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder={lang === 'pl' ? 'Wpisz własne CTA...' : 'Enter custom CTA...'}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      )}
    </div>
  );
}

// ============================================================================
// TRACKING CHECKLIST
// ============================================================================

interface TrackingChecklistProps {
  items: TrackingItem[];
  onToggle: (index: number) => void;
  onNotesChange?: (index: number, notes: string) => void;
}

export function TrackingChecklist({ 
  items, 
  onToggle, 
  onNotesChange 
}: TrackingChecklistProps) {
  const { lang } = useI18n();

  return (
    <div className="space-y-2">
      <Label>
        {lang === 'pl' ? 'Tracking setup' : 'Tracking setup'}
        <span className="text-red-500 ml-1">*</span>
      </Label>
      
      <Card className="p-4">
        <div className="space-y-3">
          {items.map((item, index) => {
            const labelData = TRACKING_ITEM_LABELS[item.type];
            
            return (
              <div key={item.type} className="space-y-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => onToggle(index)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${item.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                        {labelData[lang]}
                      </span>
                      {item.required && (
                        <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
                          {lang === 'pl' ? 'Wymagane' : 'Required'}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {labelData.description[lang]}
                    </p>
                  </div>
                </label>

                {item.completed && onNotesChange && (
                  <input
                    type="text"
                    value={item.notes || ''}
                    onChange={(e) => onNotesChange(index, e.target.value)}
                    placeholder={lang === 'pl' ? 'Notatki (opcjonalnie)...' : 'Notes (optional)...'}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-md text-xs ml-9"
                  />
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// APPROVAL BAR
// ============================================================================

interface ApprovalBarProps {
  signatures: OutcomePlanSignature[];
  approvedAt?: string;
  onApprove?: () => void;
  canApprove: boolean;
  currentUserRole: 'CLIENT' | 'PM' | 'ADMIN';
}

export function ApprovalBar({
  signatures,
  approvedAt,
  onApprove,
  canApprove,
  currentUserRole
}: ApprovalBarProps) {
  const { lang } = useI18n();

  const hasClientSignature = signatures.some(s => s.userRole === 'CLIENT');
  const hasPMSignature = signatures.some(s => s.userRole === 'PM' || s.userRole === 'ADMIN');
  const isFullyApproved = hasClientSignature && hasPMSignature;

  return (
    <Card className={`p-4 ${isFullyApproved ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'} border`}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium">
            {lang === 'pl' ? 'Zatwierdzenia' : 'Approvals'}
          </h4>
          {isFullyApproved && (
            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
              <Lock className="w-3 h-3 mr-1" />
              {lang === 'pl' ? 'Zatwierdzony' : 'Approved'}
            </Badge>
          )}
        </div>

        {/* Signatures */}
        <div className="space-y-2">
          {signatures.map((sig, idx) => (
            <div key={idx} className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">{sig.userName}</span>
              <Badge variant="outline" className="text-xs">{sig.userRole}</Badge>
              <span className="text-xs text-gray-500">
                {new Date(sig.signedAt).toLocaleDateString(lang)}
              </span>
            </div>
          ))}
        </div>

        {/* Approve button */}
        {!isFullyApproved && canApprove && onApprove && (
          <div className="pt-2 border-t border-gray-200">
            <Button onClick={onApprove} className="w-full">
              {lang === 'pl' ? 'Zatwierdź plan' : 'Approve plan'}
            </Button>
            <p className="text-xs text-gray-600 mt-2 text-center">
              {lang === 'pl'
                ? 'Zatwierdzenie planu zablokuje go i pozwoli na start produkcji.'
                : 'Approving plan will lock it and allow production to start.'}
            </p>
          </div>
        )}

        {/* Waiting message */}
        {!isFullyApproved && !canApprove && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-600 text-center">
              {currentUserRole === 'CLIENT' && !hasClientSignature && (
                lang === 'pl' 
                  ? 'Czeka na twoje zatwierdzenie.'
                  : 'Waiting for your approval.'
              )}
              {currentUserRole === 'CLIENT' && hasClientSignature && (
                lang === 'pl'
                  ? 'Czeka na zatwierdzenie PM/Admin.'
                  : 'Waiting for PM/Admin approval.'
              )}
              {(currentUserRole === 'PM' || currentUserRole === 'ADMIN') && !hasPMSignature && (
                lang === 'pl'
                  ? 'Czeka na zatwierdzenie klienta.'
                  : 'Waiting for client approval.'
              )}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
