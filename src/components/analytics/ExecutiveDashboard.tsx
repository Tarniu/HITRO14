/**
 * EXECUTIVE DASHBOARD
 * 
 * High-level analytics overview for executives and admins
 * Real-time KPIs, trends, and insights
 */

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  FileText,
  Users,
  AlertCircle,
  RefreshCw,
  Download,
  Calendar,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useI18n } from '../../contexts/I18nContext';
import { ExecutiveKPIs, TimePeriod } from '../../types/analytics';
import { getExecutiveKPIs, getActiveAlerts } from '../../services/analyticsService';
import { KPICard } from './KPICard';
import { TrendChart } from './TrendChart';
import { AlertsList } from './AlertsList';

export function ExecutiveDashboard() {
  const { locale } = useI18n();
  const [period, setPeriod] = useState<TimePeriod>('LAST_30_DAYS');
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    loadKPIs();
  }, [period]);

  async function loadKPIs() {
    setLoading(true);
    try {
      const data = await getExecutiveKPIs(period);
      setKpis(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to load KPIs:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleRefresh() {
    loadKPIs();
  }

  async function handleExport() {
    alert(locale === 'pl' 
      ? 'Export do Excel - funkcja w przygotowaniu'
      : 'Export to Excel - feature in development');
  }

  if (loading || !kpis) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">
            {locale === 'pl' ? 'Ładowanie danych...' : 'Loading data...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {locale === 'pl' ? 'Panel Analityczny' : 'Analytics Dashboard'}
            </h1>
            <p className="text-gray-600 mt-1">
              {locale === 'pl' 
                ? 'Kompleksowy przegląd metryk i wskaźników'
                : 'Comprehensive overview of metrics and KPIs'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Period Selector */}
            <Select value={period} onValueChange={(v) => setPeriod(v as TimePeriod)}>
              <SelectTrigger className="w-48">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODAY">
                  {locale === 'pl' ? 'Dzisiaj' : 'Today'}
                </SelectItem>
                <SelectItem value="YESTERDAY">
                  {locale === 'pl' ? 'Wczoraj' : 'Yesterday'}
                </SelectItem>
                <SelectItem value="LAST_7_DAYS">
                  {locale === 'pl' ? 'Ostatnie 7 dni' : 'Last 7 Days'}
                </SelectItem>
                <SelectItem value="LAST_30_DAYS">
                  {locale === 'pl' ? 'Ostatnie 30 dni' : 'Last 30 Days'}
                </SelectItem>
                <SelectItem value="THIS_MONTH">
                  {locale === 'pl' ? 'Ten miesiąc' : 'This Month'}
                </SelectItem>
                <SelectItem value="LAST_MONTH">
                  {locale === 'pl' ? 'Ostatni miesiąc' : 'Last Month'}
                </SelectItem>
                <SelectItem value="THIS_YEAR">
                  {locale === 'pl' ? 'Ten rok' : 'This Year'}
                </SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Odśwież' : 'Refresh'}
            </Button>

            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Eksport' : 'Export'}
            </Button>
          </div>
        </div>

        {/* Last Refresh */}
        <p className="text-xs text-gray-500">
          {locale === 'pl' ? 'Ostatnia aktualizacja:' : 'Last updated:'}{' '}
          {lastRefresh.toLocaleTimeString(locale === 'pl' ? 'pl-PL' : 'en-US')}
        </p>
      </div>

      {/* Revenue KPIs */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Przychody' : 'Revenue'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title={locale === 'pl' ? 'Całkowity przychód' : 'Total Revenue'}
            value={`$${kpis.totalRevenue.toLocaleString()}`}
            trend={kpis.trends.revenue}
            icon={DollarSign}
            color="green"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Przychód z dopłat' : 'Surcharge Revenue'}
            value={`$${kpis.surchargeRevenue.toLocaleString()}`}
            subtitle={`${kpis.surchargePercentage.toFixed(1)}% ${locale === 'pl' ? 'całości' : 'of total'}`}
            icon={TrendingUp}
            color="blue"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Średnia dopłata' : 'Avg Surcharge'}
            value={`$${kpis.avgSurchargePerOrder.toFixed(0)}`}
            subtitle={locale === 'pl' ? 'na zamówienie' : 'per order'}
            icon={FileText}
            color="purple"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Zamówienia z dopłatami' : 'Orders with Surcharges'}
            value={kpis.ordersWithSurcharges.toString()}
            subtitle={`${((kpis.ordersWithSurcharges / kpis.totalOrders) * 100).toFixed(0)}% ${locale === 'pl' ? 'wszystkich' : 'of total'}`}
            icon={ShoppingCart}
            color="orange"
          />
        </div>
      </div>

      {/* Orders & Change Orders */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Zamówienia & Change Orders' : 'Orders & Change Orders'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title={locale === 'pl' ? 'Wszystkie zamówienia' : 'Total Orders'}
            value={kpis.totalOrders.toString()}
            trend={kpis.trends.orders}
            icon={ShoppingCart}
            color="indigo"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Change Orders' : 'Change Orders'}
            value={kpis.totalChangeOrders.toString()}
            subtitle={`$${kpis.changeOrderValue.toLocaleString()} ${locale === 'pl' ? 'wartość' : 'value'}`}
            icon={FileText}
            color="yellow"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Akceptacja CO' : 'CO Acceptance Rate'}
            value={`${kpis.changeOrderAcceptanceRate.toFixed(0)}%`}
            trend={kpis.trends.changeOrderAcceptance}
            icon={TrendingUp}
            color="green"
            highlight={kpis.changeOrderAcceptanceRate >= 90}
          />
          
          <KPICard
            title={locale === 'pl' ? 'Czas zatwierdzenia' : 'Avg Approval Time'}
            value={`${kpis.avgTimeToApproval.toFixed(0)}min`}
            subtitle={locale === 'pl' ? 'średnio' : 'average'}
            icon={AlertCircle}
            color="blue"
          />
        </div>
      </div>

      {/* Expenses */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Koszty & Zwroty' : 'Expenses & Reimbursements'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title={locale === 'pl' ? 'Wszystkie koszty' : 'Total Expenses'}
            value={kpis.totalExpenses.toString()}
            subtitle={`$${kpis.expenseAmount.toLocaleString()}`}
            icon={FileText}
            color="red"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Średni koszt' : 'Avg Expense'}
            value={`$${kpis.avgExpensePerOrder.toFixed(0)}`}
            subtitle={locale === 'pl' ? 'na zamówienie' : 'per order'}
            icon={DollarSign}
            color="orange"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Akceptacja kosztów' : 'Expense Approval Rate'}
            value={`${kpis.expenseApprovalRate.toFixed(0)}%`}
            icon={TrendingUp}
            color="green"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Czas zwrotu' : 'Avg Reimbursement Time'}
            value={`${kpis.avgExpenseReimbursementTime.toFixed(1)}d`}
            subtitle={locale === 'pl' ? 'dni' : 'days'}
            icon={AlertCircle}
            color="blue"
            highlight={kpis.avgExpenseReimbursementTime <= 2}
          />
        </div>
      </div>

      {/* Clients & Talents */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Klienci & Talenty' : 'Clients & Talents'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title={locale === 'pl' ? 'Aktywni klienci' : 'Active Clients'}
            value={kpis.activeClients.toString()}
            icon={Users}
            color="indigo"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Satysfakcja klientów' : 'Client Satisfaction'}
            value={kpis.clientSatisfactionScore.toString()}
            subtitle="NPS"
            trend={kpis.trends.clientSatisfaction}
            icon={TrendingUp}
            color="green"
            highlight={kpis.clientSatisfactionScore >= 70}
          />
          
          <KPICard
            title={locale === 'pl' ? 'Aktywne talenty' : 'Active Talents'}
            value={kpis.activeTalents.toString()}
            icon={Users}
            color="purple"
          />
          
          <KPICard
            title={locale === 'pl' ? 'Satysfakcja talentów' : 'Talent Satisfaction'}
            value={kpis.talentSatisfactionScore.toString()}
            subtitle={locale === 'pl' ? 'ocena' : 'score'}
            icon={TrendingUp}
            color="green"
            highlight={kpis.talentSatisfactionScore >= 80}
          />
        </div>
      </div>

      {/* Trends Chart */}
      <div className="mb-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Trendy przychodów' : 'Revenue Trends'}
          </h2>
          <TrendChart period={period} />
        </Card>
      </div>

      {/* Active Alerts */}
      <AlertsList />
    </div>
  );
}
