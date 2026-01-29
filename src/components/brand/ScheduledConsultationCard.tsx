import { Calendar, Clock, Building2, Sparkles, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import { User } from '../../types/core';
import { CallJoinPanel } from '../consultation/CallJoinPanel';
import { GracePeriodBanner } from '../consultation/GracePeriodBanner';

type ScheduledConsultationCardProps = {
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  language: 'pl' | 'en';
  user: User; // NEW: Need user to check role
  onViewDetails?: () => void;
  onCorrectDate?: () => void; // Admin: callback to open correct date modal
  onAcceptReschedule?: (proposedDate: string, proposedTime: string) => void; // Client: accept proposal
  onRejectReschedule?: () => void; // Client: reject proposal
  onRequestReschedule?: () => void; // Client: request reschedule from their side
  onJoinCall?: () => void; // NEW: Join call handler
  onRunningLate?: () => void; // NEW: Running late handler
};

export function ScheduledConsultationCard({
  consultation,
  language,
  user,
  onViewDetails,
  onCorrectDate,
  onAcceptReschedule,
  onRejectReschedule,
  onRequestReschedule,
  onJoinCall,
  onRunningLate
}: ScheduledConsultationCardProps) {
  const typeLabel = consultation.type === 'short' 
    ? (language === 'pl' ? 'Rozmowa ze specjalistą' : 'Specialist Consultation')
    : (language === 'pl' ? 'Warsztat całodniowy' : 'Full-day Workshop');

  const duration = consultation.type === 'short'
    ? (language === 'pl' ? 'do 1:30h' : 'up to 1:30h')
    : '9h';

  const price = consultation.type === 'short' ? '299 PLN' : '1,999 PLN';
  
  // Check for year mismatch (consultation scheduled in wrong year)
  const hasYearMismatch = (() => {
    if (!consultation.scheduledDate) return false;
    
    try {
      // Try to parse the date
      let dateToCheck: Date;
      
      // If it's ISO format (2025-01-06)
      if (consultation.scheduledDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
        dateToCheck = new Date(consultation.scheduledDate);
      } else {
        // If it's human-readable format, try to parse
        dateToCheck = new Date(consultation.scheduledDate);
      }
      
      const now = new Date();
      const consultationYear = dateToCheck.getFullYear();
      const currentYear = now.getFullYear();
      
      // If consultation is in the past and year is different
      if (dateToCheck < now && consultationYear !== currentYear) {
        return true;
      }
      
      // Additional check: if year is more than 1 year in the past
      if (consultationYear < currentYear - 1) {
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  })();
  
  // Suggest corrected date (+1 year)
  const suggestedCorrectedDate = (() => {
    if (!hasYearMismatch || !consultation.scheduledDate) return null;
    
    try {
      const current = new Date(consultation.scheduledDate);
      const suggested = new Date(current);
      suggested.setFullYear(suggested.getFullYear() + 1);
      return suggested.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return null;
    }
  })();

  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-6 hover:shadow-lg transition-all">
      {/* RESCHEDULE PROPOSAL ALERT - Show different UI based on who needs to approve */}
      {consultation.rescheduleProposal && (() => {
        const proposal = consultation.rescheduleProposal;
        const isClient = user.type === 'client';
        const isClientApprover = proposal.status === 'PENDING_CLIENT_APPROVAL' && isClient;
        const isTalentApprover = proposal.status === 'PENDING_TALENT_APPROVAL' && !isClient; // admin or talent
        const shouldShowButtons = isClientApprover || isTalentApprover;
        const isWaitingForOthers = !shouldShowButtons && (proposal.status === 'PENDING_CLIENT_APPROVAL' || proposal.status === 'PENDING_TALENT_APPROVAL');
        
        if (!shouldShowButtons && !isWaitingForOthers) return null; // Proposal already accepted/rejected
        
        return (
          <div className={`mb-4 border-2 rounded-lg p-4 ${
            shouldShowButtons 
              ? 'bg-blue-50 border-blue-300' 
              : 'bg-amber-50 border-amber-300'
          }`}>
            <div className="flex items-start gap-3">
              <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                shouldShowButtons ? 'text-blue-600' : 'text-amber-600'
              }`} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <p className={`text-sm font-medium ${
                    shouldShowButtons ? 'text-blue-900' : 'text-amber-900'
                  }`}>
                    {language === 'pl' ? 'Propozycja zmiany terminu' : 'Reschedule proposal'}
                  </p>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    shouldShowButtons 
                      ? 'bg-blue-200 text-blue-900' 
                      : 'bg-amber-200 text-amber-900'
                  }`}>
                    {shouldShowButtons
                      ? (language === 'pl' ? 'Wymaga decyzji' : 'Needs decision')
                      : (language === 'pl' ? 'Oczekuje na akceptację' : 'Waiting for approval')}
                  </span>
                </div>
                <p className={`text-xs mb-2 ${
                  shouldShowButtons ? 'text-blue-700' : 'text-amber-700'
                }`}>
                  {language === 'pl'
                    ? `${proposal.proposedByUserName} proponuje nowy termin:`
                    : `${proposal.proposedByUserName} proposes a new date:`}
                </p>
                <div className="bg-white/70 rounded-lg p-3 mb-3">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        {(() => {
                          try {
                            const date = new Date(proposal.proposedDate);
                            return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            });
                          } catch {
                            return proposal.proposedDate;
                          }
                        })()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        {proposal.proposedTime}
                      </span>
                    </div>
                  </div>
                  {proposal.reason && (
                    <p className="text-xs text-gray-600 mt-2">
                      <span className="font-medium">{language === 'pl' ? 'Powód:' : 'Reason:'}</span> {proposal.reason}
                    </p>
                  )}
                </div>
                
                {shouldShowButtons ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (onAcceptReschedule) {
                          onAcceptReschedule(
                            proposal.proposedDate,
                            proposal.proposedTime
                          );
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      {language === 'pl' ? 'Akceptuję' : 'Accept'}
                    </button>
                    <button
                      onClick={onRejectReschedule}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-xs font-medium"
                    >
                      <X className="w-3.5 h-3.5" />
                      {language === 'pl' ? 'Odrzuć' : 'Reject'}
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-amber-700 italic">
                    {language === 'pl'
                      ? isClient
                        ? 'Twoja propozycja została wysłana. Oczekujemy na odpowiedź talenta/admina.'
                        : 'Propozycja została wysłana do klienta. Oczekujemy na odpowiedź.'
                      : isClient
                        ? 'Your proposal has been sent. Waiting for talent/admin response.'
                        : 'Proposal sent to client. Waiting for response.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
      
      {/* YEAR MISMATCH ALERT */}
      {hasYearMismatch && onCorrectDate && (
        <div className="mb-4 bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium text-red-900">
                  {language === 'pl' ? 'Termin w przeszłości' : 'Date in the past'}
                </p>
                <span className="px-2 py-0.5 bg-red-200 text-red-900 rounded text-xs font-medium">
                  {language === 'pl' ? 'Wymaga poprawy' : 'Needs correction'}
                </span>
              </div>
              <p className="text-xs text-red-700 mb-2">
                {language === 'pl'
                  ? `Ta konsultacja wygląda na zaplanowaną w przeszłości. ${suggestedCorrectedDate ? `Sugerujemy: ${suggestedCorrectedDate}` : ''}`
                  : `This consultation appears to be scheduled in the past. ${suggestedCorrectedDate ? `Suggested: ${suggestedCorrectedDate}` : ''}`}
              </p>
              <button
                onClick={onCorrectDate}
                className="text-xs font-medium text-red-700 hover:text-red-900 underline"
              >
                {language === 'pl' ? '→ Popraw termin' : '→ Correct date'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900">{typeLabel}</h3>
              <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium">
                {language === 'pl' ? 'Zarezerwowane' : 'Booked'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Building2 className="w-4 h-4" />
              <span>{consultation.brandName}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600 mb-1">
            {language === 'pl' ? 'Kwota' : 'Amount'}
          </p>
          <p className="text-lg font-bold text-gray-900">{price}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <Calendar className="w-4 h-4 text-purple-600" />
          <span>{consultation.scheduledDate}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <Clock className="w-4 h-4 text-purple-600" />
          <span>{consultation.scheduledTime} • {duration}</span>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 mb-4">
        <p className="text-xs text-gray-600 mb-1">
          {language === 'pl' ? 'Co przygotować' : 'What to prepare'}
        </p>
        <p className="text-sm text-gray-900">
          {language === 'pl' 
            ? 'Link do spotkania otrzymasz 24h przed konsultacją. Przygotuj materiały brandowe i listę pytań.'
            : 'Meeting link will be sent 24h before. Prepare brand materials and questions.'}
        </p>
      </div>

      {/* NEW: Call Join Panel - Show if call is within 30 minutes */}
      {onJoinCall && onRunningLate && (
        <div className="mb-4">
          <CallJoinPanel
            consultation={consultation}
            userType={user.type === 'client' ? 'client' : 'consultant'}
            language={language}
            onJoin={onJoinCall}
            onRunningLate={onRunningLate}
          />
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="flex-1 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            {language === 'pl' ? 'Zobacz szczegóły' : 'View Details'}
          </button>
        )}
        
        {/* Client can request reschedule (only if no pending proposal) */}
        {onRequestReschedule && !consultation.rescheduleProposal && user.type === 'client' && (
          <button
            onClick={onRequestReschedule}
            className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            {language === 'pl' ? 'Prośba o zmianę terminu' : 'Request Reschedule'}
          </button>
        )}
      </div>
    </div>
  );
}