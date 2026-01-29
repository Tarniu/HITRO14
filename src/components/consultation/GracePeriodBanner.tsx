import { Clock, AlertCircle } from 'lucide-react';

interface GracePeriodBannerProps {
  language: 'pl' | 'en';
  variant?: 'info' | 'warning';
}

export function GracePeriodBanner({ language, variant = 'info' }: GracePeriodBannerProps) {
  const isWarning = variant === 'warning';

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${
      isWarning 
        ? 'bg-orange-50 border-orange-200' 
        : 'bg-blue-50 border-blue-200'
    }`}>
      <div className="flex-shrink-0">
        {isWarning ? (
          <AlertCircle className="w-5 h-5 text-orange-600" />
        ) : (
          <Clock className="w-5 h-5 text-blue-600" />
        )}
      </div>
      <div className="flex-1">
        <p className={`text-sm ${isWarning ? 'text-orange-900' : 'text-blue-900'}`}>
          {language === 'pl' ? (
            <>
              {isWarning ? '⚠️ ' : 'ℹ️ '}
              <strong>Spotkanie uznajemy za rozpoczęte po kliknięciu "Dołącz".</strong>{' '}
              Po 10 minutach bez obecności automatycznie oznaczymy jako nieodbyte.
            </>
          ) : (
            <>
              {isWarning ? '⚠️ ' : 'ℹ️ '}
              <strong>We consider the meeting started after clicking "Join".</strong>{' '}
              After 10 minutes without presence, we'll automatically mark it as missed.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
