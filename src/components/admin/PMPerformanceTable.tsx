/**
 * PM PERFORMANCE TABLE
 * 
 * Leaderboard showing individual PM performance metrics
 */

import { Star, TrendingUp, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { PMPerformanceMetrics, formatResponseTime } from '../../services/pmAnalyticsService';

type PMPerformanceTableProps = {
  metrics: PMPerformanceMetrics[];
  language: 'pl' | 'en';
};

export function PMPerformanceTable({ metrics, language }: PMPerformanceTableProps) {
  if (metrics.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <div className="text-gray-400 mb-2">
          {language === 'pl' ? 'Brak danych o performance PM' : 'No PM performance data'}
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl' 
            ? 'Dane pojawią się po wysłaniu pierwszych ofert projektów'
            : 'Data will appear after first project offers are sent'}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-medium text-gray-900">
          {language === 'pl' ? 'Performance Leaderboard' : 'Performance Leaderboard'}
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Ranking opiekunów produkcji według reliability score'
            : 'Production managers ranked by reliability score'}
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Opiekun' : 'Manager'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Reliability' : 'Reliability'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Oferty' : 'Offers'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Acceptance' : 'Acceptance'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Decline' : 'Decline'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Expiry' : 'Expiry'}
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Śr. czas' : 'Avg Time'}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {language === 'pl' ? 'Top powód decline' : 'Top Decline Reason'}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {metrics.map((pm, index) => (
              <tr key={pm.pmId} className="hover:bg-gray-50 transition-colors">
                {/* Rank */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {index === 0 && (
                      <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                        <span className="text-xl">🥇</span>
                      </div>
                    )}
                    {index === 1 && (
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-xl">🥈</span>
                      </div>
                    )}
                    {index === 2 && (
                      <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                        <span className="text-xl">🥉</span>
                      </div>
                    )}
                    {index > 2 && (
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600">
                        {index + 1}
                      </div>
                    )}
                  </div>
                </td>

                {/* PM Name */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    {pm.pmAvatar ? (
                      <img 
                        src={pm.pmAvatar} 
                        alt={pm.pmName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {pm.pmName.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-gray-900">{pm.pmName}</div>
                      <div className="text-xs text-gray-500">PM ID: {pm.pmId.slice(0, 8)}</div>
                    </div>
                  </div>
                </td>

                {/* Reliability Score */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
                    <Star className="w-4 h-4 text-purple-600" />
                    <span className="font-semibold text-purple-900">
                      {pm.reliabilityScore}
                    </span>
                    <span className="text-xs text-purple-600">/100</span>
                  </div>
                </td>

                {/* Total Offers */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="text-sm font-medium text-gray-900">
                    {pm.totalOffersReceived}
                  </div>
                </td>

                {/* Acceptance Rate */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`text-sm font-semibold ${
                      pm.acceptanceRate >= 80 ? 'text-green-600' :
                      pm.acceptanceRate >= 60 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {pm.acceptanceRate.toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      {pm.totalAccepted} <CheckCircle className="w-3 h-3 inline text-green-500" />
                    </div>
                  </div>
                </td>

                {/* Decline Rate */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`text-sm font-semibold ${
                      pm.declineRate <= 15 ? 'text-green-600' :
                      pm.declineRate <= 30 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {pm.declineRate.toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      {pm.totalDeclined} <XCircle className="w-3 h-3 inline text-red-500" />
                    </div>
                  </div>
                </td>

                {/* Expiry Rate */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`text-sm font-semibold ${
                      pm.expiryRate <= 5 ? 'text-green-600' :
                      pm.expiryRate <= 15 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {pm.expiryRate.toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      {pm.totalExpired} <AlertTriangle className="w-3 h-3 inline text-orange-500" />
                    </div>
                  </div>
                </td>

                {/* Avg Response Time */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className={`text-sm font-medium ${
                      pm.avgResponseTimeMinutes <= 60 ? 'text-green-600' :
                      pm.avgResponseTimeMinutes <= 90 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {formatResponseTime(pm.avgResponseTimeMinutes, language)}
                    </span>
                  </div>
                </td>

                {/* Top Decline Reason */}
                <td className="px-6 py-4">
                  {pm.topDeclineReason ? (
                    <div className="text-sm">
                      <div className="text-gray-900 font-medium">
                        {getDeclineReasonLabel(pm.topDeclineReason, language)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {pm.topDeclineReasonCount}x
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400">—</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getDeclineReasonLabel(reason: string, language: 'pl' | 'en'): string {
  const labels: Record<string, { pl: string; en: string }> = {
    'TIME_UNAVAILABLE': { pl: 'Brak dostępności', en: 'Time unavailable' },
    'PROJECT_CONFLICT': { pl: 'Konflikt projektów', en: 'Project conflict' },
    'DEADLINE_TOO_SHORT': { pl: 'Za krótki deadline', en: 'Deadline too short' },
    'BUDGET_TOO_LOW': { pl: 'Niski budżet', en: 'Budget too low' },
    'SCOPE_UNCLEAR': { pl: 'Niejasny scope', en: 'Unclear scope' },
    'OTHER': { pl: 'Inny', en: 'Other' }
  };
  return labels[reason]?.[language] || reason;
}
