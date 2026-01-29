import { useI18n } from '../../contexts/I18nContext';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface WizardFooterProps {
  currentStep: number;
  totalSteps: number;
  canGoNext: boolean;
  onBack: () => void;
  onNext: () => void;
  onComplete: () => void;
}

export function WizardFooter({
  currentStep,
  totalSteps,
  canGoNext,
  onBack,
  onNext,
  onComplete,
}: WizardFooterProps) {
  const { language } = useI18n();
  
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Back Button */}
          <button
            type="button"
            onClick={onBack}
            disabled={isFirstStep}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
              ${isFirstStep
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
              }
            `}
          >
            <ArrowLeft className="w-4 h-4" />
            {language === 'pl' ? 'Wstecz' : 'Back'}
          </button>

          {/* Save Indicator (placeholder for now) */}
          <div className="text-xs text-gray-500">
            {language === 'pl' ? 'Zapisywanie automatyczne' : 'Auto-saving'}
          </div>

          {/* Next/Complete Button */}
          {isLastStep ? (
            <button
              type="button"
              onClick={onComplete}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg"
            >
              <Check className="w-4 h-4" />
              {language === 'pl' ? 'Zakończ' : 'Complete'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              disabled={!canGoNext}
              className={`
                flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all shadow-md
                ${canGoNext
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
              title={!canGoNext ? (language === 'pl' ? 'Wypełnij wymagane pola' : 'Fill required fields') : ''}
            >
              {language === 'pl' ? 'Dalej' : 'Next'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
