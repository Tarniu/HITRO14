import { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sun, Sunset, Moon, PlayCircle, Video, Package, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, AlertCircle, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';
import { 
  formatDateToLocal, 
  getTodayLocal, 
  getDaysInMonth, 
  getFirstDayOfMonth, 
  formatMonthYear,
  getDayName,
  getMonthName,
  getDayNumber,
  isDateBefore,
  isDateAfter,
  addDays,
  addMonths
} from '../../utils/dateUtils';
import { getHolidays } from '../../services/holidayService';
import { Holiday } from '../../types/holidays';
import { CostImpactPreview } from './CostImpactPreview';
import { calculateCostImpactPreview } from '../../utils/cost-engine';
import type { ScheduleDay } from '../../types/cost-engine';

// ============================================
// HOLIDAY & WEEKEND DETECTION
// ============================================

const isWeekend = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday
  return day === 0 || day === 6;
};

const isNightShoot = (startTime: string, endTime: string): boolean => {
  const start = parseInt(startTime.split(':')[0]);
  const end = parseInt(endTime.split(':')[0]);
  // Night: 22:00-06:00
  return start >= 22 || start < 6 || end >= 22 || end <= 6;
};

type DateType = 'projectStart' | 'shootDay' | 'deliveryDeadline';

type DateTimeSelectionProps = {
  selectedDateType: DateType | null;
  selectedDate: string | null;
  selectedTimeSlot: ('morning' | 'afternoon' | 'evening') | null;
  onSelectDateType: (type: DateType) => void;
  onSelectDate: (date: string) => void;
  onSelectTimeSlot: (slot: 'morning' | 'afternoon' | 'evening') => void;
  // New props for advanced time selection
  exactStartTime?: string; // HH:MM format
  exactEndTime?: string; // HH:MM format
  onSetExactTime?: (startTime: string, endTime?: string) => void;
  // NEW: Package to calculate duration
  selectedPackage?: any; // Package type with duration field
  // NEW: Min/max date constraints based on date type
  projectStartDate?: string | null;
  shootDayDate?: string | null;
};

export function DateTimeSelection({ 
  selectedDateType,
  selectedDate, 
  selectedTimeSlot, 
  onSelectDateType,
  onSelectDate, 
  onSelectTimeSlot,
  exactStartTime,
  exactEndTime,
  onSetExactTime,
  selectedPackage,
  projectStartDate,
  shootDayDate
}: DateTimeSelectionProps) {
  // ============================================
  // STATE: Calendar navigation
  // ============================================
  const today = useMemo(() => getTodayLocal(), []);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  
  const [showAdvancedTime, setShowAdvancedTime] = useState(false);
  const [tempStartTime, setTempStartTime] = useState(exactStartTime || '09:00');
  const [tempEndTime, setTempEndTime] = useState(exactEndTime || '17:00');

  // NEW: Load holidays from database
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidaysLoading, setHolidaysLoading] = useState(false);

  useEffect(() => {
    // Load holidays for current year + next year
    const loadHolidays = async () => {
      setHolidaysLoading(true);
      try {
        const currentYear = new Date().getFullYear();
        const nextYear = currentYear + 1;
        
        // Load both years in parallel
        const [currentYearHolidays, nextYearHolidays] = await Promise.all([
          getHolidays('PL', { year: currentYear }),
          getHolidays('PL', { year: nextYear }),
        ]);
        
        setHolidays([...currentYearHolidays, ...nextYearHolidays]);
      } catch (error) {
        console.error('[DateTimeSelection] Error loading holidays:', error);
        // Fallback to empty array - component will still work
        setHolidays([]);
      } finally {
        setHolidaysLoading(false);
      }
    };

    loadHolidays();
  }, []);

  // Helper: Check if date is holiday (using loaded holidays)
  const checkIsHoliday = (dateStr: string): boolean => {
    return holidays.some(h => h.date === dateStr);
  };

  // ============================================
  // DATE RANGE: min/max dates (6 months rolling window)
  // ============================================
  const minDate = useMemo(() => {
    // Minimum date logic based on date type
    if (selectedDateType === 'shootDay' && projectStartDate) {
      // Shoot day cannot be before project start
      return projectStartDate;
    }
    if (selectedDateType === 'deliveryDeadline') {
      // Deadline cannot be before shoot day or project start
      if (shootDayDate) return shootDayDate;
      if (projectStartDate) return projectStartDate;
    }
    // Default: tomorrow (today + 1 day)
    return addDays(today, 1);
  }, [today, selectedDateType, projectStartDate, shootDayDate]);

  const maxDate = useMemo(() => {
    // Maximum date: 6 months from today
    return addMonths(today, 6);
  }, [today]);

  // ============================================
  // CALENDAR LOGIC
  // ============================================
  const daysInCurrentMonth = useMemo(() => {
    return getDaysInMonth(currentMonth.year, currentMonth.month);
  }, [currentMonth]);

  const firstDayOfWeek = useMemo(() => {
    return getFirstDayOfMonth(currentMonth.year, currentMonth.month);
  }, [currentMonth]);

  // Empty cells before first day of month (for calendar grid alignment)
  const emptyDaysBefore = Array(firstDayOfWeek).fill(null);

  // Navigate to previous month
  const handlePreviousMonth = () => {
    setCurrentMonth(prev => {
      const newMonth = prev.month === 0 ? 11 : prev.month - 1;
      const newYear = prev.month === 0 ? prev.year - 1 : prev.year;
      return { year: newYear, month: newMonth };
    });
  };

  // Navigate to next month
  const handleNextMonth = () => {
    setCurrentMonth(prev => {
      const newMonth = prev.month === 11 ? 0 : prev.month + 1;
      const newYear = prev.month === 11 ? prev.year + 1 : prev.year;
      return { year: newYear, month: newMonth };
    });
  };

  // Check if a date is selectable (within min/max range)
  const isDateSelectable = (dateStr: string): boolean => {
    return !isDateBefore(dateStr, minDate) && !isDateAfter(dateStr, maxDate);
  };

  // Check if a date is in the past
  const isDateInPast = (dateStr: string): boolean => {
    return isDateBefore(dateStr, today);
  };

  // Check if navigation should be disabled
  const canGoPreviousMonth = useMemo(() => {
    // Can go back if there are selectable dates in previous month
    const prevMonth = currentMonth.month === 0 ? 11 : currentMonth.month - 1;
    const prevYear = currentMonth.month === 0 ? currentMonth.year - 1 : currentMonth.year;
    const firstDayOfPrevMonth = formatDateToLocal(new Date(prevYear, prevMonth, 1, 12));
    return !isDateBefore(firstDayOfPrevMonth, minDate);
  }, [currentMonth, minDate]);

  const canGoNextMonth = useMemo(() => {
    // Can go forward if there are selectable dates in next month
    const nextMonth = currentMonth.month === 11 ? 0 : currentMonth.month + 1;
    const nextYear = currentMonth.month === 11 ? currentMonth.year + 1 : currentMonth.year;
    const firstDayOfNextMonth = formatDateToLocal(new Date(nextYear, nextMonth, 1, 12));
    return !isDateAfter(firstDayOfNextMonth, maxDate);
  }, [currentMonth, maxDate]);

  // ============================================
  // TIME LOGIC
  // ============================================
  const calculateEndTime = (startTime: string, durationHours: number): string => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationHours * 60;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  const formatTime12h = (time24: string): string => {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const packageDuration = selectedPackage?.duration || 4;

  const timeSlots = [
    {
      id: 'morning' as const,
      label: 'Morning',
      startTime: '09:00',
      icon: Sun,
      color: 'text-yellow-600 bg-yellow-50'
    },
    {
      id: 'afternoon' as const,
      label: 'Afternoon',
      startTime: '13:00',
      icon: Sunset,
      color: 'text-orange-600 bg-orange-50'
    },
    {
      id: 'evening' as const,
      label: 'Evening',
      startTime: '18:00',
      icon: Moon,
      color: 'text-indigo-600 bg-indigo-50'
    }
  ];

  const dateTypes = [
    {
      id: 'projectStart' as DateType,
      label: 'Start projektu',
      description: 'Kiedy chcesz rozpocząć przygotowania (preprodukcja)',
      icon: PlayCircle,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    {
      id: 'shootDay' as DateType,
      label: 'Dzień zdjęciowy',
      description: 'Konkretna data sesji zdjęciowej / nagraniowej',
      icon: Video,
      color: 'text-red-600 bg-red-50 border-red-200'
    },
    {
      id: 'deliveryDeadline' as DateType,
      label: 'Termin dostarczenia',
      description: 'Kiedy potrzebujesz gotowego materiału (deadline)',
      icon: Package,
      color: 'text-green-600 bg-green-50 border-green-200'
    }
  ];

  // ============================================
  // VALIDATION MESSAGES
  // ============================================
  const getValidationMessage = (): string | null => {
    if (!selectedDateType) return null;

    if (selectedDateType === 'shootDay' && projectStartDate && selectedDate) {
      if (isDateBefore(selectedDate, projectStartDate)) {
        return '⚠️ Dzień zdjęciowy nie może być wcześniejszy niż start projektu';
      }
    }

    if (selectedDateType === 'deliveryDeadline' && selectedDate) {
      if (shootDayDate && isDateBefore(selectedDate, shootDayDate)) {
        return '⚠️ Termin dostarczenia nie może być wcześniejszy niż dzień zdjęciowy';
      }
      if (!shootDayDate && projectStartDate && isDateBefore(selectedDate, projectStartDate)) {
        return '⚠️ Termin dostarczenia nie może być wcześniejszy niż start projektu';
      }
    }

    return null;
  };

  const validationMessage = getValidationMessage();

  // ============================================
  // COST IMPACT CALCULATION (NEW)
  // ============================================
  const getCostImpact = () => {
    if (!selectedDate || selectedDateType !== 'shootDay') return null;

    const weekend = isWeekend(selectedDate);
    const holiday = checkIsHoliday(selectedDate);
    const night = selectedTimeSlot === 'evening' || (exactStartTime && exactEndTime && isNightShoot(exactStartTime, exactEndTime));

    const surcharges: { label: string; premium: number; color: string }[] = [];
    
    if (holiday) surcharges.push({ label: 'Święto', premium: 100, color: 'bg-red-100 text-red-700' });
    else if (weekend) surcharges.push({ label: 'Weekend', premium: 35, color: 'bg-orange-100 text-orange-700' });
    
    if (night) surcharges.push({ label: 'Nocne zdjęcia', premium: 20, color: 'bg-purple-100 text-purple-700' });

    if (surcharges.length === 0) return null;

    const totalPremium = surcharges.reduce((sum, s) => sum + s.premium, 0);

    return { surcharges, totalPremium };
  };

  const costImpact = getCostImpact();

  return (
    <div className="space-y-8">
      {/* Date Type Selection */}
      <div>
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
            <Calendar className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-2xl text-gray-900 mb-2">Wybierz typ daty</h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Najpierw określ, czego dotyczy wybrana data - pomoże nam to precyzyjnie zaplanować cały projekt
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {dateTypes.map((type) => {
            const isSelected = selectedDateType === type.id;
            const Icon = type.icon;

            return (
              <button
                key={type.id}
                onClick={() => onSelectDateType(type.id)}
                className={`p-6 border-2 rounded-xl transition-all text-left ${
                  isSelected
                    ? `${type.color} border-2`
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className={`w-14 h-14 rounded-lg flex items-center justify-center mb-4 ${
                  isSelected ? type.color : 'bg-gray-100'
                }`}>
                  <Icon className={`w-7 h-7 ${isSelected ? type.color.split(' ')[0] : 'text-gray-400'}`} />
                </div>
                <h4 className={`text-lg mb-2 ${isSelected ? 'text-gray-900' : 'text-gray-900'}`}>
                  {type.label}
                </h4>
                <p className={`text-sm ${isSelected ? 'text-gray-700' : 'text-gray-600'}`}>
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Selection - Calendar View */}
      {selectedDateType && (
        <>
          <div>
            <h3 className="text-lg text-gray-900 mb-2">
              Wybierz datę {
                selectedDateType === 'projectStart' ? 'rozpoczęcia projektu' :
                selectedDateType === 'shootDay' ? 'dnia zdjęciowego' :
                'dostarczenia (deadline)'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {selectedDateType === 'projectStart' && 'Ta data będzie początkiem przygotowań do projektu'}
              {selectedDateType === 'shootDay' && 'Ta data będzie głównym dniem zdjęciowym / nagraniowym'}
              {selectedDateType === 'deliveryDeadline' && 'Do tej daty dostarczymy Ci gotowy materiał'}
            </p>

            {/* Date Range Info */}
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                📅 <strong>Zakres dostępnych dat:</strong> {formatDateToLocal(new Date(minDate))} do {formatDateToLocal(new Date(maxDate))} (6 miesięcy)
              </p>
            </div>

            {/* Legend for badges */}
            {selectedDateType === 'shootDay' && (
              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-900 mb-2">
                  💡 <strong>Legenda oznaczeń w kalendarzu:</strong>
                </p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-gray-700">Święto (+100%)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-orange-400 rounded-full" />
                    <span className="text-gray-700">Weekend (+35%)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Validation Error */}
            {validationMessage && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-900">{validationMessage}</p>
              </div>
            )}

            {/* Calendar Header */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handlePreviousMonth}
                  disabled={!canGoPreviousMonth}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous month"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-700" />
                </button>

                <h4 className="text-xl text-gray-900">
                  {formatMonthYear(currentMonth.year, currentMonth.month)}
                </h4>

                <button
                  onClick={handleNextMonth}
                  disabled={!canGoNextMonth}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Next month"
                >
                  <ChevronRight className="w-6 h-6 text-gray-700" />
                </button>
              </div>

              {/* Day names header */}
              <div className="grid grid-cols-7 gap-2 mb-3">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-2">
                {/* Empty cells before first day */}
                {emptyDaysBefore.map((_, idx) => (
                  <div key={`empty-${idx}`} className="p-4" />
                ))}

                {/* Day buttons */}
                {daysInCurrentMonth.map((dateStr) => {
                  const isSelected = selectedDate === dateStr;
                  const isSelectable = isDateSelectable(dateStr);
                  const inPast = isDateInPast(dateStr);
                  const isToday = dateStr === today;
                  const dayNum = getDayNumber(dateStr);
                  const weekend = isWeekend(dateStr);
                  const holiday = checkIsHoliday(dateStr);

                  return (
                    <button
                      key={dateStr}
                      onClick={() => isSelectable && onSelectDate(dateStr)}
                      disabled={!isSelectable}
                      className={`p-3 rounded-lg transition-all relative ${
                        isSelected
                          ? 'bg-indigo-600 text-white font-bold'
                          : isSelectable
                          ? 'hover:bg-indigo-50 text-gray-900'
                          : 'text-gray-300 cursor-not-allowed'
                      } ${isToday && !isSelected ? 'ring-2 ring-indigo-300' : ''} ${
                        holiday && isSelectable ? 'ring-2 ring-red-400' : ''
                      } ${
                        weekend && isSelectable && !holiday ? 'ring-2 ring-orange-300' : ''
                      }`}
                    >
                      <span className="text-lg block mb-1">{dayNum}</span>
                      
                      {/* Holiday badge */}
                      {holiday && isSelectable && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" title="Święto" />
                      )}
                      
                      {/* Weekend badge */}
                      {weekend && !holiday && isSelectable && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-orange-400 rounded-full" title="Weekend" />
                      )}
                      
                      {isToday && !isSelected && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-indigo-600 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Cost Impact Preview (NEW) */}
            {costImpact && (
              <div className="mt-4 p-5 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-amber-600" />
                      <h4 className="font-bold text-gray-900">💰 Dodatkowe dopłaty za ten termin</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      Wybrany termin wiąże się z premią dla talentów
                    </p>
                  </div>
                  <div className="text-3xl font-bold text-amber-600">
                    +{costImpact.totalPremium}%
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {costImpact.surcharges.map((s, idx) => (
                    <div key={idx} className={`px-3 py-1.5 rounded-full text-sm font-medium ${s.color}`}>
                      {s.label} +{s.premium}%
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  ℹ️ Te dopłaty są zgodne z polskim prawem pracy i standardami branży filmowej
                </p>
              </div>
            )}
          </div>

          {selectedDate && (
            <div>
              {/* Show time slots ONLY for Shoot Day */}
              {selectedDateType === 'shootDay' ? (
                <>
                  <h3 className="text-lg text-gray-900 mb-2">Wybierz godzinę rozpoczęcia dnia zdjęciowego</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Wybierz preferowaną porę dnia rozpoczęcia sesji
                  </p>
                  {selectedPackage && (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-900">
                        📦 <strong>{selectedPackage.name}</strong> - Dzień zdjęciowy trwa: <strong>{packageDuration}h</strong>
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        Godzina zakończenia jest automatycznie obliczona na podstawie czasu trwania pakietu
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {timeSlots.map((slot) => {
                      const isSelected = selectedTimeSlot === slot.id;
                      const Icon = slot.icon;
                      const endTime = calculateEndTime(slot.startTime, packageDuration);
                      const nightShoot = isNightShoot(slot.startTime, endTime);

                      return (
                        <button
                          key={slot.id}
                          onClick={() => onSelectTimeSlot(slot.id)}
                          className={`p-6 border-2 rounded-lg transition-all relative ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50'
                              : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 mx-auto ${slot.color}`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <p className="text-gray-900 mb-1">{slot.label}</p>
                          <p className="text-sm text-gray-500">
                            {formatTime12h(slot.startTime)} - {formatTime12h(endTime)}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            ({packageDuration}h)
                          </p>
                          {nightShoot && (
                            <div className="absolute top-2 right-2">
                              <Moon className="w-4 h-4 text-purple-600" title="Nocne zdjęcia" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Advanced Time Selection for Shoot Day */}
                  <div className="mt-6">
                    <button
                      onClick={() => setShowAdvancedTime(!showAdvancedTime)}
                      className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      {showAdvancedTime ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Ukryj dokładny wybór godziny
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Zaawansowane: Dokładny wybór godziny rozpoczęcia
                        </>
                      )}
                    </button>

                    {showAdvancedTime && (
                      <div className="mt-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-4">
                          <Clock className="w-5 h-5 text-indigo-600" />
                          <h4 className="text-gray-900">Dokładna godzina rozpoczęcia</h4>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm text-gray-700 mb-2">
                              Godzina rozpoczęcia dnia zdjęciowego
                            </label>
                            <input
                              type="time"
                              value={tempStartTime}
                              onChange={(e) => {
                                setTempStartTime(e.target.value);
                                setTempEndTime(calculateEndTime(e.target.value, packageDuration));
                              }}
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none text-gray-900"
                            />
                          </div>
                          
                          {selectedPackage && (
                            <div className="p-3 bg-white border border-blue-200 rounded-lg">
                              <p className="text-sm text-gray-700">
                                <strong>Godzina zakończenia:</strong> {formatTime12h(tempEndTime)}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Automatycznie obliczona na podstawie czasu trwania pakietu ({packageDuration}h)
                              </p>
                              {isNightShoot(tempStartTime, tempEndTime) && (
                                <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded flex items-center gap-2">
                                  <Moon className="w-4 h-4 text-purple-600" />
                                  <span className="text-xs text-purple-900 font-medium">Nocne zdjęcia (+20% dopłata)</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3 mt-4">
                          <button
                            onClick={() => {
                              if (onSetExactTime) {
                                onSetExactTime(tempStartTime, tempEndTime);
                                setShowAdvancedTime(false);
                              }
                            }}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            ✓ Ustaw dokładną godzinę
                          </button>
                          
                          <button
                            onClick={() => setShowAdvancedTime(false)}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                          >
                            Anuluj
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* For Project Start and Delivery Deadline - time is optional */
                <div>
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
                    <p className="text-sm text-green-900">
                      ✓ Data wybrana: <strong>{selectedDate}</strong>
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                      {selectedDateType === 'projectStart' && 'Godzina rozpoczęcia projektu jest opcjonalna - możesz ją określić poniżej lub pominąć'}
                      {selectedDateType === 'deliveryDeadline' && 'Godzina dostarczenia jest opcjonalna - możesz ją określić poniżej lub pominąć'}
                    </p>
                  </div>

                  {/* Optional advanced time for non-shoot days */}
                  <div>
                    <button
                      onClick={() => setShowAdvancedTime(!showAdvancedTime)}
                      className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      {showAdvancedTime ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Ukryj wybór godziny
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Opcjonalnie: Określ dokładną godzinę
                        </>
                      )}
                    </button>

                    {showAdvancedTime && (
                      <div className="mt-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-4">
                          <Clock className="w-5 h-5 text-indigo-600" />
                          <h4 className="text-gray-900">Dokładna godzina (opcjonalnie)</h4>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm text-gray-700 mb-2">
                              {selectedDateType === 'projectStart' && 'Godzina rozpoczęcia projektu'}
                              {selectedDateType === 'deliveryDeadline' && 'Godzina dostarczenia'}
                            </label>
                            <input
                              type="time"
                              value={tempStartTime}
                              onChange={(e) => setTempStartTime(e.target.value)}
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none text-gray-900"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mt-4">
                          <button
                            onClick={() => {
                              if (onSetExactTime) {
                                onSetExactTime(tempStartTime, undefined);
                                setShowAdvancedTime(false);
                              }
                            }}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            ✓ Ustaw godzinę
                          </button>
                          
                          <button
                            onClick={() => setShowAdvancedTime(false)}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                          >
                            Anuluj
                          </button>
                        </div>

                        <p className="text-xs text-gray-600 mt-3">
                          💡 To pole jest opcjonalne - możesz je pominąć i przejść dalej
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}