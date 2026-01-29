import { useEffect, useState } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { getTimeUntilDeadline, formatTimeRemaining, getSLAStatusColor } from '../../utils/pmSLAUtils';

type SLATimerProps = {
  deadline: string;
  timezone?: string;
  onExpire?: () => void;
  variant?: 'compact' | 'full';
  language?: 'pl' | 'en';
};

export function SLATimer({ 
  deadline, 
  timezone = 'Europe/Warsaw',
  onExpire,
  variant = 'full',
  language = 'pl'
}: SLATimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(getTimeUntilDeadline(deadline));
  
  useEffect(() => {
    const interval = setInterval(() => {
      const newTime = getTimeUntilDeadline(deadline);
      setTimeRemaining(newTime);
      
      // Trigger onExpire callback when timer expires
      if (newTime?.isExpired && onExpire) {
        onExpire();
        clearInterval(interval);
      }
    }, 1000); // Update every second
    
    return () => clearInterval(interval);
  }, [deadline, onExpire]);
  
  if (!timeRemaining) return null;
  
  const statusColor = getSLAStatusColor(timeRemaining);
  const deadlineDate = new Date(deadline);
  const deadlineFormatted = deadlineDate.toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone
  });
  
  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusColor} text-sm font-medium`}>
        <Clock className="w-4 h-4" />
        <span>{formatTimeRemaining(timeRemaining)}</span>
      </div>
    );
  }
  
  return (
    <div className={`rounded-lg border-2 p-4 ${statusColor}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
          timeRemaining.isExpired 
            ? 'bg-red-200' 
            : timeRemaining.isUrgent 
              ? 'bg-orange-200 animate-pulse' 
              : 'bg-green-200'
        }`}>
          {timeRemaining.isExpired ? (
            <AlertCircle className="w-5 h-5 text-red-700" />
          ) : (
            <Clock className="w-5 h-5" />
          )}
        </div>
        
        <div className="flex-1">
          <h4 className="font-semibold mb-1">
            {timeRemaining.isExpired 
              ? (language === 'pl' ? 'Oferta wygasła' : 'Offer expired')
              : timeRemaining.isUrgent
                ? (language === 'pl' ? '⚡ Pilne: czas na decyzję' : '⚡ Urgent: time to decide')
                : (language === 'pl' ? 'Czas na decyzję' : 'Time to decide')
            }
          </h4>
          
          {timeRemaining.isExpired ? (
            <p className="text-sm">
              {language === 'pl' 
                ? 'Projekt został przekazany innemu opiekunowi.'
                : 'Project has been reassigned to another manager.'}
            </p>
          ) : (
            <>
              <p className="text-2xl font-bold mb-1">
                {formatTimeRemaining(timeRemaining)}
              </p>
              <p className="text-sm opacity-80">
                {language === 'pl' ? 'Deadline: ' : 'Deadline: '}
                {deadlineFormatted}
              </p>
              
              {timeRemaining.isUrgent && (
                <p className="text-sm mt-2 font-medium">
                  {language === 'pl'
                    ? '⚠️ Mniej niż 30 minut! Jeśli nie odpowiesz, projekt trafi do innego opiekuna.'
                    : '⚠️ Less than 30 minutes! If you don\'t respond, the project will be reassigned.'}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
