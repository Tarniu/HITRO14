/**
 * SLA DECISION TIMER
 * 
 * Countdown timer showing PM how much time they have to respond to offer
 * Based on SLA: 2h during business hours, or until next 09:00
 */

import { useState, useEffect } from 'react';
import { Clock, Info } from 'lucide-react';

type SLADecisionTimerProps = {
  offerDeadline: Date;
  language: 'pl' | 'en';
  compact?: boolean;
};

export function SLADecisionTimer({ 
  offerDeadline, 
  language,
  compact = false 
}: SLADecisionTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false); // <1h remaining
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const deadline = new Date(offerDeadline);
      const diff = deadline.getTime() - now.getTime();

      if (diff <= 0) {
        setIsExpired(true);
        setTimeRemaining(language === 'pl' ? 'Wygasło' : 'Expired');
        return;
      }

      // Check if urgent (<1h)
      const oneHour = 60 * 60 * 1000;
      setIsUrgent(diff < oneHour);

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m`);
      } else {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [offerDeadline, language]);

  // Format deadline for display
  const deadlineDisplay = new Date(offerDeadline).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const isToday = new Date(offerDeadline).toDateString() === new Date().toDateString();
  const isTomorrow = new Date(offerDeadline).toDateString() === new Date(Date.now() + 86400000).toDateString();

  const deadlinePrefix = isToday 
    ? (language === 'pl' ? 'Dziś' : 'Today')
    : isTomorrow 
    ? (language === 'pl' ? 'Jutro' : 'Tomorrow')
    : '';

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
        isExpired ? 'bg-red-100 text-red-700 border border-red-300' :
        isUrgent ? 'bg-orange-100 text-orange-700 border border-orange-300' :
        'bg-blue-100 text-blue-700 border border-blue-300'
      }`}>
        <Clock className="w-4 h-4" />
        <span>{timeRemaining}</span>
      </div>
    );
  }

  return (
    <div className={`rounded-lg p-4 border-2 ${
      isExpired ? 'bg-red-50 border-red-300' :
      isUrgent ? 'bg-orange-50 border-orange-300' :
      'bg-blue-50 border-blue-300'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <Clock className={`w-6 h-6 flex-shrink-0 mt-0.5 ${
            isExpired ? 'text-red-600' :
            isUrgent ? 'text-orange-600' :
            'text-blue-600'
          }`} />
          
          <div className="flex-1">
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Decyzja do:' : 'Decision due:'}
            </div>
            
            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-2xl font-bold ${
                isExpired ? 'text-red-600' :
                isUrgent ? 'text-orange-600' :
                'text-blue-600'
              }`}>
                {timeRemaining}
              </span>
              
              {!isExpired && (
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'pozostało' : 'left'}
                </span>
              )}
            </div>

            <div className="text-sm text-gray-700">
              {deadlinePrefix && <span className="font-medium">{deadlinePrefix} </span>}
              <span>{deadlineDisplay}</span>
            </div>
          </div>
        </div>

        {/* Info Icon with Tooltip */}
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className="p-1 hover:bg-white/50 rounded transition-colors"
          >
            <Info className="w-4 h-4 text-gray-400" />
          </button>

          {showTooltip && (
            <div className="absolute right-0 top-8 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg z-10">
              <div className="font-medium mb-1">
                {language === 'pl' ? 'Zasady SLA:' : 'SLA Rules:'}
              </div>
              <div className="space-y-1 text-gray-300">
                <div>• {language === 'pl' ? '2h w godzinach pracy' : '2h during business hours'}</div>
                <div>• {language === 'pl' ? 'Do 09:00 po godzinach' : 'Until 09:00 after hours'}</div>
              </div>
              {/* Arrow */}
              <div className="absolute -top-1 right-4 w-2 h-2 bg-gray-900 rotate-45"></div>
            </div>
          )}
        </div>
      </div>

      {/* Expired Badge */}
      {isExpired && (
        <div className="mt-3 px-3 py-1.5 bg-red-600 text-white rounded-full text-sm font-semibold inline-block">
          {language === 'pl' ? 'WYGASŁO' : 'EXPIRED'}
        </div>
      )}

      {/* Urgent Warning */}
      {isUrgent && !isExpired && (
        <div className="mt-3 text-sm text-orange-700 font-medium">
          ⚠️ {language === 'pl' ? 'Pilna decyzja wymagana!' : 'Urgent decision required!'}
        </div>
      )}
    </div>
  );
}
