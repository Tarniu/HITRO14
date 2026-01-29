/**
 * PM ANALYTICS DASHBOARD
 * 
 * Admin dashboard for PM acceptance flow analytics:
 * - KPI tiles (decline rate, avg response time, etc.)
 * - PM performance leaderboard
 * - Decline reasons breakdown
 * - Historical trends chart
 * - Admin intervention queue
 */

import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Users,
  BarChart3,
  Calendar,
  Zap,
  AlertCircle,
  Download,
  Settings,
  Sparkles,
  Sliders,
  Bell,
  GitCompare
} from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { useI18n } from '../../contexts/I18nContext';
import { mockTalents } from '../../data/mockTalents';
import { 
  calculatePMAnalyticsKPIs,
  calculatePMPerformanceMetrics,
  calculateDeclineReasonsBreakdown,
  calculatePMTrends,
  getOrdersRequiringAdminIntervention,
  formatResponseTime,
  PMAnalyticsKPIs
} from '../../services/pmAnalyticsService';
import {
  exportKPIsToCSV,
  exportPMPerformanceToCSV,
  exportDeclineReasonsToCSV,
  exportTrendsToCSV,
  exportCompleteReport,
  exportToExcel
} from '../../services/pmAnalyticsExportService';
import { PMPerformanceTable } from './PMPerformanceTable';
import { DeclineReasonsChart } from './DeclineReasonsChart';
import { PMTrendsChart } from './PMTrendsChart';
import { AdminInterventionQueue } from './AdminInterventionQueue';
import { PredictiveInsightsPanel } from './PredictiveInsightsPanel';
import { EmailReportConfig } from './EmailReportConfig';
import { AlertThresholdsConfig } from './AlertThresholdsConfig';
import { PMComparisonTool } from './PMComparisonTool';
import { DateRangeSelector, DateRange } from './DateRangeSelector';
import { toast } from 'sonner';

type TabType = 'overview' | 'performance' | 'trends' | 'interventions' | 'predictions' | 'comparison' | 'settings';

export function PMAnalyticsDashboard() {
  const { orders } = useOrders();
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Calculate analytics
  const kpis = calculatePMAnalyticsKPIs(orders);
  const pmMetrics = calculatePMPerformanceMetrics(orders, mockTalents);
  const declineBreakdown = calculateDeclineReasonsBreakdown(orders, language);
  const trends = calculatePMTrends(orders, 30);
  const interventionQueue = getOrdersRequiringAdminIntervention(orders);

  const tabs = [
    { id: 'overview' as const, label: language === 'pl' ? 'Przegląd' : 'Overview', icon: BarChart3 },
    { id: 'performance' as const, label: language === 'pl' ? 'Performance PM' : 'PM Performance', icon: Users },
    { id: 'trends' as const, label: language === 'pl' ? 'Trendy' : 'Trends', icon: TrendingUp },
    { id: 'interventions' as const, label: language === 'pl' ? 'Wymagają interwencji' : 'Require Intervention', icon: AlertCircle, badge: interventionQueue.length },
    { id: 'predictions' as const, label: language === 'pl' ? 'Predykcje' : 'Predictions', icon: Sparkles },
    { id: 'comparison' as const, label: language === 'pl' ? 'Porównanie' : 'Comparison', icon: GitCompare },
    { id: 'settings' as const, label: language === 'pl' ? 'Ustawienia' : 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-medium text-gray-900">
                {language === 'pl' ? 'PM Analytics Dashboard' : 'PM Analytics Dashboard'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {language === 'pl' 
                  ? 'Analiza akceptacji projektów przez opiekunów produkcji'
                  : 'Production manager project acceptance analytics'}
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-2xl font-semibold text-gray-900">
                  {kpis.acceptanceRate.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Acceptance Rate' : 'Acceptance Rate'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-orange-600">
                  {kpis.totalAdminInterventions}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Interwencje' : 'Interventions'}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-6 border-b border-gray-200">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    px-4 py-3 text-sm font-medium border-b-2 transition-colors relative
                    ${activeTab === tab.id
                      ? 'border-gray-900 text-gray-900'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="ml-1 px-2 py-0.5 text-xs font-semibold bg-orange-100 text-orange-700 rounded-full">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <OverviewTab kpis={kpis} declineBreakdown={declineBreakdown} language={language} />
        )}
        
        {activeTab === 'performance' && (
          <PerformanceTab pmMetrics={pmMetrics} language={language} />
        )}
        
        {activeTab === 'trends' && (
          <TrendsTab trends={trends} language={language} />
        )}
        
        {activeTab === 'interventions' && (
          <InterventionsTab interventionQueue={interventionQueue} language={language} />
        )}
        
        {activeTab === 'predictions' && (
          <PredictionsTab language={language} />
        )}
        
        {activeTab === 'comparison' && (
          <ComparisonTab language={language} />
        )}
        
        {activeTab === 'settings' && (
          <SettingsTab language={language} />
        )}
      </div>
    </div>
  );
}

/* ============================================
   OVERVIEW TAB
   ============================================ */
function OverviewTab({ 
  kpis, 
  declineBreakdown,
  language 
}: { 
  kpis: PMAnalyticsKPIs; 
  declineBreakdown: any[];
  language: 'pl' | 'en';
}) {
  const { orders } = useOrders();
  const pmMetrics = calculatePMPerformanceMetrics(orders, mockTalents);
  const trends = calculatePMTrends(orders, 30);

  const handleExportKPIs = () => {
    exportKPIsToCSV(kpis);
    toast.success(language === 'pl' ? 'KPI wyeksportowane' : 'KPIs exported');
  };

  const handleExportComplete = () => {
    exportCompleteReport(kpis, pmMetrics, declineBreakdown, trends);
    toast.success(language === 'pl' ? 'Kompletny raport wyeksportowany' : 'Complete report exported');
  };

  const handleExportExcel = () => {
    exportToExcel(kpis, pmMetrics, declineBreakdown);
    toast.success(language === 'pl' ? 'Raport Excel wyeksportowany' : 'Excel report exported');
  };

  return (
    <div className="space-y-6">
      {/* Export Actions Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Eksportuj dane' : 'Export Data'}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportKPIs}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              {language === 'pl' ? 'KPI (CSV)' : 'KPIs (CSV)'}
            </button>
            <button
              onClick={handleExportComplete}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              {language === 'pl' ? 'Pełny raport (CSV)' : 'Full Report (CSV)'}
            </button>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              {language === 'pl' ? 'Excel' : 'Excel'}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Offers Sent */}
        <KPICard
          title={language === 'pl' ? 'Oferty wysłane' : 'Offers Sent'}
          value={kpis.totalOffersSent}
          icon={Zap}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100"
        />

        {/* Acceptance Rate */}
        <KPICard
          title={language === 'pl' ? 'Acceptance Rate' : 'Acceptance Rate'}
          value={`${kpis.acceptanceRate.toFixed(1)}%`}
          subtitle={`${kpis.totalAccepted} ${language === 'pl' ? 'zaakceptowane' : 'accepted'}`}
          icon={CheckCircle}
          iconColor="text-green-600"
          iconBgColor="bg-green-100"
          trend={kpis.acceptanceRate >= 80 ? 'up' : kpis.acceptanceRate >= 60 ? 'neutral' : 'down'}
        />

        {/* Decline Rate */}
        <KPICard
          title={language === 'pl' ? 'Decline Rate' : 'Decline Rate'}
          value={`${kpis.declineRate.toFixed(1)}%`}
          subtitle={`${kpis.totalDeclined} ${language === 'pl' ? 'odrzucone' : 'declined'}`}
          icon={XCircle}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
          trend={kpis.declineRate <= 15 ? 'up' : kpis.declineRate <= 30 ? 'neutral' : 'down'}
        />

        {/* Average Response Time */}
        <KPICard
          title={language === 'pl' ? 'Śr. czas decyzji' : 'Avg Decision Time'}
          value={formatResponseTime(kpis.avgResponseTimeMinutes, language)}
          subtitle={language === 'pl' ? 'od wysłania oferty' : 'from offer sent'}
          icon={Clock}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100"
          trend={kpis.avgResponseTimeMinutes <= 60 ? 'up' : kpis.avgResponseTimeMinutes <= 90 ? 'neutral' : 'down'}
        />

        {/* Expiry Rate */}
        <KPICard
          title={language === 'pl' ? 'Expiry Rate (timeout)' : 'Expiry Rate (timeout)'}
          value={`${kpis.expiryRate.toFixed(1)}%`}
          subtitle={`${kpis.totalExpired} ${language === 'pl' ? 'wygasło' : 'expired'}`}
          icon={AlertTriangle}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100"
          trend={kpis.expiryRate <= 5 ? 'up' : kpis.expiryRate <= 15 ? 'neutral' : 'down'}
        />

        {/* SLA Compliance */}
        <KPICard
          title={language === 'pl' ? 'SLA Compliance' : 'SLA Compliance'}
          value={`${kpis.slaComplianceRate.toFixed(1)}%`}
          subtitle={language === 'pl' ? 'decyzje przed deadline' : 'decisions before deadline'}
          icon={Calendar}
          iconColor="text-indigo-600"
          iconBgColor="bg-indigo-100"
          trend={kpis.slaComplianceRate >= 90 ? 'up' : kpis.slaComplianceRate >= 75 ? 'neutral' : 'down'}
        />

        {/* Admin Interventions */}
        <KPICard
          title={language === 'pl' ? 'Interwencje admina' : 'Admin Interventions'}
          value={kpis.totalAdminInterventions}
          subtitle={language === 'pl' ? '3x odrzucenie' : '3x rejection'}
          icon={AlertCircle}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
          trend={kpis.totalAdminInterventions === 0 ? 'up' : kpis.totalAdminInterventions <= 2 ? 'neutral' : 'down'}
        />

        {/* Pending Offers */}
        <KPICard
          title={language === 'pl' ? 'Oczekujące' : 'Pending'}
          value={kpis.totalPending}
          subtitle={language === 'pl' ? 'czeka na decyzję' : 'awaiting decision'}
          icon={Clock}
          iconColor="text-gray-600"
          iconBgColor="bg-gray-100"
        />
      </div>

      {/* Decline Reasons Breakdown */}
      {declineBreakdown.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {language === 'pl' ? 'Powody odrzucenia' : 'Decline Reasons'}
          </h3>
          <DeclineReasonsChart data={declineBreakdown} language={language} />
        </div>
      )}
    </div>
  );
}

/* ============================================
   PERFORMANCE TAB
   ============================================ */
function PerformanceTab({ pmMetrics, language }: { pmMetrics: any[]; language: 'pl' | 'en' }) {
  const handleExportPerformance = () => {
    exportPMPerformanceToCSV(pmMetrics);
    toast.success(language === 'pl' ? 'Performance PM wyeksportowane' : 'PM Performance exported');
  };

  return (
    <div className="space-y-6">
      {/* Export Action */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Eksportuj dane' : 'Export Data'}
          </div>
          <button
            onClick={handleExportPerformance}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            {language === 'pl' ? 'PM Performance (CSV)' : 'PM Performance (CSV)'}
          </button>
        </div>
      </div>

      <PMPerformanceTable metrics={pmMetrics} language={language} />
    </div>
  );
}

/* ============================================
   TRENDS TAB
   ============================================ */
function TrendsTab({ trends, language }: { trends: any[]; language: 'pl' | 'en' }) {
  const handleExportTrends = () => {
    exportTrendsToCSV(trends);
    toast.success(language === 'pl' ? 'Trendy wyeksportowane' : 'Trends exported');
  };

  return (
    <div className="space-y-6">
      {/* Export Action */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Eksportuj dane' : 'Export Data'}
          </div>
          <button
            onClick={handleExportTrends}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            {language === 'pl' ? 'Trendy (CSV)' : 'Trends (CSV)'}
          </button>
        </div>
      </div>

      <PMTrendsChart data={trends} language={language} />
    </div>
  );
}

/* ============================================
   INTERVENTIONS TAB
   ============================================ */
function InterventionsTab({ interventionQueue, language }: { interventionQueue: any[]; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-6">
      <AdminInterventionQueue orders={interventionQueue} language={language} />
    </div>
  );
}

/* ============================================
   PREDICTIONS TAB
   ============================================ */
function PredictionsTab({ language }: { language: 'pl' | 'en' }) {
  return (
    <div className="space-y-6">
      <PredictiveInsightsPanel language={language} />
    </div>
  );
}

/* ============================================
   COMPARISON TAB
   ============================================ */
function ComparisonTab({ language }: { language: 'pl' | 'en' }) {
  return (
    <div className="space-y-6">
      <PMComparisonTool language={language} />
    </div>
  );
}

/* ============================================
   SETTINGS TAB
   ============================================ */
function SettingsTab({ language }: { language: 'pl' | 'en' }) {
  return (
    <div className="space-y-6">
      <EmailReportConfig language={language} />
      <AlertThresholdsConfig language={language} />
    </div>
  );
}

/* ============================================
   KPI CARD COMPONENT
   ============================================ */
function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  iconBgColor,
  trend
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: any;
  iconColor: string;
  iconBgColor: string;
  trend?: 'up' | 'down' | 'neutral';
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-sm text-gray-500 mb-2">{title}</div>
          <div className="text-3xl font-semibold text-gray-900 mb-1">
            {value}
          </div>
          {subtitle && (
            <div className="text-xs text-gray-400">{subtitle}</div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg ${iconBgColor} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          {trend === 'up' && (
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUp className="w-3 h-3" />
              <span>Dobry wynik</span>
            </div>
          )}
          {trend === 'down' && (
            <div className="flex items-center gap-1 text-xs text-red-600">
              <TrendingDown className="w-3 h-3" />
              <span>Wymaga uwagi</span>
            </div>
          )}
          {trend === 'neutral' && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span>—</span>
              <span>Średni wynik</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}