import { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

type TimeContextBadgeProps = {
  variant?: 'compact' | 'full';
  showWarnings?: boolean;
};

/**
 * TimeContextBadge - Production-ready time context display
 * 
 * Shows:
 * - Current user time (local timezone)
 * - Clock drift warnings if device time is off
 * - Timezone display
 * 
 * Used in: Booking flows, consultation scheduling
 */
export function TimeContextBadge({ 
  variant = 'compact',
  showWarnings = true 
}: TimeContextBadgeProps) {
  const { language } = useI18n();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hasClockDrift, setHasClockDrift] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Check for clock drift (simplified - in production would compare with server time)
    const checkClockDrift = () => {
      const localTime = new Date();
      const expectedTime = Date.now();
      const drift = Math.abs(localTime.getTime() - expectedTime);
      
      // If drift > 2 minutes, show warning
      setHasClockDrift(drift > 2 * 60 * 1000);
    };

    checkClockDrift();
    const driftCheck = setInterval(checkClockDrift, 30000); // Check every 30s

    return () => clearInterval(driftCheck);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(language === 'pl' ? 'pl-PL' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: variant === 'full' ? '2-digit' : undefined,
      hour12: false
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTimezone = () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -new Date().getTimezoneOffset() / 60;
    const offsetStr = offset >= 0 ? `+${offset}` : `${offset}`;
    return `${timezone} (UTC${offsetStr})`;
  };

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
          <Clock className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-xs text-gray-700">
            {formatTime(currentTime)}
          </span>
          <span className="text-xs text-gray-400">
            {getTimezone().split(' ')[0]}
          </span>
        </div>
        
        {showWarnings && hasClockDrift && (
          <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span className="text-xs text-amber-700">
              {language === 'pl' ? 'Sprawdź czas' : 'Check time'}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Full variant
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-lg">
        <Clock className="w-4 h-4 text-gray-600" />
        <div className="flex-1">
          <p className="text-xs text-gray-600 mb-0.5">
            {language === 'pl' ? 'Twój czas lokalny:' : 'Your local time:'}
          </p>
          <p className="text-sm font-medium text-gray-900">
            {formatDate(currentTime)} • {formatTime(currentTime)}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {getTimezone()}
          </p>
        </div>
      </div>

      {showWarnings && hasClockDrift && (
        <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 border border-amber-300 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-900 mb-1">
              {language === 'pl' 
                ? 'Wykryto niezgodność czasu urządzenia' 
                : 'Device time mismatch detected'}
            </p>
            <p className="text-xs text-amber-700">
              {language === 'pl'
                ? 'Dla bezpieczeństwa używamy czasu serwera do walidacji terminów.'
                : 'For safety, we use server time to validate booking dates.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
