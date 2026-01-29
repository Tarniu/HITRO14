import { useState } from 'react';
import { TaskTemplate, PackageTier, PACKAGE_TIER_MARGINS } from '../../types/pricing';
import { calculatePackagePricing } from '../../utils/pricingEngine';
import { PackagePricingCalculator } from './PackagePricingCalculator';
import { Package, Plus, Trash2, AlertTriangle, CheckCircle, Info } from 'lucide-react';

type PackageManagerWithPricingProps = {
  onSave: (packageData: PackageData) => void;
  onCancel?: () => void;
  initialData?: PackageData;
};

export type PackageData = {
  id?: string;
  name: string;
  description: string;
  tier: PackageTier;
  tasks: TaskTemplate[];
  clientPrice: number;
  isPublished: boolean;
};

export function PackageManagerWithPricing({
  onSave,
  onCancel,
  initialData,
}: PackageManagerWithPricingProps) {
  const [packageData, setPackageData] = useState<PackageData>(
    initialData || {
      name: '',
      description: '',
      tier: 'Standard',
      tasks: [],
      clientPrice: 0,
      isPublished: false,
    }
  );

  const [showCalculator, setShowCalculator] = useState(false);

  // Get margin targets for selected tier
  const tierMargins = PACKAGE_TIER_MARGINS.find(tm => tm.tier === packageData.tier);

  // Calculate pricing preview
  const pricingPreview = packageData.tasks.length > 0 
    ? calculatePackagePricing({
        tasks: packageData.tasks,
        talentLevels: new Map(
          packageData.tasks.map(t => [t.id, 'Mid'])
        ),
        targetMarginPct: tierMargins?.targetMarginPct,
        minimumMarginPct: tierMargins?.minimumMarginPct,
      })
    : null;

  const handleAddTask = () => {
    const newTask: TaskTemplate = {
      id: `task-${Date.now()}`,
      name: 'New Task',
      department: 'POST',
      roleKeyRequired: 'EDITOR',
      defaultDurationMinutes: 120,
      taskType: 'PRODUCTION',
      complexityTier: 'M',
      description: '',
    };
    setPackageData({
      ...packageData,
      tasks: [...packageData.tasks, newTask],
    });
  };

  const handleRemoveTask = (taskId: string) => {
    setPackageData({
      ...packageData,
      tasks: packageData.tasks.filter(t => t.id !== taskId),
    });
  };

  const handleTaskChange = (taskId: string, updates: Partial<TaskTemplate>) => {
    setPackageData({
      ...packageData,
      tasks: packageData.tasks.map(t =>
        t.id === taskId ? { ...t, ...updates } : t
      ),
    });
  };

  const handleSave = () => {
    if (!pricingPreview) {
      alert('Please add at least one task');
      return;
    }

    if (pricingPreview.isBelowMinimumMargin && !confirm(
      `Warning: Margin is below minimum (${pricingPreview.marginPct.toFixed(1)}% < ${pricingPreview.minimumMarginPct}%). Continue anyway?`
    )) {
      return;
    }

    onSave({
      ...packageData,
      clientPrice: pricingPreview.clientPriceRounded,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl text-gray-900">
              {initialData ? 'Edit Package' : 'Create Package'}
            </h2>
            <p className="text-sm text-gray-600">
              Configure tasks, pricing, and margin targets
            </p>
          </div>
        </div>
        <div className="flex gap-2">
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
            disabled={!packageData.name || packageData.tasks.length === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Package
          </button>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
        <h3 className="text-sm text-gray-900">Basic Information</h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Package Name *
            </label>
            <input
              type="text"
              value={packageData.name}
              onChange={(e) =>
                setPackageData({ ...packageData, name: e.target.value })
              }
              placeholder="e.g., Standard Video Production"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Package Tier *
            </label>
            <select
              value={packageData.tier}
              onChange={(e) =>
                setPackageData({
                  ...packageData,
                  tier: e.target.value as PackageTier,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Simple">Simple (40% margin)</option>
              <option value="Standard">Standard (35% margin)</option>
              <option value="Advanced">Advanced (30% margin)</option>
              <option value="Enterprise">Enterprise (28% margin)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={packageData.description}
            onChange={(e) =>
              setPackageData({ ...packageData, description: e.target.value })
            }
            placeholder="Describe what this package includes..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>
      </div>

      {/* Pricing Preview */}
      {pricingPreview && (
        <div className={`bg-white p-6 rounded-lg border-2 ${
          pricingPreview.isBelowMinimumMargin 
            ? 'border-red-300' 
            : 'border-green-300'
        }`}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              {pricingPreview.isBelowMinimumMargin ? (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
              <h3 className="text-sm text-gray-900">Pricing Preview</h3>
            </div>
            <button
              onClick={() => setShowCalculator(!showCalculator)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showCalculator ? 'Hide' : 'Show'} Details
            </button>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-gray-600 mb-1">Internal Cost</div>
              <div className="text-lg text-gray-900">
                {pricingPreview.totalInternalCost.toFixed(0)} PLN
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-1">Client Price</div>
              <div className="text-lg text-blue-600">
                {pricingPreview.clientPriceRounded.toFixed(0)} PLN
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-1">Margin</div>
              <div className={`text-lg ${
                pricingPreview.isBelowMinimumMargin
                  ? 'text-red-600'
                  : 'text-green-600'
              }`}>
                {pricingPreview.marginPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-1">Margin Amount</div>
              <div className="text-lg text-gray-900">
                {pricingPreview.marginAmount.toFixed(0)} PLN
              </div>
            </div>
          </div>

          {pricingPreview.warnings.length > 0 && (
            <div className="mt-4 space-y-1">
              {pricingPreview.warnings.map((warning, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-xs text-orange-700"
                >
                  <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tasks List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm text-gray-900">
            Default Tasks ({packageData.tasks.length})
          </h3>
          <button
            onClick={handleAddTask}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>

        {packageData.tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p>No tasks yet. Add tasks to configure this package.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {packageData.tasks.map((task, index) => (
              <div key={task.id} className="p-4 hover:bg-gray-50">
                <div className="grid grid-cols-12 gap-4 items-start">
                  <div className="col-span-1 text-sm text-gray-500 pt-2">
                    #{index + 1}
                  </div>

                  <div className="col-span-3">
                    <input
                      type="text"
                      value={task.name}
                      onChange={(e) =>
                        handleTaskChange(task.id, { name: e.target.value })
                      }
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="col-span-2">
                    <select
                      value={task.roleKeyRequired}
                      onChange={(e) =>
                        handleTaskChange(task.id, {
                          roleKeyRequired: e.target.value as any,
                        })
                      }
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="PRODUCER">Producer</option>
                      <option value="DIRECTOR">Director</option>
                      <option value="CAMERA_OP">Camera Op</option>
                      <option value="EDITOR">Editor</option>
                      <option value="COLORIST">Colorist</option>
                      <option value="SOUND">Sound</option>
                      <option value="MOTION">Motion</option>
                      <option value="SCRIPT">Script</option>
                      <option value="ASSISTANT">Assistant</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={task.defaultDurationMinutes}
                        onChange={(e) =>
                          handleTaskChange(task.id, {
                            defaultDurationMinutes: parseInt(e.target.value),
                          })
                        }
                        className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="0"
                      />
                      <span className="text-xs text-gray-600">min</span>
                    </div>
                  </div>

                  <div className="col-span-2">
                    <select
                      value={task.complexityTier}
                      onChange={(e) =>
                        handleTaskChange(task.id, {
                          complexityTier: e.target.value as any,
                        })
                      }
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="XS">XS (0.80×)</option>
                      <option value="S">S (1.00×)</option>
                      <option value="M">M (1.25×)</option>
                      <option value="L">L (1.55×)</option>
                      <option value="XL">XL (1.90×)</option>
                    </select>
                  </div>

                  <div className="col-span-1">
                    <select
                      value={task.taskType}
                      onChange={(e) =>
                        handleTaskChange(task.id, {
                          taskType: e.target.value as any,
                        })
                      }
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="PRODUCTION">Prod</option>
                      <option value="EXPLORATION">Expl</option>
                    </select>
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => handleRemoveTask(task.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Calculator Modal */}
      {showCalculator && pricingPreview && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <PackagePricingCalculator
            tasks={packageData.tasks}
            result={pricingPreview}
          />
        </div>
      )}
    </div>
  );
}
