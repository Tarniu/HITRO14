/**
 * RATE SURCHARGE PREVIEW
 * 
 * Shows applicable surcharges for selected date/time in Order Wizard
 * Features:
 * - Real-time cost calculation
 * - Breakdown of all surcharges
 * - Warnings for high costs
 * - Suggestions for savings
 */

import React, { useEffect, useState } from 'react';
import { 
  AlertTriangle, 
  Info, 
  TrendingUp, 
  Calendar,
  Moon,
  Zap,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/collapsible';
import {
  SurchargeCalculationInput,
  SurchargeCalculationResult,
  SurchargeBreakdownItem,
  calculateWithSurcharges,
  getSurchargeSeverityColor,
  getSurchargeSeverityLabel,
} from '../../utils/surchargeCalculator';
import { useI18n } from '../../contexts/I18nContext';
import { Skeleton } from '../ui/skeleton';

interface RateSurchargePreviewProps {
  basePrice: number;
  selectedDate: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  isRush?: boolean;
  leadTimeDays?: number;
  country?: string;
  onViewAlternatives?: () => void;
}

export function RateSurchargePreview({
  basePrice,
  selectedDate,
  startTime,
  endTime,
  duration,
  isRush,
  leadTimeDays,
  country = 'PL',
  onViewAlternatives,
}: RateSurchargePreviewProps) {
  const { t, locale } = useI18n();
  const [result, setResult] = useState<SurchargeCalculationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    calculateCost();
  }, [basePrice, selectedDate, startTime, endTime, isRush, leadTimeDays]);

  async function calculateCost() {
    setLoading(true);
    try {
      const input: SurchargeCalculationInput = {
        basePrice,
        date: selectedDate,
        startTime,
        endTime,
        duration,
        isRush,
        leadTimeDays,
        country,
      };
      
      const calcResult = await calculateWithSurcharges(input);
      setResult(calcResult);
      
      // Auto-expand if there are surcharges
      if (calcResult.totalSurcharges > 0) {
        setIsExpanded(true);
      }
    } catch (error) {
      console.error('Failed to calculate surcharges:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-4">
        <div className="space-y-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </Card>
    );
  }

  if (!result) {
    return null;
  }

  const hasSurcharges = result.totalSurcharges > 0;
  const severityColor = getSurchargeSeverityColor(result.totalPercentage);
  const severityLabel = getSurchargeSeverityLabel(result.totalPercentage);

  return (
    <div className="space-y-3">
      {/* Main Summary Card */}
      <Card className={`p-4 ${hasSurcharges ? 'border-2' : ''} ${
        severityColor === 'red' ? 'border-red-300 bg-red-50' :
        severityColor === 'orange' ? 'border-orange-300 bg-orange-50' :
        severityColor === 'yellow' ? 'border-yellow-300 bg-yellow-50' :
        'border-green-300 bg-green-50'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className={`h-5 w-5 ${
                severityColor === 'red' ? 'text-red-600' :
                severityColor === 'orange' ? 'text-orange-600' :
                severityColor === 'yellow' ? 'text-yellow-600' :
                'text-green-600'
              }`} />
              <h3 className="font-semibold text-gray-900">
                {locale === 'pl' ? 'Podsumowanie kosztów' : 'Cost Summary'}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? severityLabel.pl : severityLabel.en}
            </p>
          </div>
          
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              ${result.finalPrice.toLocaleString()}
            </p>
            {hasSurcharges && (
              <Badge variant={
                severityColor === 'red' ? 'destructive' :
                severityColor === 'orange' ? 'default' :
                'secondary'
              }>
                +{result.totalPercentage}%
              </Badge>
            )}
          </div>
        </div>

        {/* Base Price Display */}
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">
            {locale === 'pl' ? 'Cena bazowa:' : 'Base price:'}
          </span>
          <span className="font-medium text-gray-900">
            ${result.basePrice.toLocaleString()}
          </span>
        </div>

        {hasSurcharges && (
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-gray-600">
              {locale === 'pl' ? 'Dopłaty:' : 'Surcharges:'}
            </span>
            <span className={`font-medium ${
              severityColor === 'red' ? 'text-red-600' :
              severityColor === 'orange' ? 'text-orange-600' :
              'text-yellow-600'
            }`}>
              +${result.totalSurcharges.toLocaleString()}
            </span>
          </div>
        )}

        {/* Expand/Collapse Details */}
        {hasSurcharges && (
          <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full">
                {isExpanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-2" />
                    {locale === 'pl' ? 'Ukryj szczegóły' : 'Hide details'}
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-2" />
                    {locale === 'pl' ? 'Pokaż szczegóły' : 'Show details'}
                  </>
                )}
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="mt-3 space-y-2">
              {result.breakdown
                .filter(item => item.type !== 'base' && item.type !== 'total')
                .map((item) => (
                  <BreakdownItem key={item.id} item={item} locale={locale} />
                ))}
            </CollapsibleContent>
          </Collapsible>
        )}
      </Card>

      {/* Warnings */}
      {result.warnings.length > 0 && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              {result.warnings.map((warning, idx) => (
                <p key={idx} className="text-sm text-amber-800">
                  {warning}
                </p>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Savings Opportunity */}
      {result.savingsOpportunity && onViewAlternatives && (
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-900 mb-2">
                {locale === 'pl' 
                  ? result.savingsOpportunity.message 
                  : result.savingsOpportunity.messageEn}
              </p>
              <Button 
                size="sm" 
                variant="outline" 
                className="border-green-600 text-green-600 hover:bg-green-100"
                onClick={onViewAlternatives}
              >
                {locale === 'pl' ? 'Zobacz alternatywne daty' : 'View alternative dates'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Info Tooltip */}
      {!hasSurcharges && (
        <Card className="p-3 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <p className="text-sm text-blue-800">
              {locale === 'pl' 
                ? 'Świetnie! Ta data nie ma dodatkowych dopłat.' 
                : 'Great! This date has no additional surcharges.'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}

// ============================================================================
// BREAKDOWN ITEM COMPONENT
// ============================================================================

interface BreakdownItemProps {
  item: SurchargeBreakdownItem;
  locale: string;
}

function BreakdownItem({ item, locale }: BreakdownItemProps) {
  const getIcon = () => {
    if (item.icon) return item.icon;
    
    switch (item.source) {
      case 'weekend': return '📅';
      case 'night': return '🌙';
      case 'rush': return '⚡';
      case 'holiday': return '🔴';
      case 'early_bird': return '🐦';
      default: return '⭐';
    }
  };

  const getBgColor = () => {
    switch (item.color) {
      case 'red': return 'bg-red-100 text-red-800';
      case 'orange': return 'bg-orange-100 text-orange-800';
      case 'yellow': return 'bg-yellow-100 text-yellow-800';
      case 'blue': return 'bg-blue-100 text-blue-800';
      case 'purple': return 'bg-purple-100 text-purple-800';
      case 'green': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex items-center justify-between p-2 bg-white rounded border">
      <div className="flex items-center gap-2">
        <span className="text-lg">{getIcon()}</span>
        <div>
          <p className="text-sm font-medium text-gray-900">
            {locale === 'pl' ? item.label : item.labelEn}
          </p>
          {item.percentage !== undefined && (
            <p className="text-xs text-gray-600">
              +{item.percentage}%
            </p>
          )}
        </div>
      </div>
      
      <Badge variant="secondary" className={getBgColor()}>
        +${item.amount.toLocaleString()}
      </Badge>
    </div>
  );
}
