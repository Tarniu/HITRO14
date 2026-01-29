/**
 * FEED ERROR STATE
 * 
 * Problem z synchronizacją, retry
 */

import { AlertTriangle, RefreshCw } from 'lucide-react';

type FeedErrorStateProps = {
  error?: string;
  onRetry: () => void;
};

export function FeedErrorState({
  error = 'Nie udało się załadować aktywności',
  onRetry,
}: FeedErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-red-50 border border-red-200 rounded-lg">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-600" />
      </div>
      
      <h3 className="text-lg font-semibold text-red-900 mb-2">
        Problem z synchronizacją
      </h3>
      
      <p className="text-sm text-red-700 mb-6 max-w-md">
        {error}
      </p>
      
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
      >
        <RefreshCw className="w-4 h-4" />
        Spróbuj ponownie
      </button>
    </div>
  );
}
