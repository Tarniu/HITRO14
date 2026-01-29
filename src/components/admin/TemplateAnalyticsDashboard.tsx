/**
 * Template Analytics Dashboard
 * 
 * Analityka użycia policy templates:
 * - Najpopularniejsze templates
 * - Średnie koszty per template
 * - Trends i wzorce użycia
 * - Cost efficiency metrics
 */

import { useI18n } from '../../contexts/I18nContext';
import { BarChart3, TrendingUp, DollarSign, Users, Calendar, Award } from 'lucide-react';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';
import { WorkPolicyTemplate } from '../../types/talent';

type TemplateUsageStats = {
  template: WorkPolicyTemplate;
  projectCount: number;
  talentCount: number;
  totalCost: number;
  avgCostPerProject: number;
  avgSurchargePercentage: number;
  lastUsed: string;
  trend: 'up' | 'down' | 'stable';
};

export function TemplateAnalyticsDashboard() {
  const { language } = useI18n();

  // Mock data - w produkcji z API
  const stats: TemplateUsageStats[] = [
    {
      template: 'b2b',
      projectCount: 143,
      talentCount: 487,
      totalCost: 1245800,
      avgCostPerProject: 8710,
      avgSurchargePercentage: 52,
      lastUsed: '2026-01-11T10:30:00Z',
      trend: 'up',
    },
    {
      template: 'employment',
      projectCount: 12,
      talentCount: 34,
      totalCost: 89400,
      avgCostPerProject: 7450,
      avgSurchargePercentage: 23,
      lastUsed: '2026-01-10T14:20:00Z',
      trend: 'stable',
    },
    {
      template: 'custom',
      projectCount: 5,
      talentCount: 18,
      totalCost: 127500,
      avgCostPerProject: 25500,
      avgSurchargePercentage: 78,
      lastUsed: '2026-01-09T09:15:00Z',
      trend: 'up',
    },
  ];

  // Calculate totals
  const totalProjects = stats.reduce((sum, s) => sum + s.projectCount, 0);
  const totalTalents = stats.reduce((sum, s) => sum + s.talentCount, 0);
  const totalRevenue = stats.reduce((sum, s) => sum + s.totalCost, 0);

  // Most popular
  const mostPopular = stats.reduce((max, s) => (s.projectCount > max.projectCount ? s : max));

  // Highest cost
  const highestCost = stats.reduce((max, s) => (s.avgCostPerProject > max.avgCostPerProject ? s : max));

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 24) {
      return language === 'pl' ? `${diffHours}h temu` : `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return language === 'pl' ? `${diffDays}d temu` : `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            {language === 'pl' ? 'Template Analytics' : 'Template Analytics'}
          </h1>
        </div>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Analiza użycia i efektywności policy templates'
            : 'Analysis of policy template usage and efficiency'}
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Projekty (all-time)' : 'Projects (all-time)'}
            </span>
          </div>
          <div className="text-4xl font-bold">{totalProjects}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Talenty (all-time)' : 'Talents (all-time)'}
            </span>
          </div>
          <div className="text-4xl font-bold">{totalTalents}</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Całkowity koszt' : 'Total cost'}
            </span>
          </div>
          <div className="text-3xl font-bold">{(totalRevenue / 1000).toFixed(0)}k PLN</div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Najpopularniejszy' : 'Most popular'}
            </span>
          </div>
          <div className="text-2xl font-bold">{mostPopular.template.toUpperCase()}</div>
          <div className="text-xs opacity-80 mt-1">
            {mostPopular.projectCount} {language === 'pl' ? 'projektów' : 'projects'}
          </div>
        </div>
      </div>

      {/* Usage Breakdown */}
      <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
          <h3 className="font-semibold text-gray-900 text-lg">
            {language === 'pl' ? 'Breakdown per template' : 'Breakdown per template'}
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {stats
            .sort((a, b) => b.projectCount - a.projectCount)
            .map((stat) => {
              const percentage = (stat.projectCount / totalProjects) * 100;

              return (
                <div key={stat.template} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <PolicyTemplateBadge template={stat.template} size="lg" />
                      <div>
                        <div className="font-semibold text-gray-900 text-lg">
                          {stat.template.toUpperCase()}
                        </div>
                        <div className="text-sm text-gray-600">
                          {language === 'pl' ? 'Ostatnie użycie:' : 'Last used:'} {formatDate(stat.lastUsed)}
                        </div>
                      </div>
                    </div>

                    {/* Trend indicator */}
                    <div
                      className={`flex items-center gap-1 px-2 py-1 rounded text-sm font-medium ${
                        stat.trend === 'up'
                          ? 'bg-green-100 text-green-700'
                          : stat.trend === 'down'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      <TrendingUp
                        className={`w-4 h-4 ${
                          stat.trend === 'down' ? 'rotate-180' : stat.trend === 'stable' ? 'rotate-90' : ''
                        }`}
                      />
                      {stat.trend === 'up' && (language === 'pl' ? 'Rośnie' : 'Rising')}
                      {stat.trend === 'down' && (language === 'pl' ? 'Spada' : 'Falling')}
                      {stat.trend === 'stable' && (language === 'pl' ? 'Stabilny' : 'Stable')}
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>
                        {stat.projectCount} {language === 'pl' ? 'projektów' : 'projects'}
                      </span>
                      <span>{percentage.toFixed(0)}% {language === 'pl' ? 'całości' : 'of total'}</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          stat.template === 'employment'
                            ? 'bg-blue-500'
                            : stat.template === 'b2b'
                            ? 'bg-green-500'
                            : 'bg-purple-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Talenty' : 'Talents'}
                      </div>
                      <div className="text-lg font-semibold text-gray-900">{stat.talentCount}</div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Całkowity koszt' : 'Total cost'}
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        {(stat.totalCost / 1000).toFixed(0)}k PLN
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Śr. koszt/projekt' : 'Avg cost/project'}
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        {stat.avgCostPerProject.toLocaleString()} PLN
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Śr. dopłaty' : 'Avg surcharges'}
                      </div>
                      <div className="text-lg font-semibold text-amber-600">
                        +{stat.avgSurchargePercentage}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Most Efficient */}
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <Award className="w-6 h-6 text-green-600" />
            <h3 className="font-semibold text-green-900 text-lg">
              {language === 'pl' ? 'Najbardziej efektywny' : 'Most cost-efficient'}
            </h3>
          </div>
          <div className="mb-3">
            <PolicyTemplateBadge template="employment" size="md" />
          </div>
          <p className="text-sm text-green-800">
            {language === 'pl'
              ? 'Employment template ma najniższe średnie dopłaty (23%), ale wymaga compliance z Kodeksem Pracy.'
              : 'Employment template has lowest average surcharges (23%), but requires Labor Code compliance.'}
          </p>
        </div>

        {/* Highest Revenue */}
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-6 h-6 text-blue-600" />
            <h3 className="font-semibold text-blue-900 text-lg">
              {language === 'pl' ? 'Najwyższy przychód' : 'Highest revenue'}
            </h3>
          </div>
          <div className="mb-3">
            <PolicyTemplateBadge template={highestCost.template} size="md" />
          </div>
          <p className="text-sm text-blue-800">
            {language === 'pl'
              ? `${highestCost.template.toUpperCase()} template generuje najwyższe średnie koszty (${highestCost.avgCostPerProject.toLocaleString()} PLN/projekt).`
              : `${highestCost.template.toUpperCase()} template generates highest average costs (${highestCost.avgCostPerProject.toLocaleString()} PLN/project).`}
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6">
        <h3 className="font-semibold text-purple-900 text-lg mb-4">
          {language === 'pl' ? 'Rekomendacje' : 'Recommendations'}
        </h3>
        <ul className="space-y-2 text-sm text-purple-800">
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>
              {language === 'pl'
                ? 'B2B template jest najpopularniejszy (89% projektów) - to dobry default dla większości produkcji.'
                : 'B2B template is most popular (89% of projects) - good default for most productions.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>
              {language === 'pl'
                ? 'Custom templates mają najwyższe dopłaty (78%) - używaj tylko dla premium projektów.'
                : 'Custom templates have highest surcharges (78%) - use only for premium projects.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>
              {language === 'pl'
                ? 'Employment usage rośnie - rozważ edukację klientów o korzyściach B2B dla elastyczności.'
                : 'Employment usage rising - consider educating clients about B2B benefits for flexibility.'}
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
