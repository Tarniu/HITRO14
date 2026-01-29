/**
 * Analytics Dashboard - Comprehensive metrics for documentation system
 * Views, engagement, search analytics, health metrics
 */

import { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Eye, 
  ThumbsUp, 
  Search,
  Users,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Activity,
  Target,
  ArrowLeft
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { AnalyticsPeriod } from '../../types/analytics';
import { 
  mockArticleMetrics, 
  mockSearchMetrics, 
  mockUserEngagementMetrics,
  mockDocHealthMetrics,
  mockTopArticles 
} from '../../data/mockAnalytics';
import { mockArticles } from '../../data/mockDocumentation';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsDashboardProps {
  onBack?: () => void;
}

export function AnalyticsDashboard({ onBack }: AnalyticsDashboardProps) {
  const { language } = useI18n();
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [selectedTab, setSelectedTab] = useState<'overview' | 'articles' | 'search' | 'health'>('overview');

  const periods: AnalyticsPeriod[] = [
    { period: '7d', label: { pl: 'Ostatnie 7 dni', en: 'Last 7 days' } },
    { period: '30d', label: { pl: 'Ostatnie 30 dni', en: 'Last 30 days' } },
    { period: '90d', label: { pl: 'Ostatnie 90 dni', en: 'Last 90 days' } },
    { period: 'all', label: { pl: 'Cały czas', en: 'All time' } }
  ];

  // Calculate aggregated metrics
  const totalViews = useMemo(() => 
    mockArticleMetrics.reduce((sum, m) => sum + m.views, 0),
    []
  );

  const totalHelpfulVotes = useMemo(() =>
    mockArticleMetrics.reduce((sum, m) => sum + m.helpfulVotes, 0),
    []
  );

  const avgHelpfulRatio = useMemo(() => {
    const ratios = mockArticleMetrics.map(m => m.helpfulRatio);
    return ratios.reduce((sum, r) => sum + r, 0) / ratios.length;
  }, []);

  // Views over time (last 30 days)
  const viewsOverTime = useMemo(() => {
    const dateMap = new Map<string, number>();
    
    mockArticleMetrics.forEach(metric => {
      metric.viewsByDay.slice(-30).forEach(day => {
        const current = dateMap.get(day.date) || 0;
        dateMap.set(day.date, current + day.views);
      });
    });

    return Array.from(dateMap.entries())
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, []);

  // Views by role
  const viewsByRole = useMemo(() => {
    const totals = { client: 0, talent: 0, admin: 0 };
    mockArticleMetrics.forEach(m => {
      totals.client += m.viewsByRole.client;
      totals.talent += m.viewsByRole.talent;
      totals.admin += m.viewsByRole.admin;
    });
    return [
      { name: 'Client', value: totals.client, color: '#8b5cf6' },
      { name: 'Talent', value: totals.talent, color: '#10b981' },
      { name: 'Admin', value: totals.admin, color: '#ef4444' }
    ];
  }, []);

  // Articles by category
  const articlesByCategory = useMemo(() => {
    const categoryMap = new Map<string, number>();
    mockArticles.forEach(article => {
      const count = categoryMap.get(article.category) || 0;
      categoryMap.set(article.category, count + 1);
    });
    return Array.from(categoryMap.entries())
      .map(([category, count]) => ({ 
        category: category.replace('-', ' '), 
        count 
      }))
      .sort((a, b) => b.count - a.count);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">{language === 'pl' ? 'Powrót do artykułów' : 'Back to Articles'}</span>
            </button>
          )}
          <h2 className="text-2xl text-gray-900 mb-1">
            {language === 'pl' ? 'Analityka Dokumentacji' : 'Documentation Analytics'}
          </h2>
          <p className="text-sm text-gray-600">
            {language === 'pl' ? 'Metryki wydajności i zaangażowania' : 'Performance and engagement metrics'}
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
          {periods.map((period) => (
            <button
              key={period.period}
              onClick={() => setSelectedPeriod(period.period)}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                selectedPeriod === period.period
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period.label[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 -mb-px">
        {[
          { id: 'overview', label: { pl: 'Przegląd', en: 'Overview' }, icon: Activity },
          { id: 'articles', label: { pl: 'Artykuły', en: 'Articles' }, icon: FileText },
          { id: 'search', label: { pl: 'Wyszukiwanie', en: 'Search' }, icon: Search },
          { id: 'health', label: { pl: 'Zdrowie systemu', en: 'System Health' }, icon: Target }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                selectedTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label[language]}
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Eye className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Całkowite wyświetlenia' : 'Total Views'}
                </span>
              </div>
              <p className="text-3xl text-gray-900 mb-1">{formatNumber(totalViews)}</p>
              <p className="text-xs text-green-600">↑ 12% vs poprzedni okres</p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <ThumbsUp className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Wskaźnik pomocności' : 'Helpful Ratio'}
                </span>
              </div>
              <p className="text-3xl text-gray-900 mb-1">{formatPercent(avgHelpfulRatio)}</p>
              <p className="text-xs text-green-600">↑ 5% vs poprzedni okres</p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Aktywni użytkownicy' : 'Active Users'}
                </span>
              </div>
              <p className="text-3xl text-gray-900 mb-1">{formatNumber(mockUserEngagementMetrics.activeUsers)}</p>
              <p className="text-xs text-gray-500">
                z {formatNumber(mockUserEngagementMetrics.totalUsers)} total
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Śr. czas sesji' : 'Avg Session Time'}
                </span>
              </div>
              <p className="text-3xl text-gray-900 mb-1">
                {formatTime(mockUserEngagementMetrics.avgSessionDuration)}
              </p>
              <p className="text-xs text-green-600">↑ 8% vs poprzedni okres</p>
            </div>
          </div>

          {/* Views Over Time Chart */}
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg text-gray-900 font-medium mb-4">
              {language === 'pl' ? 'Wyświetlenia w czasie' : 'Views Over Time'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={viewsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9ca3af"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  labelFormatter={(date) => new Date(date as string).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                />
                <Line 
                  type="monotone" 
                  dataKey="views" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Views by Role & Articles by Category */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium mb-4">
                {language === 'pl' ? 'Wyświetlenia wg roli' : 'Views by Role'}
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={viewsByRole}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {viewsByRole.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium mb-4">
                {language === 'pl' ? 'Artykuły wg kategorii' : 'Articles by Category'}
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={articlesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="category" 
                    stroke="#9ca3af"
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Articles Tab */}
      {selectedTab === 'articles' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium">
                {language === 'pl' ? 'Top 10 artykułów' : 'Top 10 Articles'}
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {mockTopArticles.map((article, idx) => (
                <div key={article.articleId} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-800' :
                      idx === 1 ? 'bg-gray-100 text-gray-800' :
                      idx === 2 ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-gray-900 font-medium mb-1">{article.title[language]}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="capitalize">{article.category.replace('-', ' ')}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {formatNumber(article.views)} views
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-3 h-3" />
                          {formatPercent(article.helpfulRatio)} helpful
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Tab */}
      {selectedTab === 'search' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <Search className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Całkowite wyszukiwania' : 'Total Searches'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{formatNumber(mockUserEngagementMetrics.searchUsage)}</p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <Target className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Śr. CTR wyszukiwania' : 'Avg Search CTR'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">
                {formatPercent(mockSearchMetrics.reduce((sum, m) => sum + m.clickThroughRate, 0) / mockSearchMetrics.length)}
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Unikalne zapytania' : 'Unique Queries'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{mockSearchMetrics.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium">
                {language === 'pl' ? 'Najpopularniejsze zapytania' : 'Top Search Queries'}
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {mockSearchMetrics.map((search, idx) => (
                <div key={idx} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-medium text-gray-900">"{search.query}"</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {search.count} searches
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{search.resultsFound} results</span>
                      <span className={`font-medium ${
                        search.clickThroughRate > 0.7 ? 'text-green-600' : 
                        search.clickThroughRate > 0.5 ? 'text-yellow-600' : 
                        'text-red-600'
                      }`}>
                        {formatPercent(search.clickThroughRate)} CTR
                      </span>
                    </div>
                  </div>
                  {search.clickThroughRate < 0.5 && (
                    <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-1 rounded">
                      <AlertTriangle className="w-3 h-3" />
                      Low CTR - consider improving search results or creating targeted content
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Health Tab */}
      {selectedTab === 'health' && (
        <div className="space-y-6">
          {/* Health Overview */}
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Opublikowane' : 'Published'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{mockDocHealthMetrics.publishedArticles}</p>
              <p className="text-xs text-gray-500">
                z {mockDocHealthMetrics.totalArticles} total
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Robocze' : 'Drafts'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{mockDocHealthMetrics.draftArticles}</p>
              <p className="text-xs text-gray-500">
                {mockDocHealthMetrics.reviewArticles} in review
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Niska pomocność' : 'Low Helpfulness'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{mockDocHealthMetrics.articlesWithLowHelpfulness}</p>
              <p className="text-xs text-yellow-600">Require improvement</p>
            </div>

            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-orange-600" />
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Wymagają aktualizacji' : 'Need Update'}
                </span>
              </div>
              <p className="text-3xl text-gray-900">{mockDocHealthMetrics.articlesNeedingUpdate}</p>
              <p className="text-xs text-orange-600">&gt;90 days old</p>
            </div>
          </div>

          {/* Health Alerts */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium">
                {language === 'pl' ? 'Alerty zdrowia systemu' : 'System Health Alerts'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {mockDocHealthMetrics.articlesWithLowHelpfulness > 0 && (
                <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-yellow-900 font-medium mb-1">
                      {mockDocHealthMetrics.articlesWithLowHelpfulness} articles with low helpfulness ratio
                    </p>
                    <p className="text-xs text-yellow-700">
                      These articles have &lt;50% helpful votes. Consider reviewing and improving content.
                    </p>
                  </div>
                </div>
              )}

              {mockDocHealthMetrics.articlesNeedingUpdate > 0 && (
                <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-orange-900 font-medium mb-1">
                      {mockDocHealthMetrics.articlesNeedingUpdate} articles haven't been updated in 90+ days
                    </p>
                    <p className="text-xs text-orange-700">
                      Outdated content may confuse users. Schedule content review.
                    </p>
                  </div>
                </div>
              )}

              {mockDocHealthMetrics.draftArticles > 5 && (
                <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-900 font-medium mb-1">
                      {mockDocHealthMetrics.draftArticles} articles in draft status
                    </p>
                    <p className="text-xs text-blue-700">
                      Consider completing and publishing draft articles to improve coverage.
                    </p>
                  </div>
                </div>
              )}

              {mockDocHealthMetrics.articlesWithLowHelpfulness === 0 && 
               mockDocHealthMetrics.articlesNeedingUpdate === 0 && 
               mockDocHealthMetrics.draftArticles <= 5 && (
                <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-green-900 font-medium">
                      All systems healthy! 🎉
                    </p>
                    <p className="text-xs text-green-700">
                      Your documentation is in great shape.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}