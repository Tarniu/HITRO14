/**
 * CLIENT INSIGHTS DASHBOARD
 * 
 * Deep dive into client behavior, patterns, and insights
 */

import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, AlertTriangle, Award, DollarSign, Target } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { useI18n } from '../../contexts/I18nContext';
import { ClientInsights, TimePeriod } from '../../types/analytics';
import { getClientInsights } from '../../services/analyticsService';
import { KPICard } from './KPICard';

export function ClientInsightsDashboard() {
  const { locale } = useI18n();
  const [period, setPeriod] = useState<TimePeriod>('LAST_30_DAYS');
  const [insights, setInsights] = useState<ClientInsights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [period]);

  async function loadInsights() {
    setLoading(true);
    try {
      const data = await getClientInsights(period);
      setInsights(data);
    } catch (error) {
      console.error('Failed to load client insights:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !insights) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {locale === 'pl' ? 'Insighty Klientów' : 'Client Insights'}
        </h1>
        <p className="text-gray-600">
          {locale === 'pl' 
            ? 'Analiza zachowań, preferencji i wzorców klientów'
            : 'Analysis of client behavior, preferences, and patterns'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title={locale === 'pl' ? 'Średnia wartość zamówienia' : 'Avg Order Value'}
          value={`$${insights.behaviorPatterns.avgOrderValue.toLocaleString()}`}
          icon={DollarSign}
          color="green"
        />
        
        <KPICard
          title={locale === 'pl' ? 'Zamówień/miesiąc' : 'Orders per Month'}
          value={insights.behaviorPatterns.ordersPerMonth.toFixed(1)}
          icon={TrendingUp}
          color="blue"
        />
        
        <KPICard
          title={locale === 'pl' ? 'Akceptacja dopłat' : 'Surcharge Acceptance'}
          value={`${insights.behaviorPatterns.surchargeAcceptanceRate}%`}
          icon={Target}
          color="purple"
          highlight={insights.behaviorPatterns.surchargeAcceptanceRate >= 75}
        />
        
        <KPICard
          title={locale === 'pl' ? 'Średni LTV' : 'Avg LTV'}
          value={`$${insights.lifetimeValue.avgLTV.toLocaleString()}`}
          icon={Award}
          color="indigo"
        />
      </div>

      {/* Behavior Patterns */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Wzorce zachowań' : 'Behavior Patterns'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              {locale === 'pl' ? 'Preferowane dni' : 'Preferred Days'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {insights.behaviorPatterns.preferredDays.map((day) => (
                <Badge key={day} className="bg-indigo-100 text-indigo-800">
                  {day}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              {locale === 'pl' ? 'Preferowane godziny' : 'Preferred Times'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {insights.behaviorPatterns.preferredTimes.map((time) => (
                <Badge key={time} className="bg-purple-100 text-purple-800">
                  {time}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Price Sensitivity */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Wrażliwość cenowa' : 'Price Sensitivity'}
        </h2>
        
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                {locale === 'pl' ? 'Wskaźnik wrażliwości' : 'Sensitivity Score'}
              </span>
              <span className="text-sm font-bold text-gray-900">
                {insights.priceSensitivity.sensitivityScore}/100
              </span>
            </div>
            <Progress 
              value={insights.priceSensitivity.sensitivityScore} 
              className="h-3"
            />
            <p className="text-xs text-gray-500 mt-1">
              {insights.priceSensitivity.sensitivityScore < 40 
                ? (locale === 'pl' ? 'Niska wrażliwość - klienci akceptują wyższe ceny' : 'Low sensitivity - clients accept higher prices')
                : insights.priceSensitivity.sensitivityScore < 70
                ? (locale === 'pl' ? 'Średnia wrażliwość - balansuj cenę i wartość' : 'Medium sensitivity - balance price and value')
                : (locale === 'pl' ? 'Wysoka wrażliwość - klienci bardzo cenowi' : 'High sensitivity - very price-conscious clients')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">
                {locale === 'pl' ? 'Wskaźnik porzuceń' : 'Abandonment Rate'}
              </p>
              <p className="text-xl font-bold text-gray-900">
                {insights.priceSensitivity.abandonmentRate}%
              </p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">
                {locale === 'pl' ? 'Średnia akceptowana dopłata' : 'Avg Accepted Surcharge'}
              </p>
              <p className="text-xl font-bold text-gray-900">
                ${insights.priceSensitivity.avgSurchargeAccepted.toLocaleString()}
              </p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">
                {locale === 'pl' ? 'Częstość negocjacji' : 'Negotiation Frequency'}
              </p>
              <p className="text-xl font-bold text-gray-900">
                {insights.priceSensitivity.negotiationFrequency}%
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Change Order Patterns */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Wzorce Change Orders' : 'Change Order Patterns'}
        </h2>
        
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-2">
            {locale === 'pl' ? 'Średnio CO na projekt:' : 'Avg COs per project:'}
          </p>
          <p className="text-3xl font-bold text-gray-900">
            {insights.changeOrderPatterns.avgChangeOrdersPerProject.toFixed(1)}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">
            {locale === 'pl' ? 'Najczęstsze powody:' : 'Most Common Reasons:'}
          </h3>
          {insights.changeOrderPatterns.mostCommonReasons.map((reason, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{reason.type}</p>
                  <p className="text-sm text-gray-600">
                    {reason.count} {locale === 'pl' ? 'wystąpień' : 'occurrences'} • ${reason.avgAmount.toLocaleString()} {locale === 'pl' ? 'śr.' : 'avg'}
                  </p>
                </div>
              </div>
              <Badge className="bg-green-100 text-green-800">
                {reason.acceptanceRate}% {locale === 'pl' ? 'akceptacji' : 'accepted'}
              </Badge>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm font-semibold text-blue-900 mb-2">
            {locale === 'pl' ? 'Wybór alternatyw:' : 'Alternative Selection:'}
          </p>
          <p className="text-2xl font-bold text-blue-900">
            {insights.changeOrderPatterns.alternativeSelectionRate}%
          </p>
          <p className="text-sm text-blue-700 mt-1">
            {locale === 'pl' 
              ? 'klientów wybiera alternatywę zamiast akceptacji oryginalnej ceny'
              : 'of clients select an alternative instead of accepting original price'}
          </p>
        </div>
      </Card>

      {/* Top Clients */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Top Klienci' : 'Top Clients'}
        </h2>
        
        <div className="space-y-3">
          {insights.topClients.map((client, idx) => (
            <div 
              key={client.clientId} 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg">
                  {idx + 1}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{client.clientName}</p>
                  <p className="text-sm text-gray-600">
                    {client.ordersCount} {locale === 'pl' ? 'zamówień' : 'orders'} • ${client.avgOrderValue.toLocaleString()} {locale === 'pl' ? 'śr.' : 'avg'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  ${client.totalRevenue.toLocaleString()}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className="bg-green-100 text-green-800">
                    NPS {client.satisfactionScore}
                  </Badge>
                  <Badge variant="secondary">
                    ${client.surchargeRevenue.toLocaleString()} {locale === 'pl' ? 'dopłat' : 'surcharges'}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* At-Risk Clients */}
      {insights.atRiskClients.length > 0 && (
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-red-900">
                {locale === 'pl' ? 'Klienci zagrożeni odejściem' : 'At-Risk Clients'}
              </h2>
              <p className="text-sm text-red-700">
                {locale === 'pl' 
                  ? 'Ci klienci wymagają natychmiastowej uwagi'
                  : 'These clients require immediate attention'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {insights.atRiskClients.map((client) => (
              <div 
                key={client.clientId}
                className="p-4 bg-white rounded-lg border-2 border-red-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-gray-900">{client.clientName}</p>
                    <p className="text-sm text-gray-600">
                      {locale === 'pl' ? 'Ostatnie zamówienie:' : 'Last order:'} {new Date(client.lastOrderDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className="bg-red-100 text-red-800 text-base px-3 py-1">
                    {locale === 'pl' ? 'Ryzyko:' : 'Risk:'} {client.riskScore}/100
                  </Badge>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {locale === 'pl' ? 'Powody:' : 'Reasons:'}
                  </p>
                  {client.reasons.map((reason, idx) => (
                    <p key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-red-600 mt-0.5">⚠</span>
                      <span>{reason}</span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Lifetime Value */}
      <Card className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-300">
        <h2 className="text-lg font-semibold text-purple-900 mb-4">
          {locale === 'pl' ? 'Lifetime Value (LTV)' : 'Lifetime Value (LTV)'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Średni LTV' : 'Average LTV'}
            </p>
            <p className="text-3xl font-bold text-purple-900">
              ${insights.lifetimeValue.avgLTV.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Najwyższy LTV' : 'Top LTV'}
            </p>
            <p className="text-3xl font-bold text-purple-900">
              ${insights.lifetimeValue.topLTV.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Mediana LTV' : 'Median LTV'}
            </p>
            <p className="text-3xl font-bold text-purple-900">
              ${insights.lifetimeValue.medianLTV.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="p-4 bg-white rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">
                {locale === 'pl' ? 'Retencja 6 miesięcy' : '6-Month Retention'}
              </p>
              <p className="text-lg font-bold text-gray-900">
                {insights.lifetimeValue.ltv6MonthRetention}%
              </p>
            </div>
            <Progress value={insights.lifetimeValue.ltv6MonthRetention} className="h-2" />
          </div>

          <div className="p-4 bg-white rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">
                {locale === 'pl' ? 'Retencja 12 miesięcy' : '12-Month Retention'}
              </p>
              <p className="text-lg font-bold text-gray-900">
                {insights.lifetimeValue.ltv12MonthRetention}%
              </p>
            </div>
            <Progress value={insights.lifetimeValue.ltv12MonthRetention} className="h-2" />
          </div>
        </div>
      </Card>
    </div>
  );
}
