import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Calendar, Clock, Globe, Plus, X, Coins, Moon, Plane, TrendingUp, Info, Zap, AlertTriangle } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { InlineConflictBanner } from '../components/InlineConflictBanner';
import { showAvailabilitySaveToast } from '../../../utils/gamificationToasts'; // NEW: Import XP toast

interface AvailabilityStepEnhancedProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  highlightSection?: string | null;
}

const DAYS = [
  { id: 'monday', labelPL: 'Pn', fullLabelPL: 'Poniedziałek', labelEN: 'Mon', fullLabelEN: 'Monday', isWeekend: false },
  { id: 'tuesday', labelPL: 'Wt', fullLabelPL: 'Wtorek', labelEN: 'Tue', fullLabelEN: 'Tuesday', isWeekend: false },
  { id: 'wednesday', labelPL: 'Śr', fullLabelPL: 'Środa', labelEN: 'Wed', fullLabelEN: 'Wednesday', isWeekend: false },
  { id: 'thursday', labelPL: 'Czw', fullLabelPL: 'Czwartek', labelEN: 'Thu', fullLabelEN: 'Thursday', isWeekend: false },
  { id: 'friday', labelPL: 'Pt', fullLabelPL: 'Piątek', labelEN: 'Fri', fullLabelEN: 'Friday', isWeekend: false },
  { id: 'saturday', labelPL: 'So', fullLabelPL: 'Sobota', labelEN: 'Sat', fullLabelEN: 'Saturday', isWeekend: true },
  { id: 'sunday', labelPL: 'Nd', fullLabelPL: 'Niedziela', labelEN: 'Sun', fullLabelEN: 'Sunday', isWeekend: true },
];

const TIMEZONES = [
  'UTC',
  'Europe/Warsaw',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
];

// FIXED PREMIUM RATES (according to Polish Labor Code and film industry standards)
const WEEKEND_PREMIUM = 50; // +50% (Art. 151¹⁰ KP)
const HOLIDAY_PREMIUM = 100; // +100% (Art. 151⁸ KP)
const NIGHT_PREMIUM = 50; // +50% (Art. 151⁷ KP)
const TRAVEL_PREMIUM = 50; // +50% (film industry standard)
const MAX_TOTAL_PREMIUM = 200; // Maximum combined premium cap

interface DaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export function AvailabilityStepEnhanced({ data, onUpdate, onNext, highlightSection }: AvailabilityStepEnhancedProps) {
  const { language } = useI18n();

  // Scroll and highlight effect
  useEffect(() => {
    if (highlightSection) {
      const element = document.getElementById(highlightSection);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-50', 'transition-all', 'duration-500');
        
        setTimeout(() => {
          element.classList.remove('ring-4', 'ring-blue-400', 'ring-opacity-50');
        }, 2000);
      }
    }
  }, [highlightSection]);
  
  const [timezone, setTimezone] = useState(data.timezone || 'Europe/Warsaw');
  const [defaultStartTime, setDefaultStartTime] = useState('09:00');
  const [defaultEndTime, setDefaultEndTime] = useState('17:00');
  const [customHoursEnabled, setCustomHoursEnabled] = useState(false);
  const [daySchedules, setDaySchedules] = useState<Record<string, DaySchedule>>(() => {
    // Initialize with Pn-Pt enabled by default
    const schedules: Record<string, DaySchedule> = {};
    DAYS.forEach(day => {
      schedules[day.id] = {
        enabled: !day.isWeekend, // Pn-Pt enabled by default
        startTime: '09:00',
        endTime: '17:00',
      };
    });
    return schedules;
  });
  const [blackoutDates, setBlackoutDates] = useState<string[]>([]);
  const [newBlackoutDate, setNewBlackoutDate] = useState('');
  
  // Premium Work Options - SEPARATED weekends vs holidays
  const [availableOnWeekends, setAvailableOnWeekends] = useState(data.availableOnWeekends || false);
  const [availableOnHolidays, setAvailableOnHolidays] = useState(data.availableOnHolidays || false);
  const [weekendPremiumPercent, setWeekendPremiumPercent] = useState(data.weekendPremiumPercent || WEEKEND_PREMIUM);
  const [holidayPremiumPercent, setHolidayPremiumPercent] = useState(data.holidayPremiumPercent || HOLIDAY_PREMIUM);
  
  const [availableAtNight, setAvailableAtNight] = useState(data.availableAtNight || false);
  const [nightPremiumPercent, setNightPremiumPercent] = useState(data.nightPremiumPercent || NIGHT_PREMIUM);
  
  const [availableForTravel, setAvailableForTravel] = useState(data.availableForTravel || false);
  const [travelPremiumPercent, setTravelPremiumPercent] = useState(data.travelPremiumPercent || TRAVEL_PREMIUM);

  // NEW: FAZA A - Buffer Time, Rush Minimum Notice, Timezone Auto-detect
  const [bufferTimeHours, setBufferTimeHours] = useState(data.bufferTimeHours || 0);
  const [rushMinimumNoticeHours, setRushMinimumNoticeHours] = useState<12 | 24 | 48 | null>(data.rushMinimumNoticeHours || null);
  const [detectedTimezone, setDetectedTimezone] = useState<string | null>(null);
  const [showTimezoneMismatch, setShowTimezoneMismatch] = useState(false);

  // Auto-detect timezone on mount
  useEffect(() => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setDetectedTimezone(browserTimezone);
    
    // Show warning if detected timezone differs from selected
    if (browserTimezone && browserTimezone !== timezone) {
      setShowTimezoneMismatch(true);
    } else {
      setShowTimezoneMismatch(false);
    }
  }, [timezone]);

  // Update parent data when premium options change
  useEffect(() => {
    onUpdate({
      availableOnWeekends,
      availableOnHolidays,
      weekendPremiumPercent,
      holidayPremiumPercent,
      availableAtNight,
      nightPremiumPercent,
      availableForTravel,
      travelPremiumPercent,
    });
  }, [availableOnWeekends, availableOnHolidays, weekendPremiumPercent, holidayPremiumPercent, availableAtNight, nightPremiumPercent, availableForTravel, travelPremiumPercent]);

  // Auto-calculate weekly hours
  const calculateWeeklyHours = () => {
    let totalHours = 0;
    Object.entries(daySchedules).forEach(([day, schedule]) => {
      if (schedule.enabled) {
        const start = parseTime(schedule.startTime);
        const end = parseTime(schedule.endTime);
        const hoursPerDay = end - start;
        totalHours += hoursPerDay;
      }
    });
    return Math.max(0, totalHours);
  };

  const parseTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours + minutes / 60;
  };

  const weeklyHours = calculateWeeklyHours();

  // Update parent data whenever key availability data changes
  useEffect(() => {
    const availableDays = Object.entries(daySchedules)
      .filter(([_, schedule]) => schedule.enabled)
      .map(([day, _]) => day);

    onUpdate({
      availableDays,
      hoursPerWeek: weeklyHours,
      timezone,
      daySchedules,
      blackoutDates,
      customHoursEnabled,
      defaultStartTime,
      defaultEndTime,
      bufferTimeHours,
      rushMinimumNoticeHours,
    });
  }, [daySchedules, weeklyHours, timezone, blackoutDates, customHoursEnabled, defaultStartTime, defaultEndTime, bufferTimeHours, rushMinimumNoticeHours]);

  // Check if weekend hours are set
  const hasWeekendHours = daySchedules['saturday']?.enabled || daySchedules['sunday']?.enabled;
  
  // Detect conflict: weekend premium ON but no weekend hours
  const weekendConflict = availableOnWeekends && !hasWeekendHours;

  const handleDayScheduleToggle = (dayId: string) => {
    setDaySchedules(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        enabled: !prev[dayId].enabled
      }
    }));
  };

  const handleTimezoneChange = (tz: string) => {
    setTimezone(tz);
    onUpdate({ timezone: tz });
  };

  const handleDayScheduleChange = (dayId: string, field: 'startTime' | 'endTime', value: string) => {
    setDaySchedules(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        [field]: value
      }
    }));
  };

  const handleCustomHoursToggle = () => {
    if (!customHoursEnabled) {
      // When enabling custom hours: copy current state from default hours
      const updatedSchedules = { ...daySchedules };
      Object.keys(updatedSchedules).forEach(dayId => {
        updatedSchedules[dayId] = {
          ...updatedSchedules[dayId],
          startTime: defaultStartTime,
          endTime: defaultEndTime,
        };
      });
      setDaySchedules(updatedSchedules);
    }
    setCustomHoursEnabled(!customHoursEnabled);
  };

  const handleDefaultTimeChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') {
      setDefaultStartTime(value);
      // Update all enabled days if NOT in custom mode
      if (!customHoursEnabled) {
        const updated = { ...daySchedules };
        Object.keys(updated).forEach(day => {
          if (updated[day].enabled) {
            updated[day].startTime = value;
          }
        });
        setDaySchedules(updated);
      }
    } else {
      setDefaultEndTime(value);
      if (!customHoursEnabled) {
        const updated = { ...daySchedules };
        Object.keys(updated).forEach(day => {
          if (updated[day].enabled) {
            updated[day].endTime = value;
          }
        });
        setDaySchedules(updated);
      }
    }
  };

  const handleAddWeekendHours = () => {
    setDaySchedules(prev => ({
      ...prev,
      saturday: { enabled: true, startTime: '10:00', endTime: '16:00' },
      sunday: { enabled: true, startTime: '10:00', endTime: '16:00' },
    }));
  };

  const handleDisableWeekendPremium = () => {
    setAvailableOnWeekends(false);
  };

  const handleAddBlackoutDate = () => {
    if (newBlackoutDate && !blackoutDates.includes(newBlackoutDate)) {
      const updated = [...blackoutDates, newBlackoutDate].sort();
      setBlackoutDates(updated);
      setNewBlackoutDate('');
    }
  };

  const handleRemoveBlackoutDate = (date: string) => {
    setBlackoutDates(blackoutDates.filter(d => d !== date));
  };

  // NEW: Quick-fill recommended schedule
  const handleUseRecommendedSchedule = () => {
    // Set standard Mon-Fri 09:00-17:00 (40h/week)
    const recommendedSchedules: Record<string, DaySchedule> = {};
    DAYS.forEach(day => {
      recommendedSchedules[day.id] = {
        enabled: !day.isWeekend, // Mon-Fri only
        startTime: '09:00',
        endTime: '17:00',
      };
    });
    setDaySchedules(recommendedSchedules);
    setDefaultStartTime('09:00');
    setDefaultEndTime('17:00');
    setCustomHoursEnabled(false);
    
    // Set recommended buffer time (2h = good balance)
    setBufferTimeHours(2);
    
    // Set rush minimum notice to 24h (standard preference)
    setRushMinimumNoticeHours(24);
    
    // Show toast
    if (language === 'pl') {
      alert('✅ Zastosowano rekomendowany harmonogram: Pn-Pt 09:00-17:00 (40h/tydzień), 2h buffer, minimum notice 24h.');
    } else {
      alert('✅ Recommended schedule applied: Mon-Fri 09:00-17:00 (40h/week), 2h buffer, minimum notice 24h.');
    }
  };

  const canProceed = Object.values(daySchedules).some(s => s.enabled) && weeklyHours > 0;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Dostępność' : 'Availability'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Ustaw kiedy jesteś dostępny i zdefiniuj warunki pracy w dni premium'
            : 'Set when you are available and define premium day conditions'}
        </p>
      </div>

      {/* SECTION 1: BASE AVAILABILITY */}
      <div id="availability-section" className="mb-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-xl transition-all duration-300">
        <div className="flex items-start gap-3 mb-4">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-gray-900 mb-1">
              {language === 'pl' ? '📅 Twoja bazowa dostępność' : '📅 Your Base Availability'}
            </h3>
            <p className="text-sm text-gray-700">
              {language === 'pl'
                ? 'To są dni i godziny, w których realnie możesz pracować. System nie zaproponuje Ci projektów poza tym czasem.'
                : 'These are the days and hours when you can actually work. System won\'t propose projects outside this time.'}
            </p>
          </div>
        </div>

        {/* NEW: AUTO-ASSIGN INFO BANNER (sticky) */}
        <div className="mb-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg shadow-sm sticky top-0 z-10">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="font-bold text-gray-900">
                  {language === 'pl' ? '🤖 Auto-Assign Status' : '🤖 Auto-Assign Status'}
                </h4>
                {bufferTimeHours === 0 && (
                  <span className="px-2 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
                    {language === 'pl' ? 'GOTOWY' : 'READY'}
                  </span>
                )}
                {bufferTimeHours > 0 && (
                  <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-bold rounded-full">
                    {bufferTimeHours}h buffer
                  </span>
                )}
              </div>
              
              <div className="space-y-2 text-sm text-gray-700">
                {/* Buffer Time Explanation */}
                {bufferTimeHours === 0 ? (
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span>
                      {language === 'pl'
                        ? 'System może przypisać Ci projekt natychmiast, jeśli pasuje do Twojego kalendarza.'
                        : 'System can assign you to a project immediately if it matches your schedule.'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">ⓘ</span>
                    <span>
                      {language === 'pl'
                        ? `System przypisze Ci projekt minimum ${bufferTimeHours}h przed rozpoczęciem. Zapewnia to czas na przygotowanie.`
                        : `System will assign you minimum ${bufferTimeHours}h before start. This ensures time to prepare.`}
                    </span>
                  </div>
                )}
                
                {/* Rush Minimum Notice Explanation */}
                {rushMinimumNoticeHours !== null ? (
                  <div className="flex items-start gap-2">
                    <Zap className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                    <span>
                      {language === 'pl'
                        ? `Rush preference: ${rushMinimumNoticeHours}h minimum notice. System auto-calculates rush premium.`
                        : `Rush preference: ${rushMinimumNoticeHours}h minimum notice. System auto-calculates rush premium.`}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <span className="text-gray-400">⊘</span>
                    <span className="text-gray-500">
                      {language === 'pl'
                        ? 'Brak preferencji rush - akceptujesz zlecenia z dowolnym wyprzedzeniem bez dopłaty.'
                        : 'No rush preference - you accept orders with any notice time without premium.'}
                    </span>
                  </div>
                )}
                
                {/* Summary */}
                <div className="pt-2 mt-2 border-t border-green-200">
                  <div className="text-xs font-medium text-gray-600">
                    {language === 'pl' ? '💡 Co to oznacza:' : '💡 What this means:'}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {bufferTimeHours === 0 && rushMinimumNoticeHours !== null && (
                      language === 'pl'
                        ? `Masz maksymalną elastyczność - dostaniesz najwięcej dopasowanych projektów. System automatycznie doda dopłatę dla zleceń <${rushMinimumNoticeHours}h.`
                        : `You have maximum flexibility - you\'ll get the most matched projects. System automatically adds premium for orders <${rushMinimumNoticeHours}h.`
                    )}
                    {bufferTimeHours === 0 && rushMinimumNoticeHours === null && (
                      language === 'pl'
                        ? 'Możesz zacząć natychmiast, akceptujesz dowolny termin. Dobry start dla nowych talentów.'
                        : 'You can start immediately, accepting any deadline. Good start for new talents.'
                    )}
                    {bufferTimeHours > 0 && rushMinimumNoticeHours !== null && (
                      language === 'pl'
                        ? `Projekty z ${bufferTimeHours}h+ buffer. Jeśli deadline <${rushMinimumNoticeHours}h, system doda automatyczną dopłatę rush. Balans między komfortem a zarobkami.`
                        : `Projects with ${bufferTimeHours}h+ buffer. If deadline <${rushMinimumNoticeHours}h, system adds automatic rush premium. Balance between comfort and earnings.`
                    )}
                    {bufferTimeHours > 0 && rushMinimumNoticeHours === null && (
                      language === 'pl'
                        ? `Projekty z ${bufferTimeHours}h+ wyprzedzeniem, dowolny deadline bez dopłaty. Maksymalna przewidywalność.`
                        : `Projects with ${bufferTimeHours}h+ advance notice, any deadline without premium. Maximum predictability.`
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Default Working Hours (hidden when custom hours enabled) */}
        {!customHoursEnabled && (
          <>
            {/* Available Days Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Calendar className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Dostępne dni' : 'Available Days'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="grid grid-cols-7 gap-2">
                {DAYS.map((day) => {
                  const isSelected = daySchedules[day.id]?.enabled;
                  return (
                    <button
                      key={day.id}
                      onClick={() => handleDayScheduleToggle(day.id)}
                      className={`p-3 rounded-lg border-2 font-medium transition-all text-center ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-xs">{language === 'pl' ? day.labelPL : day.labelEN}</div>
                    </button>
                  );
                })}
              </div>

              {/* NEW: Empty State CTA - Use Recommended Schedule */}
              {weeklyHours === 0 && (
                <div className="mt-4 p-5 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900 mb-1">
                        {language === 'pl' ? '⚡ Nie masz czasu na ustawienia?' : '⚡ No time for setup?'}
                      </div>
                      <div className="text-sm text-gray-700 mb-3">
                        {language === 'pl'
                          ? 'Zastosuj rekomendowany harmonogram: Pn-Pt 09:00-17:00 (40h/tydzień) z 2h buffer i rush policy. Możesz to zmienić później.'
                          : 'Apply recommended schedule: Mon-Fri 09:00-17:00 (40h/week) with 2h buffer and rush policy. You can change it later.'}
                      </div>
                      <button
                        onClick={handleUseRecommendedSchedule}
                        className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold flex items-center justify-center gap-2"
                      >
                        <Zap className="w-4 h-4" />
                        {language === 'pl' ? 'Użyj rekomendowanego harmonogramu' : 'Use recommended schedule'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Default Hours */}
            <div className="mb-6 p-6 bg-white rounded-lg border border-gray-300">
              <label className="block text-sm font-medium text-gray-700 mb-4">
                <Clock className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Domyślne godziny pracy' : 'Default Working Hours'}
              </label>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Start' : 'Start'}
                  </label>
                  <input
                    type="time"
                    value={defaultStartTime}
                    onChange={(e) => handleDefaultTimeChange('start', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Koniec' : 'End'}
                  </label>
                  <input
                    type="time"
                    value={defaultEndTime}
                    onChange={(e) => handleDefaultTimeChange('end', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">
                {language === 'pl'
                  ? `${DAYS.filter(d => daySchedules[d.id]?.enabled).map(d => d.labelPL).join(', ')} ${defaultStartTime}–${defaultEndTime}`
                  : `${DAYS.filter(d => daySchedules[d.id]?.enabled).map(d => d.labelEN).join(', ')} ${defaultStartTime}–${defaultEndTime}`}
              </p>
            </div>
          </>
        )}

        {/* Custom Hours Toggle */}
        <div className="mb-6">
          <button
            onClick={handleCustomHoursToggle}
            className="w-full flex items-center justify-between p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={customHoursEnabled}
                onChange={() => {}}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <div className="text-left">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Ustaw inne godziny dla każdego dnia' : 'Set different hours per day'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Możesz dostosować godziny dla każdego dnia osobno' : 'Customize hours for each day separately'}
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Custom Hours Per Day (shown when enabled) */}
        {customHoursEnabled && (
          <div className="mb-6 space-y-3">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Dostępne dni i godziny' : 'Available Days & Hours'}
              <span className="text-red-500 ml-1">*</span>
            </label>
            {DAYS.map((day) => {
              const schedule = daySchedules[day.id];
              return (
                <div
                  key={day.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    schedule.enabled ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleDayScheduleToggle(day.id)}
                      className={`w-12 h-12 rounded-lg font-medium transition-all ${
                        schedule.enabled
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-300 text-gray-600'
                      }`}
                    >
                      {language === 'pl' ? day.labelPL : day.labelEN}
                    </button>
                    {schedule.enabled ? (
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <input
                          type="time"
                          value={schedule.startTime}
                          onChange={(e) => handleDayScheduleChange(day.id, 'startTime', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <input
                          type="time"
                          value={schedule.endTime}
                          onChange={(e) => handleDayScheduleChange(day.id, 'endTime', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    ) : (
                      <div className="flex-1 text-sm text-gray-500">
                        {language === 'pl' ? 'Niedostępny' : 'Unavailable'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Auto-calculated Weekly Hours (Read-only) */}
        <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1">
                {language === 'pl' ? 'Twoja dostępność' : 'Your availability'}
              </div>
              <div className="text-3xl font-bold text-blue-600">
                {weeklyHours}h/{language === 'pl' ? 'tydzień' : 'week'}
              </div>
            </div>
            <div className="text-sm text-gray-600 text-right">
              {weeklyHours < 20 && (language === 'pl' ? 'Część etatu' : 'Part-time')}
              {weeklyHours >= 20 && weeklyHours < 40 && (language === 'pl' ? 'Elastyczny' : 'Flexible')}
              {weeklyHours >= 40 && (language === 'pl' ? 'Pełny etat' : 'Full-time')}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            ℹ️ {language === 'pl'
              ? 'Automatycznie obliczone na podstawie wybranych dni i godzin'
              : 'Auto-calculated based on selected days and hours'}
          </p>
        </div>
      </div>

      {/* SECTION 2: PREMIUM DAYS POLICY */}
      <div className="mb-8 p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl">
        <div className="flex items-center gap-2 mb-4">
          <Coins className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-gray-900">
            {language === 'pl' ? '💰 Dni premium (weekendy i święta)' : '💰 Premium Days (Weekends & Holidays)'}
          </h3>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          {language === 'pl'
            ? 'Określ, czy akceptujesz zlecenia w dni premium i z jaką dopłatą. Dopłaty są automatycznie naliczane klientowi jako Change Order.'
            : 'Define whether you accept premium day jobs and with what surcharge. Surcharges are automatically billed to client as Change Order.'}
        </p>

        <div className="space-y-4">
          {/* WEEKENDS */}
          <div className="bg-white rounded-lg p-5 border-2 border-green-200 hover:border-green-400 transition-all">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnWeekends}
                onChange={(e) => setAvailableOnWeekends(e.target.checked)}
                className="mt-1 w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-900">
                    {language === 'pl'
                      ? 'Akceptuję zlecenia w weekendy (Sob/Nd)'
                      : 'Accept weekend jobs (Sat/Sun)'}
                  </div>
                  <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                    +{WEEKEND_PREMIUM}%
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  {language === 'pl'
                    ? 'Soboty i niedziele wynagradzane są z premią'
                    : 'Saturdays and Sundays are compensated with premium'}
                </p>
              </div>
            </label>

            {/* WEEKEND CONFLICT BANNER */}
            {weekendConflict && (
              <InlineConflictBanner
                message={
                  language === 'pl'
                    ? 'Masz włączone weekendy premium, ale nie masz ustawionych godzin w sobotę/niedzielę. System nie będzie przypisywał Ci weekendowych zleceń.'
                    : 'You have weekend premium enabled, but no Saturday/Sunday hours set. System won\'t assign weekend jobs.'
                }
                actions={[
                  {
                    label: language === 'pl' ? 'Dodaj godziny weekendowe' : 'Add weekend hours',
                    onClick: handleAddWeekendHours,
                    variant: 'primary',
                  },
                  {
                    label: language === 'pl' ? 'Wyłącz premium weekendowe' : 'Disable weekend premium',
                    onClick: handleDisableWeekendPremium,
                    variant: 'secondary',
                  },
                ]}
              />
            )}
          </div>

          {/* HOLIDAYS */}
          <div className="bg-white rounded-lg p-5 border-2 border-purple-200 hover:border-purple-400 transition-all">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnHolidays}
                onChange={(e) => setAvailableOnHolidays(e.target.checked)}
                className="mt-1 w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-900">
                    {language === 'pl'
                      ? 'Akceptuję zlecenia w święta i dni wolne'
                      : 'Accept holiday jobs'}
                  </div>
                  <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
                    +{HOLIDAY_PREMIUM}%
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  {language === 'pl'
                    ? 'Dni świąteczne (kalendarz Polski) wynagradzane są z wyższą premią'
                    : 'Holiday days (Poland calendar) are compensated with higher premium'}
                </p>
              </div>
            </label>
          </div>

          {/* NIGHT WORK */}
          <div className="bg-white rounded-lg p-5 border-2 border-indigo-200 hover:border-indigo-400 transition-all">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={availableAtNight}
                onChange={(e) => setAvailableAtNight(e.target.checked)}
                className="mt-1 w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    <Moon className="w-4 h-4 text-indigo-600" />
                    {language === 'pl'
                      ? 'Dostępny w nocy (22:00 - 06:00)'
                      : 'Available at night (22:00 - 06:00)'}
                  </div>
                  <div className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                    +{NIGHT_PREMIUM}%
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  {language === 'pl'
                    ? 'Nocne zdjęcia wynagradzane są z premią nocną'
                    : 'Night shoots are compensated with night premium'}
                </p>
              </div>
            </label>
          </div>

          {/* TRAVEL WORK */}
          <div className="bg-white rounded-lg p-5 border-2 border-blue-200 hover:border-blue-400 transition-all">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={availableForTravel}
                onChange={(e) => setAvailableForTravel(e.target.checked)}
                className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    <Plane className="w-4 h-4 text-blue-600" />
                    {language === 'pl'
                      ? 'Otwarty na wyjazdy (poza miasto)'
                      : 'Open to travel (out of town)'}
                  </div>
                  <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                    +{TRAVEL_PREMIUM}%
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  {language === 'pl'
                    ? 'Wyjazdy + dieta + nocleg + premia do stawki'
                    : 'Travel + per diem + accommodation + premium on rate'}
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Total Premium Summary */}
        {(availableOnWeekends || availableOnHolidays || availableAtNight || availableForTravel) && (
          <div className="mt-5 p-4 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">
                  {language === 'pl' ? '🎉 Twoje dodatkowe możliwości zarobku:' : '🎉 Your extra earning potential:'}
                </div>
                <div className="text-xs text-gray-600">
                  {language === 'pl'
                    ? 'System automatycznie doliczy premie do każdego projektu'
                    : 'System will automatically add premiums to every project'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500 mb-1">{language === 'pl' ? 'Maksymalnie:' : 'Up to:'}</div>
                <div className="text-2xl font-bold text-green-600">
                  +{Math.min(
                    MAX_TOTAL_PREMIUM,
                    (availableOnWeekends ? WEEKEND_PREMIUM : 0) +
                    (availableOnHolidays ? HOLIDAY_PREMIUM : 0) +
                    (availableAtNight ? NIGHT_PREMIUM : 0) +
                    (availableForTravel ? TRAVEL_PREMIUM : 0)
                  )}%
                </div>
              </div>
            </div>
            
            {/* Explanation: Why max is capped at 200% */}
            {((availableOnWeekends ? WEEKEND_PREMIUM : 0) +
              (availableOnHolidays ? HOLIDAY_PREMIUM : 0) +
              (availableAtNight ? NIGHT_PREMIUM : 0) +
              (availableForTravel ? TRAVEL_PREMIUM : 0)) > MAX_TOTAL_PREMIUM && (
              <div className="flex items-start gap-2 pt-3 border-t border-green-200">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-gray-700">
                  {language === 'pl' ? (
                    <>
                      <span className="font-semibold">Czemu nie +{(availableOnWeekends ? WEEKEND_PREMIUM : 0) +
                        (availableOnHolidays ? HOLIDAY_PREMIUM : 0) +
                        (availableAtNight ? NIGHT_PREMIUM : 0) +
                        (availableForTravel ? TRAVEL_PREMIUM : 0)}%?</span>{' '}
                      Premie mogą się sumować (np. święto + noc + wyjazd = +200%), ale zgodnie ze standardami 
                      rynku filmowego B2B, maksymalna dopłata to <span className="font-bold">+200%</span>. 
                      To gwarantuje uczciwą wycenę i chroni przed nadmiernymi kosztami dla klienta.
                    </>
                  ) : (
                    <>
                      <span className="font-semibold">Why not +{(availableOnWeekends ? WEEKEND_PREMIUM : 0) +
                        (availableOnHolidays ? HOLIDAY_PREMIUM : 0) +
                        (availableAtNight ? NIGHT_PREMIUM : 0) +
                        (availableForTravel ? TRAVEL_PREMIUM : 0)}%?</span>{' '}
                      Premiums can stack (e.g., holiday + night + travel = +200%), but according to 
                      B2B film market standards, the maximum total surcharge is <span className="font-bold">+200%</span>. 
                      This ensures fair pricing and protects against excessive costs for the client.
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* NEW: SECTION 3 - BUFFER TIME & RUSH POLICY */}
      <div className="mb-8 space-y-6">
        {/* Buffer Time Selector */}
        <div className="p-6 bg-gradient-to-br from-cyan-50 to-blue-50 border-2 border-cyan-200 rounded-xl">
          <div className="flex items-start gap-3 mb-4">
            <Clock className="w-5 h-5 text-cyan-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-gray-900 mb-1">
                {language === 'pl' ? '⏱ Czas buforowy (Buffer Time)' : '⏱ Buffer Time'}
              </h3>
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Ile godzin z góry musisz wiedzieć o przypisaniu do projektu? To chroni Twoją dostępność i pomaga planować.'
                  : 'How many hours in advance do you need to know about project assignment? This protects your availability and helps with planning.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3 mb-4">
            {[0, 1, 2, 3, 4].map(hours => (
              <button
                key={hours}
                onClick={() => setBufferTimeHours(hours)}
                className={`py-3 px-4 rounded-lg font-medium transition-all border-2 ${
                  bufferTimeHours === hours
                    ? 'border-cyan-600 bg-cyan-50 text-cyan-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="text-lg font-bold">{hours}h</div>
              </button>
            ))}
          </div>

          <div className="p-4 bg-white rounded-lg border border-cyan-200">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-gray-700">
                {bufferTimeHours === 0 && (
                  language === 'pl'
                    ? <><span className="font-bold">0h = Auto-Assign gotowy:</span> System może przypisać Ci projekt natychmiast, jeśli jesteś dostępny. Idealne dla elastycznych freelancerów.</>
                    : <><span className="font-bold">0h = Auto-Assign ready:</span> System can assign you to a project immediately if you're available. Ideal for flexible freelancers.</>
                )}
                {bufferTimeHours === 1 && (
                  language === 'pl'
                    ? <><span className="font-bold">1h buffer:</span> System przypisze Ci projekt minimum 1h przed rozpoczęciem. Daje czas na przygotowanie.</>
                    : <><span className="font-bold">1h buffer:</span> System will assign you minimum 1h before start. Gives time to prepare.</>
                )}
                {bufferTimeHours === 2 && (
                  language === 'pl'
                    ? <><span className="font-bold">2h buffer:</span> System przypisze Ci projekt minimum 2h przed rozpoczęciem. Dobry balans między elastycznością a komfortem.</>
                    : <><span className="font-bold">2h buffer:</span> System will assign you minimum 2h before start. Good balance between flexibility and comfort.</>
                )}
                {bufferTimeHours === 3 && (
                  language === 'pl'
                    ? <><span className="font-bold">3h buffer:</span> System przypisze Ci projekt minimum 3h przed rozpoczęciem. Więcej czasu na organizację.</>
                    : <><span className="font-bold">3h buffer:</span> System will assign you minimum 3h before start. More time to organize.</>
                )}
                {bufferTimeHours === 4 && (
                  language === 'pl'
                    ? <><span className="font-bold">4h buffer:</span> System przypisze Ci projekt minimum 4h przed rozpoczęciem. Maksymalna przewidywalność.</>
                    : <><span className="font-bold">4h buffer:</span> System will assign you minimum 4h before start. Maximum predictability.</>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Rush Minimum Notice Card */}
        <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300 rounded-xl">
          <div className="flex items-start gap-3 mb-4">
            <Zap className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-gray-900 mb-1">
                {language === 'pl' ? '⚡ Rush Minimum Notice (Preferencja krótkich terminów)' : '⚡ Rush Minimum Notice (Short deadline preference)'}
              </h3>
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Ustaw swoje preferencje dotyczące minimalnego wyprzedzenia. System automatycznie naliczy dopłatę rush dla klienta i podniesie Twoją stawkę.'
                  : 'Set your minimum notice preference. System will automatically charge rush premium to client and increase your rate.'}
              </p>
            </div>
          </div>

          <div className="space-y-4 p-4 bg-white rounded-lg border border-orange-200">
            {/* Minimum Notice Hours */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Jaki jest minimalny czas wyprzedzenia, który preferujesz?' : 'What is your preferred minimum notice time?'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[12, 24, 48].map(hours => (
                  <button
                    key={hours}
                    onClick={() => setRushMinimumNoticeHours(hours as 12 | 24 | 48)}
                    className={`py-3 px-3 rounded-lg font-medium transition-all border-2 ${
                      rushMinimumNoticeHours === hours
                        ? 'border-orange-600 bg-orange-50 text-orange-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {hours}h
                  </button>
                ))}
                <button
                  onClick={() => setRushMinimumNoticeHours(null)}
                  className={`py-3 px-3 rounded-lg font-medium transition-all border-2 ${
                    rushMinimumNoticeHours === null
                      ? 'border-orange-600 bg-orange-50 text-orange-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {language === 'pl' ? 'Dowolny' : 'Any'}
                </button>
              </div>
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-gray-700">
                  {rushMinimumNoticeHours === null ? (
                    language === 'pl' 
                      ? '💡 Wybrano "Dowolny" - akceptujesz zlecenia z dowolnym wyprzedzeniem. System nie naliczy dopłaty rush.'
                      : '💡 Selected "Any" - you accept orders with any notice time. System will not charge rush premium.'
                  ) : (
                    language === 'pl'
                      ? `💡 Jeśli zlecenie zostanie przypisane mniej niż ${rushMinimumNoticeHours}h przed deadline, system automatycznie doda dopłatę rush dla klienta (+25-60%) i podniesie Twoją stawkę (+20-50%). Nie musisz ręcznie ustalać ceny rush.`
                      : `💡 If order is assigned less than ${rushMinimumNoticeHours}h before deadline, system will automatically add rush premium for client (+25-60%) and increase your rate (+20-50%). You don't need to manually set rush price.`
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Timezone */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Globe className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Strefa czasowa' : 'Timezone'}
          <span className="text-red-500 ml-1">*</span>
        </label>

        {/* Timezone Mismatch Warning */}
        {showTimezoneMismatch && detectedTimezone && (
          <div className="mb-3 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">
                  {language === 'pl'
                    ? '⚠️ Wykryto niezgodność strefy czasowej'
                    : '⚠️ Timezone mismatch detected'}
                </div>
                <div className="text-sm text-gray-700 mb-3">
                  {language === 'pl'
                    ? `System wykrył, że Twoja przeglądarka jest ustawiona na ${detectedTimezone}, ale wybrałeś/aś ${timezone}. Upewnij się, że strefa czasowa jest poprawna.`
                    : `System detected your browser is set to ${detectedTimezone}, but you selected ${timezone}. Make sure your timezone is correct.`}
                </div>
                <button
                  onClick={() => {
                    setTimezone(detectedTimezone);
                    handleTimezoneChange(detectedTimezone);
                  }}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium"
                >
                  {language === 'pl'
                    ? `Użyj ${detectedTimezone}`
                    : `Use ${detectedTimezone}`}
                </button>
              </div>
            </div>
          </div>
        )}

        <select
          value={timezone}
          onChange={(e) => handleTimezoneChange(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      {/* NEW: FAZA B - CALENDAR SYNC MOCKUP */}
      <div className="mb-6 p-6 bg-gradient-to-br from-slate-50 to-gray-50 border-2 border-gray-300 rounded-xl">
        <div className="flex items-start gap-3 mb-4">
          <Calendar className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-gray-900 mb-1">
              {language === 'pl' ? '📆 Synchronizacja kalendarza (wkrótce)' : '📆 Calendar Sync (coming soon)'}
            </h3>
            <p className="text-sm text-gray-700">
              {language === 'pl'
                ? 'Połącz swój kalendarz Google lub Outlook, aby automatycznie synchronizować dostępność i unikać konfliktów.'
                : 'Connect your Google or Outlook calendar to auto-sync availability and avoid conflicts.'}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Google Calendar Mockup */}
          <button
            disabled
            className="w-full p-4 bg-white border-2 border-gray-200 rounded-lg flex items-center gap-3 opacity-60 cursor-not-allowed"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? 'Google Calendar' : 'Google Calendar'}
              </div>
              <div className="text-xs text-gray-500">
                {language === 'pl' ? 'Automatyczna synchronizacja' : 'Auto-sync'}
              </div>
            </div>
            <div className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              {language === 'pl' ? 'Wkrótce' : 'Coming soon'}
            </div>
          </button>

          {/* Outlook Calendar Mockup */}
          <button
            disabled
            className="w-full p-4 bg-white border-2 border-gray-200 rounded-lg flex items-center gap-3 opacity-60 cursor-not-allowed"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? 'Outlook Calendar' : 'Outlook Calendar'}
              </div>
              <div className="text-xs text-gray-500">
                {language === 'pl' ? 'Automatyczna synchronizacja' : 'Auto-sync'}
              </div>
            </div>
            <div className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              {language === 'pl' ? 'Wkrótce' : 'Coming soon'}
            </div>
          </button>
        </div>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-800">
            💡 {language === 'pl'
              ? 'Funkcja w przygotowaniu. Po połączeniu system automatycznie sprawdzi konflikty między Twoim kalendarzem a przypisywanymi projektami.'
              : 'Feature in development. Once connected, system will auto-check conflicts between your calendar and assigned projects.'}
          </p>
        </div>
      </div>

      {/* Blackout Dates */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Dni niedostępności (opcjonalne)' : 'Blackout Dates (optional)'}
        </label>
        <p className="text-xs text-gray-500 mb-3">
          {language === 'pl'
            ? 'Dodaj dni niedostępności (urlop, produkcje zewnętrzne). System nie będzie przypisywał Ci zadań w tych dniach.'
            : 'Add unavailable dates (vacation, external productions). System won\'t assign tasks on these days.'}
        </p>
        <div className="flex gap-2 mb-3">
          <input
            type="date"
            value={newBlackoutDate}
            onChange={(e) => setNewBlackoutDate(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleAddBlackoutDate}
            disabled={!newBlackoutDate}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {language === 'pl' ? 'Dodaj' : 'Add'}
          </button>
        </div>
        {blackoutDates.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {blackoutDates.map(date => (
              <div key={date} className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm">
                <span>{date}</span>
                <button
                  onClick={() => handleRemoveBlackoutDate(date)}
                  className="hover:bg-red-200 rounded-full p-0.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Help text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 {language === 'pl'
            ? 'Bazowa dostępność = kiedy realnie pracujesz. Dni premium = czy przyjmujesz zlecenia w weekendy/święta i z jaką dopłatą. Możesz to zmienić później w ustawieniach.'
            : 'Base availability = when you actually work. Premium days = whether you accept weekend/holiday jobs and with what surcharge. You can change this later in settings.'}
        </p>
      </div>
    </div>
  );
}