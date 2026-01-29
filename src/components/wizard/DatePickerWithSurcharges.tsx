/**
 * DATE PICKER WITH SURCHARGES
 * 
 * Enhanced date picker that shows surcharge indicators
 * Features:
 * - Visual indicators for holidays (🔴)
 * - Visual indicators for weekends (📅)
 * - Cost preview on hover
 * - Click to see full breakdown
 * - Integration with Rate Rules and Holiday Calendar
 */

import React, { useState, useEffect } from 'react';
import { Calendar } from '../ui/calendar';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover';
import { CalendarIcon, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import { useI18n } from '../../contexts/I18nContext';
import { 
  hasAnySurcharges,
  getSurchargeSeverityColor,
  calculateWithSurcharges,
  SurchargeCalculationInput,
} from '../../utils/surchargeCalculator';
import { isHoliday } from '../../services/holidayService';

interface DatePickerWithSurchargesProps {
  selectedDate: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
  basePrice: number;
  isRush?: boolean;
  country?: string;
  disabled?: boolean;
}

export function DatePickerWithSurcharges({
  selectedDate,
  onDateChange,
  basePrice,
  isRush,
  country = 'PL',
  disabled,
}: DatePickerWithSurchargesProps) {
  const { locale } = useI18n();
  const [datesWithSurcharges, setDatesWithSurcharges] = useState<Set<string>>(new Set());
  const [holidays, setHolidays] = useState<Map<string, string>>(new Map());

  // Load surcharge indicators for visible month
  useEffect(() => {
    loadMonthSurcharges(selectedDate || new Date());
  }, [selectedDate, basePrice, isRush]);

  async function loadMonthSurcharges(date: Date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const surchargesSet = new Set<string>();
    const holidaysMap = new Map<string, string>();
    
    // Check each day of the month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const checkDate = new Date(year, month, day);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      // Check for surcharges
      const hasSurcharge = await hasAnySurcharges(dateStr, isRush, country);
      if (hasSurcharge) {
        surchargesSet.add(dateStr);
      }
      
      // Check for holidays
      const holidayCheck = await isHoliday(dateStr, country);
      if (holidayCheck.isHoliday && holidayCheck.holiday) {
        holidaysMap.set(dateStr, holidayCheck.holiday.name);
      }
    }
    
    setDatesWithSurcharges(surchargesSet);
    setHolidays(holidaysMap);
  }

  function getDayContent(date: Date) {
    const dateStr = date.toISOString().split('T')[0];
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const hasHoliday = holidays.has(dateStr);
    const hasSurcharge = datesWithSurcharges.has(dateStr);
    
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <span className={hasSurcharge ? 'font-bold' : ''}>
          {date.getDate()}
        </span>
        
        {/* Indicators */}
        <div className="absolute -bottom-1 left-0 right-0 flex justify-center gap-0.5">
          {hasHoliday && (
            <span className="text-[8px]" title={holidays.get(dateStr)}>
              🔴
            </span>
          )}
          {isWeekend && !hasHoliday && (
            <span className="text-[8px]" title="Weekend">
              📅
            </span>
          )}
        </div>
      </div>
    );
  }

  const selectedDateStr = selectedDate?.toISOString().split('T')[0] || '';
  const hasSelectedSurcharge = datesWithSurcharges.has(selectedDateStr);

  return (
    <div className="space-y-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`w-full justify-start text-left font-normal ${
              !selectedDate && 'text-muted-foreground'
            }`}
            disabled={disabled}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selectedDate ? (
              <span className="flex items-center gap-2">
                {format(selectedDate, 'PPP', { 
                  locale: locale === 'pl' ? pl : enUS 
                })}
                {hasSelectedSurcharge && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Dopłaty
                  </Badge>
                )}
              </span>
            ) : (
              <span>Wybierz datę</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={onDateChange}
            disabled={(date) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return date < today;
            }}
            initialFocus
            components={{
              Day: ({ date, ...props }) => (
                <div {...props as any}>
                  {getDayContent(date)}
                </div>
              ),
            }}
          />
          
          {/* Legend */}
          <div className="p-3 border-t bg-gray-50 space-y-2">
            <p className="text-xs font-medium text-gray-700">Legenda:</p>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1">
                <span>🔴</span>
                <span className="text-gray-600">Święto (+100%)</span>
              </div>
              <div className="flex items-center gap-1">
                <span>📅</span>
                <span className="text-gray-600">Weekend (+50%)</span>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Selected Date Info */}
      {selectedDate && hasSelectedSurcharge && (
        <Card className="p-3 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900">
                {locale === 'pl' 
                  ? 'Ta data ma dodatkowe dopłaty'
                  : 'This date has additional surcharges'}
              </p>
              <p className="text-xs text-amber-700 mt-1">
                {holidays.has(selectedDateStr) && (
                  <span>🔴 {holidays.get(selectedDateStr)}</span>
                )}
                {selectedDate.getDay() === 0 || selectedDate.getDay() === 6 ? (
                  <span className={holidays.has(selectedDateStr) ? 'ml-2' : ''}>
                    📅 Weekend
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
