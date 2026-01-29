/**
 * BUDGET FORECAST VIEWER
 * 
 * Visual forecast with scenarios, recommendations, and trends
 */

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Target,
  Calendar,
  AlertCircle,
  CheckCircle,
  Flame,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';
import { useI18n } from '../../contexts/I18nContext';
import { BudgetForecast } from '../../types/budget';
import { forecastBudget } from '../../services/budgetService';

interface BudgetForecastViewerProps {
  budgetId: string;
}

export function BudgetForecastViewer({ budgetId }: BudgetForecastViewerProps) {
  const { locale } = useI18n();
  const [forecast, setForecast] = useState<BudgetForecast | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadForecast();
  }, [budgetId]);

  async function loadForecast() {
    setLoading(true);
    try {
      const data = await forecastBudget(budgetId);
      setForecast(data);
    } catch (error) {
      console.error('Failed to load forecast:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      </Card>
    );
  }

  if (!forecast) {
    return (
      <Card className="p-6">
        <p className="text-center text-gray-500">
          {locale === 'pl' ? 'Nie udało się wygenerować prognozy' : 'Failed to generate forecast'}
        </p>
      </Card>
    );
  }

  // Prepare chart data
  const chartData = [];
  const daysTotal = forecast.daysElapsed + forecast.daysRemaining;
  
  for (let day = 0; day <= daysTotal; day++) {
    const date = new Date();
    date.setDate(date.getDate() - forecast.daysElapsed + day);
    
    const dataPoint: any = {
      day,
      date: date.toISOString().split('T')[0],
    };
    
    if (day <= forecast.daysElapsed) {
      // Historical (actual spending)
      dataPoint.actual = (forecast.currentSpent / forecast.daysElapsed) * day;
    }
    
    if (day >= forecast.daysElapsed) {
      // Forecast
      dataPoint.forecast = forecast.currentSpent + (forecast.forecastedBurnRate * (day - forecast.daysElapsed));
      dataPoint.bestCase = forecast.currentSpent + (forecast.forecastedBurnRate * 0.85 * (day - forecast.daysElapsed));
      dataPoint.worstCase = forecast.currentSpent + (forecast.forecastedBurnRate * 1.15 * (day - forecast.daysElapsed));
    }
    
    chartData.push(dataPoint);
  }

  const isOverBudget = forecast.forecastedTotalSpend > (forecast.currentSpent + forecast.averageDailySpend * forecast.daysRemaining);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {locale === 'pl' ? 'Prognoza Budżetu' : 'Budget Forecast'}
            </h2>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? 'Metoda:' : 'Method:'} {forecast.forecastMethod} • {locale === 'pl' ? 'Pewność:' : 'Confidence:'} {forecast.confidence.toFixed(0)}%
            </p>
          </div>

          <Badge className={isOverBudget ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
            {isOverBudget ? (
              <>
                <TrendingUp className="h-4 w-4 mr-1" />
                {locale === 'pl' ? 'Przekroczenie' : 'Overrun'}
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-1" />
                {locale === 'pl' ? 'Na torze' : 'On Track'}
              </>
            )}
          </Badge>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700 mb-1">
              {locale === 'pl' ? 'Bieżące wydatki' : 'Current Spending'}
            </p>
            <p className="text-2xl font-bold text-blue-900">
              ${forecast.currentSpent.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-700 mb-1">
              {locale === 'pl' ? 'Prognoza końcowa' : 'Forecasted Total'}
            </p>
            <p className="text-2xl font-bold text-purple-900">
              ${forecast.forecastedTotalSpend.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-orange-50 rounded-lg">
            <p className="text-sm text-orange-700 mb-1">
              {locale === 'pl' ? 'Burn rate' : 'Burn Rate'}
            </p>
            <p className="text-2xl font-bold text-orange-900">
              ${forecast.currentBurnRate.toFixed(0)}/day
            </p>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-700 mb-1">
              {locale === 'pl' ? 'Dni pozostało' : 'Days Remaining'}
            </p>
            <p className="text-2xl font-bold text-green-900">
              {forecast.daysRemaining}
            </p>
          </div>
        </div>
      </Card>

      {/* Forecast Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Wykres prognozy' : 'Forecast Chart'}
        </h3>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="day"
                label={{ value: locale === 'pl' ? 'Dzień' : 'Day', position: 'insideBottom', offset: -5 }}
              />
              <YAxis
                label={{ value: '$', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip
                formatter={(value: any) => `$${value.toLocaleString()}`}
                labelFormatter={(label) => `${locale === 'pl' ? 'Dzień' : 'Day'} ${label}`}
              />
              <Legend />
              
              {/* Best/Worst case area */}
              <Area
                type="monotone"
                dataKey="worstCase"
                stroke="none"
                fill="#fee2e2"
                fillOpacity={0.3}
                name={locale === 'pl' ? 'Najgorszy scenariusz' : 'Worst Case'}
              />
              <Area
                type="monotone"
                dataKey="bestCase"
                stroke="none"
                fill="#d1fae5"
                fillOpacity={0.3}
                name={locale === 'pl' ? 'Najlepszy scenariusz' : 'Best Case'}
              />
              
              {/* Actual spending */}
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={false}
                name={locale === 'pl' ? 'Rzeczywiste' : 'Actual'}
              />
              
              {/* Forecast */}
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name={locale === 'pl' ? 'Prognoza' : 'Forecast'}
              />
              
              {/* Current day marker */}
              <ReferenceLine
                x={forecast.daysElapsed}
                stroke="#6b7280"
                strokeDasharray="3 3"
                label={{
                  value: locale === 'pl' ? 'Dzisiaj' : 'Today',
                  position: 'top',
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Scenarios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Best Case */}
        <Card className="p-6 bg-green-50 border-2 border-green-200">
          <div className="flex items-center gap-2 mb-3">
            <ThumbsUp className="h-5 w-5 text-green-600" />
            <h3 className="font-semibold text-green-900">
              {locale === 'pl' ? 'Najlepszy scenariusz' : 'Best Case'}
            </h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-green-700">
                {locale === 'pl' ? 'Całkowite wydatki:' : 'Total Spending:'}
              </p>
              <p className="text-xl font-bold text-green-900">
                ${forecast.bestCase.totalSpend.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-green-700">
                {locale === 'pl' ? 'Oszczędności:' : 'Savings:'}
              </p>
              <p className="text-lg font-semibold text-green-900">
                ${forecast.bestCase.savings.toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-green-600">
              {locale === 'pl' ? 'Przy redukcji wydatków o 15%' : 'With 15% spending reduction'}
            </p>
          </div>
        </Card>

        {/* Current Forecast */}
        <Card className="p-6 bg-blue-50 border-2 border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-blue-900">
              {locale === 'pl' ? 'Aktualna prognoza' : 'Current Forecast'}
            </h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-blue-700">
                {locale === 'pl' ? 'Prognoza:' : 'Forecasted:'}
              </p>
              <p className="text-xl font-bold text-blue-900">
                ${forecast.forecastedTotalSpend.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-blue-700">
                {locale === 'pl' ? 'Zakończenie:' : 'Depletion:'}
              </p>
              <p className="text-lg font-semibold text-blue-900">
                {new Date(forecast.forecastedEndDate).toLocaleDateString()}
              </p>
            </div>
            <p className="text-xs text-blue-600">
              {locale === 'pl' ? 'Przy obecnym tempie wydatków' : 'At current burn rate'}
            </p>
          </div>
        </Card>

        {/* Worst Case */}
        <Card className="p-6 bg-red-50 border-2 border-red-200">
          <div className="flex items-center gap-2 mb-3">
            <ThumbsDown className="h-5 w-5 text-red-600" />
            <h3 className="font-semibold text-red-900">
              {locale === 'pl' ? 'Najgorszy scenariusz' : 'Worst Case'}
            </h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-red-700">
                {locale === 'pl' ? 'Całkowite wydatki:' : 'Total Spending:'}
              </p>
              <p className="text-xl font-bold text-red-900">
                ${forecast.worstCase.totalSpend.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-red-700">
                {locale === 'pl' ? 'Przekroczenie:' : 'Overrun:'}
              </p>
              <p className="text-lg font-semibold text-red-900">
                +${forecast.worstCase.overrun.toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-red-600">
              {locale === 'pl' ? 'Przy wzroście wydatków o 15%' : 'With 15% spending increase'}
            </p>
          </div>
        </Card>
      </div>

      {/* Recommendations */}
      {forecast.recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Rekomendacje' : 'Recommendations'}
          </h3>
          
          <div className="space-y-3">
            {forecast.recommendations.map((rec, idx) => {
              const priorityColor = {
                HIGH: 'bg-red-50 border-red-200 text-red-900',
                MEDIUM: 'bg-yellow-50 border-yellow-200 text-yellow-900',
                LOW: 'bg-green-50 border-green-200 text-green-900',
              }[rec.priority];

              const priorityIcon = {
                HIGH: AlertCircle,
                MEDIUM: Flame,
                LOW: CheckCircle,
              }[rec.priority];

              const Icon = priorityIcon;

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border-2 ${priorityColor}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold">
                          {locale === 'pl' ? rec.message : rec.messageEn}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm opacity-80">
                        {rec.type === 'REDUCE_SPENDING' && (locale === 'pl' ? 'Ogranicz wydatki aby zmieścić się w budżecie' : 'Reduce spending to stay within budget')}
                        {rec.type === 'INCREASE_BUDGET' && (locale === 'pl' ? 'Rozważ zwiększenie budżetu' : 'Consider increasing budget')}
                        {rec.type === 'EXTEND_PERIOD' && (locale === 'pl' ? 'Rozważ przedłużenie okresu' : 'Consider extending period')}
                        {rec.type === 'ALL_GOOD' && (locale === 'pl' ? 'Kontynuuj obecną strategię' : 'Continue current strategy')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Actions */}
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Eksportuj prognozę' : 'Export Forecast'}
          </Button>
          <Button>
            {locale === 'pl' ? 'Dostosuj budżet' : 'Adjust Budget'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
