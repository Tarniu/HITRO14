/**
 * Mixed Templates Breakdown
 * 
 * Szczegółowy breakdown kosztów gdy projekt używa różnych policy templates
 * - Per-talent cost calculation
 * - Template comparison
 * - Aggregated Change Orders
 */

import { useI18n } from '../contexts/I18nContext';
import { Users, DollarSign, TrendingUp, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { PolicyTemplateBadge } from './ui/PolicyTemplateBadge';
import { WorkPolicyTemplate } from '../types/talent';
import { useState } from 'react';

type TalentCostBreakdown = {
  talentId: string;
  talentName: string;
  talentRole: string;
  template: WorkPolicyTemplate;
  baseRate: number;
  hours: number;
  baseCost: number;
  surcharges: {
    night: number;
    weekend: number;
    holiday: number;
    travel: number;
    overtime: number;
  };
  totalSurcharges: number;
  totalCost: number;
};

type MixedTemplatesBreakdownProps = {
  talents: TalentCostBreakdown[];
  projectTemplate?: WorkPolicyTemplate;
  showDetails?: boolean;
};

export function MixedTemplatesBreakdown({
  talents,
  projectTemplate,
  showDetails = true,
}: MixedTemplatesBreakdownProps) {
  const { language } = useI18n();
  const [expandedTalents, setExpandedTalents] = useState<Set<string>>(new Set());

  // Group by template
  const byTemplate = talents.reduce((acc, talent) => {
    const template = projectTemplate || talent.template;
    if (!acc[template]) {
      acc[template] = [];
    }
    acc[template].push(talent);
    return acc;
  }, {} as Record<WorkPolicyTemplate, TalentCostBreakdown[]>);

  // Calculate totals
  const totalBaseCost = talents.reduce((sum, t) => sum + t.baseCost, 0);
  const totalSurcharges = talents.reduce((sum, t) => sum + t.totalSurcharges, 0);
  const totalCost = talents.reduce((sum, t) => sum + t.totalCost, 0);
  const surchargePercentage = (totalSurcharges / totalBaseCost) * 100;

  // Count templates
  const uniqueTemplates = Object.keys(byTemplate).length;
  const isMixed = uniqueTemplates > 1;

  const toggleTalent = (talentId: string) => {
    setExpandedTalents((prev) => {
      const next = new Set(prev);
      if (next.has(talentId)) {
        next.delete(talentId);
      } else {
        next.add(talentId);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-6 h-6" />
              <h2 className="text-2xl font-bold">
                {language === 'pl' ? 'Breakdown kosztów talentów' : 'Talents Cost Breakdown'}
              </h2>
            </div>
            <p className="text-purple-100">
              {language === 'pl'
                ? `${talents.length} talentów • ${uniqueTemplates} ${isMixed ? 'różne templates' : 'template'}`
                : `${talents.length} talents • ${uniqueTemplates} ${isMixed ? 'different templates' : 'template'}`}
            </p>
          </div>

          {isMixed && (
            <div className="bg-white bg-opacity-20 rounded-lg px-3 py-2">
              <PolicyTemplateBadge template="mixed" size="md" showTooltip={false} />
            </div>
          )}
        </div>

        {/* Total Summary */}
        <div className="grid grid-cols-3 gap-4 bg-white bg-opacity-10 rounded-lg p-4">
          <div>
            <div className="text-sm text-purple-200 mb-1">
              {language === 'pl' ? 'Koszty bazowe' : 'Base costs'}
            </div>
            <div className="text-2xl font-bold">{totalBaseCost.toLocaleString()} PLN</div>
          </div>
          <div>
            <div className="text-sm text-purple-200 mb-1">
              {language === 'pl' ? 'Dopłaty' : 'Surcharges'}
            </div>
            <div className="text-2xl font-bold text-amber-300">
              +{totalSurcharges.toLocaleString()} PLN
            </div>
            <div className="text-xs text-purple-200">+{surchargePercentage.toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-sm text-purple-200 mb-1">
              {language === 'pl' ? 'Całkowity koszt' : 'Total cost'}
            </div>
            <div className="text-3xl font-bold">{totalCost.toLocaleString()} PLN</div>
          </div>
        </div>
      </div>

      {/* Mixed Templates Warning */}
      {isMixed && (
        <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-900 mb-1">
                {language === 'pl' ? 'Projekt używa mieszanych templates' : 'Project uses mixed templates'}
              </p>
              <p className="text-sm text-orange-800">
                {language === 'pl'
                  ? 'Różne talenty mają różne policy templates. Koszty są kalkulowane osobno per talent i agregowane w Change Orders.'
                  : 'Different talents have different policy templates. Costs are calculated separately per talent and aggregated in Change Orders.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Breakdown by Template */}
      {showDetails && (
        <div className="space-y-4">
          {Object.entries(byTemplate).map(([template, templateTalents]) => {
            const templateTotal = templateTalents.reduce((sum, t) => sum + t.totalCost, 0);
            const templateSurcharges = templateTalents.reduce((sum, t) => sum + t.totalSurcharges, 0);
            const templateBase = templateTalents.reduce((sum, t) => sum + t.baseCost, 0);

            return (
              <div key={template} className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
                {/* Template Header */}
                <div className="bg-gray-50 border-b border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <PolicyTemplateBadge template={template as WorkPolicyTemplate} size="md" />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {templateTalents.length} {language === 'pl' ? 'talent(ów)' : 'talent(s)'}
                        </div>
                        <div className="text-sm text-gray-600">
                          {language === 'pl' ? 'Używa tego template' : 'Using this template'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {templateTotal.toLocaleString()} PLN
                      </div>
                      <div className="text-sm text-gray-600">
                        {language === 'pl' ? 'Koszt całkowity' : 'Total cost'}
                      </div>
                    </div>
                  </div>

                  {/* Mini breakdown */}
                  <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Base:</span>
                      <span className="font-medium">{templateBase.toLocaleString()} PLN</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Surcharges:</span>
                      <span className="font-medium text-amber-600">
                        +{templateSurcharges.toLocaleString()} PLN
                      </span>
                    </div>
                  </div>
                </div>

                {/* Talents List */}
                <div className="divide-y divide-gray-200">
                  {templateTalents.map((talent) => {
                    const isExpanded = expandedTalents.has(talent.talentId);

                    return (
                      <div key={talent.talentId} className="p-4">
                        {/* Talent Summary */}
                        <button
                          onClick={() => toggleTalent(talent.talentId)}
                          className="w-full flex items-center justify-between text-left hover:bg-gray-50 -m-4 p-4 rounded transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white font-semibold">
                              {talent.talentName.charAt(0)}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{talent.talentName}</div>
                              <div className="text-sm text-gray-600">
                                {talent.talentRole} • {talent.hours}h @ {talent.baseRate} PLN/h
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-lg font-bold text-gray-900">
                                {talent.totalCost.toLocaleString()} PLN
                              </div>
                              {talent.totalSurcharges > 0 && (
                                <div className="text-xs text-amber-600">
                                  +{talent.totalSurcharges.toLocaleString()} PLN surcharges
                                </div>
                              )}
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </button>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="mt-4 bg-gray-50 rounded-lg p-4 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">
                                {language === 'pl' ? 'Stawka bazowa' : 'Base rate'}
                              </span>
                              <span className="font-medium">{talent.baseCost.toLocaleString()} PLN</span>
                            </div>

                            {talent.surcharges.night > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-purple-600">
                                  {language === 'pl' ? 'Dopłata nocna' : 'Night premium'}
                                </span>
                                <span className="font-medium text-purple-700">
                                  +{talent.surcharges.night.toLocaleString()} PLN
                                </span>
                              </div>
                            )}

                            {talent.surcharges.weekend > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-amber-600">
                                  {language === 'pl' ? 'Dopłata weekendowa' : 'Weekend premium'}
                                </span>
                                <span className="font-medium text-amber-700">
                                  +{talent.surcharges.weekend.toLocaleString()} PLN
                                </span>
                              </div>
                            )}

                            {talent.surcharges.holiday > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-red-600">
                                  {language === 'pl' ? 'Dopłata świąteczna' : 'Holiday premium'}
                                </span>
                                <span className="font-medium text-red-700">
                                  +{talent.surcharges.holiday.toLocaleString()} PLN
                                </span>
                              </div>
                            )}

                            {talent.surcharges.travel > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-blue-600">
                                  {language === 'pl' ? 'Dopłata wyjazdowa' : 'Travel premium'}
                                </span>
                                <span className="font-medium text-blue-700">
                                  +{talent.surcharges.travel.toLocaleString()} PLN
                                </span>
                              </div>
                            )}

                            {talent.surcharges.overtime > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-orange-600">
                                  {language === 'pl' ? 'Nadgodziny' : 'Overtime'}
                                </span>
                                <span className="font-medium text-orange-700">
                                  +{talent.surcharges.overtime.toLocaleString()} PLN
                                </span>
                              </div>
                            )}

                            <div className="border-t border-gray-300 pt-2 flex justify-between font-semibold">
                              <span className="text-gray-900">Total:</span>
                              <span className="text-gray-900">{talent.totalCost.toLocaleString()} PLN</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cost Trend Insight */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900 mb-1">
              {language === 'pl' ? 'Analiza kosztów' : 'Cost analysis'}
            </p>
            <p className="text-sm text-blue-800">
              {language === 'pl'
                ? `Średnia dopłata: ${surchargePercentage.toFixed(0)}%. ${
                    surchargePercentage > 50
                      ? 'Wysoki poziom dopłat - rozważ zmianę harmonogramu.'
                      : 'Umiarkowany poziom dopłat - typowy dla tego typu produkcji.'
                  }`
                : `Average surcharge: ${surchargePercentage.toFixed(0)}%. ${
                    surchargePercentage > 50
                      ? 'High surcharge level - consider rescheduling.'
                      : 'Moderate surcharge level - typical for this production type.'
                  }`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
