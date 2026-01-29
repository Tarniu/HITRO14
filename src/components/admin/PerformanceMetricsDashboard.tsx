/**
 * PERFORMANCE METRICS DASHBOARD (Admin)
 * 
 * Overview of PM and Talent performance metrics:
 * - Success fee achievement rates
 * - Average performance scores
 * - Top performers
 * - Trends over time
 */

import { useMemo } from 'react';
import {
  TrendingUp,
  Award,
  Users,
  Target,
  DollarSign,
  Clock,
  CheckCircle,
  Star
} from 'lucide-react';
import { Order } from '../../types/core';

type PerformanceMetricsDashboardProps = {
  orders: Order[];
  language: 'pl' | 'en';
};

type PerformerStats = {
  id: string;
  name: string;
  type: 'PM' | 'TALENT';
  role?: string;
  projectsCompleted: number;
  totalEarned: number;
  totalSuccessFees: number;
  successFeeRate: number;
  avgPerformanceScore: number;
  onTimeRate: number;
};

export function PerformanceMetricsDashboard({ orders, language }: PerformanceMetricsDashboardProps) {
  // Calculate PM performance stats
  const pmStats = useMemo<PerformerStats[]>(() => {
    const pmMap = new Map<string, {
      projects: number;
      earned: number;
      successFees: number;
      baseFees: number;
      performanceScores: number[];
      onTimeCount: number;
    }>();

    orders.forEach(order => {
      if (order.status !== 'completed' || !order.productionManagerId) return;
      
      const pmId = order.productionManagerId;
      const comp = order.productionManagerCompensationComplete;
      const metrics = order.productionManagerPerformanceMetrics;

      if (!comp) return;

      const existing = pmMap.get(pmId) || {
        projects: 0,
        earned: 0,
        successFees: 0,
        baseFees: 0,
        performanceScores: [],
        onTimeCount: 0
      };

      existing.projects += 1;
      existing.earned += comp.totalCompensation;
      existing.successFees += comp.totalSuccessFees;
      existing.baseFees += comp.baseFee.amount;

      if (metrics?.qualityScore !== undefined) {
        existing.performanceScores.push(metrics.qualityScore);
      }

      if (metrics?.deliveryStatus === 'ON_TIME') {
        existing.onTimeCount += 1;
      }

      pmMap.set(pmId, existing);
    });

    return Array.from(pmMap.entries()).map(([id, stats]) => {
      const order = orders.find(o => o.productionManagerId === id);
      
      return {
        id,
        name: order?.productionManagerName || id,
        type: 'PM' as const,
        projectsCompleted: stats.projects,
        totalEarned: stats.earned,
        totalSuccessFees: stats.successFees,
        successFeeRate: stats.baseFees > 0 ? (stats.successFees / stats.baseFees) * 100 : 0,
        avgPerformanceScore: stats.performanceScores.length > 0
          ? stats.performanceScores.reduce((sum, s) => sum + s, 0) / stats.performanceScores.length
          : 0,
        onTimeRate: stats.projects > 0 ? (stats.onTimeCount / stats.projects) * 100 : 0
      };
    }).sort((a, b) => b.totalEarned - a.totalEarned);
  }, [orders]);

  // Calculate Talent performance stats
  const talentStats = useMemo<PerformerStats[]>(() => {
    const talentMap = new Map<string, {
      projects: number;
      earned: number;
      successFees: number;
      basePay: number;
      performanceScores: number[];
      onTimeCount: number;
      role?: string;
    }>();

    orders.forEach(order => {
      if (order.status !== 'completed' || !order.selectedTalents) return;

      order.selectedTalents.forEach(talent => {
        const comp = talent.compensation;
        const metrics = talent.performanceMetrics;

        if (!comp) return;

        const existing = talentMap.get(talent.talentId) || {
          projects: 0,
          earned: 0,
          successFees: 0,
          basePay: 0,
          performanceScores: [],
          onTimeCount: 0,
          role: talent.role
        };

        existing.projects += 1;
        existing.earned += comp.totalCompensation;
        existing.successFees += comp.totalSuccessFees;
        existing.basePay += comp.baseRate.amount;

        if (metrics?.qualityScore !== undefined) {
          existing.performanceScores.push(metrics.qualityScore);
        }

        if (metrics?.deliveryStatus === 'ON_TIME') {
          existing.onTimeCount += 1;
        }

        talentMap.set(talent.talentId, existing);
      });
    });

    return Array.from(talentMap.entries()).map(([id, stats]) => ({
      id,
      name: id,
      type: 'TALENT' as const,
      role: stats.role,
      projectsCompleted: stats.projects,
      totalEarned: stats.earned,
      totalSuccessFees: stats.successFees,
      successFeeRate: stats.basePay > 0 ? (stats.successFees / stats.basePay) * 100 : 0,
      avgPerformanceScore: stats.performanceScores.length > 0
        ? stats.performanceScores.reduce((sum, s) => sum + s, 0) / stats.performanceScores.length
        : 0,
      onTimeRate: stats.projects > 0 ? (stats.onTimeCount / stats.projects) * 100 : 0
    })).sort((a, b) => b.totalEarned - a.totalEarned);
  }, [orders]);

  // Overall stats
  const overallStats = useMemo(() => {
    const allPerformers = [...pmStats, ...talentStats];
    
    const totalProjects = allPerformers.reduce((sum, p) => sum + p.projectsCompleted, 0);
    const totalEarned = allPerformers.reduce((sum, p) => sum + p.totalEarned, 0);
    const totalSuccessFees = allPerformers.reduce((sum, p) => sum + p.totalSuccessFees, 0);
    const totalBase = totalEarned - totalSuccessFees;

    const avgSuccessFeeRate = totalBase > 0 ? (totalSuccessFees / totalBase) * 100 : 0;
    
    const scoresWithData = allPerformers.filter(p => p.avgPerformanceScore > 0);
    const avgPerformanceScore = scoresWithData.length > 0
      ? scoresWithData.reduce((sum, p) => sum + p.avgPerformanceScore, 0) / scoresWithData.length
      : 0;

    const avgOnTimeRate = allPerformers.length > 0
      ? allPerformers.reduce((sum, p) => sum + p.onTimeRate, 0) / allPerformers.length
      : 0;

    return {
      totalProjects,
      totalEarned,
      totalSuccessFees,
      avgSuccessFeeRate,
      avgPerformanceScore,
      avgOnTimeRate,
      pmCount: pmStats.length,
      talentCount: talentStats.length
    };
  }, [pmStats, talentStats]);

  // Top 5 performers (combined)
  const topPerformers = useMemo(() => {
    return [...pmStats, ...talentStats]
      .sort((a, b) => b.successFeeRate - a.successFeeRate)
      .slice(0, 5);
  }, [pmStats, talentStats]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-blue-600" />
          {language === 'pl' ? 'Performance Metrics' : 'Performance Metrics'}
        </h1>
        <p className="text-gray-600 mt-1">
          {language === 'pl' 
            ? 'Analiza wydajności PM i talentów'
            : 'PM and talent performance analysis'}
        </p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Projects */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Ukończone projekty' : 'Completed Projects'}
            </div>
          </div>
          <div className="text-3xl font-bold text-blue-700">
            {overallStats.totalProjects}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {overallStats.pmCount} PM • {overallStats.talentCount} {language === 'pl' ? 'talentów' : 'talents'}
          </div>
        </div>

        {/* Avg Success Fee Rate */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Avg Success Rate' : 'Avg Success Rate'}
            </div>
          </div>
          <div className="text-3xl font-bold text-green-700">
            {overallStats.avgSuccessFeeRate.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {overallStats.totalSuccessFees.toLocaleString()} PLN {language === 'pl' ? 'bonusów' : 'bonuses'}
          </div>
        </div>

        {/* Avg Performance Score */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Avg Performance' : 'Avg Performance'}
            </div>
          </div>
          <div className="text-3xl font-bold text-purple-700">
            {overallStats.avgPerformanceScore.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {language === 'pl' ? 'quality score' : 'quality score'}
          </div>
        </div>

        {/* On-Time Rate */}
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'On-Time Rate' : 'On-Time Rate'}
            </div>
          </div>
          <div className="text-3xl font-bold text-orange-700">
            {overallStats.avgOnTimeRate.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {language === 'pl' ? 'średnio' : 'average'}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-600" />
            {language === 'pl' ? 'Top 5 Performers (success rate)' : 'Top 5 Performers (success rate)'}
          </h2>
        </div>

        <div className="p-6">
          <div className="space-y-3">
            {topPerformers.map((performer, idx) => (
              <div 
                key={performer.id}
                className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                {/* Rank */}
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-white ${
                  idx === 0 ? 'bg-yellow-500' :
                  idx === 1 ? 'bg-gray-400' :
                  idx === 2 ? 'bg-orange-600' :
                  'bg-gray-300'
                }`}>
                  {idx + 1}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="font-semibold text-gray-900">{performer.name}</div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      performer.type === 'PM' 
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {performer.type}
                    </span>
                    {performer.role && (
                      <span className="text-xs text-gray-500">{performer.role}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span>{performer.projectsCompleted} {language === 'pl' ? 'projektów' : 'projects'}</span>
                    <span>{performer.totalEarned.toLocaleString()} PLN</span>
                    <span>{performer.onTimeRate.toFixed(0)}% on-time</span>
                  </div>
                </div>

                {/* Success Rate */}
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-700">
                    {performer.successFeeRate.toFixed(0)}%
                  </div>
                  <div className="text-xs text-gray-600">success rate</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PM Leaderboard */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            {language === 'pl' ? 'PM Leaderboard' : 'PM Leaderboard'}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">PM</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">{language === 'pl' ? 'Projekty' : 'Projects'}</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">{language === 'pl' ? 'Zarobki' : 'Earned'}</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Success %</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Performance</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">On-Time %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pmStats.slice(0, 10).map(pm => (
                <tr key={pm.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{pm.name}</td>
                  <td className="px-4 py-3 text-right text-sm text-gray-600">{pm.projectsCompleted}</td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                    {pm.totalEarned.toLocaleString()} PLN
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-green-600">
                    {pm.successFeeRate.toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pm.avgPerformanceScore >= 90 ? 'bg-green-100 text-green-700' :
                      pm.avgPerformanceScore >= 75 ? 'bg-blue-100 text-blue-700' :
                      pm.avgPerformanceScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {pm.avgPerformanceScore.toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-gray-600">
                    {pm.onTimeRate.toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Talent Leaderboard */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            {language === 'pl' ? 'Talent Leaderboard' : 'Talent Leaderboard'}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Talent</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Role</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">{language === 'pl' ? 'Projekty' : 'Projects'}</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">{language === 'pl' ? 'Zarobki' : 'Earned'}</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Success %</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Performance</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">On-Time %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {talentStats.slice(0, 10).map(talent => (
                <tr key={talent.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{talent.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{talent.role || 'N/A'}</td>
                  <td className="px-4 py-3 text-right text-sm text-gray-600">{talent.projectsCompleted}</td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                    {talent.totalEarned.toLocaleString()} PLN
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-green-600">
                    {talent.successFeeRate.toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      talent.avgPerformanceScore >= 90 ? 'bg-green-100 text-green-700' :
                      talent.avgPerformanceScore >= 75 ? 'bg-blue-100 text-blue-700' :
                      talent.avgPerformanceScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {talent.avgPerformanceScore.toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-gray-600">
                    {talent.onTimeRate.toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
