/**
 * PM CAPACITY ANALYTICS
 * 
 * Admin view of PM capacity utilization, saturation, and decline analysis
 */

import { Users, TrendingUp, AlertTriangle, Activity } from 'lucide-react';
import { Order } from '../../contexts/OrderContext';
import { mockTalents } from '../../data/mockTalents';
import { calculateCurrentCapacity, getMaxUnitsForPreference } from '../../services/pmLoadScoreService';

type PMCapacityAnalyticsProps = {
  orders: Order[];
  language: 'pl' | 'en';
};

type PMCapacityData = {
  pmId: string;
  pmName: string;
  pmAvatar?: string;
  currentUnits: number;
  maxUnits: number;
  activeProjects: number;
  saturationPercentage: number;
  declineDueToCapacity: number;
  avgResponseTimeMinutes: number;
  preference: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE';
};

export function PMCapacityAnalytics({ orders, language }: PMCapacityAnalyticsProps) {
  // Calculate capacity data for each PM
  const pmCapacityData: PMCapacityData[] = mockTalents
    .filter(talent => 
      talent.roles?.includes('PRODUCTION_MANAGER') &&
      talent.certifications?.includes('production_management')
    )
    .map(talent => {
      const capacity = calculateCurrentCapacity(talent.userId, orders);
      
      // Get PM preference (mock - should come from user settings)
      const preference: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE' = 'BALANCED';
      const maxUnits = getMaxUnitsForPreference(preference);

      // Calculate saturation
      const saturationPercentage = maxUnits > 0 
        ? Math.min(100, (capacity.currentUnits / maxUnits) * 100)
        : 0;

      // Count declines due to capacity (mock - should track in events)
      const declineDueToCapacity = orders.filter(order => 
        order.productionManagerDeclineReason === 'CAPACITY_EXCEEDED' &&
        order.productionManagerId === talent.userId
      ).length;

      // Calculate avg response time (mock)
      const avgResponseTimeMinutes = 45; // TODO: calculate from actual PM events

      return {
        pmId: talent.userId,
        pmName: talent.name,
        pmAvatar: talent.avatar,
        currentUnits: capacity.currentUnits,
        maxUnits,
        activeProjects: capacity.activeProjectCount,
        saturationPercentage,
        declineDueToCapacity,
        avgResponseTimeMinutes,
        preference
      };
    })
    .sort((a, b) => b.saturationPercentage - a.saturationPercentage);

  // Calculate aggregate metrics
  const totalPMs = pmCapacityData.length;
  const avgSaturation = pmCapacityData.reduce((sum, pm) => sum + pm.saturationPercentage, 0) / totalPMs || 0;
  const overloadedPMs = pmCapacityData.filter(pm => pm.saturationPercentage > 100).length;
  const nearCapacityPMs = pmCapacityData.filter(pm => pm.saturationPercentage > 80 && pm.saturationPercentage <= 100).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {/* Total PMs */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Łącznie PM' : 'Total PMs'}
            </div>
            <Users className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{totalPMs}</div>
        </div>

        {/* Avg Saturation */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Śr. obciążenie' : 'Avg Saturation'}
            </div>
            <Activity className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{avgSaturation.toFixed(0)}%</div>
        </div>

        {/* Overloaded */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Przeciążeni' : 'Overloaded'}
            </div>
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-red-600">{overloadedPMs}</div>
        </div>

        {/* Near Capacity */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Blisko limitu' : 'Near Capacity'}
            </div>
            <TrendingUp className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{nearCapacityPMs}</div>
        </div>
      </div>

      {/* PM Capacity Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-medium text-gray-900">
            {language === 'pl' ? 'Obciążenie PM' : 'PM Capacity Overview'}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  PM
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'pl' ? 'Projekty' : 'Projects'}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Units
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'pl' ? 'Obciążenie' : 'Saturation'}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'pl' ? 'Preferencja' : 'Preference'}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'pl' ? 'Odrzucenia (capacity)' : 'Declines (capacity)'}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'pl' ? 'Śr. czas odpowiedzi' : 'Avg Response'}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pmCapacityData.map((pm) => (
                <tr key={pm.pmId} className="hover:bg-gray-50">
                  {/* PM Name */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {pm.pmAvatar && (
                        <img 
                          src={pm.pmAvatar} 
                          alt={pm.pmName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900">{pm.pmName}</div>
                        <div className="text-xs text-gray-500">{pm.pmId.slice(0, 8)}</div>
                      </div>
                    </div>
                  </td>

                  {/* Active Projects */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="text-sm text-gray-900">{pm.activeProjects}</span>
                  </td>

                  {/* Units */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`text-sm font-semibold ${
                      pm.currentUnits > pm.maxUnits ? 'text-red-600' :
                      pm.currentUnits > pm.maxUnits * 0.8 ? 'text-orange-600' :
                      'text-gray-900'
                    }`}>
                      {pm.currentUnits}/{pm.maxUnits}
                    </span>
                  </td>

                  {/* Saturation Bar */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            pm.saturationPercentage > 100 ? 'bg-red-500' :
                            pm.saturationPercentage > 80 ? 'bg-orange-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(100, pm.saturationPercentage)}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium ${
                        pm.saturationPercentage > 100 ? 'text-red-600' :
                        pm.saturationPercentage > 80 ? 'text-orange-600' :
                        'text-gray-600'
                      }`}>
                        {pm.saturationPercentage.toFixed(0)}%
                      </span>
                    </div>
                  </td>

                  {/* Preference */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pm.preference === 'CONSERVATIVE' ? 'bg-blue-100 text-blue-700' :
                      pm.preference === 'AGGRESSIVE' ? 'bg-purple-100 text-purple-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {pm.preference}
                    </span>
                  </td>

                  {/* Declines (capacity) */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="text-sm text-gray-900">{pm.declineDueToCapacity}</span>
                  </td>

                  {/* Avg Response Time */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="text-sm text-gray-600">{pm.avgResponseTimeMinutes} min</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      {(overloadedPMs > 0 || nearCapacityPMs > totalPMs / 2) && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-medium text-orange-900 mb-1">
                {language === 'pl' ? 'Rekomendacje:' : 'Recommendations:'}
              </div>
              <ul className="text-sm text-orange-800 space-y-1">
                {overloadedPMs > 0 && (
                  <li>
                    • {language === 'pl' 
                      ? `${overloadedPMs} PM przekracza limit capacity — rozważ redystrybucję projektów lub onboarding nowych PM`
                      : `${overloadedPMs} PM(s) exceeding capacity — consider redistributing projects or onboarding new PMs`}
                  </li>
                )}
                {nearCapacityPMs > totalPMs / 2 && (
                  <li>
                    • {language === 'pl'
                      ? 'Ponad połowa PM blisko limitu — zwiększ team size lub optymalizuj projektowanie scope'
                      : 'Over half of PMs near capacity — increase team size or optimize project scoping'}
                  </li>
                )}
                {avgSaturation > 75 && (
                  <li>
                    • {language === 'pl'
                      ? `Średnie obciążenie: ${avgSaturation.toFixed(0)}% — planuj buffer na nieprzewidziane projekty`
                      : `Average saturation: ${avgSaturation.toFixed(0)}% — plan buffer for unexpected projects`}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
