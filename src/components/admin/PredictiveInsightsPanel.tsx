/**
 * PREDICTIVE INSIGHTS PANEL
 * 
 * Shows AI-powered predictions and recommendations
 */

import { TrendingUp, TrendingDown, Minus, AlertTriangle, Target, Zap, CheckCircle } from 'lucide-react';
import { PMTrendDataPoint } from '../../services/pmAnalyticsService';
import { 
  predictAcceptanceRate,
  forecastCapacity,
  detectAnomalies,
  recommendPMPoolSize
} from '../../services/pmAnalyticsPredictionsService';
import { useOrders } from '../../contexts/OrderContext';
import { mockTalents } from '../../data/mockTalents';
import { calculatePMTrends } from '../../services/pmAnalyticsService';

type PredictiveInsightsPanelProps = {
  language: 'pl' | 'en';
};

export function PredictiveInsightsPanel({ language }: PredictiveInsightsPanelProps) {
  const { orders } = useOrders();
  
  // Calculate trends for predictions
  const trends = calculatePMTrends(orders, 30);
  const currentPMCount = mockTalents.filter(t => 
    t.roles?.includes('PRODUCTION_MANAGER') &&
    t.certifications?.includes('production_management')
  ).length;

  if (trends.length < 7) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-lg font-medium text-purple-900">
            {language === 'pl' ? 'Predykcje AI' : 'AI Predictions'}
          </h3>
        </div>
        <p className="text-sm text-purple-700">
          {language === 'pl'
            ? 'Potrzeba co najmniej 7 dni danych historycznych do generowania predykcji.'
            : 'Need at least 7 days of historical data to generate predictions.'}
        </p>
      </div>
    );
  }

  const prediction = predictAcceptanceRate(trends);
  const capacityForecast = forecastCapacity(trends, currentPMCount);
  const anomalies = detectAnomalies(trends);
  const pmPoolRecommendation = recommendPMPoolSize(trends, currentPMCount);

  return (
    <div className="space-y-6">
      {/* Main Prediction Card */}
      <div className={`border-2 rounded-xl p-6 ${
        prediction.riskLevel === 'HIGH' ? 'bg-gradient-to-br from-red-50 to-orange-50 border-red-300' :
        prediction.riskLevel === 'MEDIUM' ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-300' :
        'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              prediction.riskLevel === 'HIGH' ? 'bg-red-100' :
              prediction.riskLevel === 'MEDIUM' ? 'bg-yellow-100' :
              'bg-green-100'
            }`}>
              {prediction.trend === 'IMPROVING' && <TrendingUp className="w-6 h-6 text-green-600" />}
              {prediction.trend === 'DECLINING' && <TrendingDown className="w-6 h-6 text-red-600" />}
              {prediction.trend === 'STABLE' && <Minus className="w-6 h-6 text-gray-600" />}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {language === 'pl' ? '7-dniowa prognoza' : '7-Day Forecast'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? `Pewność: ${prediction.confidence}%` : `Confidence: ${prediction.confidence}%`}
              </p>
            </div>
          </div>

          {/* Risk Badge */}
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
            prediction.riskLevel === 'HIGH' ? 'bg-red-600 text-white' :
            prediction.riskLevel === 'MEDIUM' ? 'bg-yellow-600 text-white' :
            'bg-green-600 text-white'
          }`}>
            {prediction.riskLevel === 'HIGH' && (language === 'pl' ? 'WYSOKIE RYZYKO' : 'HIGH RISK')}
            {prediction.riskLevel === 'MEDIUM' && (language === 'pl' ? 'ŚREDNIE RYZYKO' : 'MEDIUM RISK')}
            {prediction.riskLevel === 'LOW' && (language === 'pl' ? 'NISKIE RYZYKO' : 'LOW RISK')}
          </div>
        </div>

        {/* Prediction Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-xs text-gray-500 mb-1">
              {language === 'pl' ? 'Przewidywany Acceptance Rate' : 'Predicted Acceptance Rate'}
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {prediction.predictedAcceptanceRate.toFixed(1)}%
            </div>
            <div className={`text-xs mt-1 flex items-center gap-1 ${
              prediction.trend === 'IMPROVING' ? 'text-green-600' :
              prediction.trend === 'DECLINING' ? 'text-red-600' :
              'text-gray-500'
            }`}>
              {prediction.trend === 'IMPROVING' && <TrendingUp className="w-3 h-3" />}
              {prediction.trend === 'DECLINING' && <TrendingDown className="w-3 h-3" />}
              {prediction.trend === 'STABLE' && <Minus className="w-3 h-3" />}
              <span>{prediction.trend}</span>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-xs text-gray-500 mb-1">
              {language === 'pl' ? 'Oczekiwane oferty' : 'Expected Offers'}
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {prediction.expectedOffers}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {language === 'pl' ? 'w ciągu 7 dni' : 'in 7 days'}
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-xs text-gray-500 mb-1">
              {language === 'pl' ? 'Oczekiwane akceptacje' : 'Expected Acceptances'}
            </div>
            <div className="text-2xl font-semibold text-green-600">
              {prediction.expectedAcceptances}
            </div>
            <div className="text-xs text-red-500 mt-1">
              {prediction.expectedDeclines} {language === 'pl' ? 'odrzuceń' : 'declines'}
            </div>
          </div>
        </div>

        {/* Recommendation */}
        <div className={`rounded-lg p-4 ${
          prediction.riskLevel === 'HIGH' ? 'bg-red-100 border border-red-300' :
          prediction.riskLevel === 'MEDIUM' ? 'bg-yellow-100 border border-yellow-300' :
          'bg-green-100 border border-green-300'
        }`}>
          <div className="flex items-start gap-2">
            <Target className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              prediction.riskLevel === 'HIGH' ? 'text-red-700' :
              prediction.riskLevel === 'MEDIUM' ? 'text-yellow-700' :
              'text-green-700'
            }`} />
            <div>
              <div className={`text-sm font-medium mb-1 ${
                prediction.riskLevel === 'HIGH' ? 'text-red-900' :
                prediction.riskLevel === 'MEDIUM' ? 'text-yellow-900' :
                'text-green-900'
              }`}>
                {language === 'pl' ? 'Rekomendacja' : 'Recommendation'}
              </div>
              <div className={`text-sm ${
                prediction.riskLevel === 'HIGH' ? 'text-red-800' :
                prediction.riskLevel === 'MEDIUM' ? 'text-yellow-800' :
                'text-green-800'
              }`}>
                {prediction.recommendation}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Capacity Forecast */}
      {capacityForecast.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">
            {language === 'pl' ? 'Prognoza wykorzystania capacity' : 'Capacity Utilization Forecast'}
          </h4>
          <div className="space-y-2">
            {capacityForecast.map((forecast) => (
              <div key={forecast.date} className="flex items-center gap-3">
                <div className="text-xs text-gray-500 w-24">
                  {new Date(forecast.date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          forecast.utilizationRate > 90 ? 'bg-red-500' :
                          forecast.utilizationRate > 75 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(100, forecast.utilizationRate)}%` }}
                      />
                    </div>
                    <div className="text-xs font-medium text-gray-700 w-12 text-right">
                      {forecast.utilizationRate.toFixed(0)}%
                    </div>
                  </div>
                  {forecast.warning && (
                    <div className="text-xs text-orange-600 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      {forecast.warning}
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-500">
                  {forecast.estimatedOffers} {language === 'pl' ? 'ofert' : 'offers'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PM Pool Size Recommendation */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">
          {language === 'pl' ? 'Rekomendacja rozmiaru zespołu PM' : 'PM Team Size Recommendation'}
        </h4>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            pmPoolRecommendation.adjustment === 'INCREASE' ? 'bg-blue-100' :
            pmPoolRecommendation.adjustment === 'DECREASE' ? 'bg-orange-100' :
            'bg-green-100'
          }`}>
            {pmPoolRecommendation.adjustment === 'INCREASE' && <TrendingUp className="w-6 h-6 text-blue-600" />}
            {pmPoolRecommendation.adjustment === 'DECREASE' && <TrendingDown className="w-6 h-6 text-orange-600" />}
            {pmPoolRecommendation.adjustment === 'MAINTAIN' && <CheckCircle className="w-6 h-6 text-green-600" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="text-sm text-gray-500">
                {language === 'pl' ? 'Obecny stan:' : 'Current:'} {currentPMCount} PM
              </div>
              <div className="text-sm text-gray-500">→</div>
              <div className="text-sm font-semibold text-gray-900">
                {language === 'pl' ? 'Rekomendacja:' : 'Recommended:'} {pmPoolRecommendation.recommendedPMCount} PM
              </div>
              <div className={`px-2 py-1 rounded text-xs font-semibold ${
                pmPoolRecommendation.adjustment === 'INCREASE' ? 'bg-blue-100 text-blue-700' :
                pmPoolRecommendation.adjustment === 'DECREASE' ? 'bg-orange-100 text-orange-700' :
                'bg-green-100 text-green-700'
              }`}>
                {pmPoolRecommendation.adjustment}
              </div>
            </div>
            <div className="text-sm text-gray-700">
              {pmPoolRecommendation.reason}
            </div>
          </div>
        </div>
      </div>

      {/* Anomalies Detection */}
      {anomalies.length > 0 && (
        <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            <h4 className="text-md font-medium text-orange-900">
              {language === 'pl' 
                ? `Wykryte anomalie (${anomalies.length})`
                : `Detected Anomalies (${anomalies.length})`}
            </h4>
          </div>
          <div className="space-y-2">
            {anomalies.slice(0, 5).map((anomaly, idx) => (
              <div
                key={idx}
                className={`rounded-lg p-3 border ${
                  anomaly.severity === 'CRITICAL' ? 'bg-red-100 border-red-300' :
                  anomaly.severity === 'WARNING' ? 'bg-yellow-100 border-yellow-300' :
                  'bg-blue-100 border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        anomaly.severity === 'CRITICAL' ? 'bg-red-600 text-white' :
                        anomaly.severity === 'WARNING' ? 'bg-yellow-600 text-white' :
                        'bg-blue-600 text-white'
                      }`}>
                        {anomaly.severity}
                      </span>
                      <span className="text-xs text-gray-600">
                        {new Date(anomaly.date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                      </span>
                    </div>
                    <div className="text-sm text-gray-800">
                      {anomaly.message}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {anomalies.length > 5 && (
            <div className="text-xs text-gray-500 mt-3 text-center">
              {language === 'pl'
                ? `+ ${anomalies.length - 5} więcej anomalii`
                : `+ ${anomalies.length - 5} more anomalies`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}