import { motion } from 'motion/react';
import { useI18n } from '../../contexts/I18nContext';
import { calculateSetupScore, getNextBestActions } from '../../utils/setupScoreHelpers';
import { OnboardingData } from '../onboarding/TalentOnboardingWizard';
import { Check, ChevronRight, AlertCircle, X } from 'lucide-react';
import { useState } from 'react';

interface WidgetProps {
  data: OnboardingData;
  onAction: (step: number, section?: string) => void;
}

export function OnboardingChecklistWidget({ data, onAction }: WidgetProps) {
  const { language } = useI18n();
  const [isDismissed, setIsDismissed] = useState(false);
  
  const { score } = calculateSetupScore(data);
  const nextActions = getNextBestActions(data);

  // Don't show if 100% complete
  if (score >= 100) return null;

  // Filter out non-actionable items (like "Wait for offer")
  const actionableItems = nextActions.filter(a => a.id !== 'ready');
  if (actionableItems.length === 0) return null;

  // If dismissed but has critical items, show anyway (collapsed)
  const hasCritical = actionableItems.some(a => a.priority === 'critical');
  
  if (isDismissed && !hasCritical) {
    return (
      <button 
        onClick={() => setIsDismissed(false)}
        className="w-full text-xs text-gray-500 hover:text-purple-600 text-center py-2 flex items-center justify-center gap-1 bg-gray-50 rounded-lg border border-dashed border-gray-300"
      >
        <Check className="w-3 h-3" />
        {language === 'pl' ? 'Pokaż checklistę startową' : 'Show setup checklist'}
      </button>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 rounded-bl-full opacity-50 -mr-4 -mt-4" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-gray-900">
              {language === 'pl' ? 'Dokończ konfigurację' : 'Finish setup'}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {language === 'pl' 
                ? 'Zrób 1 rzecz teraz — reszta może poczekać.' 
                : 'Do 1 thing now — the rest can wait.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
              {score}%
            </span>
            {!hasCritical && (
              <button 
                onClick={() => setIsDismissed(true)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-gray-100 rounded-full mb-5 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            className="h-full bg-purple-600 rounded-full"
          />
        </div>

        {/* Actions List */}
        <div className="space-y-3">
          {actionableItems.slice(0, 3).map((action) => (
            <div 
              key={action.id}
              className={`p-3 rounded-lg border flex items-start gap-3 transition-colors ${
                action.priority === 'critical' 
                  ? 'bg-red-50 border-red-200' 
                  : 'bg-white border-gray-100 hover:border-purple-200'
              }`}
            >
              <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                action.priority === 'critical' ? 'text-red-600 bg-red-100' : 'text-purple-600 bg-purple-100'
              }`}>
                {action.priority === 'critical' ? <AlertCircle className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-current" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className={`text-sm font-medium truncate ${action.priority === 'critical' ? 'text-red-900' : 'text-gray-900'}`}>
                    {language === 'pl' ? action.title.pl : action.title.en}
                  </h4>
                </div>
                <p className={`text-xs mt-0.5 line-clamp-1 ${action.priority === 'critical' ? 'text-red-700' : 'text-gray-500'}`}>
                  {language === 'pl' ? action.description.pl : action.description.en}
                </p>
                <button
                  onClick={() => onAction(action.actionStep, action.actionSection)}
                  className={`text-xs font-bold mt-2 flex items-center gap-1 ${
                    action.priority === 'critical' ? 'text-red-700 hover:text-red-900' : 'text-purple-600 hover:text-purple-800'
                  }`}
                >
                  {language === 'pl' ? action.actionLabel.pl : action.actionLabel.en}
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}