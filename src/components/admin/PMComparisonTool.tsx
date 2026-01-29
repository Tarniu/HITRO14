/**
 * PM COMPARISON TOOL
 * 
 * Side-by-side comparison of two production managers
 */

import { useState } from 'react';
import { Users, TrendingUp, TrendingDown, Minus, Star, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { PMPerformanceMetrics } from '../../services/pmAnalyticsService';
import { useOrders } from '../../contexts/OrderContext';
import { mockTalents } from '../../data/mockTalents';
import { calculatePMPerformanceMetrics } from '../../services/pmAnalyticsService';

type PMComparisonToolProps = {
  language: 'pl' | 'en';
};

export function PMComparisonTool({ language }: PMComparisonToolProps) {
  const { orders } = useOrders();
  const pmMetrics = calculatePMPerformanceMetrics(orders, mockTalents);

  const [pm1, setPm1] = useState<PMPerformanceMetrics | null>(pmMetrics[0] || null);
  const [pm2, setPm2] = useState<PMPerformanceMetrics | null>(pmMetrics[1] || null);

  if (pmMetrics.length < 2) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <div className="text-gray-400 mb-2">
          {language === 'pl' ? 'Brak wystarczających danych' : 'Insufficient data'}
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl' 
            ? 'Potrzeba co najmniej 2 opiekunów produkcji z danymi do porównania'
            : 'Need at least 2 production managers with data to compare'}
        </div>
      </div>
    );
  }

  const renderComparison = (metric: keyof PMPerformanceMetrics, label: string, format: (val: any) => string, betterIsHigher: boolean = true) => {
    if (!pm1 || !pm2) return null;

    const val1 = pm1[metric];
    const val2 = pm2[metric];

    let winner: 'pm1' | 'pm2' | 'tie' = 'tie';
    if (typeof val1 === 'number' && typeof val2 === 'number') {
      if (betterIsHigher) {
        winner = val1 > val2 ? 'pm1' : val1 < val2 ? 'pm2' : 'tie';
      } else {
        winner = val1 < val2 ? 'pm1' : val1 > val2 ? 'pm2' : 'tie';
      }
    }

    return (
      <div className="grid grid-cols-3 gap-4 py-3 border-b border-gray-100">
        <div className={`text-right ${winner === 'pm1' ? 'font-semibold text-green-600' : 'text-gray-600'}`}>
          {format(val1)}
        </div>
        <div className="text-center text-sm text-gray-500 font-medium">
          {label}
        </div>
        <div className={`text-left ${winner === 'pm2' ? 'font-semibold text-green-600' : 'text-gray-600'}`}>
          {format(val2)}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {language === 'pl' ? 'Porównanie PM' : 'PM Comparison'}
            </h3>
            <p className="text-sm text-gray-500">
              {language === 'pl' 
                ? 'Porównaj performance dwóch opiekunów produkcji'
                : 'Compare performance of two production managers'}
            </p>
          </div>
        </div>
      </div>

      {/* PM Selectors */}
      <div className="p-6 border-b border-gray-200 bg-gray-50">
        <div className="grid grid-cols-2 gap-4">
          {/* PM 1 Selector */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">
              {language === 'pl' ? 'Opiekun 1' : 'Manager 1'}
            </label>
            <select
              value={pm1?.pmId || ''}
              onChange={(e) => {
                const selected = pmMetrics.find(pm => pm.pmId === e.target.value);
                setPm1(selected || null);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              {pmMetrics.map(pm => (
                <option key={pm.pmId} value={pm.pmId}>
                  {pm.pmName} (Score: {pm.reliabilityScore})
                </option>
              ))}
            </select>
          </div>

          {/* PM 2 Selector */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">
              {language === 'pl' ? 'Opiekun 2' : 'Manager 2'}
            </label>
            <select
              value={pm2?.pmId || ''}
              onChange={(e) => {
                const selected = pmMetrics.find(pm => pm.pmId === e.target.value);
                setPm2(selected || null);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              {pmMetrics.map(pm => (
                <option key={pm.pmId} value={pm.pmId}>
                  {pm.pmName} (Score: {pm.reliabilityScore})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      {pm1 && pm2 && (
        <div className="p-6">
          {/* PM Headers */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-right">
              <div className="flex items-center justify-end gap-3 mb-2">
                {pm1.pmAvatar && (
                  <img src={pm1.pmAvatar} alt={pm1.pmName} className="w-12 h-12 rounded-full object-cover" />
                )}
                <div>
                  <div className="font-semibold text-gray-900">{pm1.pmName}</div>
                  <div className="text-xs text-gray-500">ID: {pm1.pmId.slice(0, 8)}</div>
                </div>
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-400 uppercase tracking-wider">
                {language === 'pl' ? 'Porównanie' : 'Comparison'}
              </div>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-3 mb-2">
                <div>
                  <div className="font-semibold text-gray-900">{pm2.pmName}</div>
                  <div className="text-xs text-gray-500">ID: {pm2.pmId.slice(0, 8)}</div>
                </div>
                {pm2.pmAvatar && (
                  <img src={pm2.pmAvatar} alt={pm2.pmName} className="w-12 h-12 rounded-full object-cover" />
                )}
              </div>
            </div>
          </div>

          {/* Metrics Comparison */}
          <div className="space-y-1">
            {renderComparison(
              'reliabilityScore',
              language === 'pl' ? 'Reliability Score' : 'Reliability Score',
              (val) => `${val}/100`,
              true
            )}

            {renderComparison(
              'totalOffersReceived',
              language === 'pl' ? 'Łączna liczba ofert' : 'Total Offers',
              (val) => val.toString(),
              false // More doesn't mean better
            )}

            {renderComparison(
              'acceptanceRate',
              language === 'pl' ? 'Acceptance Rate' : 'Acceptance Rate',
              (val) => `${val.toFixed(1)}%`,
              true
            )}

            {renderComparison(
              'declineRate',
              language === 'pl' ? 'Decline Rate' : 'Decline Rate',
              (val) => `${val.toFixed(1)}%`,
              false
            )}

            {renderComparison(
              'expiryRate',
              language === 'pl' ? 'Expiry Rate' : 'Expiry Rate',
              (val) => `${val.toFixed(1)}%`,
              false
            )}

            {renderComparison(
              'avgResponseTimeMinutes',
              language === 'pl' ? 'Średni czas odpowiedzi' : 'Avg Response Time',
              (val) => `${val.toFixed(0)} min`,
              false
            )}

            {renderComparison(
              'totalAccepted',
              language === 'pl' ? 'Zaakceptowane' : 'Accepted',
              (val) => val.toString(),
              true
            )}

            {renderComparison(
              'totalDeclined',
              language === 'pl' ? 'Odrzucone' : 'Declined',
              (val) => val.toString(),
              false
            )}

            {renderComparison(
              'totalExpired',
              language === 'pl' ? 'Wygasłe' : 'Expired',
              (val) => val.toString(),
              false
            )}
          </div>

          {/* Winner Badge */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            {pm1.reliabilityScore > pm2.reliabilityScore && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                <Star className="w-6 h-6 text-green-600" />
                <div>
                  <div className="font-semibold text-green-900">
                    {pm1.pmName} {language === 'pl' ? 'wygrywa!' : 'wins!'}
                  </div>
                  <div className="text-sm text-green-700">
                    {language === 'pl' 
                      ? `Wyższy reliability score o ${(pm1.reliabilityScore - pm2.reliabilityScore).toFixed(0)} punktów`
                      : `Higher reliability score by ${(pm1.reliabilityScore - pm2.reliabilityScore).toFixed(0)} points`}
                  </div>
                </div>
              </div>
            )}

            {pm2.reliabilityScore > pm1.reliabilityScore && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                <Star className="w-6 h-6 text-green-600" />
                <div>
                  <div className="font-semibold text-green-900">
                    {pm2.pmName} {language === 'pl' ? 'wygrywa!' : 'wins!'}
                  </div>
                  <div className="text-sm text-green-700">
                    {language === 'pl' 
                      ? `Wyższy reliability score o ${(pm2.reliabilityScore - pm1.reliabilityScore).toFixed(0)} punktów`
                      : `Higher reliability score by ${(pm2.reliabilityScore - pm1.reliabilityScore).toFixed(0)} points`}
                  </div>
                </div>
              </div>
            )}

            {pm1.reliabilityScore === pm2.reliabilityScore && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
                <Minus className="w-6 h-6 text-blue-600" />
                <div>
                  <div className="font-semibold text-blue-900">
                    {language === 'pl' ? 'Remis!' : 'Tie!'}
                  </div>
                  <div className="text-sm text-blue-700">
                    {language === 'pl' 
                      ? 'Obaj opiekunowie mają identyczny reliability score'
                      : 'Both managers have identical reliability score'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Insights */}
          <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="text-sm font-medium text-purple-900 mb-2">
              {language === 'pl' ? 'Kluczowe różnice:' : 'Key differences:'}
            </div>
            <ul className="space-y-1 text-sm text-purple-800">
              {Math.abs(pm1.acceptanceRate - pm2.acceptanceRate) > 10 && (
                <li>
                  • {pm1.acceptanceRate > pm2.acceptanceRate ? pm1.pmName : pm2.pmName} {language === 'pl' ? 'ma znacznie wyższy acceptance rate' : 'has significantly higher acceptance rate'} 
                  ({Math.abs(pm1.acceptanceRate - pm2.acceptanceRate).toFixed(1)}% {language === 'pl' ? 'różnicy' : 'difference'})
                </li>
              )}
              {Math.abs(pm1.avgResponseTimeMinutes - pm2.avgResponseTimeMinutes) > 30 && (
                <li>
                  • {pm1.avgResponseTimeMinutes < pm2.avgResponseTimeMinutes ? pm1.pmName : pm2.pmName} {language === 'pl' ? 'odpowiada szybciej' : 'responds faster'} 
                  ({Math.abs(pm1.avgResponseTimeMinutes - pm2.avgResponseTimeMinutes).toFixed(0)} {language === 'pl' ? 'min różnicy' : 'min difference'})
                </li>
              )}
              {Math.abs(pm1.expiryRate - pm2.expiryRate) > 5 && (
                <li>
                  • {pm1.expiryRate < pm2.expiryRate ? pm1.pmName : pm2.pmName} {language === 'pl' ? 'ma lepsze zarządzanie czasem' : 'has better time management'} 
                  ({Math.abs(pm1.expiryRate - pm2.expiryRate).toFixed(1)}% {language === 'pl' ? 'mniej timeoutów' : 'fewer timeouts'})
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}