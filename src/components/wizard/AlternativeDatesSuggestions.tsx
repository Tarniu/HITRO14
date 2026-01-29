/**
 * ALTERNATIVE DATES SUGGESTIONS
 * 
 * Suggests cheaper alternative dates to help clients save money
 * Features:
 * - Calendar view with cost indicators
 * - Highlights recommended dates (no surcharges)
 * - Shows savings amount
 * - One-click date selection
 */

import React, { useEffect, useState } from 'react';
import { 
  Calendar as CalendarIcon,
  TrendingDown,
  Check,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  SurchargeCalculationInput,
  DateWithCost,
  findAlternativeDates,
} from '../../utils/surchargeCalculator';
import { useI18n } from '../../contexts/I18nContext';
import { Skeleton } from '../ui/skeleton';

interface AlternativeDatesSuggestionsProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate: string;
  basePrice: number;
  currentCost: number;
  startTime?: string;
  endTime?: string;
  duration?: number;
  isRush?: boolean;
  leadTimeDays?: number;
  country?: string;
  onSelectDate: (date: string) => void;
}

export function AlternativeDatesSuggestions({
  isOpen,
  onClose,
  currentDate,
  basePrice,
  currentCost,
  startTime,
  endTime,
  duration,
  isRush,
  leadTimeDays,
  country = 'PL',
  onSelectDate,
}: AlternativeDatesSuggestionsProps) {
  const { t, locale } = useI18n();
  const [alternatives, setAlternatives] = useState<DateWithCost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadAlternatives();
    }
  }, [isOpen, currentDate, basePrice]);

  async function loadAlternatives() {
    setLoading(true);
    try {
      const input: SurchargeCalculationInput = {
        basePrice,
        date: currentDate,
        startTime,
        endTime,
        duration,
        isRush,
        leadTimeDays,
        country,
      };
      
      const dates = await findAlternativeDates(input, 14); // ±14 days
      setAlternatives(dates);
    } catch (error) {
      console.error('Failed to load alternatives:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectDate(date: string) {
    onSelectDate(date);
    onClose();
  }

  const cheaperDates = alternatives.filter(d => d.estimatedCost < currentCost);
  const bestSavings = cheaperDates.length > 0 
    ? currentCost - cheaperDates[0].estimatedCost 
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-green-600" />
            {locale === 'pl' ? 'Alternatywne daty – zaoszczędź!' : 'Alternative Dates - Save Money!'}
          </DialogTitle>
          <DialogDescription>
            {locale === 'pl' 
              ? 'Wybierz tańszą datę, aby zaoszczędzić na dopłatach za weekend, święta lub pilne zamówienie.'
              : 'Choose a cheaper date to save on surcharges for weekends, holidays, or rush orders.'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Current Selection */}
            <Card className="p-4 bg-gray-50 border-gray-300">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">
                    {locale === 'pl' ? 'Wybrana data:' : 'Selected date:'}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {new Date(currentDate).toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">
                    {locale === 'pl' ? 'Koszt:' : 'Cost:'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${currentCost.toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>

            {/* Best Savings Highlight */}
            {bestSavings > 0 && (
              <Card className="p-4 bg-green-50 border-2 border-green-300">
                <div className="flex items-center gap-3">
                  <TrendingDown className="h-6 w-6 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900">
                      {locale === 'pl' 
                        ? `Możesz zaoszczędzić do $${bestSavings.toLocaleString()}!`
                        : `You can save up to $${bestSavings.toLocaleString()}!`}
                    </p>
                    <p className="text-sm text-green-700">
                      {locale === 'pl' 
                        ? 'Wybierz jedną z poniższych dat bez dopłat'
                        : 'Choose one of the dates below with no surcharges'}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* Alternative Dates List */}
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 mb-3">
                {locale === 'pl' ? 'Dostępne alternatywy:' : 'Available alternatives:'}
              </h3>
              
              {alternatives.length === 0 ? (
                <Card className="p-8 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">
                    {locale === 'pl' 
                      ? 'Brak dostępnych alternatywnych dat w tym okresie.'
                      : 'No alternative dates available in this period.'}
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {alternatives.map((alt) => (
                    <DateCard
                      key={alt.date}
                      date={alt}
                      currentCost={currentCost}
                      locale={locale}
                      onSelect={() => handleSelectDate(alt.date)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// DATE CARD COMPONENT
// ============================================================================

interface DateCardProps {
  date: DateWithCost;
  currentCost: number;
  locale: string;
  onSelect: () => void;
}

function DateCard({ date, currentCost, locale, onSelect }: DateCardProps) {
  const savings = currentCost - date.estimatedCost;
  const isCheaper = savings > 0;
  const isRecommended = date.recommended;

  return (
    <Card 
      className={`p-4 cursor-pointer transition-all hover:shadow-md ${
        isRecommended 
          ? 'border-2 border-green-400 bg-green-50' 
          : isCheaper 
          ? 'border-2 border-blue-300 bg-blue-50'
          : 'border-gray-200'
      }`}
      onClick={onSelect}
    >
      <div className="space-y-3">
        {/* Date Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CalendarIcon className={`h-4 w-4 ${
                isRecommended ? 'text-green-600' : 
                isCheaper ? 'text-blue-600' : 
                'text-gray-600'
              }`} />
              <span className="text-sm font-medium text-gray-900">
                {date.dayOfWeek}
              </span>
            </div>
            <p className="font-semibold text-gray-900">
              {new Date(date.date).toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          
          {isRecommended && (
            <Badge className="bg-green-600 text-white">
              <Check className="h-3 w-3 mr-1" />
              {locale === 'pl' ? 'Polecane' : 'Recommended'}
            </Badge>
          )}
        </div>

        {/* Indicators */}
        <div className="flex gap-2 flex-wrap">
          {date.isWeekend && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
              📅 {locale === 'pl' ? 'Weekend' : 'Weekend'}
            </Badge>
          )}
          {date.isHoliday && (
            <Badge variant="secondary" className="bg-red-100 text-red-800 text-xs">
              🔴 {date.holidayName}
            </Badge>
          )}
          {date.surchargePercentage === 0 && (
            <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
              ✓ {locale === 'pl' ? 'Bez dopłat' : 'No surcharges'}
            </Badge>
          )}
        </div>

        {/* Cost & Savings */}
        <div className="flex items-end justify-between pt-2 border-t">
          <div>
            <p className="text-xs text-gray-600">
              {locale === 'pl' ? 'Koszt:' : 'Cost:'}
            </p>
            <p className="text-lg font-bold text-gray-900">
              ${date.estimatedCost.toLocaleString()}
            </p>
            {date.surchargePercentage > 0 && (
              <p className="text-xs text-orange-600">
                +{date.surchargePercentage}% {locale === 'pl' ? 'dopłaty' : 'surcharge'}
              </p>
            )}
          </div>
          
          {isCheaper ? (
            <div className="text-right">
              <Badge className="bg-green-600 text-white">
                <TrendingDown className="h-3 w-3 mr-1" />
                -{savings.toLocaleString()} $
              </Badge>
            </div>
          ) : savings < 0 ? (
            <div className="text-right">
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                +${Math.abs(savings).toLocaleString()}
              </Badge>
            </div>
          ) : (
            <div className="text-right">
              <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                {locale === 'pl' ? 'Taka sama' : 'Same price'}
              </Badge>
            </div>
          )}
        </div>

        {/* Action */}
        <Button 
          variant={isRecommended ? "default" : "outline"} 
          size="sm" 
          className="w-full"
        >
          {locale === 'pl' ? 'Wybierz tę datę' : 'Select this date'}
        </Button>
      </div>
    </Card>
  );
}
