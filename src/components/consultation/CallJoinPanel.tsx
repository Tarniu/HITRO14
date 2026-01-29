import { useState, useEffect } from 'react';
import { Video, Clock, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { Button } from '../ui/button';
import { ConsultationStatus } from '../../types/userProfile';
import { toast } from 'sonner';

interface CallJoinPanelProps {
  consultation: ConsultationStatus;
  userType: 'client' | 'consultant';
  language: 'pl' | 'en';
  onJoin: () => void;
  onRunningLate: () => void;
}

export function CallJoinPanel({
  consultation,
  userType,
  language,
  onJoin,
  onRunningLate
}: CallJoinPanelProps) {
  const [timeUntilCall, setTimeUntilCall] = useState<number | null>(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Check if user has already joined
  const userJoinedAt = userType === 'client' 
    ? consultation.attendance?.clientJoinedAt 
    : consultation.attendance?.consultantJoinedAt;
  
  const otherPartyJoinedAt = userType === 'client'
    ? consultation.attendance?.consultantJoinedAt
    : consultation.attendance?.clientJoinedAt;

  const userRunningLate = userType === 'client'
    ? consultation.attendance?.clientRunningLate
    : consultation.attendance?.consultantRunningLate;

  const otherPartyRunningLate = userType === 'client'
    ? consultation.attendance?.consultantRunningLate
    : consultation.attendance?.clientRunningLate;

  // Calculate time until call
  useEffect(() => {
    if (!consultation.scheduledDateTime) return;

    const updateTimer = () => {
      const now = new Date();
      const scheduledTime = new Date(consultation.scheduledDateTime!);
      const diffMs = scheduledTime.getTime() - now.getTime();
      const diffMinutes = Math.floor(diffMs / 1000 / 60);
      setTimeUntilCall(diffMinutes);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 30000); // Update every 30s

    return () => clearInterval(interval);
  }, [consultation.scheduledDateTime]);

  const handleJoin = async () => {
    setIsJoining(true);
    
    // Simulate join delay (for animation)
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setHasJoined(true);
    onJoin();
    
    toast.success(
      language === 'pl' ? '✅ Dołączono do rozmowy' : '✅ Joined call',
      {
        description: language === 'pl' 
          ? 'Twoja obecność została zarejestrowana' 
          : 'Your attendance has been recorded'
      }
    );
    
    setIsJoining(false);
  };

  const handleRunningLate = () => {
    onRunningLate();
    
    toast.info(
      language === 'pl' ? '⏰ Powiadomienie wysłane' : '⏰ Notification sent',
      {
        description: language === 'pl'
          ? 'Druga strona została poinformowana o Twoim spóźnieniu'
          : 'The other party has been notified about your delay'
      }
    );
  };

  // Don't show panel if call is not soon
  if (timeUntilCall === null || timeUntilCall > 30) {
    return null;
  }

  // Panel states based on timing and attendance
  const isCallTime = timeUntilCall <= 0;
  const isWithinGracePeriod = timeUntilCall <= 0 && timeUntilCall > -10;
  const isLateJoin = timeUntilCall < -10;

  return (
    <div className="bg-white border-2 border-indigo-200 rounded-xl p-6 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isCallTime ? 'bg-green-100' : 'bg-blue-100'
          }`}>
            {isCallTime ? (
              <Video className="w-6 h-6 text-green-600" />
            ) : (
              <Clock className="w-6 h-6 text-blue-600" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isCallTime 
                ? (language === 'pl' ? 'Czas na rozmowę' : 'Time for your call')
                : (language === 'pl' ? 'Rozmowa wkrótce' : 'Call starting soon')}
            </h3>
            <p className="text-sm text-gray-600">
              {timeUntilCall > 0 && (
                language === 'pl' 
                  ? `Za ${timeUntilCall} min` 
                  : `In ${timeUntilCall} min`
              )}
              {timeUntilCall <= 0 && timeUntilCall > -10 && (
                language === 'pl'
                  ? 'Teraz'
                  : 'Now'
              )}
              {timeUntilCall <= -10 && (
                language === 'pl'
                  ? `Rozpoczęta ${Math.abs(timeUntilCall)} min temu`
                  : `Started ${Math.abs(timeUntilCall)} min ago`
              )}
            </p>
          </div>
        </div>

        {/* Status badge */}
        {userJoinedAt && (
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded-full">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">
              {language === 'pl' ? 'Obecny' : 'Present'}
            </span>
          </div>
        )}
      </div>

      {/* Grace Period Banner */}
      {isWithinGracePeriod && !userJoinedAt && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            {language === 'pl'
              ? '⏱️ Spotkanie uznajemy za rozpoczęte po kliknięciu "Dołącz". Po 10 min bez obecności oznaczymy jako nieodbyte.'
              : '⏱️ We consider the meeting started after clicking "Join". After 10 min without presence, we\'ll mark it as missed.'}
          </p>
        </div>
      )}

      {/* Late warning */}
      {isLateJoin && !userJoinedAt && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-900">
              {language === 'pl'
                ? '⚠️ Rozmowa rozpoczęła się ponad 10 minut temu. Aby uniknąć oznaczenia "no-show", dołącz teraz.'
                : '⚠️ The call started over 10 minutes ago. To avoid a "no-show" mark, join now.'}
            </p>
          </div>
        </div>
      )}

      {/* Other party status */}
      {otherPartyJoinedAt && !userJoinedAt && (
        <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
          <p className="text-sm text-indigo-900">
            ✓ {userType === 'client' 
              ? (language === 'pl' ? 'Konsultant już czeka' : 'Consultant is already waiting')
              : (language === 'pl' ? 'Klient już czeka' : 'Client is already waiting')}
          </p>
        </div>
      )}

      {/* Running late notification */}
      {otherPartyRunningLate && !otherPartyJoinedAt && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-900">
            ⏰ {userType === 'client'
              ? (language === 'pl' ? 'Konsultant będzie 10-15 min spóźniony' : 'Consultant will be 10-15 min late')
              : (language === 'pl' ? 'Klient będzie 10-15 min spóźniony' : 'Client will be 10-15 min late')}
          </p>
        </div>
      )}

      {/* User running late confirmation */}
      {userRunningLate && !userJoinedAt && (
        <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm text-gray-700">
            ✓ {language === 'pl'
              ? 'Powiadomiliśmy drugą stronę o Twoim spóźnieniu'
              : 'We notified the other party about your delay'}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col gap-3">
        {!userJoinedAt && consultation.meetingLink && (
          <>
            <Button
              onClick={handleJoin}
              disabled={isJoining || hasJoined}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-base font-semibold"
            >
              {isJoining ? (
                <span className="flex items-center gap-2">
                  <Loader className="w-5 h-5 animate-spin" />
                  {language === 'pl' ? 'Dołączanie...' : 'Joining...'}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  {language === 'pl' ? 'Dołącz do rozmowy' : 'Join Call'}
                </span>
              )}
            </Button>

            {!userRunningLate && isCallTime && (
              <Button
                onClick={handleRunningLate}
                variant="outline"
                className="w-full"
              >
                <Clock className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Będę spóźniony (10-15 min)' : 'I\'m running late (10-15 min)'}
              </Button>
            )}

            {!isJoining && (
              <a
                href={consultation.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center py-2 text-sm text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {language === 'pl' ? 'Otwórz link w nowym oknie' : 'Open link in new window'} →
              </a>
            )}
          </>
        )}

        {userJoinedAt && (
          <div className="text-center py-4">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">
              {language === 'pl'
                ? 'Twoja obecność została zarejestrowana'
                : 'Your attendance has been recorded'}
            </p>
            {!otherPartyJoinedAt && (
              <p className="text-xs text-gray-500 mt-2">
                {language === 'pl'
                  ? 'Czekamy na drugą stronę...'
                  : 'Waiting for other party...'}
              </p>
            )}
          </div>
        )}

        {!consultation.meetingLink && (
          <div className="text-center py-4 text-sm text-gray-500">
            {language === 'pl'
              ? '⏳ Link do spotkania zostanie wkrótce udostępniony'
              : '⏳ Meeting link will be available soon'}
          </div>
        )}
      </div>

      {/* Footer info */}
      {!userJoinedAt && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            {language === 'pl'
              ? 'Automatycznie śledzimy obecność, aby uniknąć sporów'
              : 'We track attendance automatically to avoid disputes'}
          </p>
        </div>
      )}
    </div>
  );
}
