import { AlertCircle, Calendar, Clock, DollarSign, Gift, TrendingUp } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import { Button } from '../ui/button';
import { ConsultationResolutionEngine } from '../../services/consultationResolutionEngine';

interface MissedConsultationCardProps {
  consultation: ConsultationStatus;
  userType: 'client' | 'consultant';
  language: 'pl' | 'en';
  onReschedule: () => void;
  onRequestRefund: () => void;
  onViewDetails: () => void;
}

export function MissedConsultationCard({
  consultation,
  userType,
  language,
  onReschedule,
  onRequestRefund,
  onViewDetails
}: MissedConsultationCardProps) {
  const scenario = ConsultationResolutionEngine.getScenario(consultation);
  const resolutionOptions = ConsultationResolutionEngine.getResolutionOptions(
    consultation,
    scenario,
    userType
  );

  // Check if already resolved (has accepted reschedule proposal)
  const isResolved = consultation.rescheduleProposal?.status === 'ACCEPTED';
  const isPending = consultation.rescheduleProposal?.status?.includes('PENDING');

  // Calculate urgency (days until reschedule expires)
  const urgencyDays = consultation.bookingDate
    ? Math.floor(
        (new Date(consultation.bookingDate).getTime() +
          14 * 24 * 60 * 60 * 1000 -
          Date.now()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const isUrgent = urgencyDays !== null && urgencyDays <= 3;

  // Determine card styling based on scenario
  const cardStyle =
    scenario === 'CONSULTANT_NO_SHOW' && userType === 'client'
      ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300'
      : scenario === 'CLIENT_NO_SHOW' && userType === 'client'
      ? 'bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300'
      : 'bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300';

  return (
    <div className={`${cardStyle} rounded-xl p-6 relative`}>
      {/* Urgency Badge */}
      {!isResolved && isUrgent && urgencyDays !== null && (
        <div className="absolute top-4 right-4">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-full text-xs font-semibold animate-pulse">
            <Clock className="w-3 h-3" />
            {language === 'pl'
              ? `${urgencyDays} dni do wygaśnięcia`
              : `${urgencyDays} days to expire`}
          </span>
        </div>
      )}

      {/* Status Badge */}
      <div className="mb-4">
        {isResolved ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
            ✓ {language === 'pl' ? 'Rozwiązane' : 'Resolved'}
          </span>
        ) : isPending ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
            ⏳ {language === 'pl' ? 'Oczekuje' : 'Pending'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
            <AlertCircle className="w-3 h-3" />
            {language === 'pl' ? 'Wymaga akcji' : 'Action required'}
          </span>
        )}
      </div>

      {/* Consultation Info */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {consultation.brandName}
        </h3>
        <div className="flex items-center gap-4 text-sm text-gray-700">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span>{consultation.scheduledDate}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-500" />
            <span>{consultation.scheduledTime}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="w-4 h-4 text-gray-500" />
            <span>{consultation.price} {consultation.currency}</span>
          </div>
        </div>
      </div>

      {/* Scenario Message */}
      <div className="mb-4 p-3 bg-white/70 rounded-lg">
        <p className="text-sm font-medium text-gray-900 mb-1">
          {scenario === 'CLIENT_NO_SHOW' && userType === 'client' && (
            language === 'pl'
              ? '😔 Nie dołączyłeś do konsultacji'
              : '😔 You didn\'t join the consultation'
          )}
          {scenario === 'CONSULTANT_NO_SHOW' && userType === 'client' && (
            language === 'pl'
              ? '😞 Konsultant nie pojawił się na rozmowie'
              : '😞 Consultant missed the call'
          )}
          {scenario === 'BOTH_ABSENT' && (
            language === 'pl'
              ? '🤔 Żadna ze stron nie dołączyła'
              : '🤔 Neither side joined'
          )}
          {scenario === 'CLIENT_NO_SHOW' && userType === 'consultant' && (
            language === 'pl'
              ? 'Klient nie dołączył'
              : 'Client didn\'t join'
          )}
          {scenario === 'CONSULTANT_NO_SHOW' && userType === 'consultant' && (
            language === 'pl'
              ? '⚠️ Nie dołączyłeś do rozmowy'
              : '⚠️ You didn\'t join the call'
          )}
        </p>
        <p className="text-xs text-gray-600">
          {consultation.noShowAt &&
            `${language === 'pl' ? 'Wykryto:' : 'Detected:'} ${new Date(
              consultation.noShowAt
            ).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}`}
        </p>
      </div>

      {/* Special Offers (for consultant no-show) */}
      {scenario === 'CONSULTANT_NO_SHOW' && userType === 'client' && (
        <div className="mb-4 p-3 bg-purple-100 border border-purple-300 rounded-lg">
          <div className="flex items-start gap-2">
            <Gift className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-purple-900 mb-1">
                {language === 'pl' ? 'Specjalna oferta' : 'Special offer'}
              </p>
              <p className="text-xs text-purple-800">
                {language === 'pl'
                  ? '+15 min gratis przy przełożeniu + priorytetowy termin'
                  : '+15 min free bonus on reschedule + priority scheduling'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Prepaid Minutes Info */}
      {consultation.duration && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-900">
              {language === 'pl'
                ? `Masz ${consultation.duration} minut prepaid`
                : `You have ${consultation.duration} minutes prepaid`}
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      {!isResolved && !isPending && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {resolutionOptions.slice(0, 2).map((option, index) => (
            <Button
              key={option.action}
              onClick={
                option.action === 'RESCHEDULE'
                  ? onReschedule
                  : option.action === 'REFUND'
                  ? onRequestRefund
                  : onViewDetails
              }
              className={
                index === 0 && option.isPrimary
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }
            >
              {option.label[language]}
            </Button>
          ))}
        </div>
      )}

      {isPending && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-900 text-center">
            {language === 'pl'
              ? 'Twoja propozycja została wysłana. Oczekujemy na odpowiedź.'
              : 'Your proposal has been sent. Waiting for response.'}
          </p>
        </div>
      )}

      {isResolved && (
        <div className="p-3 bg-green-50 rounded-lg">
          <p className="text-sm text-green-900 text-center font-medium">
            {language === 'pl'
              ? '✓ Sytuacja została rozwiązana'
              : '✓ Situation has been resolved'}
          </p>
        </div>
      )}

      {/* View Details Link */}
      <div className="mt-4 text-center">
        <button
          onClick={onViewDetails}
          className="text-sm text-indigo-600 hover:text-indigo-700 hover:underline font-medium"
        >
          {language === 'pl' ? 'Zobacz szczegóły' : 'View details'} →
        </button>
      </div>
    </div>
  );
}
