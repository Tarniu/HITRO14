/**
 * PM PERFORMANCE TRENDS
 * 
 * Visual chart showing PM performance over time
 */

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { PMPerformanceMetrics } from '../../types/core';

type PMPerformanceTrendsProps = {
  metrics: Array<{
    date: string;
    performanceScore: number;
    successFeeRate: number;
    onTimeRate: number;
  }>;
  language: 'pl' | 'en';
};

export function PMPerformanceTrends({ metrics, language }: PMPerformanceTrendsProps) {
  if (metrics.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Zbierz więcej danych aby zobaczyć trendy.'
            : 'Collect more data to see trends.'}
        </p>
      </div>
    );
  }

  // Calculate trends
  const avgPerformance = metrics.reduce((sum, m) => sum + m.performanceScore, 0) / metrics.length;
  const avgSuccessFeeRate = metrics.reduce((sum, m) => sum + m.successFeeRate, 0) / metrics.length;
  const avgOnTimeRate = metrics.reduce((sum, m) => sum + m.onTimeRate, 0) / metrics.length;

  // Calculate trend direction (last 3 vs previous 3)
  const recentMetrics = metrics.slice(-3);
  const previousMetrics = metrics.slice(-6, -3);
  
  const recentAvg = recentMetrics.length > 0
    ? recentMetrics.reduce((sum, m) => sum + m.performanceScore, 0) / recentMetrics.length
    : avgPerformance;
  
  const previousAvg = previousMetrics.length > 0
    ? previousMetrics.reduce((sum, m) => sum + m.performanceScore, 0) / previousMetrics.length
    : avgPerformance;

  const trend = recentAvg > previousAvg + 5 ? 'up' : 
                recentAvg < previousAvg - 5 ? 'down' : 'stable';

  const TrendIcon = trend === 'up' ? TrendingUp : 
                    trend === 'down' ? TrendingDown : Minus;

  const trendColor = trend === 'up' ? 'text-green-600' :
                     trend === 'down' ? 'text-red-600' : 'text-gray-600';

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <TrendIcon className={`w-5 h-5 ${trendColor}`} />
          {language === 'pl' ? 'Trendy wydajności' : 'Performance Trends'}
        </h3>
      </div>

      {/* Stats Grid */}
      <div className="p-6">
        <div className="grid grid-cols-3 gap-6">
          {/* Avg Performance */}
          <div>
            <div className="text-sm text-gray-600 mb-2">
              {language === 'pl' ? 'Średnia wydajność' : 'Avg Performance'}
            </div>
            <div className="text-3xl font-bold text-purple-700">
              {avgPerformance.toFixed(0)}%
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <TrendIcon className={`w-4 h-4 ${trendColor}`} />
              <span className={trendColor}>
                {trend === 'up' && (language === 'pl' ? 'Rośnie' : 'Improving')}
                {trend === 'down' && (language === 'pl' ? 'Spada' : 'Declining')}
                {trend === 'stable' && (language === 'pl' ? 'Stabilne' : 'Stable')}
              </span>
            </div>
          </div>

          {/* Success Fee Rate */}
          <div>
            <div className="text-sm text-gray-600 mb-2">
              {language === 'pl' ? 'Success Fee Rate' : 'Success Fee Rate'}
            </div>
            <div className="text-3xl font-bold text-green-700">
              {avgSuccessFeeRate.toFixed(0)}%
            </div>
            <div className="mt-2 text-xs text-gray-600">
              {language === 'pl' ? 'średnio z base fee' : 'avg of base fee'}
            </div>
          </div>

          {/* On-Time Rate */}
          <div>
            <div className="text-sm text-gray-600 mb-2">
              {language === 'pl' ? 'On-Time Rate' : 'On-Time Rate'}
            </div>
            <div className="text-3xl font-bold text-blue-700">
              {avgOnTimeRate.toFixed(0)}%
            </div>
            <div className="mt-2 text-xs text-gray-600">
              {metrics.filter(m => m.onTimeRate === 100).length}/{metrics.length} {language === 'pl' ? 'na czas' : 'on time'}
            </div>
          </div>
        </div>

        {/* Simple bar chart */}
        <div className="mt-6">
          <div className="text-sm font-medium text-gray-700 mb-3">
            {language === 'pl' ? 'Ostatnie projekty:' : 'Recent projects:'}
          </div>
          <div className="space-y-2">
            {metrics.slice(-5).reverse().map((metric, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="text-xs text-gray-600 w-20">
                  {new Date(metric.date).toLocaleDateString()}
                </div>
                <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      metric.performanceScore >= 90 ? 'bg-green-500' :
                      metric.performanceScore >= 75 ? 'bg-blue-500' :
                      metric.performanceScore >= 60 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${metric.performanceScore}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-900">
                    {metric.performanceScore.toFixed(0)}%
                  </div>
                </div>
                <div className="text-xs text-gray-600 w-16 text-right">
                  +{metric.successFeeRate.toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
