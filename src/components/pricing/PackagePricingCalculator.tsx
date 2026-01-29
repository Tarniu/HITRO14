import { useState, useEffect } from 'react';
import { TaskTemplate, TalentLevel, RushLevel } from '../../types/pricing';
import { calculatePackagePricing, PackagePricingResult } from '../../utils/pricingEngine';
import { DollarSign, AlertTriangle, TrendingUp, Info } from 'lucide-react';

type PackagePricingCalculatorProps = {
  tasks: TaskTemplate[];
  onPriceCalculated?: (result: PackagePricingResult) => void;
};

export function PackagePricingCalculator({ tasks, onPriceCalculated }: PackagePricingCalculatorProps) {
  const [talentLevels, setTalentLevels] = useState<Map<string, TalentLevel>>(new Map());
  const [rushLevel, setRushLevel] = useState<RushLevel>(0);
  const [travelCost, setTravelCost] = useState(0);
  const [gearCost, setGearCost] = useState(0);
  const [licensesCost, setLicensesCost] = useState(0);
  const [result, setResult] = useState<PackagePricingResult | null>(null);

  // Initialize talent levels to 'Mid' for all tasks
  useEffect(() => {
    const levels = new Map<string, TalentLevel>();
    tasks.forEach(task => {
      levels.set(task.id, 'Mid');
    });
    setTalentLevels(levels);
  }, [tasks]);

  // Recalculate when inputs change
  useEffect(() => {
    if (talentLevels.size > 0) {
      const calculatedResult = calculatePackagePricing({
        tasks,
        talentLevels,
        rushLevel,
        travelCost,
        gearCost,
        licensesCost,
      });
      
      setResult(calculatedResult);
      onPriceCalculated?.(calculatedResult);
    }
  }, [tasks, talentLevels, rushLevel, travelCost, gearCost, licensesCost, onPriceCalculated]);

  const handleTalentLevelChange = (taskId: string, level: TalentLevel) => {
    const newLevels = new Map(talentLevels);
    newLevels.set(taskId, level);
    setTalentLevels(newLevels);
  };

  if (!result) {
    return <div className="p-8 text-center text-gray-500">Calculating...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Price Summary Card */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border-2 border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-blue-600" />
            <h3 className="text-sm text-gray-900">Package Price</h3>
          </div>
          {result.isBelowMinimumMargin && (
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs">
              Below Min Margin
            </span>
          )}
        </div>
        
        <div className="text-4xl text-blue-600 mb-2">
          {result.clientPriceRounded.toLocaleString('pl-PL')} PLN
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-700">
          <div>
            <span className="text-gray-600">Margin:</span>{' '}
            <span className={result.isBelowMinimumMargin ? 'text-red-600' : 'text-green-600'}>
              {result.marginPct.toFixed(1)}%
            </span>{' '}
            ({result.marginAmount.toLocaleString('pl-PL')} PLN)
          </div>
          <div>
            <span className="text-gray-600">Internal Cost:</span>{' '}
            {result.totalInternalCost.toLocaleString('pl-PL')} PLN
          </div>
        </div>
      </div>

      {/* Warnings */}
      {result.warnings.length > 0 && (
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm text-orange-900 mb-1">Warnings</h4>
              <ul className="space-y-1">
                {result.warnings.map((warning, idx) => (
                  <li key={idx} className="text-sm text-orange-800">
                    • {warning}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Input Controls */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <h4 className="text-sm text-gray-900 mb-4">Pricing Inputs</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Rush Level
            </label>
            <select
              value={rushLevel}
              onChange={(e) => setRushLevel(parseInt(e.target.value) as RushLevel)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={0}>Level 0 (No rush)</option>
              <option value={1}>Level 1 (Slight rush, ×1.25)</option>
              <option value={2}>Level 2 (Moderate rush, ×1.50)</option>
              <option value={3}>Level 3 (Critical rush, ×2.00)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Travel Cost (PLN)
            </label>
            <input
              type="number"
              value={travelCost}
              onChange={(e) => setTravelCost(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="50"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Gear Cost (PLN)
            </label>
            <input
              type="number"
              value={gearCost}
              onChange={(e) => setGearCost(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="50"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Licenses Cost (PLN)
            </label>
            <input
              type="number"
              value={licensesCost}
              onChange={(e) => setLicensesCost(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="50"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <h4 className="text-sm text-gray-900">Cost Breakdown</h4>
        </div>
        
        <div className="space-y-3">
          {/* Direct Costs */}
          <div className="pb-3 border-b border-gray-200">
            <h5 className="text-xs text-gray-600 mb-2">Direct Costs</h5>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Labor</span>
                <span className="text-gray-900">{result.directCosts.laborCost.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Travel</span>
                <span className="text-gray-900">{result.directCosts.travelCost.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Gear</span>
                <span className="text-gray-900">{result.directCosts.gearCost.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Licenses</span>
                <span className="text-gray-900">{result.directCosts.licensesCost.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-900">Total Direct</span>
                <span className="text-gray-900">{result.directCosts.total.toLocaleString('pl-PL')} PLN</span>
              </div>
            </div>
          </div>

          {/* Overhead & Buffers */}
          <div className="pb-3 border-b border-gray-200">
            <h5 className="text-xs text-gray-600 mb-2">Overhead & Buffers</h5>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Overhead</span>
                <span className="text-gray-900">{result.overheadAmount.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Contingency</span>
                <span className="text-gray-900">{result.contingencyAmount.toLocaleString('pl-PL')} PLN</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Learning Budget</span>
                <span className="text-gray-900">{result.learningBudgetAmount.toLocaleString('pl-PL')} PLN</span>
              </div>
            </div>
          </div>

          {/* Total Internal Cost */}
          <div className="flex justify-between text-sm pt-2">
            <span className="text-gray-900">Total Internal Cost</span>
            <span className="text-gray-900">{result.totalInternalCost.toLocaleString('pl-PL')} PLN</span>
          </div>

          {/* Margin */}
          <div className="flex justify-between pt-3 border-t-2 border-gray-300">
            <span className="text-gray-900">Margin ({result.marginPct.toFixed(1)}%)</span>
            <span className={result.isBelowMinimumMargin ? 'text-red-600' : 'text-green-600'}>
              +{result.marginAmount.toLocaleString('pl-PL')} PLN
            </span>
          </div>

          {/* Client Price */}
          <div className="flex justify-between pt-2 text-lg">
            <span className="text-gray-900">Client Price</span>
            <span className="text-blue-600">{result.clientPriceRounded.toLocaleString('pl-PL')} PLN</span>
          </div>
        </div>
      </div>

      {/* Talent Levels (if tasks provided) */}
      {tasks.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-blue-600" />
            <h4 className="text-sm text-gray-900">Talent Levels (Optional)</h4>
          </div>
          
          <div className="space-y-3">
            {tasks.slice(0, 5).map(task => (
              <div key={task.id} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-sm text-gray-900">{task.name}</div>
                  <div className="text-xs text-gray-500">{task.roleKeyRequired} • {task.complexityTier}</div>
                </div>
                <select
                  value={talentLevels.get(task.id) || 'Mid'}
                  onChange={(e) => handleTalentLevelChange(task.id, e.target.value as TalentLevel)}
                  className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                  <option value="Elite">Elite</option>
                </select>
              </div>
            ))}
            {tasks.length > 5 && (
              <p className="text-xs text-gray-500 text-center pt-2">
                + {tasks.length - 5} more tasks (all set to Mid by default)
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
