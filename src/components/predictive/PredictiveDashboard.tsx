/**
 * PREDICTIVE DASHBOARD
 * 
 * AI-powered expense forecasting and insights
 */

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Target,
  Brain,
  Zap,
  CheckCircle,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useI18n } from '../../contexts/I18nContext';
import {
  generateExpenseForecast,
  generatePredictiveInsights,
} from '../../services/predictiveAnalytics';
import { ExpenseForecast, PredictiveInsight } from '../../types/predictive';

export function PredictiveDashboard() {
  const { locale } = useI18n();
  const [forecast, setForecast] = useState<ExpenseForecast | null>(null);
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPredictions();
  }, []);

  async function loadPredictions() {
    setLoading(true);
    try {
      const forecastData = await generateExpenseForecast({
        scope: 'GLOBAL',
        period: 'MONTH',
      });
      setForecast(forecastData);

      const insightsData = await generatePredictiveInsights({
        scope: 'GLOBAL',
      });
      setInsights(insightsData);
    } catch (error) {
      console.error('Failed to load predictions:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !forecast) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const percentChange = forecast.comparison.percentChange;
  const isIncreasing = percentChange > 0;
  const willExceedBudget = forecast.predictedAmount > 50000; // Mock budget

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Brain className="h-8 w-8 text-indigo-600" />
            {locale === 'pl' ? 'Inteligentna Analiza' : 'Predictive Analytics'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'pl'
              ? 'Prognozowanie wydatków i wykrywanie anomalii z AI'
              : 'AI-powered expense forecasting and anomaly detection'}
          </p>
        </div>

        <Button onClick={loadPredictions}>
          <Zap className="h-4 w-4 mr-2" />
          {locale === 'pl' ? 'Odśwież prognozę' : 'Refresh Forecast'}
        </Button>
      </div>

      {/* Critical Insights */}
      {insights.filter(i => i.severity === 'CRITICAL').length > 0 && (
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-red-900 mb-3">
                {locale === 'pl' ? 'Krytyczne alerty' : 'Critical Alerts'}
              </h2>
              <div className="space-y-3">
                {insights
                  .filter(i => i.severity === 'CRITICAL')
                  .map(insight => (
                    <InsightCard
                      key={insight.id}
                      insight={insight}
                      locale={locale}
                    />
                  ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Forecast Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Forecast */}
        <Card className="col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                {locale === 'pl' ? 'Prognoza na 30 dni' : '30-Day Forecast'}
              </h2>
              <p className="text-sm text-gray-600">
                {locale === 'pl' ? 'Algorytm:' : 'Algorithm:'} {forecast.algorithm} • {locale === 'pl' ? 'Pewność:' : 'Confidence:'} {forecast.confidence}%
              </p>
            </div>

            <Badge className={willExceedBudget ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
              {willExceedBudget ? '⚠️ ' : '✓ '}
              {willExceedBudget
                ? (locale === 'pl' ? 'Przekroczy budżet' : 'Will Exceed')
                : (locale === 'pl' ? 'W budżecie' : 'On Track')}
            </Badge>
          </div>

          {/* Forecast Amount */}
          <div className="mb-6">
            <div className="flex items-baseline gap-3 mb-2">
              <p className="text-4xl font-bold text-indigo-600">
                ${forecast.predictedAmount.toLocaleString()}
              </p>
              <div className="flex items-center gap-1">
                {isIncreasing ? (
                  <TrendingUp className="h-5 w-5 text-red-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-green-600" />
                )}
                <span className={`text-sm font-semibold ${isIncreasing ? 'text-red-600' : 'text-green-600'}`}>
                  {isIncreasing ? '+' : ''}{percentChange.toFixed(1)}%
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              {locale === 'pl' ? 'Zakres:' : 'Range:'} ${forecast.confidenceInterval.lower.toLocaleString()} - ${forecast.confidenceInterval.upper.toLocaleString()}
            </p>
          </div>

          {/* Category Breakdown */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">
              {locale === 'pl' ? 'Prognoza według kategorii:' : 'Forecast by Category:'}
            </p>
            <div className="space-y-2">
              {forecast.byCategory.map((cat) => (
                <div key={cat.category} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{cat.category}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        ${cat.predictedAmount.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={cat.percentOfTotal} className="h-2" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {cat.percentOfTotal.toFixed(0)}%
                  </Badge>
                  {cat.trend === 'INCREASING' && (
                    <TrendingUp className="h-4 w-4 text-red-500" />
                  )}
                  {cat.trend === 'DECREASING' && (
                    <TrendingDown className="h-4 w-4 text-green-500" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-4">
          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Ostatni okres' : 'Last Period'}
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ${forecast.comparison.lastPeriod.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {locale === 'pl' ? 'Poprzedni miesiąc' : 'Previous month'}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Średnia' : 'Average'}
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ${forecast.comparison.averagePeriod.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {locale === 'pl' ? 'Średnia z 3 miesięcy' : '3-month average'}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Punkty danych' : 'Data Points'}
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {forecast.trainingDataPoints}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {locale === 'pl' ? 'Historyczne wydatki' : 'Historical expenses'}
            </p>
          </Card>
        </div>
      </div>

      {/* Key Drivers */}
      {forecast.drivers.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            {locale === 'pl' ? 'Kluczowe czynniki' : 'Key Drivers'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {forecast.drivers.map((driver, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-bold text-indigo-600">
                    {(driver.impact * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 mb-1">{driver.factor}</p>
                  <p className="text-sm text-gray-600">{driver.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Other Insights */}
      {insights.filter(i => i.severity !== 'CRITICAL').length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-600" />
            {locale === 'pl' ? 'Rekomendacje' : 'Recommendations'}
          </h2>

          <div className="space-y-3">
            {insights
              .filter(i => i.severity !== 'CRITICAL')
              .map(insight => (
                <InsightCard
                  key={insight.id}
                  insight={insight}
                  locale={locale}
                />
              ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ============================================================================
// INSIGHT CARD
// ============================================================================

interface InsightCardProps {
  insight: PredictiveInsight;
  locale: string;
}

function InsightCard({ insight, locale }: InsightCardProps) {
  const severityColors = {
    INFO: 'bg-blue-50 border-blue-200',
    WARNING: 'bg-yellow-50 border-yellow-200',
    CRITICAL: 'bg-red-50 border-red-200',
  };

  const severityIcons = {
    INFO: CheckCircle,
    WARNING: AlertTriangle,
    CRITICAL: AlertTriangle,
  };

  const Icon = severityIcons[insight.severity];

  return (
    <div className={`p-4 rounded-lg border-2 ${severityColors[insight.severity]}`}>
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 flex-shrink-0 ${
          insight.severity === 'CRITICAL' ? 'text-red-600' :
          insight.severity === 'WARNING' ? 'text-yellow-600' :
          'text-blue-600'
        }`} />
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900">
              {locale === 'pl' ? insight.title : insight.titleEn}
            </p>
            <Badge variant="secondary" className="text-xs">
              {insight.confidence}% {locale === 'pl' ? 'pewności' : 'confidence'}
            </Badge>
          </div>

          <p className="text-sm text-gray-700 mb-3">
            {locale === 'pl' ? insight.description : insight.descriptionEn}
          </p>

          {insight.recommendations.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-700">
                {locale === 'pl' ? 'Sugerowane działania:' : 'Suggested Actions:'}
              </p>
              {insight.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <Badge variant="outline" className="text-xs">
                    {idx + 1}
                  </Badge>
                  <span className="text-gray-700">
                    {locale === 'pl' ? rec.action : rec.actionEn}
                  </span>
                  {rec.estimatedSavings && (
                    <span className="text-green-600 font-semibold ml-auto">
                      -${rec.estimatedSavings.toLocaleString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
