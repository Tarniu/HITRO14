/**
 * TALENT EARNINGS DASHBOARD
 * 
 * Earnings overview for talents (operators, editors, etc.)
 */

import { useState, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  Clock,
  Award,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';
import { Order, TalentRole } from '../../contexts/OrderContext';
import { calculateTalentCompensation } from '../../services/talentCompensationService';
import { TalentCompensationComplete } from '../../types/core';
import { TalentCompensationBreakdown } from './TalentCompensationBreakdown';

type TalentEarningsDashboardProps = {
  talentId: string;
  talentName: string;
  talentRole: TalentRole;
  orders: Order[];
  language: 'pl' | 'en';
};

type ProjectEarnings = {
  order: Order;
  compensation: TalentCompensationComplete;
  isActive: boolean;
  isCompleted: boolean;
};

export function TalentEarningsDashboard({ 
  talentId, 
  talentName,
  talentRole,
  orders, 
  language 
}: TalentEarningsDashboardProps) {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  // Filter orders where this talent is assigned
  const talentOrders = useMemo(() => {
    return orders.filter(order => 
      order.selectedTalents?.some(t => t.talentId === talentId)
    );
  }, [orders, talentId]);

  // Calculate earnings for each project
  const projectEarnings = useMemo<ProjectEarnings[]>(() => {
    return talentOrders.map(order => {
      // Find talent's assignment
      const talentAssignment = order.selectedTalents?.find(t => t.talentId === talentId);
      
      // If compensation is stored, use it
      if (talentAssignment?.compensation) {
        return {
          order,
          compensation: talentAssignment.compensation,
          isActive: order.status !== 'completed' && order.status !== 'cancelled',
          isCompleted: order.status === 'completed'
        };
      }

      // Otherwise calculate it (estimate)
      // Default: 8h for hourly talents, 1 day for daily
      const rateType = talentRole === 'EDITOR' || talentRole === 'MOTION_DESIGNER' 
        ? 'HOURLY' 
        : 'DAILY';
      const quantity = rateType === 'HOURLY' ? 8 : 1;

      const compensation = calculateTalentCompensation(
        talentRole,
        rateType,
        quantity,
        order,
        talentAssignment?.performanceMetrics,
        undefined,
        language
      );

      return {
        order,
        compensation,
        isActive: order.status !== 'completed' && order.status !== 'cancelled',
        isCompleted: order.status === 'completed'
      };
    });
  }, [talentOrders, talentId, talentRole, language]);

  // Calculate summary stats
  const summary = useMemo(() => {
    const activeProjects = projectEarnings.filter(e => e.isActive);
    const completedProjects = projectEarnings.filter(e => e.isCompleted);

    const totalEarned = completedProjects.reduce((sum, e) => sum + e.compensation.totalCompensation, 0);
    const totalPending = activeProjects.reduce((sum, e) => sum + e.compensation.baseRate.amount, 0);
    const totalPotential = activeProjects.reduce((sum, e) => sum + e.compensation.projectedMax, 0);
    const totalEarnedSuccessFees = completedProjects.reduce((sum, e) => sum + e.compensation.totalSuccessFees, 0);
    const totalPotentialSuccessFees = activeProjects.reduce((sum, e) => sum + e.compensation.totalPotentialSuccessFees, 0);

    const totalBaseEarned = completedProjects.reduce((sum, e) => sum + e.compensation.baseRate.amount, 0);
    const successFeeRate = totalBaseEarned > 0 ? (totalEarnedSuccessFees / totalBaseEarned) * 100 : 0;

    return {
      activeCount: activeProjects.length,
      completedCount: completedProjects.length,
      totalEarned,
      totalPending,
      totalPotential,
      totalEarnedSuccessFees,
      totalPotentialSuccessFees,
      successFeeRate,
      currency: projectEarnings[0]?.compensation.baseRate.currency || 'PLN'
    };
  }, [projectEarnings]);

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

  const exportToCSV = () => {
    const headers = ['Project', 'Status', 'Base Rate', 'Success Fees', 'Total'];
    const rows = projectEarnings.map(e => [
      e.order.orderNumber || e.order.id,
      e.isActive ? 'Active' : 'Completed',
      e.compensation.baseRate.amount,
      e.compensation.totalSuccessFees || e.compensation.totalPotentialSuccessFees,
      e.isActive ? e.compensation.projectedMax : e.compensation.totalCompensation
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talent-earnings-${talentName.replace(' ', '-').toLowerCase()}.csv`;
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
            {talentName} • {talentRole.replace('_', ' ')}
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm">{language === 'pl' ? 'Export CSV' : 'Export CSV'}</span>
        </button>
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
              <TrendingUp className="w-6 h-6 text-white" />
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

        {/* Success Fee Rate */}
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Success Rate' : 'Success Rate'}
            </div>
          </div>
          <div className="text-3xl font-bold text-orange-700">
            {summary.successFeeRate.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {language === 'pl' ? 'bonusów z base' : 'bonuses of base'}
          </div>
        </div>
      </div>

      {/* Active Projects */}
      {projectEarnings.filter(e => e.isActive).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              {language === 'pl' ? 'Aktywne projekty' : 'Active Projects'}
              <span className="text-sm text-gray-600 ml-2">
                ({projectEarnings.filter(e => e.isActive).length})
              </span>
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {projectEarnings
              .filter(e => e.isActive)
              .map(({ order, compensation }) => {
                const isExpanded = expandedProjects.has(order.id);

                return (
                  <div key={order.id} className="hover:bg-gray-50 transition-colors">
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
                              {order.packageName}
                            </div>
                          </div>

                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Base:' : 'Base:'}</span>
                              <span className="ml-2 font-semibold text-gray-900">
                                {compensation.baseRate.amount.toLocaleString()} {compensation.baseRate.currency}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Potencjał:' : 'Potential:'}</span>
                              <span className="ml-2 font-semibold text-purple-600">
                                +{compensation.totalPotentialSuccessFees.toLocaleString()} {compensation.baseRate.currency}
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

                    {isExpanded && (
                      <div className="px-6 pb-6">
                        <TalentCompensationBreakdown
                          compensation={compensation}
                          talentName={talentName}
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
      {projectEarnings.filter(e => e.isCompleted).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              {language === 'pl' ? 'Ukończone projekty' : 'Completed Projects'}
              <span className="text-sm text-gray-600 ml-2">
                ({projectEarnings.filter(e => e.isCompleted).length})
              </span>
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {projectEarnings
              .filter(e => e.isCompleted)
              .map(({ order, compensation }) => {
                const isExpanded = expandedProjects.has(order.id);
                const earnedSuccessFees = compensation.totalSuccessFees;
                const successFeeRate = compensation.baseRate.amount > 0
                  ? (earnedSuccessFees / compensation.baseRate.amount) * 100
                  : 0;

                return (
                  <div key={order.id} className="hover:bg-gray-50 transition-colors">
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
                              {order.packageName}
                            </div>

                            {earnedSuccessFees > 0 && (
                              <div className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                +{successFeeRate.toFixed(0)}%
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Base:' : 'Base:'}</span>
                              <span className="ml-2 font-semibold text-gray-900">
                                {compensation.baseRate.amount.toLocaleString()} {compensation.baseRate.currency}
                              </span>
                            </div>
                            {earnedSuccessFees > 0 && (
                              <div>
                                <span className="text-gray-600">{language === 'pl' ? 'Bonusy:' : 'Bonuses:'}</span>
                                <span className="ml-2 font-semibold text-green-600">
                                  +{earnedSuccessFees.toLocaleString()} {compensation.baseRate.currency}
                                </span>
                              </div>
                            )}
                            <div>
                              <span className="text-gray-600">{language === 'pl' ? 'Total:' : 'Total:'}</span>
                              <span className="ml-2 font-bold text-green-700">
                                {compensation.totalCompensation.toLocaleString()} {compensation.baseRate.currency}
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

                    {isExpanded && (
                      <div className="px-6 pb-6">
                        <TalentCompensationBreakdown
                          compensation={compensation}
                          talentName={talentName}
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
      {projectEarnings.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Brak projektów' : 'No projects'}
          </h3>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Nie masz jeszcze przypisanych projektów.'
              : 'You don\'t have any assigned projects yet.'}
          </p>
        </div>
      )}
    </div>
  );
}
