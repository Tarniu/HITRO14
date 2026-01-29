/**
 * Project Policy Template Selector (Order Wizard)
 * 
 * Pozwala klientowi wybrać policy template dla projektu
 * Priority: Project template > Talent template > Default B2B
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { FileText, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { PolicyTemplateBadge, POLICY_TEMPLATE_CONFIG } from '../ui/PolicyTemplateBadge';
import { WorkPolicyTemplate } from '../../types/talent';

type ProjectPolicyTemplateSelectorProps = {
  value?: WorkPolicyTemplate;
  onChange: (template: WorkPolicyTemplate) => void;
  disabled?: boolean;
  showAdvancedOptions?: boolean; // Show "Custom" option
};

export function ProjectPolicyTemplateSelector({
  value = 'b2b',
  onChange,
  disabled = false,
  showAdvancedOptions = false,
}: ProjectPolicyTemplateSelectorProps) {
  const { language } = useI18n();
  const [showInfo, setShowInfo] = useState(false);

  const templates: WorkPolicyTemplate[] = showAdvancedOptions 
    ? ['employment', 'b2b', 'custom']
    : ['employment', 'b2b'];

  return (
    <div className="space-y-4">
      {/* Label */}
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          <FileText className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Schemat rozliczeń projektu' : 'Project Policy Template'}
        </label>
        <button
          type="button"
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-400 hover:text-blue-600 transition-colors"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Info Card */}
      {showInfo && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
          <p className="text-blue-900 mb-2">
            {language === 'pl'
              ? 'Policy template określa jak naliczane są dopłaty za pracę weekendową, nocną, świąteczną i wyjazdową.'
              : 'Policy template determines how surcharges are calculated for weekend, night, holiday and travel work.'}
          </p>
          <p className="text-blue-800 text-xs">
            {language === 'pl'
              ? 'Uwaga: Jeśli talent ma swój własny template, system użyje tego z wyższym priorytetem (talent > projekt > default).'
              : 'Note: If a talent has their own template, the system will use the one with higher priority (talent > project > default).'}
          </p>
        </div>
      )}

      {/* Template Options */}
      <div className="space-y-3">
        {templates.map((template) => {
          const config = POLICY_TEMPLATE_CONFIG[template];
          const isSelected = value === template;

          return (
            <button
              key={template}
              type="button"
              onClick={() => !disabled && onChange(template)}
              disabled={disabled}
              className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                isSelected
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {isSelected && <CheckCircle className="w-5 h-5 text-blue-600" />}
                  <span className="font-semibold text-gray-900">
                    {config.name[language]}
                  </span>
                </div>
                <PolicyTemplateBadge template={template} size="sm" showTooltip={false} />
              </div>

              <p className="text-sm text-gray-600 mb-2">
                {config.description[language]}
              </p>

              {/* Quick Preview */}
              <div className="flex gap-4 text-xs text-gray-500">
                {template === 'employment' && (
                  <>
                    <span>Noc: +20% min.</span>
                    <span>Nadgodziny: 50-100%</span>
                    <span>Święta: +100%</span>
                  </>
                )}
                {template === 'b2b' && (
                  <>
                    <span>Noc: +50%</span>
                    <span>Weekend: +50%</span>
                    <span>Święta: +100%</span>
                  </>
                )}
                {template === 'custom' && (
                  <span className="text-purple-600">
                    {language === 'pl' ? 'Niestandardowe reguły' : 'Custom rules'}
                  </span>
                )}
              </div>

              {/* Employment Warning */}
              {template === 'employment' && isSelected && (
                <div className="mt-3 bg-blue-100 border border-blue-300 rounded p-2 text-xs text-blue-900">
                  <AlertCircle className="w-3 h-3 inline mr-1" />
                  {language === 'pl'
                    ? 'Wymaga dnia wolnego za pracę w niedziele/święta (Art. 151⁸ KP)'
                    : 'Requires compensatory day off for Sunday/holiday work (Art. 151⁸ Labor Code)'}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Default Recommendation */}
      {value === 'b2b' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
          <CheckCircle className="w-4 h-4 inline text-green-600 mr-2" />
          <span className="text-green-900 font-medium">
            {language === 'pl' ? 'Rekomendowany dla filmu' : 'Recommended for film'}
          </span>
          <p className="text-green-800 text-xs mt-1 ml-6">
            {language === 'pl'
              ? 'B2B to standard rynkowy dla freelancerów i produkcji filmowej. Elastyczne dopłaty bez wymogów prawnych.'
              : 'B2B is the market standard for freelancers and film production. Flexible surcharges without legal requirements.'}
          </p>
        </div>
      )}

      {/* Custom Template Note */}
      {showAdvancedOptions && value === 'custom' && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm">
          <AlertCircle className="w-4 h-4 inline text-purple-600 mr-2" />
          <span className="text-purple-900 font-medium">
            {language === 'pl' ? 'Custom Template wymaga zatwierdzenia admina' : 'Custom Template requires admin approval'}
          </span>
          <p className="text-purple-800 text-xs mt-1 ml-6">
            {language === 'pl'
              ? 'Niestandardowe reguły muszą być zatwierdzone przez zespół Hitro przed rozpoczęciem produkcji. Czas akceptacji: 2-4h robocze.'
              : 'Custom rules must be approved by Hitro team before production start. Approval time: 2-4 business hours.'}
          </p>
        </div>
      )}
    </div>
  );
}
