import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Calendar, Clock, Globe } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';

interface AvailabilityStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const DAYS = [
  { id: 'monday', labelPL: 'Poniedziałek', labelEN: 'Monday' },
  { id: 'tuesday', labelPL: 'Wtorek', labelEN: 'Tuesday' },
  { id: 'wednesday', labelPL: 'Środa', labelEN: 'Wednesday' },
  { id: 'thursday', labelPL: 'Czwartek', labelEN: 'Thursday' },
  { id: 'friday', labelPL: 'Piątek', labelEN: 'Friday' },
  { id: 'saturday', labelPL: 'Sobota', labelEN: 'Saturday' },
  { id: 'sunday', labelPL: 'Niedziela', labelEN: 'Sunday' },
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

export function AvailabilityStep({ data, onUpdate, onNext }: AvailabilityStepProps) {
  const { language } = useI18n();
  
  const [availableDays, setAvailableDays] = useState<string[]>(data.availableDays || []);
  const [hoursPerWeek, setHoursPerWeek] = useState(data.hoursPerWeek || 40);
  const [timezone, setTimezone] = useState(data.timezone || 'Europe/Warsaw');

  const handleDayToggle = (dayId: string) => {
    const newDays = availableDays.includes(dayId)
      ? availableDays.filter(d => d !== dayId)
      : [...availableDays, dayId];
    setAvailableDays(newDays);
    onUpdate({ availableDays: newDays });
  };

  const handleHoursChange = (hours: number) => {
    setHoursPerWeek(hours);
    onUpdate({ hoursPerWeek: hours });
  };

  const handleTimezoneChange = (tz: string) => {
    setTimezone(tz);
    onUpdate({ timezone: tz });
  };

  const canProceed = availableDays.length > 0 && hoursPerWeek > 0;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Dostępność' : 'Availability'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Kiedy jesteś dostępny do pracy?'
            : 'When are you available to work?'}
        </p>
      </div>

      {/* Available Days */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Dostępne dni' : 'Available Days'}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {DAYS.map((day) => {
            const isSelected = availableDays.includes(day.id);
            return (
              <button
                key={day.id}
                onClick={() => handleDayToggle(day.id)}
                className={`p-4 rounded-lg border-2 font-medium transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {language === 'pl' ? day.labelPL : day.labelEN}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hours Per Week */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Clock className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Godziny tygodniowo' : 'Hours Per Week'}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl font-bold text-blue-600">{hoursPerWeek}h</span>
            <div className="text-sm text-gray-600">
              {hoursPerWeek < 20 && (language === 'pl' ? 'Część etatu' : 'Part-time')}
              {hoursPerWeek >= 20 && hoursPerWeek < 40 && (language === 'pl' ? 'Elastyczny' : 'Flexible')}
              {hoursPerWeek >= 40 && (language === 'pl' ? 'Pełny etat' : 'Full-time')}
            </div>
          </div>
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={hoursPerWeek}
            onChange={(e) => handleHoursChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>5h</span>
            <span>20h</span>
            <span>40h</span>
            <span>60h</span>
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

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">
          {language === 'pl' ? 'Podsumowanie' : 'Summary'}
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <span className="text-blue-600">✓</span>
            <span>
              {language === 'pl' ? 'Dostępny' : 'Available'}: {availableDays.length} {language === 'pl' ? 'dni' : 'days'} / {language === 'pl' ? 'tydzień' : 'week'}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-purple-600">✓</span>
            <span>
              {hoursPerWeek}h / {language === 'pl' ? 'tydzień' : 'week'}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span>{timezone}</span>
          </li>
        </ul>
      </div>

      {/* Help text */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-amber-800">
          💡 {language === 'pl'
            ? 'To jest Twoja podstawowa dostępność. Możesz ją później zaktualizować i dodać kalendarz synchronizacji.'
            : 'This is your basic availability. You can update it later and add calendar sync.'}
        </p>
      </div>

      {/* Next button */}
      <div className="text-center">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {language === 'pl' ? 'Dalej' : 'Next'}
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
        {!canProceed && (
          <p className="text-sm text-red-500 mt-2">
            {language === 'pl'
              ? 'Wybierz przynajmniej jeden dzień i ustaw godziny'
              : 'Select at least one day and set hours'}
          </p>
        )}
      </div>
    </div>
  );
}
