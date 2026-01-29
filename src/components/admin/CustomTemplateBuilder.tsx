/**
 * Custom Template Builder
 * 
 * Interactive UI do tworzenia custom policy templates
 * - Slider controls dla każdego typu dopłaty
 * - Real-time cost preview
 * - Validation rules
 * - Save/Export functionality
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  Sliders, 
  Moon, 
  Calendar, 
  MapPin, 
  Clock,
  Save,
  Eye,
  AlertTriangle,
  CheckCircle,
  Info,
  DollarSign
} from 'lucide-react';
import { SurchargePolicy } from '../../types/surcharge-policy';

type CustomTemplateBuilderProps = {
  initialTemplate?: Partial<SurchargePolicy>;
  onSave: (template: SurchargePolicy) => void;
  onCancel: () => void;
};

export function CustomTemplateBuilder({
  initialTemplate,
  onSave,
  onCancel,
}: CustomTemplateBuilderProps) {
  const { language } = useI18n();

  // Template state
  const [templateName, setTemplateName] = useState(initialTemplate?.name || '');
  const [nightRate, setNightRate] = useState(initialTemplate?.nightRate?.value || 50);
  const [weekendRate, setWeekendRate] = useState(initialTemplate?.weekendRate?.value || 50);
  const [holidayRate, setHolidayRate] = useState(initialTemplate?.holidayRate?.value || 100);
  const [travelRate, setTravelRate] = useState(initialTemplate?.travelRate?.value || 50);
  
  // Advanced options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [antiDouble100Enabled, setAntiDouble100Enabled] = useState(
    initialTemplate?.antiDouble100Enabled ?? false
  );
  const [dayOffDeadlineDays, setDayOffDeadlineDays] = useState(
    initialTemplate?.dayOffDeadlineDays || 0
  );

  // Preview state
  const [showPreview, setShowPreview] = useState(false);
  const baseRate = 100; // PLN/hour for preview

  // Validation
  const isValid = () => {
    if (!templateName || templateName.length < 3) return false;
    if (nightRate < 0 || nightRate > 200) return false;
    if (weekendRate < 0 || weekendRate > 200) return false;
    if (holidayRate < 0 || holidayRate > 200) return false;
    if (travelRate < 0 || travelRate > 200) return false;
    return true;
  };

  const getValidationWarnings = () => {
    const warnings: string[] = [];
    
    if (nightRate < 20) {
      warnings.push(
        language === 'pl'
          ? 'Dopłata nocna < 20% może naruszać Kodeks Pracy dla Employment'
          : 'Night premium < 20% may violate Labor Code for Employment'
      );
    }
    
    if (holidayRate < 100 && dayOffDeadlineDays > 0) {
      warnings.push(
        language === 'pl'
          ? 'Dopłata świąteczna < 100% + wymóg dnia wolnego - niespójna konfiguracja'
          : 'Holiday premium < 100% + day-off requirement - inconsistent configuration'
      );
    }

    if (nightRate === 100 && weekendRate === 100 && !antiDouble100Enabled) {
      warnings.push(
        language === 'pl'
          ? 'Podwójne 100% dopłaty bez anti-double-100% rule - może generować nadmierne koszty'
          : 'Double 100% premiums without anti-double-100% rule - may generate excessive costs'
      );
    }

    return warnings;
  };

  const handleSave = () => {
    if (!isValid()) return;

    const template: SurchargePolicy = {
      id: `policy-custom-${Date.now()}`,
      name: templateName,
      type: 'CUSTOM',
      nightRate: { type: 'PERCENTAGE', value: nightRate },
      weekendRate: { type: 'PERCENTAGE', value: weekendRate },
      holidayRate: { type: 'PERCENTAGE', value: holidayRate },
      travelRate: { type: 'PERCENTAGE', value: travelRate },
      overtimeRate: { weekdayRate: 0, nightRate: 0, holidayRate: 0 }, // B2B style
      antiDouble100Enabled,
      dayOffDeadlineDays,
    };

    onSave(template);
  };

  const warnings = getValidationWarnings();

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Sliders className="w-8 h-8 text-purple-600" />
          <h2 className="text-3xl font-bold text-gray-900">
            {language === 'pl' ? 'Custom Template Builder' : 'Custom Template Builder'}
          </h2>
        </div>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Stwórz własny schemat rozliczeń z niestandardowymi dopłatami'
            : 'Create your own billing template with custom surcharges'}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* LEFT: Builder Controls */}
        <div className="space-y-6">
          {/* Template Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Nazwa template' : 'Template name'}
            </label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder={language === 'pl' ? 'np. Netflix Premium' : 'e.g., Netflix Premium'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Night Rate Slider */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-purple-600" />
                <span className="font-semibold text-gray-900">
                  {language === 'pl' ? 'Dopłata nocna' : 'Night premium'}
                </span>
              </div>
              <span className="text-2xl font-bold text-purple-700">+{nightRate}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={nightRate}
              onChange={(e) => setNightRate(Number(e.target.value))}
              className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-purple-700 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>

          {/* Weekend Rate Slider */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-600" />
                <span className="font-semibold text-gray-900">
                  {language === 'pl' ? 'Dopłata weekendowa' : 'Weekend premium'}
                </span>
              </div>
              <span className="text-2xl font-bold text-amber-700">+{weekendRate}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={weekendRate}
              onChange={(e) => setWeekendRate(Number(e.target.value))}
              className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-amber-700 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>

          {/* Holiday Rate Slider */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-gray-900">
                  {language === 'pl' ? 'Dopłata świąteczna' : 'Holiday premium'}
                </span>
              </div>
              <span className="text-2xl font-bold text-red-700">+{holidayRate}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={holidayRate}
              onChange={(e) => setHolidayRate(Number(e.target.value))}
              className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-red-700 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>

          {/* Travel Rate Slider */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">
                  {language === 'pl' ? 'Dopłata wyjazdowa' : 'Travel premium'}
                </span>
              </div>
              <span className="text-2xl font-bold text-blue-700">+{travelRate}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={travelRate}
              onChange={(e) => setTravelRate(Number(e.target.value))}
              className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-blue-700 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>

          {/* Advanced Options */}
          <div>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-sm text-purple-600 hover:text-purple-700 font-medium mb-3"
            >
              {showAdvanced 
                ? (language === 'pl' ? '▼ Ukryj opcje zaawansowane' : '▼ Hide advanced options')
                : (language === 'pl' ? '▶ Pokaż opcje zaawansowane' : '▶ Show advanced options')}
            </button>

            {showAdvanced && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
                {/* Anti-double-100% */}
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="antiDouble100"
                    checked={antiDouble100Enabled}
                    onChange={(e) => setAntiDouble100Enabled(e.target.checked)}
                    className="mt-1"
                  />
                  <label htmlFor="antiDouble100" className="text-sm">
                    <div className="font-medium text-gray-900 mb-1">
                      {language === 'pl' ? 'Anti-double-100% rule' : 'Anti-double-100% rule'}
                    </div>
                    <div className="text-gray-600">
                      {language === 'pl'
                        ? 'Zapobiega podwójnym 100% dopłatom (np. weekend + święta)'
                        : 'Prevents double 100% premiums (e.g., weekend + holiday)'}
                    </div>
                  </label>
                </div>

                {/* Day-off deadline */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'pl' ? 'Wymóg dnia wolnego (dni)' : 'Day-off requirement (days)'}
                  </label>
                  <select
                    value={dayOffDeadlineDays}
                    onChange={(e) => setDayOffDeadlineDays(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value={0}>
                      {language === 'pl' ? 'Brak wymogu' : 'No requirement'}
                    </option>
                    <option value={6}>
                      {language === 'pl' ? '6 dni (Kodeks Pracy)' : '6 days (Labor Code)'}
                    </option>
                    <option value={14}>14 {language === 'pl' ? 'dni' : 'days'}</option>
                    <option value={30}>30 {language === 'pl' ? 'dni' : 'days'}</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Validation Warnings */}
          {warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-900 mb-2">
                    {language === 'pl' ? 'Ostrzeżenia' : 'Warnings'}
                  </div>
                  <ul className="space-y-1 text-sm text-amber-800">
                    {warnings.map((warning, i) => (
                      <li key={i}>• {warning}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Preview */}
        <div className="space-y-6">
          {/* Preview Toggle */}
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium"
          >
            <Eye className="w-5 h-5" />
            {showPreview 
              ? (language === 'pl' ? 'Ukryj podgląd' : 'Hide preview')
              : (language === 'pl' ? 'Pokaż podgląd kosztów' : 'Show cost preview')}
          </button>

          {showPreview && (
            <div className="bg-white border-2 border-purple-300 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                {language === 'pl' ? 'Podgląd kosztów (8h)' : 'Cost preview (8h)'}
              </h3>

              <div className="space-y-3">
                {/* Base */}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {language === 'pl' ? 'Stawka bazowa (8h × 100 PLN/h)' : 'Base rate (8h × 100 PLN/h)'}
                  </span>
                  <span className="font-medium">{(baseRate * 8).toLocaleString()} PLN</span>
                </div>

                {/* Night */}
                {nightRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-600">
                      {language === 'pl' ? 'Dopłata nocna' : 'Night premium'} (+{nightRate}%)
                    </span>
                    <span className="font-medium text-purple-700">
                      +{((baseRate * 8 * nightRate) / 100).toLocaleString()} PLN
                    </span>
                  </div>
                )}

                {/* Weekend */}
                {weekendRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-amber-600">
                      {language === 'pl' ? 'Dopłata weekendowa' : 'Weekend premium'} (+{weekendRate}%)
                    </span>
                    <span className="font-medium text-amber-700">
                      +{((baseRate * 8 * weekendRate) / 100).toLocaleString()} PLN
                    </span>
                  </div>
                )}

                {/* Holiday */}
                {holidayRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">
                      {language === 'pl' ? 'Dopłata świąteczna' : 'Holiday premium'} (+{holidayRate}%)
                    </span>
                    <span className="font-medium text-red-700">
                      +{((baseRate * 8 * holidayRate) / 100).toLocaleString()} PLN
                    </span>
                  </div>
                )}

                {/* Total */}
                <div className="border-t border-gray-300 pt-3 flex justify-between">
                  <span className="font-semibold text-gray-900">
                    {language === 'pl' ? 'Maksymalny koszt całkowity' : 'Maximum total cost'}
                  </span>
                  <span className="font-bold text-purple-700">
                    {(
                      baseRate * 8 * (1 + (nightRate + weekendRate + holidayRate) / 100)
                    ).toLocaleString()}{' '}
                    PLN
                  </span>
                </div>
              </div>

              <div className="mt-4 bg-purple-50 border border-purple-200 rounded p-3 text-xs text-purple-800">
                {language === 'pl'
                  ? '💡 To przykład maksymalny (wszystkie dopłaty). Rzeczywisty koszt zależy od harmonogramu.'
                  : '💡 This is a maximum example (all premiums). Actual cost depends on schedule.'}
              </div>
            </div>
          )}

          {/* Info Card */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">
                  {language === 'pl' ? 'Jak używać custom templates?' : 'How to use custom templates?'}
                </p>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>
                    • {language === 'pl' 
                      ? 'Ustaw dopłaty procentowe dla każdego typu pracy'
                      : 'Set percentage premiums for each work type'}
                  </li>
                  <li>
                    • {language === 'pl'
                      ? 'Template może być przypisany do projektu lub talentu'
                      : 'Template can be assigned to project or talent'}
                  </li>
                  <li>
                    • {language === 'pl'
                      ? 'Zapisz i użyj w Order Wizard lub Talent Profile'
                      : 'Save and use in Order Wizard or Talent Profile'}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={onCancel}
          className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
        >
          {language === 'pl' ? 'Anuluj' : 'Cancel'}
        </button>
        <button
          onClick={handleSave}
          disabled={!isValid()}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            isValid()
              ? 'bg-purple-600 text-white hover:bg-purple-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Save className="w-5 h-5" />
          {language === 'pl' ? 'Zapisz template' : 'Save template'}
        </button>
      </div>
    </div>
  );
}
