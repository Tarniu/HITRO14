/**
 * SURCHARGE ANALYTICS DASHBOARD
 * 
 * Detailed analytics for surcharges and rate rules
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Percent, Award } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';
import { SurchargeAnalytics, TimePeriod } from '../../types/analytics';
import { getSurchargeAnalytics } from '../../services/analyticsService';
import { KPICard } from './KPICard';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function SurchargeAnalyticsDashboard() {
  const { locale } = useI18n();
  const [period, setPeriod] = useState<TimePeriod>('LAST_30_DAYS');
  const [analytics, setAnalytics] = useState<SurchargeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  async function loadAnalytics() {
    setLoading(true);
    try {
      const data = await getSurchargeAnalytics(period);
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load surcharge analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !analytics) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const totalRevenue = analytics.byRuleType.reduce((sum, r) => sum + r.totalRevenue, 0);
  const totalOccurrences = analytics.byRuleType.reduce((sum, r) => sum + r.occurrences, 0);
  const avgAcceptanceRate = analytics.byRuleType.reduce((sum, r) => sum + r.clientAcceptanceRate, 0) / analytics.byRuleType.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {locale === 'pl' ? 'Analityka Dopłat' : 'Surcharge Analytics'}
        </h1>
        <p className="text-gray-600">
          {locale === 'pl' 
            ? 'Szczegółowa analiza reguł dopłat i ich efektywności'
            : 'Detailed analysis of surcharge rules and their effectiveness'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title={locale === 'pl' ? 'Całkowity przychód z dopłat' : 'Total Surcharge Revenue'}
          value={`$${totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="green"
        />
        
        <KPICard
          title={locale === 'pl' ? 'Liczba dopłat' : 'Total Surcharges'}
          value={totalOccurrences.toString()}
          icon={TrendingUp}
          color="blue"
        />
        
        <KPICard
          title={locale === 'pl' ? 'Średnia akceptacja' : 'Avg Acceptance Rate'}
          value={`${avgAcceptanceRate.toFixed(0)}%`}
          icon={Percent}
          color="purple"
          highlight={avgAcceptanceRate >= 75}
        />
        
        <KPICard
          title={locale === 'pl' ? 'Użycie alternatywnych dat' : 'Alternative Dates Usage'}
          value={`${analytics.alternativeDatesUsage.acceptanceRate.toFixed(0)}%`}
          subtitle={`$${analytics.alternativeDatesUsage.totalSavings.toLocaleString()} ${locale === 'pl' ? 'oszczędności' : 'saved'}`}
          icon={Award}
          color="green"
        />
      </div>

      {/* By Rule Type - Bar Chart */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Przychód według typu reguły' : 'Revenue by Rule Type'}
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.byRuleType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="ruleType" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value: number) => `$${value.toLocaleString()}`}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '12px',
                }}
              />
              <Legend />
              <Bar 
                dataKey="totalRevenue" 
                fill="#4f46e5" 
                name={locale === 'pl' ? 'Przychód' : 'Revenue'}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* By Day of Week */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Dopłaty według dnia tygodnia' : 'Surcharges by Day of Week'}
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.byDayOfWeek}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="dayName" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value: number) => `$${value.toLocaleString()}`}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '12px',
                }}
              />
              <Legend />
              <Bar 
                dataKey="orders" 
                fill="#10b981" 
                name={locale === 'pl' ? 'Zamówienia' : 'Orders'}
                radius={[8, 8, 0, 0]}
              />
              <Bar 
                dataKey="avgSurcharge" 
                fill="#f59e0b" 
                name={locale === 'pl' ? 'Średnia dopłata' : 'Avg Surcharge'}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Top & Least Accepted */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Surcharges */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Najbardziej dochodowe dopłaty' : 'Top Revenue Surcharges'}
          </h2>
          <div className="space-y-3">
            {analytics.topSurcharges.map((surcharge, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{surcharge.ruleName}</p>
                    <p className="text-sm text-gray-600">
                      {surcharge.occurrences} {locale === 'pl' ? 'wystąpień' : 'occurrences'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    ${surcharge.totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    ${surcharge.avgAmount.toLocaleString()} {locale === 'pl' ? 'śr.' : 'avg'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Least Accepted */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Najczęściej odrzucane dopłaty' : 'Least Accepted Surcharges'}
          </h2>
          <div className="space-y-3">
            {analytics.leastAccepted.map((surcharge, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{surcharge.ruleName}</p>
                    <p className="text-sm text-gray-600">
                      {surcharge.occurrences} {locale === 'pl' ? 'wystąpień' : 'occurrences'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-600">
                    {surcharge.rejectionRate}% {locale === 'pl' ? 'odrzuceń' : 'rejected'}
                  </p>
                  <p className="text-sm text-gray-600">
                    ${surcharge.lostRevenue.toLocaleString()} {locale === 'pl' ? 'stracone' : 'lost'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Stacking Analysis */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Analiza stackowania reguł' : 'Rule Stacking Analysis'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-700 mb-1">
              {locale === 'pl' ? 'Pojedyncza reguła' : 'Single Rule'}
            </p>
            <p className="text-2xl font-bold text-blue-900">
              {analytics.stackingAnalysis.singleRuleOrders}
            </p>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-700 mb-1">
              {locale === 'pl' ? 'Wiele reguł' : 'Multiple Rules'}
            </p>
            <p className="text-2xl font-bold text-purple-900">
              {analytics.stackingAnalysis.multipleRulesOrders}
            </p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 mb-1">
              {locale === 'pl' ? 'Średnio reguł' : 'Avg Rules'}
            </p>
            <p className="text-2xl font-bold text-green-900">
              {analytics.stackingAnalysis.avgRulesPerOrder.toFixed(1)}
            </p>
          </div>
          
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-sm text-orange-700 mb-1">
              {locale === 'pl' ? 'Przychód ze stackowania' : 'Stacked Revenue'}
            </p>
            <p className="text-2xl font-bold text-orange-900">
              ${analytics.stackingAnalysis.stackedRevenue.toLocaleString()}
            </p>
          </div>
        </div>
      </Card>

      {/* Alternative Dates Impact */}
      <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300">
        <div className="flex items-start gap-4">
          <Award className="h-8 w-8 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-green-900 mb-2">
              {locale === 'pl' ? 'Wpływ sugestii alternatywnych dat' : 'Alternative Dates Impact'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-green-700">
                  {locale === 'pl' ? 'Sugestii pokazanych' : 'Suggestions Shown'}
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {analytics.alternativeDatesUsage.totalSuggestions}
                </p>
              </div>
              <div>
                <p className="text-sm text-green-700">
                  {locale === 'pl' ? 'Zaakceptowanych' : 'Accepted'}
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {analytics.alternativeDatesUsage.acceptedSuggestions}
                </p>
              </div>
              <div>
                <p className="text-sm text-green-700">
                  {locale === 'pl' ? 'Wskaźnik akceptacji' : 'Acceptance Rate'}
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {analytics.alternativeDatesUsage.acceptanceRate.toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-green-700">
                  {locale === 'pl' ? 'Oszczędności klientów' : 'Client Savings'}
                </p>
                <p className="text-2xl font-bold text-green-900">
                  ${analytics.alternativeDatesUsage.totalSavings.toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-sm text-green-700 mt-3">
              💡 {locale === 'pl'
                ? 'Klienci zaoszczędzili średnio $' + analytics.alternativeDatesUsage.avgSavings.toLocaleString() + ' wybierając alternatywne daty!'
                : 'Clients saved an average of $' + analytics.alternativeDatesUsage.avgSavings.toLocaleString() + ' by choosing alternative dates!'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
