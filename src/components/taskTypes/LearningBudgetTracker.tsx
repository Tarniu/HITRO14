import { Order } from '../../App';
import { calculateLearningBudget } from '../../utils/taskTypeSystem';
import { Lightbulb, AlertTriangle, TrendingUp } from 'lucide-react';

type LearningBudgetTrackerProps = {
  order: Order;
  showDetails?: boolean;
};

export function LearningBudgetTracker({ order, showDetails = false }: LearningBudgetTrackerProps) {
  const budget = calculateLearningBudget(order);

  const getStatusStyles = () => {
    if (budget.isOverBudget) {
      return {
        icon: 'text-red-600',
        text: 'text-red-700',
        bar: 'bg-red-500',
      };
    }
    if (budget.percentUsed >= 80) {
      return {
        icon: 'text-orange-600',
        text: 'text-orange-700',
        bar: 'bg-orange-500',
      };
    }
    if (budget.percentUsed >= 50) {
      return {
        icon: 'text-yellow-600',
        text: 'text-yellow-700',
        bar: 'bg-yellow-500',
      };
    }
    return {
      icon: 'text-green-600',
      text: 'text-green-700',
      bar: 'bg-green-500',
    };
  };

  const styles = getStatusStyles();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className={`w-5 h-5 ${styles.icon}`} />
          <h4 className="text-sm text-gray-900">Learning Budget</h4>
        </div>
        <div className={`text-sm ${styles.text}`}>
          {budget.spentHours.toFixed(1)}h / {budget.budgetHours.toFixed(1)}h
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all ${styles.bar}`}
            style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
          />
        </div>
        {budget.isOverBudget && (
          <div 
            className="absolute top-0 h-3 bg-red-500/30 rounded-full"
            style={{ 
              left: '0',
              width: `${budget.percentUsed}%`
            }}
          />
        )}
      </div>

      {/* Status Message */}
      {budget.isOverBudget ? (
        <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-red-900 mb-1">Learning budget exceeded</p>
            <p className="text-xs text-red-700">
              {budget.spentHours.toFixed(1)}h spent vs {budget.budgetHours.toFixed(1)}h budgeted 
              ({budget.percentUsed.toFixed(0)}% of budget used)
            </p>
          </div>
        </div>
      ) : budget.percentUsed >= 80 ? (
        <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg border border-orange-200">
          <TrendingUp className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-orange-900 mb-1">Learning budget running low</p>
            <p className="text-xs text-orange-700">
              {budget.remainingHours.toFixed(1)}h remaining ({(100 - budget.percentUsed).toFixed(0)}% left)
            </p>
          </div>
        </div>
      ) : (
        <div className="text-xs text-gray-600">
          {budget.remainingHours.toFixed(1)}h remaining for exploration tasks
        </div>
      )}

      {/* Details */}
      {showDetails && (
        <div className="pt-3 border-t border-gray-200 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Budget Allocation:</span>
            <span className="text-gray-900">{order.learningBudgetPercent || 10}%</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Total Planned Hours:</span>
            <span className="text-gray-900">
              {order.tasks?.reduce((sum, t) => sum + (t.estimatedLikelyHours || 0), 0).toFixed(1)}h
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Exploration Tasks:</span>
            <span className="text-gray-900">
              {order.tasks?.filter(t => t.taskType === 'EXPLORATION').length || 0}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}