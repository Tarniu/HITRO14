import { useI18n } from '../../contexts/I18nContext';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';

interface Step {
  number: number;
  name: string;
}

interface ProgressStepperEnhancedProps {
  steps: Step[];
  currentStep: number;
  totalSteps: number;
}

export function ProgressStepperEnhanced({ steps, currentStep, totalSteps }: ProgressStepperEnhancedProps) {
  const { language } = useI18n();
  
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="space-y-6">
      {/* Top Info Bar - Fixed Baseline Alignment */}
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-gray-900">
            {language === 'pl' ? 'Krok' : 'Step'} {currentStep} {language === 'pl' ? 'z' : 'of'} {totalSteps}
          </span>
          <span className="text-gray-400">•</span>
          <span className="text-sm font-medium text-blue-600">{progressPercent}%</span>
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl' ? 'Szacowany czas: 8-12 min' : 'Estimated time: 8-12 min'}
        </div>
      </div>

      {/* Continuous Progress Bar */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-[length:200%_100%]"
          initial={{ width: 0 }}
          animate={{ 
            width: `${progressPercent}%`,
            backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
          }}
          transition={{ 
            width: { duration: 0.5, ease: 'easeOut' },
            backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' }
          }}
        />
      </div>

      {/* Desktop - Equal Width Grid Stepper */}
      <div className="hidden lg:block">
        <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${totalSteps}, 1fr)` }}>
          {steps.map((step, index) => {
            const isComplete = step.number < currentStep;
            const isCurrent = step.number === currentStep;
            const isUpcoming = step.number > currentStep;

            return (
              <div 
                key={step.number} 
                className="relative flex flex-col items-center"
              >
                {/* Step Node */}
                <div className="relative z-10 flex items-center justify-center mb-3">
                  <motion.div
                    initial={false}
                    animate={{
                      scale: isCurrent ? [1, 1.05, 1] : 1,
                    }}
                    transition={{
                      duration: 2,
                      repeat: isCurrent ? Infinity : 0,
                    }}
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all border-2
                      ${isComplete ? 'bg-gradient-to-br from-green-400 to-green-600 text-white border-green-600 shadow-md' : ''}
                      ${isCurrent ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white border-blue-600 ring-4 ring-blue-100 shadow-lg' : ''}
                      ${isUpcoming ? 'bg-white text-gray-400 border-gray-300' : ''}
                    `}
                  >
                    {isComplete ? <Check className="w-5 h-5" strokeWidth={3} /> : step.number}
                  </motion.div>
                </div>

                {/* Connector Line - Between Nodes */}
                {index < steps.length - 1 && (
                  <div 
                    className="absolute left-1/2 top-5 w-full h-0.5 -z-0"
                    style={{ transform: 'translateX(0)' }}
                  >
                    <div className={`h-full ${isComplete ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                )}

                {/* Step Label - Fixed Height for Alignment */}
                <div className="flex flex-col items-center h-12 justify-start">
                  <div className="relative group">
                    <p 
                      className={`
                        text-xs font-medium text-center px-1 transition-colors
                        line-clamp-2 max-w-[90px]
                        ${isCurrent ? 'text-gray-900' : 'text-gray-500'}
                        ${isComplete ? 'text-gray-700' : ''}
                      `}
                    >
                      {step.name}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile - Compact View */}
      <div className="flex lg:hidden items-center justify-center gap-3">
        {/* Show current step and nearby steps */}
        {steps.map((step) => {
          const isComplete = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const isNearby = Math.abs(step.number - currentStep) <= 1;

          // On mobile, only show current, previous, and next
          if (!isNearby && step.number !== 1 && step.number !== totalSteps) {
            return null;
          }

          return (
            <div key={step.number} className="flex flex-col items-center">
              <div
                className={`
                  transition-all rounded-full flex items-center justify-center text-xs font-semibold
                  ${isCurrent ? 'w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 text-white ring-4 ring-blue-100' : ''}
                  ${isComplete ? 'w-7 h-7 bg-green-500 text-white' : ''}
                  ${!isCurrent && !isComplete ? 'w-7 h-7 bg-gray-300 text-gray-500' : ''}
                `}
              >
                {isComplete ? <Check className="w-4 h-4" /> : step.number}
              </div>
              {isCurrent && (
                <p className="text-xs text-gray-700 font-medium mt-2 text-center max-w-[80px] line-clamp-2">
                  {step.name}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}