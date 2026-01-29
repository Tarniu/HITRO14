/**
 * Template Conflict Panel
 * 
 * Wyświetla wykryte konflikty między policy templates
 * z możliwością auto-resolve i manual actions
 */

import { useI18n } from '../contexts/I18nContext';
import { AlertTriangle, AlertCircle, Info, CheckCircle, Zap, XCircle } from 'lucide-react';
import {
  TemplateConflict,
  ConflictDetectionResult,
  getConflictBadgeColor,
  autoResolveConflicts,
} from '../utils/template-conflict-detector';
import { PolicyTemplateBadge } from './ui/PolicyTemplateBadge';

type TemplateConflictPanelProps = {
  result: ConflictDetectionResult;
  onResolve?: (actions: string[]) => void;
  onDismiss?: (conflictId: string) => void;
};

export function TemplateConflictPanel({
  result,
  onResolve,
  onDismiss,
}: TemplateConflictPanelProps) {
  const { language } = useI18n();

  if (!result.hasConflicts) {
    return (
      <div className="bg-green-50 border border-green-300 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-semibold text-green-900">
              {language === 'pl' ? 'Brak konfliktów' : 'No conflicts'}
            </p>
            <p className="text-sm text-green-800">
              {language === 'pl'
                ? 'Wszystkie policy templates są spójne i zgodne z wymogami.'
                : 'All policy templates are consistent and compliant.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { resolved, remaining, actions } = autoResolveConflicts(result.conflicts);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'ERROR':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'WARNING':
        return <AlertCircle className="w-5 h-5 text-amber-600" />;
      case 'INFO':
        return <Info className="w-5 h-5 text-blue-600" />;
      default:
        return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-50 border-red-300';
      case 'ERROR':
        return 'bg-orange-50 border-orange-300';
      case 'WARNING':
        return 'bg-amber-50 border-amber-300';
      case 'INFO':
        return 'bg-blue-50 border-blue-300';
      default:
        return 'bg-gray-50 border-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-gray-900 text-white rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">
            {language === 'pl' ? 'Wykryte konflikty' : 'Detected conflicts'}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm opacity-75">
              {language === 'pl' ? 'Aktywny template:' : 'Active template:'}
            </span>
            <PolicyTemplateBadge template={result.resolvedTemplate} size="sm" />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-3xl font-bold">{result.summary.total}</div>
            <div className="text-sm opacity-75">
              {language === 'pl' ? 'Całkowite' : 'Total'}
            </div>
          </div>
          {result.summary.critical > 0 && (
            <div>
              <div className="text-3xl font-bold text-red-400">{result.summary.critical}</div>
              <div className="text-sm opacity-75">
                {language === 'pl' ? 'Krytyczne' : 'Critical'}
              </div>
            </div>
          )}
          {result.summary.errors > 0 && (
            <div>
              <div className="text-3xl font-bold text-orange-400">{result.summary.errors}</div>
              <div className="text-sm opacity-75">
                {language === 'pl' ? 'Błędy' : 'Errors'}
              </div>
            </div>
          )}
          {result.summary.warnings > 0 && (
            <div>
              <div className="text-3xl font-bold text-amber-400">{result.summary.warnings}</div>
              <div className="text-sm opacity-75">
                {language === 'pl' ? 'Ostrzeżenia' : 'Warnings'}
              </div>
            </div>
          )}
        </div>

        {/* Auto-resolve button */}
        {resolved.length > 0 && onResolve && (
          <button
            onClick={() => onResolve(actions)}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            <Zap className="w-4 h-4" />
            {language === 'pl'
              ? `Auto-rozwiąż ${resolved.length} konflikt(ów)`
              : `Auto-resolve ${resolved.length} conflict(s)`}
          </button>
        )}
      </div>

      {/* Conflict List */}
      <div className="space-y-3">
        {result.conflicts.map((conflict) => (
          <div
            key={conflict.id}
            className={`border-2 rounded-lg p-4 ${getSeverityBg(conflict.severity)}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3">
                {getSeverityIcon(conflict.severity)}
                <div>
                  <h4 className="font-semibold text-gray-900">{conflict.title}</h4>
                  <p className="text-sm text-gray-700 mt-1">{conflict.description}</p>
                </div>
              </div>
              
              {/* Severity badge */}
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  conflict.severity === 'CRITICAL'
                    ? 'bg-red-200 text-red-900'
                    : conflict.severity === 'ERROR'
                    ? 'bg-orange-200 text-orange-900'
                    : conflict.severity === 'WARNING'
                    ? 'bg-amber-200 text-amber-900'
                    : 'bg-blue-200 text-blue-900'
                }`}
              >
                {conflict.severity}
              </span>
            </div>

            {/* Cost impact */}
            {conflict.estimatedCostImpact && (
              <div className="bg-white rounded border border-gray-200 p-2 mb-3 text-sm">
                <span className="font-medium text-gray-700">
                  {language === 'pl' ? 'Szacowany wpływ kosztowy:' : 'Estimated cost impact:'}
                </span>{' '}
                <span className="font-bold text-red-700">
                  {conflict.estimatedCostImpact.toLocaleString()} PLN
                </span>
              </div>
            )}

            {/* Recommendations */}
            {conflict.recommendations.length > 0 && (
              <div className="bg-white bg-opacity-50 rounded p-3 mb-3">
                <div className="text-xs font-semibold text-gray-700 mb-2 uppercase">
                  {language === 'pl' ? 'Rekomendacje:' : 'Recommendations:'}
                </div>
                <ul className="space-y-1 text-sm text-gray-800">
                  {conflict.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-gray-500">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {conflict.canAutoResolve && (
                <div className="flex-1 flex items-center gap-2 text-xs text-green-700 bg-green-100 rounded px-2 py-1">
                  <Zap className="w-3 h-3" />
                  <span className="font-medium">
                    {language === 'pl' ? 'Może być rozwiązany automatycznie' : 'Can be auto-resolved'}
                  </span>
                </div>
              )}
              
              {onDismiss && (
                <button
                  onClick={() => onDismiss(conflict.id)}
                  className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800 hover:bg-white rounded transition-colors"
                >
                  {language === 'pl' ? 'Odrzuć' : 'Dismiss'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
