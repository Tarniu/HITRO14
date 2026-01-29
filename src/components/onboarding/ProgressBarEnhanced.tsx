import { motion } from 'motion/react';
import { useI18n } from '../../contexts/I18nContext';
import { CheckCircle, Circle } from 'lucide-react';

interface ProgressBarEnhancedProps {
  currentStep: number;
  totalSteps: number;
}

export function ProgressBarEnhanced({ currentStep, totalSteps }: ProgressBarEnhancedProps) {
  const { language } = useI18n();
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="w-full">
      {/* Progress text */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-700">
          {language === 'pl' ? 'Postęp' : 'Progress'}
        </span>
        <span className="text-sm font-semibold text-blue-600">
          {currentStep} / {totalSteps}
        </span>
      </div>

      {/* Progress bar track */}
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
        {/* Animated progress fill */}
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-[length:200%_100%]"
          initial={{ width: 0 }}
          animate={{ 
            width: `${progressPercentage}%`,
            backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
          }}
          transition={{ 
            width: { duration: 0.5, ease: 'easeOut' },
            backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' }
          }}
        />

        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{
            x: ['-100%', '200%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ width: '50%' }}
        />
      </div>

      {/* Step indicators */}
      <div className="flex justify-between mt-4">
        {[...Array(totalSteps)].map((_, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;

          return (
            <div key={stepNumber} className="flex flex-col items-center">
              <motion.div
                initial={false}
                animate={{
                  scale: isCurrent ? [1, 1.1, 1] : 1,
                }}
                transition={{
                  duration: 1,
                  repeat: isCurrent ? Infinity : 0,
                }}
                className="relative"
              >
                {isCompleted ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-md"
                  >
                    <CheckCircle className="w-5 h-5 text-white" />
                  </motion.div>
                ) : isCurrent ? (
                  <div className="relative">
                    <motion.div
                      className="absolute inset-0 bg-blue-400 rounded-full blur-md"
                      animate={{
                        opacity: [0.5, 0.8, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    <div className="relative w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-sm">{stepNumber}</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <Circle className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
