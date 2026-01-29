/**
 * PM EARNINGS QUICK STATS
 * 
 * Compact widget showing key earnings metrics
 * Perfect for dashboard sidebars or mobile views
 */

import { DollarSign, TrendingUp, Clock, Award } from 'lucide-react';

type PMEarningsQuickStatsProps = {
  totalEarned: number;
  totalPending: number;
  potentialBonuses: number;
  avgPerformance?: number;
  activeProjects: number;
  completedProjects: number;
  currency: string;
  language: 'pl' | 'en';
  onViewDetails?: () => void;
};

export function PMEarningsQuickStats({
  totalEarned,
  totalPending,
  potentialBonuses,
  avgPerformance,
  activeProjects,
  completedProjects,
  currency,
  language,
  onViewDetails
}: PMEarningsQuickStatsProps) {
  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Twoje zarobki' : 'Your Earnings'}
          </h3>
        </div>
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="text-xs text-green-600 hover:text-green-700 font-medium"
          >
            {language === 'pl' ? 'Szczegóły →' : 'Details →'}
          </button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="space-y-4">
        {/* Earned */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-xs text-gray-600">
                {language === 'pl' ? 'Zarobione' : 'Earned'}
              </div>
              <div className="text-lg font-bold text-green-700">
                {totalEarned.toLocaleString()} {currency}
              </div>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            {completedProjects} {language === 'pl' ? 'proj.' : 'proj.'}
          </div>
        </div>

        {/* Pending */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-xs text-gray-600">
                {language === 'pl' ? 'W trakcie' : 'In Progress'}
              </div>
              <div className="text-lg font-bold text-blue-700">
                {totalPending.toLocaleString()} {currency}
              </div>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            {activeProjects} {language === 'pl' ? 'aktywne' : 'active'}
          </div>
        </div>

        {/* Potential Bonuses */}
        {potentialBonuses > 0 && (
          <div className="pt-3 border-t border-green-200">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                {language === 'pl' ? 'Potencjalne bonusy:' : 'Potential bonuses:'}
              </div>
              <div className="text-sm font-semibold text-purple-600">
                +{potentialBonuses.toLocaleString()} {currency}
              </div>
            </div>
          </div>
        )}

        {/* Avg Performance */}
        {avgPerformance !== undefined && (
          <div className="pt-3 border-t border-green-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-orange-600" />
                <div className="text-xs text-gray-600">
                  {language === 'pl' ? 'Średnia wydajność:' : 'Avg performance:'}
                </div>
              </div>
              <div className={`text-sm font-semibold ${
                avgPerformance >= 90 ? 'text-green-600' :
                avgPerformance >= 75 ? 'text-blue-600' :
                avgPerformance >= 60 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {avgPerformance.toFixed(0)}%
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Tip */}
      <div className="mt-4 pt-4 border-t border-green-200 text-xs text-gray-600">
        💡 {language === 'pl' 
          ? 'Success fees są premiami za quality delivery.'
          : 'Success fees are bonuses for quality delivery.'}
      </div>
    </div>
  );
}
