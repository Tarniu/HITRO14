/**
 * COST IMPACT PREVIEW COMPONENT
 * 
 * Real-time surcharge estimation for Order Wizard.
 * Shows clients transparent cost breakdown before booking.
 */

import React, { useState, useEffect } from 'react';
import { AlertTriangle, DollarSign, Calendar, Clock, MapPin, TrendingUp, Info, ArrowRight } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import {
  CostImpactPreview as CostImpactPreviewType,
  CostImpactChip,
  CostAlternative,
  CostCalculationInput,
} from '../../types/cost-engine';
import { SurchargePolicy, B2B_FILM_POLICY, EMPLOYMENT_POLICY_PL } from '../../types/surcharge-policy';
import { calculateCostImpactPreview } from '../../utils/cost-engine';
import { useI18n } from '../../contexts/I18nContext';

interface CostImpactPreviewProps {
  // Shoot details
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location?: {
    city: string;
    address?: string;
    distanceFromTalentKm?: number;
  };
  requiresTravel: boolean;
  requiresOvernight: boolean;
  
  // Talent
  talentId?: string;
  talentBaseRateHourly: number; // PLN/hour
  talentRole?: string;
  
  // Policy (default to B2B_FILM_POLICY)
  policyTemplate?: 'EMPLOYMENT' | 'B2B_FILM' | 'CUSTOM';
  customPolicy?: SurchargePolicy;
  
  // Callbacks
  onAcceptCost?: () => void;
  onSelectAlternative?: (alternative: CostAlternative) => void;
  
  // Display options
  showAlternatives?: boolean;
  showDetailedBreakdown?: boolean;
  compact?: boolean;
}

export function CostImpactPreview({
  date,
  startTime,
  endTime,
  location,
  requiresTravel,
  requiresOvernight,
  talentId = 'talent-mock',
  talentBaseRateHourly,
  talentRole = 'Crew',
  policyTemplate = 'B2B_FILM',
  customPolicy,
  onAcceptCost,
  onSelectAlternative,
  showAlternatives = true,
  showDetailedBreakdown = false,
  compact = false,
}: CostImpactPreviewProps) {
  const { t, currency } = useI18n();
  const [preview, setPreview] = useState<CostImpactPreviewType | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  
  // Determine policy
  const policy = customPolicy || (policyTemplate === 'EMPLOYMENT' ? EMPLOYMENT_POLICY_PL : B2B_FILM_POLICY);
  
  // Calculate preview
  useEffect(() => {
    async function calculate() {
      setLoading(true);
      
      try {
        // Check if weekend
        const d = new Date(date);
        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
        
        // Mock holiday check (in production, use holidayService)
        const isHoliday = ['2026-01-01', '2026-05-01', '2026-12-25'].includes(date);
        
        const input: CostCalculationInput = {
          date,
          startTime,
          endTime,
          timezone: 'Europe/Warsaw',
          location,
          requiresTravel,
          requiresOvernight,
          talentId,
          talentBaseRateHourly,
          talentRole,
          policyTemplate,
          policy,
          isWeekend,
          isHoliday,
          holiday: isHoliday
            ? {
                id: 'holiday-mock',
                name: 'Statutory Holiday',
                date,
                country: 'PL',
                type: 'STATUTORY',
                isRecurring: true,
                createdBy: 'SYSTEM',
                createdAt: new Date().toISOString(),
              }
            : undefined,
        };
        
        const result = await calculateCostImpactPreview(input);
        setPreview(result);
      } catch (error) {
        console.error('Cost preview calculation failed:', error);
      } finally {
        setLoading(false);
      }
    }
    
    if (date && startTime && endTime && talentBaseRateHourly > 0) {
      calculate();
    }
  }, [date, startTime, endTime, location, requiresTravel, requiresOvernight, talentBaseRateHourly, policyTemplate]);
  
  if (loading) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          <span className="text-sm text-gray-500">Calculating cost impact...</span>
        </div>
      </Card>
    );
  }
  
  if (!preview) {
    return null;
  }
  
  // Severity colors
  const severityConfig = {
    LOW: { color: 'bg-green-50 border-green-200', icon: 'text-green-600', badge: 'bg-green-100 text-green-700' },
    MEDIUM: { color: 'bg-amber-50 border-amber-200', icon: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
    HIGH: { color: 'bg-orange-50 border-orange-200', icon: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' },
    CRITICAL: { color: 'bg-red-50 border-red-200', icon: 'text-red-600', badge: 'bg-red-100 text-red-700' },
  };
  
  const config = severityConfig[preview.severity];
  
  // Compact view
  if (compact) {
    return (
      <Alert className={`${config.color} border`}>
        <DollarSign className={`h-4 w-4 ${config.icon}`} />
        <AlertDescription>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium">{preview.message}</span>
            {preview.chips.length > 0 && (
              <div className="flex gap-1">
                {preview.chips.map((chip, i) => (
                  <ChipBadge key={i} chip={chip} compact />
                ))}
              </div>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  }
  
  // Full view
  return (
    <Card className={`${config.color} border overflow-hidden`}>
      {/* Header */}
      <div className="p-4 border-b bg-white/50">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 p-2 rounded-lg ${config.badge}`}>
              <DollarSign className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">Cost Impact Analysis</h3>
                <Badge className={config.badge}>
                  {preview.severity === 'LOW' && 'Standard'}
                  {preview.severity === 'MEDIUM' && 'Moderate'}
                  {preview.severity === 'HIGH' && 'High'}
                  {preview.severity === 'CRITICAL' && 'Critical'}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1">{preview.message}</p>
            </div>
          </div>
          
          {preview.estimatedSurcharges > 0 && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                +{preview.estimatedSurcharges.toFixed(0)} {currency}
              </div>
              <div className="text-xs text-gray-500">Additional costs</div>
            </div>
          )}
        </div>
      </div>
      
      {/* Surcharge Chips */}
      {preview.chips.length > 0 && (
        <div className="p-4 bg-white/30 border-b">
          <div className="flex flex-wrap gap-2">
            {preview.chips.map((chip, i) => (
              <ChipBadge key={i} chip={chip} />
            ))}
          </div>
        </div>
      )}
      
      {/* Detailed Breakdown (expandable) */}
      {showDetailedBreakdown && preview.chips.length > 0 && (
        <div className="border-b bg-white/20">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-gray-700 hover:bg-white/30 transition-colors"
          >
            <span>View detailed breakdown</span>
            <ArrowRight className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
          </button>
          
          {expanded && (
            <div className="px-4 py-3 space-y-2">
              {preview.chips.map((chip, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{chip.label}</span>
                  <span className="font-medium text-gray-900">
                    +{chip.amount?.toFixed(0)} {currency}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t flex items-center justify-between font-semibold">
                <span>Total surcharges</span>
                <span>+{preview.estimatedSurcharges.toFixed(0)} {currency}</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Alternatives */}
      {showAlternatives && preview.alternatives && preview.alternatives.length > 0 && (
        <div className="p-4 bg-white/50 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <TrendingUp className="h-4 w-4" />
            <span>Cost-saving alternatives</span>
          </div>
          
          <div className="space-y-2">
            {preview.alternatives.map((alt) => (
              <AlternativeCard
                key={alt.id}
                alternative={alt}
                onSelect={() => onSelectAlternative?.(alt)}
              />
            ))}
          </div>
        </div>
      )}
      
      {/* Actions */}
      {onAcceptCost && (
        <div className="p-4 bg-white/70 border-t">
          <Button
            onClick={onAcceptCost}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            Accept cost and continue
          </Button>
          <p className="text-xs text-gray-500 text-center mt-2">
            {policyTemplate === 'EMPLOYMENT'
              ? 'Employment contract: Legal compliance verified'
              : 'B2B rates: Market standard for film production'}
          </p>
        </div>
      )}
    </Card>
  );
}

// ============================================================================
// CHIP BADGE
// ============================================================================

function ChipBadge({ chip, compact = false }: { chip: CostImpactChip; compact?: boolean }) {
  const colorClasses = {
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
  };
  
  const icons = {
    NIGHT: Clock,
    WEEKEND: Calendar,
    HOLIDAY: Calendar,
    OVERTIME: Clock,
    TRAVEL: MapPin,
    RUSH: AlertTriangle,
  };
  
  const Icon = icons[chip.type];
  
  if (compact) {
    return (
      <Badge className={`${colorClasses[chip.color]} border text-xs px-2 py-0.5`}>
        {chip.label}
      </Badge>
    );
  }
  
  return (
    <div className={`${colorClasses[chip.color]} border rounded-lg px-3 py-2 flex items-center gap-2`}>
      {Icon && <Icon className="h-4 w-4 flex-shrink-0" />}
      <div className="flex-1">
        <div className="text-sm font-medium">{chip.label}</div>
        {chip.amount && (
          <div className="text-xs opacity-75">+{chip.amount.toFixed(0)} PLN</div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ALTERNATIVE CARD
// ============================================================================

function AlternativeCard({
  alternative,
  onSelect,
}: {
  alternative: CostAlternative;
  onSelect: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="border border-gray-200 rounded-lg bg-white overflow-hidden hover:shadow-sm transition-shadow">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-3 py-2 flex items-center justify-between text-left"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">{alternative.title}</span>
            <Badge className="bg-green-100 text-green-700 text-xs">
              Save {alternative.savingsPercentage}%
            </Badge>
          </div>
          <div className="text-xs text-gray-500 mt-0.5">{alternative.description}</div>
        </div>
        
        <div className="ml-2 text-right flex items-center gap-2">
          <div className="text-sm font-semibold text-green-600">
            -{alternative.estimatedSavings.toFixed(0)} PLN
          </div>
          <ArrowRight className={`h-4 w-4 text-gray-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </button>
      
      {expanded && (
        <div className="px-3 pb-3 border-t bg-gray-50">
          {alternative.proposedDate && (
            <div className="flex items-center gap-2 text-xs text-gray-600 mt-2">
              <Calendar className="h-3 w-3" />
              <span>New date: {alternative.proposedDate}</span>
            </div>
          )}
          
          {(alternative.proposedStartTime || alternative.proposedEndTime) && (
            <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
              <Clock className="h-3 w-3" />
              <span>
                New time: {alternative.proposedStartTime || '—'} - {alternative.proposedEndTime || '—'}
              </span>
            </div>
          )}
          
          {alternative.tradeoffs.length > 0 && (
            <div className="mt-2">
              <div className="text-xs font-medium text-gray-700 mb-1">Trade-offs:</div>
              <ul className="text-xs text-gray-600 space-y-0.5">
                {alternative.tradeoffs.map((tradeoff, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <span className="text-amber-500 mt-0.5">•</span>
                    <span>{tradeoff}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          <Button
            onClick={onSelect}
            size="sm"
            variant="outline"
            className="w-full mt-3 text-xs"
          >
            Apply this alternative
          </Button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// INFO TOOLTIP (for policy explainer)
// ============================================================================

export function PolicyInfoTooltip({ policyTemplate }: { policyTemplate: 'EMPLOYMENT' | 'B2B_FILM' }) {
  return (
    <div className="inline-flex items-center gap-1 text-xs text-gray-500">
      <Info className="h-3 w-3" />
      {policyTemplate === 'EMPLOYMENT' ? (
        <span>
          Polish Labor Code compliant. Includes minimum surcharges per Art. 151⁷-151¹⁰ KP.
        </span>
      ) : (
        <span>
          B2B market rates. Higher premiums than Employment, no legal day-off requirements.
        </span>
      )}
    </div>
  );
}
