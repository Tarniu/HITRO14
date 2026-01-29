/**
 * PM EARNINGS DASHBOARD
 * 
 * Complete earnings overview for Production Managers:
 * - Active projects with projected earnings
 * - Completed projects with earned bonuses
 * - Historical performance metrics
 * - Monthly summary
 */

import { useState, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Award,
  Target,
  Zap,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';
import { Order } from '../../contexts/OrderContext';
import { calculatePMCompensation } from '../../services/compensationCalculatorService';
import { PMCompensationComplete } from '../../types/core';
import { CompensationBreakdown } from './CompensationBreakdown';

type PMEarningsDashboardProps = {
  pmId: string;
  pmName: string;
  orders: Order[];
  language: 'pl' | 'en';
};

type EarningsPeriod = 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_QUARTER' | 'ALL_TIME';

type ProjectEarnings = {
  order: Order;
  compensation: PMCompensationComplete;
  isActive: boolean;
  isCompleted: boolean;
  daysRemaining?: number;
  performanceScore?: number;
};

export function PMEarningsDashboard({ 
  pmId, 
  pmName, 
  orders, 
  language 
}: PMEarningsDashboardProps) {
  const [period, setPeriod] = useState<EarningsPeriod>('THIS_MONTH');
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  // Filter orders for this PM
  const pmOrders = useMemo(() => {
    return orders.filter(order => 
      order.productionManagerId === pmId &&
      (order.productionManagerStatus === 'ACCEPTED' || 
       order.productionManagerStatus === 'ASSIGNED')
    );
  }, [orders, pmId]);

  // Calculate earnings for each project
  const projectEarnings = useMemo<ProjectEarnings[]>(() => {
    return pmOrders.map(order => {
      const compensation = calculatePMCompensation(
        order, 
        order.productionManagerPerformanceMetrics,
        undefined,
        language
      );

      const isActive = order.status !== 'completed' && order.status !== 'cancelled';
      const isCompleted = order.status === 'completed';

      let daysRemaining: number | undefined;
      if (order.shootDate && isActive) {
        const now = new Date();
        const shootDate = new Date(order.shootDate);
        daysRemaining = Math.ceil((shootDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      }

      // Calculate performance score (0-100)
      let performanceScore: number | undefined;
      if (isCompleted && order.productionManagerPerformanceMetrics) {
        const metrics = order.productionManagerPerformanceMetrics;
        const scores: number[] = [];

        // On-time (25 points)
        if (metrics.deliveryStatus === 'ON_TIME') scores.push(25);
        else if (metrics.deliveryStatus === 'DELAYED') scores.push(Math.max(0, 25 - (metrics.daysDelayed || 0) * 5));

        // SLA (25 points)
        if (metrics.slaComplianceRate) scores.push(metrics.slaComplianceRate * 0.25);

        // Quality (25 points)
        if (metrics.qualityScore !== undefined) scores.push(metrics.qualityScore * 0.25);
        else {
          const revisionScore = metrics.revisionRounds <= metrics.revisionThreshold ? 25 : 12.5;
          scores.push(revisionScore);
        }

        // Satisfaction (25 points)
        if (metrics.npsScore !== undefined) scores.push((metrics.npsScore / 10) * 25);
        else if (metrics.csatScore !== undefined) scores.push((metrics.csatScore / 5) * 25);

        performanceScore = scores.reduce((sum, s) => sum + s, 0);
      }

      return {
        order,
        compensation,
        isActive,
        isCompleted,
        daysRemaining,
        performanceScore
      };
    });
  }, [pmOrders, language]);

  // Filter by period
  const filteredEarnings = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return projectEarnings.filter(({ order }) => {
      if (!order.createdAt) return true;

      const orderDate = new Date(order.createdAt);
      const orderMonth = orderDate.getMonth();
      const orderYear = orderDate.getFullYear();

      switch (period) {
        case 'THIS_MONTH':
          return orderMonth === currentMonth && orderYear === currentYear;
        
        case 'LAST_MONTH':
          const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
          const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
          return orderMonth === lastMonth && orderYear === lastMonthYear;
        
        case 'THIS_QUARTER':
          const currentQuarter = Math.floor(currentMonth / 3);
          const orderQuarter = Math.floor(orderMonth / 3);
          return orderQuarter === currentQuarter && orderYear === currentYear;
        
        case 'ALL_TIME':
        default:
          return true;
      }
    });
  }, [projectEarnings, period]);

  // Calculate summary stats
  const summary = useMemo(() => {
    const activeProjects = filteredEarnings.filter(e => e.isActive);
    const completedProjects = filteredEarnings.filter(e => e.isCompleted);

    const totalBaseFee = filteredEarnings.reduce((sum, e) => sum + e.compensation.baseFee.amount, 0);
    const totalEarnedSuccessFees = completedProjects.reduce((sum, e) => sum + e.compensation.totalSuccessFees, 0);
    const totalPotentialSuccessFees = activeProjects.reduce((sum, e) => sum + e.compensation.totalPotentialSuccessFees, 0);
    
    const totalEarned = completedProjects.reduce((sum, e) => sum + e.compensation.totalCompensation, 0);
    const totalPending = activeProjects.reduce((sum, e) => sum + e.compensation.baseFee.amount, 0);
    const totalProjected = activeProjects.reduce((sum, e) => sum + e.compensation.projectedMax, 0);

    const avgPerformanceScore = completedProjects.length > 0
      ? completedProjects.reduce((sum, e) => sum + (e.performanceScore || 0), 0) / completedProjects.length
      : undefined;

    const successFeeRate = totalBaseFee > 0
      ? (totalEarnedSuccessFees / totalBaseFee) * 100
      : 0;

    return {
      activeCount: activeProjects.length,
      completedCount: completedProjects.length,
      totalBaseFee,
      totalEarnedSuccessFees,
      totalPotentialSuccessFees,
      totalEarned,
      totalPending,
      totalProjected,
      avgPerformanceScore,
      successFeeRate,
      currency: filteredEarnings[0]?.compensation.baseFee.currency || 'PLN'
    };
  }, [filteredEarnings]);

  const toggleProjectExpanded = (orderId: string) => {
    setExpandedProjects(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const getPeriodLabel = (p: EarningsPeriod) => {
    const labels = {
      pl: {
        THIS_MONTH: 'Ten miesiąc',
        LAST_MONTH: 'Poprzedni miesiąc',
        THIS_QUARTER: 'Ten kwartał',
        ALL_TIME: 'Wszystkie'
      },
      en: {
        THIS_MONTH: 'This month',
        LAST_MONTH: 'Last month',
        THIS_QUARTER: 'This quarter',
        ALL_TIME: 'All time'
      }
    };
    return labels[language][p];
  };

  const exportToCSV = () => {
    const headers = ['Project', 'Status', 'Base Fee', 'Success Fees', 'Total', 'Performance'];
    const rows = filteredEarnings.map(e => [
      e.order.orderNumber || e.order.id,
      e.isActive ? 'Active' : 'Completed',
      e.compensation.baseFee.amount,
      e.compensation.totalSuccessFees || e.compensation.totalPotentialSuccessFees,
      e.isActive ? e.compensation.projectedMax : e.compensation.totalCompensation,
      e.performanceScore ? `${e.performanceScore.toFixed(0)}%` : 'N/A'
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pm-earnings-${period.toLowerCase()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {language === 'pl' ? '💰 Twoje Zarobki' : '💰 Your Earnings'}
          </h1>
          <p className="text-gray-600 mt-1">
            {pmName}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Period selector */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as EarningsPeriod)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
          >
            {(['THIS_MONTH', 'LAST_MONTH', 'THIS_QUARTER', 'ALL_TIME'] as EarningsPeriod[]).map(p => (
              <option key={p} value={p}>
                {getPeriodLabel(p)}
              </option>
            ))}
          </select>

          {/* Export button */}
          <button
            onClick={exportToCSV}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm">{language === 'pl' ? 'Export CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Earned */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Zarobione' : 'Earned'}
            </div>
          </div>
          <div className="text-3xl font-bold text-green-700">
            {summary.totalEarned.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {summary.completedCount} {language === 'pl' ? 'projektów' : 'projects'}
          </div>
        </div>

        {/* Pending (Active Projects) */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'W trakcie' : 'In Progress'}
            </div>
          </div>
          <div className="text-3xl font-bold text-blue-700">
            {summary.totalPending.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {summary.activeCount} {language === 'pl' ? 'aktywnych' : 'active'}
          </div>
        </div>

        {/* Potential Bonuses */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Potencjalne bonusy' : 'Potential Bonuses'}
            </div>
          </div>
          <div className="text-3xl font-bold text-purple-700">
            {summary.totalPotentialSuccessFees.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {language === 'pl' ? 'maks.' : 'max'}
          </div>
        </div>

        {/* Performance Score */}
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Średnia wydajność' : 'Avg Performance'}
            </div>
          </div>
          <div className="text-3xl font-bold text-orange-700">
            {summary.avgPerformanceScore !== undefined 
              ? `${summary.avgPerformanceScore.toFixed(0)}%`
              : 'N/A'}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {language === 'pl' ? 'Success fee rate:' : 'Success fee rate:'} {summary.successFeeRate.toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Active Projects */}
      {filteredEarnings.filter(e => e.isActive).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              {language === 'pl' ? 'Aktywne projekty' : 'Active Projects'}
              <span className="text-sm text-gray-600 ml-2">
                ({filteredEarnings.filter(e => e.isActive).length})
              </span>
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredEarnings
              .filter(e => e.isActive)
              .sort((a, b) => (a.daysRemaining || 999) - (b.daysRemaining || 999))
              .map(({ order, compensation, daysRemaining }) => {
                const isExpanded = expandedProjects.has(order.id);

                return (
                  <div key={order.id} className="hover:bg-gray-50 transition-colors">
                    {/* Project Row */}
                    <div 
                      className="px-6 py-4 cursor-pointer"
                      onClick={() => toggleProjectExpanded(order.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="font-semibold text-gray-900">
                              {order.orderNumber || order.id}
                            </div>
                            <div className="text-sm text-gray-600">
                              {order.packageName || order.clientName}
                            </div>
                            
                            {/* Days remaining badge */}
                            {daysRemaining !== undefined && (
                              <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                daysRemaining <= 1 ? 'bg-red-100 text-red-700' :
                                daysRemaining <= 3 ? 'bg-orange-100 text-orange-700' :
                                daysRemaining <= 7 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {daysRemaining === 0 
                                  ? (language === 'pl' ? 'Dziś' : 'Today')
                                  : daysRemaining === 1
                                  ? (language === 'pl' ? 'Jutro' : 'Tomorrow')
                                  : `${daysRemaining}d`}
                              </div>
                            )}

                            {/* Rush badge */}
                            {compensation.baseFee.rushMultiplier && compensation.baseFee.rushMultiplier > 1 && (
                              <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 border border-orange-300 rounded-full">
                                <Zap className="w-3 h-3 text-orange-600" />
                                <span className="text-xs font-semibold text-orange-700">
                                  {compensation.baseFee.rushMultiplier}x
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Earnings summary */}
                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Base:' : 'Base:'}</span>
                              <span className="ml-2 font-semibold text-gray-900">
                                {compensation.baseFee.amount.toLocaleString()} {compensation.baseFee.currency}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Potencjał:' : 'Potential:'}</span>
                              <span className="ml-2 font-semibold text-purple-600">
                                +{compensation.totalPotentialSuccessFees.toLocaleString()} {compensation.baseFee.currency}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Total:' : 'Total:'}</span>
                              <span className="ml-2 font-bold text-blue-700">
                                {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()} {compensation.baseFee.currency}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="ml-4">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="px-6 pb-6">
                        <CompensationBreakdown
                          compensation={compensation}
                          language={language}
                          showPotential={true}
                          compact={false}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Completed Projects */}
      {filteredEarnings.filter(e => e.isCompleted).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              {language === 'pl' ? 'Ukończone projekty' : 'Completed Projects'}
              <span className="text-sm text-gray-600 ml-2">
                ({filteredEarnings.filter(e => e.isCompleted).length})
              </span>
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredEarnings
              .filter(e => e.isCompleted)
              .sort((a, b) => {
                const dateA = a.order.completedAt ? new Date(a.order.completedAt).getTime() : 0;
                const dateB = b.order.completedAt ? new Date(b.order.completedAt).getTime() : 0;
                return dateB - dateA;
              })
              .map(({ order, compensation, performanceScore }) => {
                const isExpanded = expandedProjects.has(order.id);
                const earnedSuccessFees = compensation.totalSuccessFees;
                const successFeeRate = compensation.baseFee.amount > 0
                  ? (earnedSuccessFees / compensation.baseFee.amount) * 100
                  : 0;

                return (
                  <div key={order.id} className="hover:bg-gray-50 transition-colors">
                    {/* Project Row */}
                    <div 
                      className="px-6 py-4 cursor-pointer"
                      onClick={() => toggleProjectExpanded(order.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="font-semibold text-gray-900">
                              {order.orderNumber || order.id}
                            </div>
                            <div className="text-sm text-gray-600">
                              {order.packageName || order.clientName}
                            </div>

                            {/* Performance score badge */}
                            {performanceScore !== undefined && (
                              <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                performanceScore >= 90 ? 'bg-green-100 text-green-700' :
                                performanceScore >= 75 ? 'bg-blue-100 text-blue-700' :
                                performanceScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {performanceScore.toFixed(0)}% {language === 'pl' ? 'wydajność' : 'performance'}
                              </div>
                            )}

                            {/* Success fee rate badge */}
                            {earnedSuccessFees > 0 && (
                              <div className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                +{successFeeRate.toFixed(0)}% {language === 'pl' ? 'bonusy' : 'bonuses'}
                              </div>
                            )}
                          </div>

                          {/* Earnings breakdown */}
                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Base:' : 'Base:'}</span>
                              <span className="ml-2 font-semibold text-gray-900">
                                {compensation.baseFee.amount.toLocaleString()} {compensation.baseFee.currency}
                              </span>
                            </div>
                            {earnedSuccessFees > 0 && (
                              <div>
                                <span className="text-gray-600">{language === 'pl' ? 'Bonusy:' : 'Bonuses:'}</span>
                                <span className="ml-2 font-semibold text-green-600">
                                  +{earnedSuccessFees.toLocaleString()} {compensation.baseFee.currency}
                                </span>
                              </div>
                            )}
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Total:' : 'Total:'}</span>
                              <span className="ml-2 font-bold text-green-700">
                                {compensation.totalCompensation.toLocaleString()} {compensation.baseFee.currency}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="ml-4">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="px-6 pb-6">
                        <CompensationBreakdown
                          compensation={compensation}
                          language={language}
                          showPotential={false}
                          compact={false}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredEarnings.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Brak projektów' : 'No projects'}
          </h3>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Nie masz jeszcze projektów w wybranym okresie.'
              : 'You don\'t have any projects in the selected period.'}
          </p>
        </div>
      )}
    </div>
  );
}
