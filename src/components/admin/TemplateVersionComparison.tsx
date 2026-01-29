/**
 * Template Version Comparison
 * 
 * Side-by-side comparison dwóch wersji template
 * - Field-by-field diff
 * - Cost impact analysis
 * - Upgrade/downgrade recommendations
 */

import { useI18n } from '../../contexts/I18nContext';
import { ArrowRight, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Minus } from 'lucide-react';
import { TemplateVersion, TemplateChange } from '../../types/template-versioning';

type TemplateVersionComparisonProps = {
  version1: TemplateVersion;
  version2: TemplateVersion;
  differences: TemplateChange[];
  onApplyVersion?: (versionId: string) => void;
};

export function TemplateVersionComparison({
  version1,
  version2,
  differences,
  onApplyVersion,
}: TemplateVersionComparisonProps) {
  const { language } = useI18n();

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-800';
      case 'HIGH':
        return 'bg-orange-100 text-orange-800';
      case 'MEDIUM':
        return 'bg-amber-100 text-amber-800';
      case 'LOW':
        return 'bg-blue-100 text-blue-800';
      case 'NONE':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getChangeIcon = (oldValue: number, newValue: number) => {
    if (newValue > oldValue) {
      return <TrendingUp className="w-4 h-4 text-green-600" />;
    } else if (newValue < oldValue) {
      return <TrendingDown className="w-4 h-4 text-red-600" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const hasCriticalChanges = differences.some(d => d.impact === 'CRITICAL' || d.impact === 'HIGH');

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4">
          {language === 'pl' ? 'Porównanie wersji' : 'Version Comparison'}
        </h2>
        
        <div className="flex items-center justify-between">
          {/* Version 1 */}
          <div className="flex-1 text-center">
            <div className="text-sm opacity-80 mb-1">
              {language === 'pl' ? 'Wersja' : 'Version'}
            </div>
            <div className="text-4xl font-bold">v{version1.version}</div>
            <div className="text-sm opacity-80 mt-2">
              {version1.projectsUsing} {language === 'pl' ? 'projektów' : 'projects'}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex-shrink-0 px-8">
            <ArrowRight className="w-12 h-12 opacity-80" />
          </div>

          {/* Version 2 */}
          <div className="flex-1 text-center">
            <div className="text-sm opacity-80 mb-1">
              {language === 'pl' ? 'Wersja' : 'Version'}
            </div>
            <div className="text-4xl font-bold">v{version2.version}</div>
            <div className="text-sm opacity-80 mt-2">
              {version2.projectsUsing} {language === 'pl' ? 'projektów' : 'projects'}
            </div>
          </div>
        </div>
      </div>

      {/* Warning if critical changes */}
      {hasCriticalChanges && (
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900 mb-1">
                {language === 'pl' ? 'Wykryto krytyczne zmiany!' : 'Critical changes detected!'}
              </p>
              <p className="text-sm text-red-800">
                {language === 'pl'
                  ? 'Te wersje mają znaczące różnice które mogą wpłynąć na koszty projektów. Przejrzyj dokładnie przed wdrożeniem.'
                  : 'These versions have significant differences that may impact project costs. Review carefully before applying.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Differences Table */}
      <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
          <h3 className="font-semibold text-gray-900 text-lg">
            {language === 'pl' ? 'Zmiany' : 'Changes'} ({differences.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {differences.map((change, index) => (
            <div key={index} className="p-6">
              {/* Field name */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">{change.fieldLabel}</h4>
                  <p className="text-sm text-gray-600">{change.impactDescription}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(change.impact)}`}>
                  {change.impact}
                </span>
              </div>

              {/* Value comparison */}
              <div className="grid grid-cols-3 gap-4 items-center">
                {/* Old value */}
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Było' : 'Old'}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {typeof change.oldValue === 'number' ? `+${change.oldValue}%` : String(change.oldValue)}
                  </div>
                </div>

                {/* Change icon */}
                <div className="flex justify-center">
                  {typeof change.oldValue === 'number' && typeof change.newValue === 'number'
                    ? getChangeIcon(change.oldValue, change.newValue)
                    : <ArrowRight className="w-4 h-4 text-gray-400" />}
                </div>

                {/* New value */}
                <div className={`rounded-lg p-4 text-center ${
                  typeof change.oldValue === 'number' && typeof change.newValue === 'number'
                    ? change.newValue > change.oldValue
                      ? 'bg-green-50 border-2 border-green-300'
                      : change.newValue < change.oldValue
                      ? 'bg-red-50 border-2 border-red-300'
                      : 'bg-gray-50'
                    : 'bg-blue-50 border-2 border-blue-300'
                }`}>
                  <div className="text-xs text-gray-600 mb-1">
                    {language === 'pl' ? 'Będzie' : 'New'}
                  </div>
                  <div className={`text-2xl font-bold ${
                    typeof change.oldValue === 'number' && typeof change.newValue === 'number'
                      ? change.newValue > change.oldValue
                        ? 'text-green-700'
                        : change.newValue < change.oldValue
                        ? 'text-red-700'
                        : 'text-gray-900'
                      : 'text-blue-700'
                  }`}>
                    {typeof change.newValue === 'number' ? `+${change.newValue}%` : String(change.newValue)}
                  </div>
                </div>
              </div>

              {/* Delta */}
              {typeof change.oldValue === 'number' && typeof change.newValue === 'number' && change.oldValue !== change.newValue && (
                <div className="mt-3 text-center text-sm">
                  <span className={`font-medium ${
                    change.newValue > change.oldValue ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {change.newValue > change.oldValue ? '+' : ''}
                    {change.newValue - change.oldValue} pp
                  </span>
                  <span className="text-gray-600 ml-2">
                    ({((change.newValue - change.oldValue) / change.oldValue * 100).toFixed(1)}%)
                  </span>
                </div>
              )}
            </div>
          ))}

          {differences.length === 0 && (
            <div className="p-8 text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-600">
                {language === 'pl'
                  ? 'Brak różnic między tymi wersjami'
                  : 'No differences between these versions'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Side-by-side summary */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Version 1 Details */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            v{version1.version} {language === 'pl' ? 'Szczegóły' : 'Details'}
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Noc' : 'Night'}:</span>
              <span className="font-medium">+{version1.policy.nightRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Weekend' : 'Weekend'}:</span>
              <span className="font-medium">+{version1.policy.weekendRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Święta' : 'Holidays'}:</span>
              <span className="font-medium">+{version1.policy.holidayRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Wyjazdy' : 'Travel'}:</span>
              <span className="font-medium">+{version1.policy.travelRate.value}%</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Projekty' : 'Projects'}:</span>
              <span className="font-semibold">{version1.projectsUsing}</span>
            </div>
          </div>
        </div>

        {/* Version 2 Details */}
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            v{version2.version} {language === 'pl' ? 'Szczegóły' : 'Details'}
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Noc' : 'Night'}:</span>
              <span className="font-medium">+{version2.policy.nightRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Weekend' : 'Weekend'}:</span>
              <span className="font-medium">+{version2.policy.weekendRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Święta' : 'Holidays'}:</span>
              <span className="font-medium">+{version2.policy.holidayRate.value}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Wyjazdy' : 'Travel'}:</span>
              <span className="font-medium">+{version2.policy.travelRate.value}%</span>
            </div>
            <div className="border-t border-blue-300 pt-3 flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Projekty' : 'Projects'}:</span>
              <span className="font-semibold">{version2.projectsUsing}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {onApplyVersion && !version2.isCurrentVersion && (
        <div className="flex gap-4">
          <button
            onClick={() => onApplyVersion(version2.id)}
            className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            {language === 'pl'
              ? `Zastosuj v${version2.version}`
              : `Apply v${version2.version}`}
          </button>
        </div>
      )}
    </div>
  );
}
