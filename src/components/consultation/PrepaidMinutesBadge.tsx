import { Clock, AlertCircle } from 'lucide-react';
import { ConsultationResolutionEngine, PrepaidMinutes } from '../../services/consultationResolutionEngine';
import { ConsultationStatus } from '../../types/userProfile';

interface PrepaidMinutesBadgeProps {
  consultation: ConsultationStatus;
  language: 'pl' | 'en';
  variant?: 'compact' | 'detailed';
}

export function PrepaidMinutesBadge({ 
  consultation, 
  language,
  variant = 'compact' 
}: PrepaidMinutesBadgeProps) {
  const prepaidMinutes = ConsultationResolutionEngine.getPrepaidMinutes(consultation);
  
  // Don't show if no prepaid time
  if (prepaidMinutes.totalMinutes === 0) {
    return null;
  }

  const percentageUsed = (prepaidMinutes.usedMinutes / prepaidMinutes.totalMinutes) * 100;
  const isExpiringSoon = prepaidMinutes.expiresAt 
    ? new Date(prepaidMinutes.expiresAt).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000 // 7 days
    : false;

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-full">
        <Clock className="w-4 h-4 text-indigo-600" />
        <span className="text-sm font-medium text-indigo-900">
          {prepaidMinutes.remainingMinutes} {language === 'pl' ? 'min left' : 'min left'}
        </span>
      </div>
    );
  }

  return (
    <div className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-indigo-900">
              {language === 'pl' ? 'Prepaid Minutes' : 'Prepaid Minutes'}
            </p>
            <p className="text-xs text-indigo-600">
              {language === 'pl' ? 'Czas już opłacony' : 'Already paid time'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-indigo-900">
            {prepaidMinutes.remainingMinutes}
          </p>
          <p className="text-xs text-indigo-600">
            {language === 'pl' ? 'min pozostało' : 'min remaining'}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-indigo-700 mb-1">
          <span>{language === 'pl' ? 'Wykorzystane' : 'Used'}</span>
          <span>{prepaidMinutes.usedMinutes} / {prepaidMinutes.totalMinutes} min</span>
        </div>
        <div className="w-full bg-indigo-200 rounded-full h-2">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all"
            style={{ width: `${percentageUsed}%` }}
          />
        </div>
      </div>

      {/* Expiry warning */}
      {isExpiringSoon && prepaidMinutes.expiresAt && (
        <div className="flex items-start gap-2 p-2 bg-orange-50 border border-orange-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-orange-900">
            {language === 'pl' 
              ? `Wygasa ${new Date(prepaidMinutes.expiresAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}`
              : `Expires ${new Date(prepaidMinutes.expiresAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}`
            }
          </p>
        </div>
      )}

      {/* Info message */}
      <div className="mt-3 pt-3 border-t border-indigo-200">
        <p className="text-xs text-indigo-700">
          {language === 'pl'
            ? 'Przy przełożeniu musisz wybrać slot o tej samej długości'
            : 'When rescheduling, you must pick a slot of the same duration'}
        </p>
      </div>
    </div>
  );
}
