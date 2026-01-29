import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { loadAllApplications, getApplicationStats, getAuditLogs } from '../../services/talentApplicationService';
import { TalentApplication, ApplicationStatus, RejectionReason } from '../../types/talentApplication';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Users,
  Award,
  Calendar,
  Target,
  Activity
} from 'lucide-react';
import { Badge } from '../ui/badge';

export function TalentAnalyticsDashboard() {
  const { language } = useI18n();
  const [applications, setApplications] = useState<TalentApplication[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    const apps = loadAllApplications();
    setApplications(apps);
  }, []);

  // General stats
  const stats = useMemo(() => getApplicationStats(), [applications]);

  // Time-based metrics
  const timeMetrics = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    
    if (timeRange === 'week') cutoff.setDate(now.getDate() - 7);
    else if (timeRange === 'month') cutoff.setMonth(now.getMonth() - 1);
    else if (timeRange === 'quarter') cutoff.setMonth(now.getMonth() - 3);
    else cutoff.setFullYear(now.getFullYear() - 1);

    const periodApps = applications.filter(app => 
      new Date(app.submittedAt) >= cutoff
    );

    const approved = periodApps.filter(a => a.status === 'approved').length;
    const rejected = periodApps.filter(a => a.status === 'rejected').length;
    const pending = periodApps.filter(a => a.status === 'new' || a.status === 'in_review').length;

    const approvalRate = periodApps.length > 0 
      ? (approved / periodApps.length) * 100 
      : 0;

    // Average time to decision (in hours)
    const decidedApps = periodApps.filter(a => 
      (a.status === 'approved' || a.status === 'rejected') && a.reviewedAt
    );
    
    const totalTime = decidedApps.reduce((sum, app) => {
      const submitted = new Date(app.submittedAt).getTime();
      const reviewed = new Date(app.reviewedAt!).getTime();
      return sum + (reviewed - submitted);
    }, 0);

    const avgTimeToDecision = decidedApps.length > 0
      ? totalTime / decidedApps.length / (1000 * 60 * 60) // Convert to hours
      : 0;

    return {
      total: periodApps.length,
      approved,
      rejected,
      pending,
      approvalRate,
      avgTimeToDecision
    };
  }, [applications, timeRange]);

  // Risk metrics
  const riskMetrics = useMemo(() => {
    const appsWithRisks = applications.filter(a => a.riskFlags.length > 0);
    const highRisk = applications.filter(a => a.riskFlags.length >= 3);
    const mediumRisk = applications.filter(a => a.riskFlags.length === 2);
    const lowRisk = applications.filter(a => a.riskFlags.length === 1);

    // Most common risk flags
    const flagCounts: Record<string, number> = {};
    applications.forEach(app => {
      app.riskFlags.forEach(flag => {
        flagCounts[flag] = (flagCounts[flag] || 0) + 1;
      });
    });

    const topRiskFlags = Object.entries(flagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([flag, count]) => ({ flag, count }));

    return {
      total: appsWithRisks.length,
      highRisk: highRisk.length,
      mediumRisk: mediumRisk.length,
      lowRisk: lowRisk.length,
      topRiskFlags
    };
  }, [applications]);

  // Quality metrics
  const qualityMetrics = useMemo(() => {
    const excellent = applications.filter(a => a.profileCompleteness >= 90).length;
    const good = applications.filter(a => a.profileCompleteness >= 70 && a.profileCompleteness < 90).length;
    const average = applications.filter(a => a.profileCompleteness >= 50 && a.profileCompleteness < 70).length;
    const poor = applications.filter(a => a.profileCompleteness < 50).length;

    const avgCompleteness = applications.length > 0
      ? applications.reduce((sum, app) => sum + app.profileCompleteness, 0) / applications.length
      : 0;

    return {
      excellent,
      good,
      average,
      poor,
      avgCompleteness
    };
  }, [applications]);

  // PM metrics
  const pmMetrics = useMemo(() => {
    const pmApps = applications.filter(a => a.applyingForPM);
    const pmApproved = pmApps.filter(a => a.pmApplicationStatus === 'approved').length;
    const pmRejected = pmApps.filter(a => a.pmApplicationStatus === 'rejected').length;
    const pmPending = pmApps.filter(a => a.pmApplicationStatus === 'pending').length;

    const pmApprovalRate = pmApps.length > 0
      ? (pmApproved / pmApps.length) * 100
      : 0;

    return {
      total: pmApps.length,
      approved: pmApproved,
      rejected: pmRejected,
      pending: pmPending,
      approvalRate: pmApprovalRate
    };
  }, [applications]);

  // Verification level distribution
  const verificationDistribution = useMemo(() => {
    return {
      level0: applications.filter(a => a.verificationLevel === 0).length,
      level1: applications.filter(a => a.verificationLevel === 1).length,
      level2: applications.filter(a => a.verificationLevel === 2).length,
      level3: applications.filter(a => a.verificationLevel === 3).length,
    };
  }, [applications]);

  // Activity by day of week
  const activityByDay = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    applications.forEach(app => {
      const day = new Date(app.submittedAt).getDay();
      counts[day]++;
    });

    return days.map((day, idx) => ({ day, count: counts[idx] }));
  }, [applications]);

  const getTrendIcon = (value: number, threshold: number = 50) => {
    if (value >= threshold) return <TrendingUp className="w-4 h-4 text-green-600" />;
    return <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            {language === 'pl' ? 'Analityka Talentów' : 'Talent Analytics'}
          </h1>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Metryki, trendy i statystyki aplikacji talentów'
              : 'Metrics, trends and statistics for talent applications'}
          </p>
        </div>

        {/* Time range selector */}
        <div className="flex gap-2">
          {(['week', 'month', 'quarter', 'year'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range === 'week' && (language === 'pl' ? '7 dni' : '7 days')}
              {range === 'month' && (language === 'pl' ? '30 dni' : '30 days')}
              {range === 'quarter' && (language === 'pl' ? '90 dni' : '90 days')}
              {range === 'year' && (language === 'pl' ? 'Rok' : 'Year')}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Applications */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Users className="w-8 h-8 opacity-80" />
            {getTrendIcon(timeMetrics.total, 10)}
          </div>
          <div className="text-3xl font-bold mb-1">{timeMetrics.total}</div>
          <div className="text-sm opacity-90">
            {language === 'pl' ? 'Aplikacje w okresie' : 'Applications in period'}
          </div>
        </div>

        {/* Approval Rate */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-8 h-8 opacity-80" />
            {getTrendIcon(timeMetrics.approvalRate, 50)}
          </div>
          <div className="text-3xl font-bold mb-1">{timeMetrics.approvalRate.toFixed(1)}%</div>
          <div className="text-sm opacity-90">
            {language === 'pl' ? 'Wskaźnik akceptacji' : 'Approval Rate'}
          </div>
        </div>

        {/* Avg Time to Decision */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 opacity-80" />
            {getTrendIcon(72 - timeMetrics.avgTimeToDecision, 48)} {/* Faster is better */}
          </div>
          <div className="text-3xl font-bold mb-1">{timeMetrics.avgTimeToDecision.toFixed(1)}h</div>
          <div className="text-sm opacity-90">
            {language === 'pl' ? 'Średni czas decyzji' : 'Avg Time to Decision'}
          </div>
        </div>

        {/* Profile Quality */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Award className="w-8 h-8 opacity-80" />
            {getTrendIcon(qualityMetrics.avgCompleteness, 70)}
          </div>
          <div className="text-3xl font-bold mb-1">{qualityMetrics.avgCompleteness.toFixed(0)}%</div>
          <div className="text-sm opacity-90">
            {language === 'pl' ? 'Średnia kompletność' : 'Avg Completeness'}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Application Status Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            {language === 'pl' ? 'Rozkład statusów' : 'Status Distribution'}
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-sm text-gray-700">{language === 'pl' ? 'Nowe' : 'New'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">{stats.new}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${(stats.new / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-sm text-gray-700">{language === 'pl' ? 'W trakcie' : 'In Review'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">{stats.inReview}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full" 
                    style={{ width: `${(stats.inReview / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-sm text-gray-700">{language === 'pl' ? 'Czeka na talent' : 'Awaiting Talent'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">{stats.awaitingTalent}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full" 
                    style={{ width: `${(stats.awaitingTalent / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-sm text-gray-700">{language === 'pl' ? 'Zatwierdzone' : 'Approved'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">{stats.approved}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${(stats.approved / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm text-gray-700">{language === 'pl' ? 'Odrzucone' : 'Rejected'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">{stats.rejected}</span>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${(stats.rejected / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Rejection Reasons */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-600" />
            {language === 'pl' ? 'Top powody odrzuceń' : 'Top Rejection Reasons'}
          </h3>
          {stats.topRejectionReasons.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {language === 'pl' ? 'Brak odrzuceń' : 'No rejections yet'}
            </div>
          ) : (
            <div className="space-y-3">
              {stats.topRejectionReasons.map((item, idx) => (
                <div key={item.reason} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-sm font-medium text-gray-700">
                      #{idx + 1}
                    </span>
                    <span className="text-sm text-gray-900">{item.reason}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full" 
                        style={{ width: `${(item.count / stats.rejected) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Risk Metrics */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            {language === 'pl' ? 'Metryki ryzyka' : 'Risk Metrics'}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-sm font-medium text-red-900">{language === 'pl' ? 'Wysokie' : 'High'}</span>
              <Badge className="bg-red-600 text-white">{riskMetrics.highRisk}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-sm font-medium text-orange-900">{language === 'pl' ? 'Średnie' : 'Medium'}</span>
              <Badge className="bg-orange-600 text-white">{riskMetrics.mediumRisk}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm font-medium text-yellow-900">{language === 'pl' ? 'Niskie' : 'Low'}</span>
              <Badge className="bg-yellow-600 text-white">{riskMetrics.lowRisk}</Badge>
            </div>

            {/* Top risk flags */}
            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Najczęstsze flagi' : 'Most Common Flags'}
              </div>
              <div className="space-y-2">
                {riskMetrics.topRiskFlags.slice(0, 3).map(item => (
                  <div key={item.flag} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{item.flag}</span>
                    <span className="font-semibold text-gray-900">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Quality */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            {language === 'pl' ? 'Jakość profili' : 'Profile Quality'}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-green-900">90%+ {language === 'pl' ? 'Doskonałe' : 'Excellent'}</span>
              <Badge className="bg-green-600 text-white">{qualityMetrics.excellent}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-blue-900">70-90% {language === 'pl' ? 'Dobre' : 'Good'}</span>
              <Badge className="bg-blue-600 text-white">{qualityMetrics.good}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm font-medium text-yellow-900">50-70% {language === 'pl' ? 'Średnie' : 'Average'}</span>
              <Badge className="bg-yellow-600 text-white">{qualityMetrics.average}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-sm font-medium text-red-900">&lt;50% {language === 'pl' ? 'Słabe' : 'Poor'}</span>
              <Badge className="bg-red-600 text-white">{qualityMetrics.poor}</Badge>
            </div>
          </div>
        </div>

        {/* PM Metrics */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            {language === 'pl' ? 'Metryki PM' : 'PM Metrics'}
          </h3>
          <div className="space-y-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-900 mb-1">{pmMetrics.total}</div>
              <div className="text-sm text-blue-700">{language === 'pl' ? 'Aplikacji PM' : 'PM Applications'}</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{language === 'pl' ? 'Zatwierdzone' : 'Approved'}</span>
                <span className="font-semibold text-green-700">{pmMetrics.approved}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{language === 'pl' ? 'Odrzucone' : 'Rejected'}</span>
                <span className="font-semibold text-red-700">{pmMetrics.rejected}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{language === 'pl' ? 'Oczekujące' : 'Pending'}</span>
                <span className="font-semibold text-yellow-700">{pmMetrics.pending}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 mb-1">{language === 'pl' ? 'Wskaźnik akceptacji' : 'Approval Rate'}</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${pmMetrics.approvalRate}%` }}
                  />
                </div>
                <span className="text-lg font-bold text-blue-900">{pmMetrics.approvalRate.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Distribution */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          {language === 'pl' ? 'Rozkład poziomów weryfikacji' : 'Verification Level Distribution'}
        </h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-4xl mb-2">○</div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{verificationDistribution.level0}</div>
            <div className="text-sm text-gray-600">Level 0</div>
            <div className="text-xs text-gray-500 mt-1">{language === 'pl' ? 'Niezweryfikowany' : 'Unverified'}</div>
          </div>

          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-2 text-blue-600">◔</div>
            <div className="text-2xl font-bold text-blue-900 mb-1">{verificationDistribution.level1}</div>
            <div className="text-sm text-blue-700">Level 1</div>
            <div className="text-xs text-blue-600 mt-1">{language === 'pl' ? 'Tożsamość' : 'Identity'}</div>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-4xl mb-2 text-green-600">◑</div>
            <div className="text-2xl font-bold text-green-900 mb-1">{verificationDistribution.level2}</div>
            <div className="text-sm text-green-700">Level 2</div>
            <div className="text-xs text-green-600 mt-1">{language === 'pl' ? 'Umiejętności' : 'Skills'}</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-4xl mb-2 text-purple-600">●</div>
            <div className="text-2xl font-bold text-purple-900 mb-1">{verificationDistribution.level3}</div>
            <div className="text-sm text-purple-700">Level 3</div>
            <div className="text-xs text-purple-600 mt-1">{language === 'pl' ? 'Certyfikowany' : 'Certified'}</div>
          </div>
        </div>
      </div>

      {/* Activity by Day */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" />
          {language === 'pl' ? 'Aktywność wg. dnia tygodnia' : 'Activity by Day of Week'}
        </h3>
        <div className="flex items-end justify-between gap-2 h-48">
          {activityByDay.map((item, idx) => {
            const maxCount = Math.max(...activityByDay.map(d => d.count));
            const height = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
            
            return (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs font-medium text-gray-900">{item.count}</div>
                <div 
                  className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-colors cursor-pointer"
                  style={{ height: `${height}%` }}
                  title={`${item.day}: ${item.count} applications`}
                />
                <div className="text-xs text-gray-600">{item.day}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
