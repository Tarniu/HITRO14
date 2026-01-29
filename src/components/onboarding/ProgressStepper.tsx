import { useI18n } from '../../contexts/I18nContext';
import { Check } from 'lucide-react';

interface Step {
  number: number;
  name: string;
}

interface ProgressStepperProps {
  steps: Step[];
  currentStep: number;
  totalSteps: number;
}

export function ProgressStepper({ steps, currentStep, totalSteps }: ProgressStepperProps) {
  const { language } = useI18n();
  
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <div className="relative">
        <div className="overflow-hidden h-2 text-xs flex rounded-full bg-gray-200">
          <div
            style={{ width: `${progressPercent}%` }}
            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
          />
        </div>
      </div>

      {/* Step Info */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">
            {language === 'pl' ? 'Krok' : 'Step'} {currentStep} {language === 'pl' ? 'z' : 'of'} {totalSteps}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-600">{progressPercent}%</span>
        </div>
        <div className="text-gray-500">
          {language === 'pl' ? 'Szacowany czas: 8-12 min' : 'Estimated time: 8-12 min'}
        </div>
      </div>

      {/* Steps - Desktop Only */}
      <div className="hidden lg:flex items-center justify-between mt-6">
        {steps.map((step, index) => {
          const isComplete = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const isUpcoming = step.number > currentStep;

          return (
            <div key={step.number} className="flex items-center flex-1">
              {/* Step Circle */}
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all
                    ${isComplete ? 'bg-green-500 text-white' : ''}
                    ${isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-100' : ''}
                    ${isUpcoming ? 'bg-gray-200 text-gray-500' : ''}
                  `}
                >
                  {isComplete ? <Check className="w-5 h-5" /> : step.number}
                </div>
                <div className={`mt-2 text-xs font-medium ${isCurrent ? 'text-gray-900' : 'text-gray-500'}`}>
                  {step.name}
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className={`h-0.5 flex-1 mx-2 ${isComplete ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Steps - Mobile (Compact) */}
      <div className="flex lg:hidden items-center gap-2 mt-4">
        {steps.map((step) => {
          const isComplete = step.number < currentStep;
          const isCurrent = step.number === currentStep;

          return (
            <div
              key={step.number}
              className={`
                h-2 flex-1 rounded-full transition-all
                ${isComplete ? 'bg-green-500' : ''}
                ${isCurrent ? 'bg-blue-600' : ''}
                ${!isComplete && !isCurrent ? 'bg-gray-200' : ''}
              `}
            />
          );
        })}
      </div>
    </div>
  );
}
