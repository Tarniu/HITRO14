import { calculateTaskBonus } from '../../utils/pricingEngine';
import { Award, TrendingUp, Clock, CheckCircle } from 'lucide-react';

type BonusCalculatorWidgetProps = {
  taskLaborCost: number;
  completedAt: string;
  dueDate: string;
  revisionCount: number;
  showBreakdown?: boolean;
};

export function BonusCalculatorWidget({
  taskLaborCost,
  completedAt,
  dueDate,
  revisionCount,
  showBreakdown = true,
}: BonusCalculatorWidgetProps) {
  const bonus = calculateTaskBonus({
    taskLaborCost,
    completedAt,
    dueDate,
    revisionCount,
  });

  const completed = new Date(completedAt);
  const due = new Date(dueDate);
  const hoursEarly = (due.getTime() - completed.getTime()) / (1000 * 60 * 60);
  const isEarly = hoursEarly >= 24;
  const isOnTime = hoursEarly >= 0;
  const isLate = hoursEarly < 0;

  if (bonus.totalBonus === 0) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 text-gray-600">
          <Award className="w-5 h-5" />
          <span className="text-sm">No bonus earned</span>
        </div>
        {isLate && (
          <p className="text-xs text-gray-500 mt-1">
            Task was completed {Math.abs(hoursEarly).toFixed(1)}h late
          </p>
        )}
        {!isLate && revisionCount > 1 && (
          <p className="text-xs text-gray-500 mt-1">
            Task required {revisionCount} revisions
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-green-600" />
          <span className="text-sm text-gray-900">Bonus Earned</span>
        </div>
        <div className="text-2xl text-green-600">
          +{bonus.totalBonus.toLocaleString('pl-PL')} PLN
        </div>
      </div>

      {showBreakdown && (
        <div className="space-y-2">
          {bonus.onTimeBonus > 0 && (
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-gray-700">
                  {isEarly ? 'Early Delivery Bonus' : 'On-Time Bonus'}
                </span>
              </div>
              <span className="text-xs text-green-600">
                +{bonus.onTimeBonus.toLocaleString('pl-PL')} PLN
              </span>
            </div>
          )}

          {bonus.qualityBonus > 0 && (
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-xs text-gray-700">
                  Quality Bonus
                </span>
              </div>
              <span className="text-xs text-green-600">
                +{bonus.qualityBonus.toLocaleString('pl-PL')} PLN
              </span>
            </div>
          )}
        </div>
      )}

      {bonus.earnedBadges.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {bonus.earnedBadges.map((badge, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs"
            >
              🏆 {badge}
            </span>
          ))}
        </div>
      )}

      {isEarly && (
        <p className="text-xs text-green-700 mt-2">
          Completed {hoursEarly.toFixed(1)}h before deadline!
        </p>
      )}
    </div>
  );
}
