import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { AutoSaveHookState } from '../../types/order-wizard-draft';

interface DraftAutoSaveIndicatorProps {
  state: AutoSaveHookState;
  position?: 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'TOP_LEFT' | 'BOTTOM_LEFT';
  variant?: 'COMPACT' | 'DETAILED';
  showOnSaving?: boolean;
  showOnSaved?: boolean;
  showOnError?: boolean;
}

export function DraftAutoSaveIndicator({
  state,
  position = 'TOP_RIGHT',
  variant = 'COMPACT',
  showOnSaving = true,
  showOnSaved = true,
  showOnError = true
}: DraftAutoSaveIndicatorProps) {
  const { saveIndicator } = state;

  // Don't show if conditions not met
  if (!saveIndicator.show) return null;
  if (state.isSaving && !showOnSaving) return null;
  if (!state.isSaving && !state.error && !showOnSaved) return null;
  if (state.error && !showOnError) return null;

  const positionClasses = {
    'TOP_RIGHT': 'top-4 right-4',
    'BOTTOM_RIGHT': 'bottom-4 right-4',
    'TOP_LEFT': 'top-4 left-4',
    'BOTTOM_LEFT': 'bottom-4 left-4'
  };

  const getIcon = () => {
    if (state.isSaving) return <Loader2 className="size-4 animate-spin" />;
    if (state.error) return <AlertCircle className="size-4" />;
    return <CheckCircle className="size-4" />;
  };

  const getColor = () => {
    if (state.isSaving) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (state.error) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getTimeAgo = () => {
    if (!state.lastSavedAt) return '';
    const now = new Date();
    const saved = new Date(state.lastSavedAt);
    const diffSeconds = Math.floor((now.getTime() - saved.getTime()) / 1000);
    
    if (diffSeconds < 10) return 'just now';
    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    return 'recently';
  };

  if (variant === 'COMPACT') {
    return (
      <div 
        className={`fixed ${positionClasses[position]} z-50 transition-all duration-300`}
        title={state.isSaving ? 'Saving draft...' : state.error ? 'Save failed' : `Saved ${getTimeAgo()}`}
      >
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${getColor()} shadow-sm`}>
          {getIcon()}
          <span className="text-sm font-medium">
            {state.isSaving ? 'Saving...' : state.error ? 'Error' : 'Saved'}
          </span>
        </div>
      </div>
    );
  }

  // DETAILED variant
  return (
    <div 
      className={`fixed ${positionClasses[position]} z-50 transition-all duration-300 max-w-[calc(100vw-2rem)]`}
    >
      <div className={`flex flex-col gap-1 px-4 py-3 rounded-lg border ${getColor()} shadow-lg w-[200px] max-w-full`}>
        <div className="flex items-center gap-2">
          {getIcon()}
          <span className="text-sm font-semibold">
            {state.isSaving ? 'Saving draft...' : state.error ? 'Save failed' : 'Draft saved'}
          </span>
        </div>
        
        {!state.isSaving && state.lastSavedAt && (
          <span className="text-xs opacity-75 ml-6">
            Last saved: {getTimeAgo()}
          </span>
        )}
        
        {state.error && (
          <div className="flex items-center gap-2 ml-6 mt-1">
            <button
              onClick={state.forceSave}
              className="text-xs underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}
        
        {!state.isSaving && !state.error && (
          <span className="text-xs opacity-75 ml-6">
            Auto-save: ON (every 3s)
          </span>
        )}
      </div>
    </div>
  );
}
