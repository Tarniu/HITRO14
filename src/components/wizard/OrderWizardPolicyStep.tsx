/**
 * Order Wizard - Policy Template Step (Example Integration)
 * 
 * Przykład jak zintegrować ProjectPolicyTemplateSelector w Order Wizard
 * Ten step pojawia się po wyborze talentów, przed payment
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { ArrowRight, ArrowLeft, DollarSign } from 'lucide-react';
import { ProjectPolicyTemplateSelector } from './ProjectPolicyTemplateSelector';
import { WorkPolicyTemplate } from '../../types/talent';

type OrderWizardPolicyStepProps = {
  initialTemplate?: WorkPolicyTemplate;
  onNext: (template: WorkPolicyTemplate) => void;
  onBack: () => void;
  estimatedBaseCost?: number; // Dla cost preview
  estimatedTalents?: number;
};

export function OrderWizardPolicyStep({
  initialTemplate = 'b2b',
  onNext,
  onBack,
  estimatedBaseCost = 5000,
  estimatedTalents = 3,
}: OrderWizardPolicyStepProps) {
  const { language } = useI18n();
  const [selectedTemplate, setSelectedTemplate] = useState<WorkPolicyTemplate>(initialTemplate);

  const handleNext = () => {
    onNext(selectedTemplate);
  };

  // Mock cost impact calculation
  const getCostImpact = () => {
    if (selectedTemplate === 'employment') {
      return {
        surcharges: 800,
        percentage: 16,
        color: 'blue',
      };
    } else if (selectedTemplate === 'b2b') {
      return {
        surcharges: 1200,
        percentage: 24,
        color: 'green',
      };
    } else {
      return {
        surcharges: 1500,
        percentage: 30,
        color: 'purple',
      };
    }
  };

  const impact = getCostImpact();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Schemat rozliczeń projektu' : 'Project Policy Template'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Wybierz jak będą naliczane dopłaty za pracę weekendową, nocną i świąteczną'
            : 'Choose how surcharges will be calculated for weekend, night and holiday work'}
        </p>
      </div>

      {/* Selector */}
      <div className="mb-8">
        <ProjectPolicyTemplateSelector
          value={selectedTemplate}
          onChange={setSelectedTemplate}
          showAdvancedOptions={false} // W Order Wizard pokazujemy tylko Employment i B2B
        />
      </div>

      {/* Cost Impact Preview */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Szacowany wpływ na koszty' : 'Estimated cost impact'}
          </h3>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              {language === 'pl' ? 'Koszty bazowe' : 'Base costs'} ({estimatedTalents} {language === 'pl' ? 'talentów' : 'talents'})
            </span>
            <span className="font-medium">{estimatedBaseCost.toLocaleString()} PLN</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              {language === 'pl' ? 'Szacowane dopłaty' : 'Estimated surcharges'} ({selectedTemplate.toUpperCase()})
            </span>
            <span className={`font-medium text-${impact.color}-600`}>
              +{impact.surcharges.toLocaleString()} PLN (+{impact.percentage}%)
            </span>
          </div>

          <div className="border-t border-gray-300 pt-3 flex justify-between">
            <span className="font-semibold text-gray-900">
              {language === 'pl' ? 'Szacowany koszt całkowity' : 'Estimated total cost'}
            </span>
            <span className="font-semibold text-gray-900">
              {(estimatedBaseCost + impact.surcharges).toLocaleString()} PLN
            </span>
          </div>
        </div>

        <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-800">
          <p>
            {language === 'pl'
              ? '💡 To szacunek na podstawie typowego 8h dnia roboczego. Dokładne koszty będą wyliczone po ustaleniu harmonogramu.'
              : '💡 This is an estimate based on typical 8h work day. Exact costs will be calculated after schedule is set.'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          {language === 'pl' ? 'Wstecz' : 'Back'}
        </button>

        <button
          onClick={handleNext}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {language === 'pl' ? 'Dalej' : 'Next'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
