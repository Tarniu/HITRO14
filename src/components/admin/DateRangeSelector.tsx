/**
 * DATE RANGE SELECTOR
 * 
 * Allows selecting custom date ranges for analytics
 */

import { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

export type DateRange = {
  start: Date;
  end: Date;
  label: string;
};

type Preset = '7d' | '30d' | '90d' | 'custom';

type DateRangeSelectorProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  language: 'pl' | 'en';
};

export function DateRangeSelector({ value, onChange, language }: DateRangeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<Preset>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const presets: Array<{ id: Preset; label: string; days: number }> = [
    { id: '7d', label: language === 'pl' ? 'Ostatnie 7 dni' : 'Last 7 days', days: 7 },
    { id: '30d', label: language === 'pl' ? 'Ostatnie 30 dni' : 'Last 30 days', days: 30 },
    { id: '90d', label: language === 'pl' ? 'Ostatnie 90 dni' : 'Last 90 days', days: 90 },
    { id: 'custom', label: language === 'pl' ? 'Własny zakres' : 'Custom range', days: 0 }
  ];

  const handlePresetSelect = (preset: Preset) => {
    setSelectedPreset(preset);

    if (preset !== 'custom') {
      const end = new Date();
      const start = new Date();
      const presetData = presets.find(p => p.id === preset);
      if (presetData) {
        start.setDate(start.getDate() - presetData.days);
        onChange({
          start,
          end,
          label: presetData.label
        });
      }
    }
    
    if (preset !== 'custom') {
      setIsOpen(false);
    }
  };

  const handleCustomApply = () => {
    if (customStart && customEnd) {
      const start = new Date(customStart);
      const end = new Date(customEnd);
      
      if (start <= end) {
        onChange({
          start,
          end,
          label: `${start.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')} - ${end.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}`
        });
        setIsOpen(false);
      }
    }
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Calendar className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">{value.label}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
            {/* Presets */}
            <div className="p-2 border-b border-gray-200">
              <div className="text-xs font-medium text-gray-500 px-2 mb-2">
                {language === 'pl' ? 'Szybki wybór' : 'Quick select'}
              </div>
              {presets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedPreset === preset.id
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Range */}
            {selectedPreset === 'custom' && (
              <div className="p-4 space-y-3">
                <div className="text-xs font-medium text-gray-500 mb-2">
                  {language === 'pl' ? 'Własny zakres dat' : 'Custom date range'}
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Od' : 'From'}
                  </label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Do' : 'To'}
                  </label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <button
                  onClick={handleCustomApply}
                  disabled={!customStart || !customEnd}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {language === 'pl' ? 'Zastosuj' : 'Apply'}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
