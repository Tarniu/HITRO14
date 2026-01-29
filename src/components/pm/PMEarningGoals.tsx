/**
 * PM EARNING GOALS
 * 
 * Set and track monthly/quarterly earning goals
 */

import { useState } from 'react';
import { Target, TrendingUp, Edit2, Check, X } from 'lucide-react';

type PMEarningGoalsProps = {
  currentEarnings: number;
  monthlyGoal?: number;
  quarterlyGoal?: number;
  currency: string;
  language: 'pl' | 'en';
  onUpdateGoal?: (period: 'monthly' | 'quarterly', amount: number) => void;
};

export function PMEarningGoals({
  currentEarnings,
  monthlyGoal,
  quarterlyGoal,
  currency,
  language,
  onUpdateGoal
}: PMEarningGoalsProps) {
  const [editingMonthly, setEditingMonthly] = useState(false);
  const [editingQuarterly, setEditingQuarterly] = useState(false);
  const [monthlyInput, setMonthlyInput] = useState(monthlyGoal?.toString() || '');
  const [quarterlyInput, setQuarterlyInput] = useState(quarterlyGoal?.toString() || '');

  const handleSaveMonthly = () => {
    const amount = parseFloat(monthlyInput);
    if (!isNaN(amount) && amount > 0 && onUpdateGoal) {
      onUpdateGoal('monthly', amount);
      setEditingMonthly(false);
    }
  };

  const handleSaveQuarterly = () => {
    const amount = parseFloat(quarterlyInput);
    if (!isNaN(amount) && amount > 0 && onUpdateGoal) {
      onUpdateGoal('quarterly', amount);
      setEditingQuarterly(false);
    }
  };

  const monthlyProgress = monthlyGoal ? (currentEarnings / monthlyGoal) * 100 : 0;
  const quarterlyProgress = quarterlyGoal ? (currentEarnings / quarterlyGoal) * 100 : 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          {language === 'pl' ? 'Cele zarobkowe' : 'Earning Goals'}
        </h3>
      </div>

      <div className="p-6 space-y-6">
        {/* Monthly Goal */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium text-gray-700">
                {language === 'pl' ? 'Miesięczny cel:' : 'Monthly goal:'}
              </div>
              {!editingMonthly && onUpdateGoal && (
                <button
                  onClick={() => setEditingMonthly(true)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <Edit2 className="w-3 h-3 text-gray-500" />
                </button>
              )}
            </div>

            {editingMonthly ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={monthlyInput}
                  onChange={(e) => setMonthlyInput(e.target.value)}
                  className="w-32 px-3 py-1 border border-gray-300 rounded text-sm"
                  placeholder="0"
                  autoFocus
                />
                <button
                  onClick={handleSaveMonthly}
                  className="p-1 bg-green-100 hover:bg-green-200 rounded transition-colors"
                >
                  <Check className="w-4 h-4 text-green-600" />
                </button>
                <button
                  onClick={() => {
                    setEditingMonthly(false);
                    setMonthlyInput(monthlyGoal?.toString() || '');
                  }}
                  className="p-1 bg-red-100 hover:bg-red-200 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-red-600" />
                </button>
              </div>
            ) : (
              <div className="text-sm font-semibold text-gray-900">
                {monthlyGoal ? `${monthlyGoal.toLocaleString()} ${currency}` : (
                  <span className="text-gray-400">
                    {language === 'pl' ? 'Nie ustawiono' : 'Not set'}
                  </span>
                )}
              </div>
            )}
          </div>

          {monthlyGoal && (
            <>
              {/* Progress bar */}
              <div className="relative h-8 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full transition-all ${
                    monthlyProgress >= 100 ? 'bg-green-500' :
                    monthlyProgress >= 75 ? 'bg-blue-500' :
                    monthlyProgress >= 50 ? 'bg-yellow-500' :
                    'bg-orange-500'
                  }`}
                  style={{ width: `${Math.min(monthlyProgress, 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-gray-900">
                  {monthlyProgress.toFixed(0)}%
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-600">
                <div>
                  {language === 'pl' ? 'Aktualne:' : 'Current:'} <span className="font-semibold">{currentEarnings.toLocaleString()}</span>
                </div>
                <div>
                  {language === 'pl' ? 'Pozostało:' : 'Remaining:'} <span className="font-semibold">{Math.max(0, monthlyGoal - currentEarnings).toLocaleString()}</span>
                </div>
              </div>

              {/* Status message */}
              {monthlyProgress >= 100 ? (
                <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  {language === 'pl' ? 'Cel osiągnięty' : 'Goal achieved'}
                </div>
              ) : monthlyProgress >= 75 ? (
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
                  💪 {language === 'pl' ? 'Prawie tam! Jeszcze trochę!' : 'Almost there! Keep going!'}
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Quarterly Goal */}
        <div className="pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium text-gray-700">
                {language === 'pl' ? 'Kwartalny cel:' : 'Quarterly goal:'}
              </div>
              {!editingQuarterly && onUpdateGoal && (
                <button
                  onClick={() => setEditingQuarterly(true)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <Edit2 className="w-3 h-3 text-gray-500" />
                </button>
              )}
            </div>

            {editingQuarterly ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={quarterlyInput}
                  onChange={(e) => setQuarterlyInput(e.target.value)}
                  className="w-32 px-3 py-1 border border-gray-300 rounded text-sm"
                  placeholder="0"
                  autoFocus
                />
                <button
                  onClick={handleSaveQuarterly}
                  className="p-1 bg-green-100 hover:bg-green-200 rounded transition-colors"
                >
                  <Check className="w-4 h-4 text-green-600" />
                </button>
                <button
                  onClick={() => {
                    setEditingQuarterly(false);
                    setQuarterlyInput(quarterlyGoal?.toString() || '');
                  }}
                  className="p-1 bg-red-100 hover:bg-red-200 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-red-600" />
                </button>
              </div>
            ) : (
              <div className="text-sm font-semibold text-gray-900">
                {quarterlyGoal ? `${quarterlyGoal.toLocaleString()} ${currency}` : (
                  <span className="text-gray-400">
                    {language === 'pl' ? 'Nie ustawiono' : 'Not set'}
                  </span>
                )}
              </div>
            )}
          </div>

          {quarterlyGoal && (
            <>
              {/* Progress bar */}
              <div className="relative h-8 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full transition-all ${
                    quarterlyProgress >= 100 ? 'bg-green-500' :
                    quarterlyProgress >= 75 ? 'bg-blue-500' :
                    quarterlyProgress >= 50 ? 'bg-yellow-500' :
                    'bg-orange-500'
                  }`}
                  style={{ width: `${Math.min(quarterlyProgress, 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-gray-900">
                  {quarterlyProgress.toFixed(0)}%
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-600">
                <div>
                  {language === 'pl' ? 'Aktualne:' : 'Current:'} <span className="font-semibold">{currentEarnings.toLocaleString()}</span>
                </div>
                <div>
                  {language === 'pl' ? 'Pozostało:' : 'Remaining:'} <span className="font-semibold">{Math.max(0, quarterlyGoal - currentEarnings).toLocaleString()}</span>
                </div>
              </div>

              {/* Status message */}
              {quarterlyProgress >= 100 ? (
                <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  🎉 {language === 'pl' ? 'Kwartalny cel osiągnięty!' : 'Quarterly goal achieved!'}
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Suggestions */}
        {!monthlyGoal && !quarterlyGoal && (
          <div className="pt-4 border-t border-gray-200 text-xs text-gray-600">
            💡 {language === 'pl' 
              ? 'Ustaw cele zarobkowe aby trackować swój progress i motywować się do lepszych wyników!'
              : 'Set earning goals to track your progress and stay motivated for better results!'}
          </div>
        )}
      </div>
    </div>
  );
}
