import { useI18n } from '../../contexts/I18nContext';
import { RotateCcw, ArrowRight } from 'lucide-react';

interface ResumeScreenProps {
  currentStep: number;
  totalSteps: number;
  onContinue: () => void;
  onStartOver: () => void;
}

export function ResumeScreen({ currentStep, totalSteps, onContinue, onStartOver }: ResumeScreenProps) {
  const { language } = useI18n();
  
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {/* Icon */}
          <div className="mx-auto mb-6 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
            {language === 'pl' ? 'Witaj z powrotem!' : 'Welcome back!'}
          </h2>

          {/* Description */}
          <p className="text-gray-600 text-center mb-6">
            {language === 'pl'
              ? `Ukończyłeś już ${currentStep - 1} z ${totalSteps} kroków. Kontynuować?`
              : `You've completed ${currentStep - 1} of ${totalSteps} steps. Continue?`}
          </p>

          {/* Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600">
                {language === 'pl' ? 'Postęp' : 'Progress'}
              </span>
              <span className="font-semibold text-gray-900">{progressPercent}%</span>
            </div>
            <div className="overflow-hidden h-3 text-xs flex rounded-full bg-gray-200">
              <div
                style={{ width: `${progressPercent}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-600 to-purple-600 transition-all"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={onContinue}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
            >
              {language === 'pl' ? 'Kontynuuj od kroku' : 'Continue from step'} {currentStep}
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={onStartOver}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-700 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              {language === 'pl' ? 'Zacznij od początku' : 'Start over'}
            </button>
          </div>
        </div>

        {/* Help text */}
        <p className="text-center text-sm text-gray-500 mt-6">
          {language === 'pl'
            ? 'Twój postęp jest zapisywany automatycznie'
            : 'Your progress is saved automatically'}
        </p>
      </div>
    </div>
  );
}
