/**
 * DECLINE REASONS CHART
 * 
 * Bar chart showing breakdown of PM decline reasons
 */

import { DeclineReasonBreakdown } from '../../services/pmAnalyticsService';

type DeclineReasonsChartProps = {
  data: DeclineReasonBreakdown[];
  language: 'pl' | 'en';
};

export function DeclineReasonsChart({ data, language }: DeclineReasonsChartProps) {
  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        {language === 'pl' ? 'Brak danych o odrzuceniach' : 'No decline data'}
      </div>
    );
  }

  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <div key={item.reason} className="space-y-2">
          {/* Label + Count */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">
                {index + 1}. {item.label}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gray-500">{item.count}x</span>
              <span className="font-semibold text-gray-900 w-12 text-right">
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Bar */}
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getReasonColor(item.reason)}`}
              style={{ width: `${item.percentage}%` }}
            />
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          {language === 'pl' 
            ? `Łącznie ${data.reduce((sum, d) => sum + d.count, 0)} odrzuceń`
            : `Total ${data.reduce((sum, d) => sum + d.count, 0)} declines`}
        </div>
      </div>
    </div>
  );
}

function getReasonColor(reason: string): string {
  const colors: Record<string, string> = {
    'TIME_UNAVAILABLE': 'bg-red-500',
    'PROJECT_CONFLICT': 'bg-orange-500',
    'DEADLINE_TOO_SHORT': 'bg-yellow-500',
    'BUDGET_TOO_LOW': 'bg-purple-500',
    'SCOPE_UNCLEAR': 'bg-blue-500',
    'OTHER': 'bg-gray-500'
  };
  return colors[reason] || 'bg-gray-400';
}
