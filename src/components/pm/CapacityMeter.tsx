/**
 * CAPACITY METER
 * 
 * Shows PM's current capacity usage and project impact
 */

import { AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';

type CapacityMeterProps = {
  currentUnits: number;
  maxUnits: number;
  projectUnits: number;
  language: 'pl' | 'en';
  showProjectImpact?: boolean;
};

export function CapacityMeter({ 
  currentUnits, 
  maxUnits, 
  projectUnits, 
  language,
  showProjectImpact = true 
}: CapacityMeterProps) {
  const afterAcceptance = currentUnits + projectUnits;
  const willExceed = afterAcceptance > maxUnits;
  
  const currentPercentage = Math.min(100, (currentUnits / maxUnits) * 100);
  const afterPercentage = Math.min(100, (afterAcceptance / maxUnits) * 100);

  return (
    <div className="space-y-4">
      {/* Current Status */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-700 font-medium">
            {language === 'pl' ? 'Twoje obciążenie:' : 'Your workload:'}
          </span>
          <span className={`text-sm font-semibold ${
            currentUnits > maxUnits ? 'text-red-600' :
            currentUnits > maxUnits * 0.8 ? 'text-orange-600' :
            'text-gray-900'
          }`}>
            {currentUnits}/{maxUnits} units
          </span>
        </div>
        
        {/* Progress Bar - Current */}
        <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`absolute top-0 left-0 h-full transition-all duration-300 ${
              currentUnits > maxUnits ? 'bg-red-500' :
              currentUnits > maxUnits * 0.8 ? 'bg-orange-500' :
              'bg-green-500'
            }`}
            style={{ width: `${currentPercentage}%` }}
          />
        </div>
      </div>

      {/* Project Impact */}
      {showProjectImpact && (
        <>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-gray-700">
              {language === 'pl' ? 'Ten projekt:' : 'This project:'}
            </span>
            <span className="font-semibold text-purple-600">
              +{projectUnits} unit{projectUnits !== 1 ? 's' : ''}
            </span>
          </div>

          {/* After Acceptance Preview */}
          <div className={`rounded-lg p-4 border-2 ${
            willExceed 
              ? 'bg-red-50 border-red-300' 
              : afterAcceptance > maxUnits * 0.8
              ? 'bg-orange-50 border-orange-300'
              : 'bg-green-50 border-green-300'
          }`}>
            <div className="flex items-start gap-3">
              {willExceed ? (
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              )}
              
              <div className="flex-1">
                <div className="font-medium text-sm mb-1">
                  {language === 'pl' ? 'Po akceptacji:' : 'After acceptance:'}
                </div>
                
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl font-bold ${
                    willExceed ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {afterAcceptance}
                  </span>
                  <span className="text-gray-500">/ {maxUnits} units</span>
                  
                  {willExceed && (
                    <span className="text-sm text-red-600 font-medium">
                      (przekroczenie)
                    </span>
                  )}
                </div>

                {/* Progress Bar - After */}
                <div className="relative h-2 bg-gray-300 rounded-full overflow-hidden mt-2">
                  <div
                    className={`absolute top-0 left-0 h-full ${
                      willExceed ? 'bg-red-500' :
                      afterAcceptance > maxUnits * 0.8 ? 'bg-orange-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${afterPercentage}%` }}
                  />
                </div>

                {/* Message */}
                <div className={`text-sm mt-2 ${
                  willExceed ? 'text-red-700' :
                  afterAcceptance > maxUnits * 0.8 ? 'text-orange-700' :
                  'text-green-700'
                }`}>
                  {willExceed ? (
                    language === 'pl' 
                      ? 'Przekraczasz limit. Poproś o override lub przekażemy projekt innemu opiekunowi.'
                      : 'Exceeds limit. Request override or we\'ll assign to another PM.'
                  ) : afterAcceptance > maxUnits * 0.8 ? (
                    language === 'pl'
                      ? 'Bliski limitu — projekt możliwy, ale uważaj na nowe zgłoszenia.'
                      : 'Near limit — project possible, but watch for new requests.'
                  ) : (
                    language === 'pl'
                      ? 'Komfortowe obciążenie — możesz zaakceptować.'
                      : 'Comfortable load — you can accept.'
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Info */}
      <div className="text-xs text-gray-500 italic">
        {language === 'pl' 
          ? 'Pilnujemy obciążenia, żeby dowozić jakość.'
          : 'We monitor workload to ensure quality delivery.'}
      </div>
    </div>
  );
}
