import { useState } from 'react';
import { PricingPolicy, DEFAULT_PRICING_POLICY } from '../../types/pricing';
import { Save, RotateCcw, DollarSign, TrendingUp, Clock, Plane, Award } from 'lucide-react';

type PricingPolicyEditorProps = {
  initialPolicy?: PricingPolicy;
  onSave: (policy: PricingPolicy) => void;
  onCancel?: () => void;
};

export function PricingPolicyEditor({ initialPolicy, onSave, onCancel }: PricingPolicyEditorProps) {
  const [policy, setPolicy] = useState<PricingPolicy>(initialPolicy || DEFAULT_PRICING_POLICY);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = <K extends keyof PricingPolicy>(
    field: K,
    value: PricingPolicy[K]
  ) => {
    setPolicy({ ...policy, [field]: value });
    setHasChanges(true);
  };

  const handleNestedChange = <K extends keyof PricingPolicy>(
    parent: K,
    field: string,
    value: number
  ) => {
    setPolicy({
      ...policy,
      [parent]: {
        ...(policy[parent] as object),
        [field]: value,
      },
    });
    setHasChanges(true);
  };

  const handleReset = () => {
    setPolicy(DEFAULT_PRICING_POLICY);
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(policy);
    setHasChanges(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl text-gray-900">Pricing & Policies</h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure rates, margins, multipliers, and bonus rules
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Margins Section */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <h3 className="text-sm text-gray-900">Margins & Overhead</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Target Gross Margin (%)
            </label>
            <input
              type="number"
              value={policy.targetGrossMarginPct}
              onChange={(e) => handleChange('targetGrossMarginPct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
              max="100"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Minimum Gross Margin (%)
            </label>
            <input
              type="number"
              value={policy.minimumGrossMarginPct}
              onChange={(e) => handleChange('minimumGrossMarginPct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
              max="100"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Overhead (%)
            </label>
            <input
              type="number"
              value={policy.overheadPct}
              onChange={(e) => handleChange('overheadPct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Contingency (%)
            </label>
            <input
              type="number"
              value={policy.contingencyPct}
              onChange={(e) => handleChange('contingencyPct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Learning Budget (%)
            </label>
            <input
              type="number"
              value={policy.learningBudgetPct}
              onChange={(e) => handleChange('learningBudgetPct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Complexity Multipliers */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm text-gray-900">Complexity Multipliers</h3>
        </div>
        
        <div className="grid grid-cols-5 gap-4">
          {(['XS', 'S', 'M', 'L', 'XL'] as const).map(tier => (
            <div key={tier}>
              <label className="block text-sm text-gray-700 mb-1">
                {tier}
              </label>
              <input
                type="number"
                value={policy.complexityMultipliers[tier]}
                onChange={(e) => handleNestedChange('complexityMultipliers', tier, parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                step="0.05"
                min="0"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Time Multipliers */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-purple-600" />
          <h3 className="text-sm text-gray-900">Time Multipliers</h3>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Night (22:00-06:00)
            </label>
            <input
              type="number"
              value={policy.timeMultipliers.night}
              onChange={(e) => handleNestedChange('timeMultipliers', 'night', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.05"
              min="1"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Weekend (Sat-Sun)
            </label>
            <input
              type="number"
              value={policy.timeMultipliers.weekend}
              onChange={(e) => handleNestedChange('timeMultipliers', 'weekend', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.05"
              min="1"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Holiday
            </label>
            <input
              type="number"
              value={policy.timeMultipliers.holiday}
              onChange={(e) => handleNestedChange('timeMultipliers', 'holiday', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.05"
              min="1"
            />
          </div>
        </div>
      </div>

      {/* Rush Multipliers */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-orange-600" />
          <h3 className="text-sm text-gray-900">Rush Multipliers</h3>
        </div>
        
        <div className="grid grid-cols-4 gap-4">
          {([0, 1, 2, 3] as const).map(level => (
            <div key={level}>
              <label className="block text-sm text-gray-700 mb-1">
                Level {level}
              </label>
              <input
                type="number"
                value={policy.rushMultipliers[`level${level}`]}
                onChange={(e) => handleNestedChange('rushMultipliers', `level${level}`, parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                step="0.05"
                min="1"
              />
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
          <p className="text-xs text-orange-900">
            <strong>Level 0:</strong> No rush (required start ≥ today) •
            <strong> Level 1:</strong> Slight rush (today-1 to today-2) •
            <strong> Level 2:</strong> Moderate rush (today-3 to today-7) •
            <strong> Level 3:</strong> Critical rush (≤ today-8)
          </p>
        </div>
      </div>

      {/* Travel Settings */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Plane className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm text-gray-900">Travel Settings</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Cost per KM (PLN)
            </label>
            <input
              type="number"
              value={policy.travelCostPerKmPLN}
              onChange={(e) => handleChange('travelCostPerKmPLN', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Travel Time Rate (% of role rate)
            </label>
            <input
              type="number"
              value={policy.travelTimeRatePct}
              onChange={(e) => handleChange('travelTimeRatePct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="1"
              min="0"
              max="100"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Long Distance Threshold (KM)
            </label>
            <input
              type="number"
              value={policy.longDistanceThresholdKm}
              onChange={(e) => handleChange('longDistanceThresholdKm', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="10"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Per Diem (PLN/day)
            </label>
            <input
              type="number"
              value={policy.perDiemPLN}
              onChange={(e) => handleChange('perDiemPLN', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="10"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Pass-Through Fees */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-green-600" />
          <h3 className="text-sm text-gray-900">Pass-Through Fees</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Licensing Handling Fee (%)
            </label>
            <input
              type="number"
              value={policy.licensingHandlingFeePct}
              onChange={(e) => handleChange('licensingHandlingFeePct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">For actors, voice talent, music licenses</p>
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Rental Handling Fee (%)
            </label>
            <input
              type="number"
              value={policy.rentalHandlingFeePct}
              onChange={(e) => handleChange('rentalHandlingFeePct', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">For equipment rental from 3rd parties</p>
          </div>
        </div>
      </div>

      {/* Mentoring Settings */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-purple-600" />
          <h3 className="text-sm text-gray-900">Mentoring Settings</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Mentor Hourly Rate (PLN)
            </label>
            <input
              type="number"
              value={policy.mentorHourlyRatePLN}
              onChange={(e) => handleChange('mentorHourlyRatePLN', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="10"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Minimum Billable Minutes
            </label>
            <input
              type="number"
              value={policy.mentorMinBillableMinutes}
              onChange={(e) => handleChange('mentorMinBillableMinutes', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="15"
              min="15"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
