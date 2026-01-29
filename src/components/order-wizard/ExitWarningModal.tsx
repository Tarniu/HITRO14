import { AlertCircle, Save, X, AlertTriangle, Target } from 'lucide-react';
import { ExitWarningState } from '../../types/order-wizard-draft';

interface ExitWarningModalProps {
  show: boolean;
  state: ExitWarningState;
  onSaveAndExit: () => void;
  onExitWithoutSaving: () => void;
  onContinueEditing: () => void;
  variant?: 'GENTLE' | 'URGENT';
}

export function ExitWarningModal({
  show,
  state,
  onSaveAndExit,
  onExitWithoutSaving,
  onContinueEditing,
  variant = 'GENTLE'
}: ExitWarningModalProps) {
  if (!show) return null;

  const { currentStep, totalSteps, progressPercentage, lastSavedAt } = state;

  // Determine visual style based on progress
  const getVariant = () => {
    if (progressPercentage < 30) return 'GENTLE';
    if (progressPercentage >= 75) return 'NEAR_COMPLETE';
    return 'URGENT';
  };

  const actualVariant = variant || getVariant();

  const getIcon = () => {
    switch (actualVariant) {
      case 'GENTLE':
        return <Save className="size-12 text-blue-500" />;
      case 'URGENT':
        return <AlertTriangle className="size-12 text-orange-500" />;
      case 'NEAR_COMPLETE':
        return <Target className="size-12 text-green-500" />;
      default:
        return <AlertCircle className="size-12 text-blue-500" />;
    }
  };

  const getHeadline = () => {
    switch (actualVariant) {
      case 'GENTLE':
        return '💾 Zapisać postęp?';
      case 'URGENT':
        return '⚠️ Nie chcesz stracić postępu?';
      case 'NEAR_COMPLETE':
        return '🎯 Prawie gotowe!';
      default:
        return '💾 Zapisać postęp?';
    }
  };

  const getMessage = () => {
    switch (actualVariant) {
      case 'GENTLE':
        return `Wypełniłeś już ${currentStep} ${currentStep === 1 ? 'krok' : 'kroki'}. Możemy zapisać twoją pracę, żebyś mógł wrócić później.`;
      case 'URGENT':
        return `Jesteś już na ${currentStep}/${totalSteps} kroku (${progressPercentage}%). Zapisz teraz, a wrócisz do tego miejsca kiedy będziesz gotowy.`;
      case 'NEAR_COMPLETE':
        return `Jesteś zaledwie ${totalSteps - currentStep} ${totalSteps - currentStep === 1 ? 'krok' : 'kroki'} od końca. Możesz wrócić za kilka minut i dokończyć.`;
      default:
        return 'Czy chcesz zapisać postęp?';
    }
  };

  const getTimeAgo = () => {
    if (!lastSavedAt) return 'nigdy';
    const now = new Date();
    const saved = new Date(lastSavedAt);
    const diffSeconds = Math.floor((now.getTime() - saved.getTime()) / 1000);
    
    if (diffSeconds < 10) return 'właśnie teraz';
    if (diffSeconds < 60) return `${diffSeconds} sekund temu`;
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes} ${diffMinutes === 1 ? 'minutę' : 'minut'} temu`;
    const diffHours = Math.floor(diffMinutes / 60);
    return `${diffHours} ${diffHours === 1 ? 'godzinę' : 'godzin'} temu`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="p-6 text-center">
          <div className="flex justify-center mb-4">
            {getIcon()}
          </div>
          
          <h2 className="text-2xl font-bold mb-3">
            {getHeadline()}
          </h2>
          
          <p className="text-gray-600 leading-relaxed">
            {getMessage()}
          </p>
        </div>

        {/* Progress indicator (if significant progress) */}
        {progressPercentage >= 30 && (
          <div className="px-6 pb-4">
            <div className="bg-gray-100 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Postęp: {progressPercentage}%</span>
                <span>{currentStep}/{totalSteps} kroków</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    progressPercentage >= 75 ? 'bg-green-500' :
                    progressPercentage >= 50 ? 'bg-yellow-500' :
                    'bg-blue-500'
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Last saved info */}
        {lastSavedAt && (
          <div className="px-6 pb-4">
            <p className="text-xs text-gray-500 text-center">
              Ostatni zapis: {getTimeAgo()}
            </p>
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Actions */}
        <div className="p-6 space-y-3">
          {/* Primary: Save and Exit */}
          <button
            onClick={onSaveAndExit}
            className={`w-full px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              actualVariant === 'NEAR_COMPLETE'
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Save className="size-5" />
            {actualVariant === 'NEAR_COMPLETE' ? 'Zapisz i wróć później' : 'Zapisz i wyjdź'}
            {progressPercentage >= 50 && (
              <span className="ml-2 px-2 py-0.5 bg-white/20 rounded text-xs">
                Polecamy
              </span>
            )}
          </button>

          {/* Secondary: Continue Editing (if near complete) */}
          {progressPercentage >= 75 && (
            <button
              onClick={onContinueEditing}
              className="w-full px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold transition-all"
            >
              Dokończ teraz ({totalSteps - currentStep} {totalSteps - currentStep === 1 ? 'krok' : 'kroki'})
            </button>
          )}

          {/* Tertiary: Continue Editing (if not near complete) */}
          {progressPercentage < 75 && (
            <button
              onClick={onContinueEditing}
              className="w-full px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold transition-all"
            >
              Kontynuuj edycję
            </button>
          )}

          {/* Danger: Exit Without Saving */}
          <button
            onClick={onExitWithoutSaving}
            className="w-full px-6 py-3 text-gray-600 hover:text-gray-900 text-sm font-medium transition-all"
          >
            Cofnij zmiany (przywróć poprzedni stan)
          </button>
        </div>
      </div>
    </div>
  );
}