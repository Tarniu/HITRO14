/**
 * PM SETTINGS
 * 
 * PM capacity preference configuration
 */

import { useState } from 'react';
import { Settings, Save, Info, TrendingUp } from 'lucide-react';
import { TalentProfile } from '../../types/userProfile';
import { useOrders } from '../../contexts/OrderContext';
import { calculateCurrentCapacity, getMaxUnitsForPreference } from '../../services/pmLoadScoreService';
import { toast } from 'sonner';

type PMSettingsProps = {
  profile: TalentProfile;
  onUpdate: (updates: Partial<TalentProfile>) => Promise<void>;
  language: 'pl' | 'en';
};

export function PMSettings({ profile, onUpdate, language }: PMSettingsProps) {
  const { orders } = useOrders();
  const [preference, setPreference] = useState<'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'>(
    profile.pmCapacityPreference || 'BALANCED'
  );
  const [isSaving, setIsSaving] = useState(false);

  // Calculate current capacity
  const capacity = calculateCurrentCapacity(profile.userId, orders);
  const currentMaxUnits = profile.pmMaxUnits || getMaxUnitsForPreference(profile.pmCapacityPreference || 'BALANCED');
  const newMaxUnits = getMaxUnitsForPreference(preference);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate({
        pmCapacityPreference: preference
      });
      
      toast.success(
        language === 'pl' ? 'Preferencje zapisane' : 'Preferences saved',
        {
          description: language === 'pl'
            ? `Nowy limit: ${newMaxUnits} units`
            : `New limit: ${newMaxUnits} units`
        }
      );
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd zapisu' : 'Save error');
    } finally {
      setIsSaving(false);
    }
  };

  const preferenceOptions = [
    {
      value: 'CONSERVATIVE' as const,
      label: language === 'pl' ? 'Konserwatywna (5 units max)' : 'Conservative (5 units max)',
      maxUnits: 5,
      description: language === 'pl'
        ? 'Skupiasz się na mniejszej liczbie projektów dla maksymalnej jakości'
        : 'Focus on fewer projects for maximum quality'
    },
    {
      value: 'BALANCED' as const,
      label: language === 'pl' ? 'Zrównoważona (6 units max)' : 'Balanced (6 units max)',
      maxUnits: 6,
      description: language === 'pl'
        ? 'Optymalna równowaga między ilością a jakością (domyślne)'
        : 'Optimal balance between quantity and quality (default)'
    },
    {
      value: 'AGGRESSIVE' as const,
      label: language === 'pl' ? 'Agresywna (8 units max)' : 'Aggressive (8 units max)',
      maxUnits: 8,
      description: language === 'pl'
        ? 'Obsługujesz więcej projektów jednocześnie - wymaga doświadczenia'
        : 'Handle more projects simultaneously - requires experience'
    }
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <Settings className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {language === 'pl' ? 'Ustawienia Capacity' : 'Capacity Settings'}
            </h3>
            <p className="text-sm text-gray-500">
              {language === 'pl' 
                ? 'Skonfiguruj swoje preferencje obciążenia'
                : 'Configure your workload preferences'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Current Status */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-medium text-blue-900 mb-2">
                {language === 'pl' ? 'Obecne obciążenie:' : 'Current workload:'}
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-blue-700 font-semibold text-2xl">
                    {capacity.currentUnits}/{currentMaxUnits}
                  </div>
                  <div className="text-blue-600">units</div>
                </div>
                <div>
                  <div className="text-blue-700 font-semibold text-2xl">
                    {capacity.activeProjectCount}
                  </div>
                  <div className="text-blue-600">
                    {language === 'pl' ? 'aktywne projekty' : 'active projects'}
                  </div>
                </div>
                <div>
                  <div className="text-blue-700 font-semibold text-2xl">
                    {currentMaxUnits > 0 
                      ? Math.round((capacity.currentUnits / currentMaxUnits) * 100)
                      : 0}%
                  </div>
                  <div className="text-blue-600">
                    {language === 'pl' ? 'wykorzystanie' : 'utilization'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preference Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            {language === 'pl' ? 'Preferencja obciążenia:' : 'Workload preference:'}
          </label>

          <div className="space-y-3">
            {preferenceOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreference(option.value)}
                className={`w-full text-left p-4 border-2 rounded-lg transition-all ${
                  preference === option.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-semibold text-gray-900">{option.label}</div>
                    <div className="text-sm text-gray-600 mt-1">{option.description}</div>
                  </div>
                  
                  {preference === option.value && (
                    <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Preview bar */}
                <div className="mt-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                    <span>{language === 'pl' ? 'Przykład:' : 'Example:'}</span>
                    <span>{capacity.currentUnits}/{option.maxUnits} units</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        (capacity.currentUnits / option.maxUnits) > 1 ? 'bg-red-500' :
                        (capacity.currentUnits / option.maxUnits) > 0.8 ? 'bg-orange-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(100, (capacity.currentUnits / option.maxUnits) * 100)}%` }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Admin Override Notice */}
        {profile.pmMaxUnits && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <div className="font-medium mb-1">
                  {language === 'pl' ? 'Override admina aktywny' : 'Admin override active'}
                </div>
                <div>
                  {language === 'pl'
                    ? `Admin ustawił Twój limit na ${profile.pmMaxUnits} units (nadpisuje preferencję)`
                    : `Admin set your limit to ${profile.pmMaxUnits} units (overrides preference)`}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700">
          <div className="font-medium mb-2">
            {language === 'pl' ? 'Jak to działa?' : 'How it works?'}
          </div>
          <ul className="space-y-1 text-gray-600">
            <li>• {language === 'pl' 
              ? 'System automatycznie liczy złożoność projektów (1-5 units)'
              : 'System automatically calculates project complexity (1-5 units)'}</li>
            <li>• {language === 'pl'
              ? 'Limit capacity zapobiega przeciążeniu i zapewnia jakość'
              : 'Capacity limit prevents overload and ensures quality'}</li>
            <li>• {language === 'pl'
              ? 'Możesz zmienić preferencję w dowolnym momencie'
              : 'You can change your preference at any time'}</li>
            <li>• {language === 'pl'
              ? 'Admin może nadpisać limit w szczególnych przypadkach'
              : 'Admin can override limit in special cases'}</li>
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
        <button
          onClick={handleSave}
          disabled={isSaving || preference === profile.pmCapacityPreference}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isSaving 
            ? (language === 'pl' ? 'Zapisywanie...' : 'Saving...')
            : (language === 'pl' ? 'Zapisz preferencje' : 'Save preferences')}
        </button>
      </div>
    </div>
  );
}
