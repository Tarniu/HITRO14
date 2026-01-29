import { useState, useEffect } from 'react';
import { Clock, AlertCircle, CheckCircle } from 'lucide-react';

type TimeSyncPillProps = {
  mockServerTime?: Date; // Opcjonalny mock czasu serwera (dla testów)
};

export function TimeSyncPill({ mockServerTime }: TimeSyncPillProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [serverTime, setServerTime] = useState<Date | null>(mockServerTime || null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      if (mockServerTime) {
        // Symuluj ticking mock server time
        setServerTime(prev => prev ? new Date(prev.getTime() + 1000) : mockServerTime);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [mockServerTime]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const timeDiff = serverTime 
    ? Math.abs(currentTime.getTime() - serverTime.getTime()) / 1000 
    : 0;

  const hasDrift = timeDiff > 5; // More than 5 seconds difference

  return (
    <div className="fixed top-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 w-[200px] max-w-full">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200">
          <Clock className="w-4 h-4 text-gray-600" />
          <span className="text-xs font-semibold text-gray-700">Time Sync</span>
          <span className="ml-auto text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-medium">
            DEV
          </span>
        </div>

        {/* Client Time */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Client</span>
            <CheckCircle className="w-3 h-3 text-green-500" />
          </div>
          <div className="font-mono text-sm font-semibold text-gray-900">
            {formatTime(currentTime)}
          </div>
          <div className="text-[10px] text-gray-500 font-mono">
            {formatDate(currentTime)}
          </div>
        </div>

        {/* Server Time (if mocked) */}
        {serverTime && (
          <>
            <div className="my-2 border-t border-gray-200" />
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase tracking-wide">Server (Mock)</span>
                {hasDrift ? (
                  <AlertCircle className="w-3 h-3 text-red-500" />
                ) : (
                  <CheckCircle className="w-3 h-3 text-green-500" />
                )}
              </div>
              <div className="font-mono text-sm font-semibold text-gray-900">
                {formatTime(serverTime)}
              </div>
              <div className="text-[10px] text-gray-500 font-mono">
                {formatDate(serverTime)}
              </div>
            </div>

            {/* Drift Warning */}
            {hasDrift && (
              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                <div className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-red-600 flex-shrink-0" />
                  <span className="text-[10px] text-red-800 font-medium">
                    Drift: {timeDiff.toFixed(1)}s
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* Timezone */}
        <div className="mt-2 pt-2 border-t border-gray-200">
          <div className="text-[10px] text-gray-500 font-mono">
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </div>
        </div>
      </div>
    </div>
  );
}
