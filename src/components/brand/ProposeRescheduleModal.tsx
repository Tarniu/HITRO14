import { useState } from 'react';
import { X, Calendar, Clock, AlertCircle, Send } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

type ProposeRescheduleModalProps = {
  consultationId: string;
  brandName: string;
  currentDate: string; // ISO format "2025-01-06"
  currentTime: string; // "09:00"
  duration: number; // minutes
  currentUser: { id: string; name: string; type: 'admin' | 'client' | 'talent' }; // User proposing the change
  onClose: () => void;
  onPropose: (newDate: string, newTime: string, reason: string, proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT', status: 'PENDING_CLIENT_APPROVAL' | 'PENDING_TALENT_APPROVAL' | 'PENDING_ADMIN_APPROVAL') => void;
};

// Generate future dates for next 60 days
const generateFutureDates = () => {
  const dates: string[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let currentDate = new Date(today);
  currentDate.setDate(currentDate.getDate() + 1); // Start from tomorrow
  
  for (let i = 0; i < 60; i++) {
    dates.push(currentDate.toISOString().split('T')[0]);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return dates;
};

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', 
  '14:00', '15:00', '16:00', '17:00', '18:00'
];

export function ProposeRescheduleModal({
  consultationId,
  brandName,
  currentDate,
  currentTime,
  duration,
  currentUser,
  onClose,
  onPropose
}: ProposeRescheduleModalProps) {
  const { language } = useI18n();
  
  // Auto-suggest: if current date is in past, suggest +1 year
  const suggestedDate = (() => {
    const current = new Date(currentDate);
    const now = new Date();
    
    if (current < now) {
      // Suggest same date next year
      const suggested = new Date(current);
      suggested.setFullYear(suggested.getFullYear() + 1);
      return suggested.toISOString().split('T')[0];
    }
    
    // Otherwise suggest tomorrow
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  })();

  const [selectedDate, setSelectedDate] = useState(suggestedDate);
  const [selectedTime, setSelectedTime] = useState(currentTime);
  const [reason, setReason] = useState('');

  const handlePropose = () => {
    // Validate that selected datetime is in future
    const selectedDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
    const now = new Date();
    
    if (selectedDateTime <= now) {
      toast.error(
        language === 'pl' 
          ? 'Wybierz termin w przyszłości' 
          : 'Select a future date'
      );
      return;
    }

    if (!reason.trim()) {
      toast.error(
        language === 'pl'
          ? 'Podaj powód przesunięcia terminu'
          : 'Provide a reason for rescheduling'
      );
      return;
    }

    // Determine proposedBy and approval status based on user type
    const proposedBy = currentUser.type.toUpperCase() as 'ADMIN' | 'CLIENT' | 'TALENT';
    
    // Status depends on WHO needs to approve:
    // - If CLIENT proposes → TALENT/ADMIN needs to approve → PENDING_TALENT_APPROVAL
    // - If TALENT proposes → CLIENT needs to approve → PENDING_CLIENT_APPROVAL  
    // - If ADMIN proposes → CLIENT needs to approve → PENDING_CLIENT_APPROVAL
    let approvalStatus: 'PENDING_CLIENT_APPROVAL' | 'PENDING_TALENT_APPROVAL' | 'PENDING_ADMIN_APPROVAL';
    
    if (currentUser.type === 'client') {
      approvalStatus = 'PENDING_TALENT_APPROVAL';
    } else if (currentUser.type === 'talent') {
      approvalStatus = 'PENDING_CLIENT_APPROVAL';
    } else {
      // admin
      approvalStatus = 'PENDING_CLIENT_APPROVAL';
    }

    onPropose(selectedDate, selectedTime, reason, proposedBy, approvalStatus);
    
    toast.success(
      language === 'pl'
        ? currentUser.type === 'client'
          ? 'Propozycja wysłana do talent/admin'
          : 'Propozycja wysłana do klienta'
        : currentUser.type === 'client'
          ? 'Proposal sent to talent/admin'
          : 'Proposal sent to client'
    );
    onClose();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const isPastDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return date < now;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl text-gray-900">
              {language === 'pl' ? 'Zaproponuj zmianę terminu' : 'Propose reschedule'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {brandName}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Current Date Alert */}
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900 mb-1">
                  {language === 'pl' 
                    ? 'Obecny termin konsultacji' 
                    : 'Current consultation date'}
                </p>
                <p className="text-xs text-amber-700">
                  {formatDate(currentDate)} {language === 'pl' ? 'o' : 'at'} {currentTime}
                </p>
              </div>
            </div>
          </div>

          {/* Info - Klient musi zaakceptować */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Send className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">
                  {language === 'pl' 
                    ? 'Klient musi zaakceptować propozycję' 
                    : 'Client must approve the proposal'}
                </p>
                <p className="text-xs text-blue-700">
                  {language === 'pl'
                    ? 'Po wysłaniu, klient otrzyma powiadomienie i będzie mógł zaakceptować lub odrzucić nowy termin.'
                    : 'After sending, the client will receive a notification and can accept or reject the new date.'}
                </p>
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Proponowana data' : 'Proposed date'}
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-2">
              {selectedDate && formatDate(selectedDate)}
            </p>
          </div>

          {/* Time Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Clock className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Proponowana godzina' : 'Proposed time'}
            </label>
            <div className="grid grid-cols-6 gap-2">
              {TIME_SLOTS.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`p-2 rounded-lg border-2 text-center transition-all ${
                    selectedTime === time
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900">{time}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Powód przesunięcia terminu *' : 'Reason for rescheduling *'}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder={language === 'pl' 
                ? 'Np. "Konflikt w kalendarzu specjalisty", "Lepszy termin dla Państwa dostępności"...' 
                : 'E.g. "Specialist calendar conflict", "Better time for your availability"...'}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              maxLength={300}
            />
            <p className="text-xs text-gray-500 mt-1">
              {language === 'pl' 
                ? `${reason.length}/300 znaków. Ten powód będzie widoczny dla klienta.`
                : `${reason.length}/300 characters. This reason will be visible to the client.`}
            </p>
          </div>

          {/* Duration Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">
              {language === 'pl' ? 'Czas trwania:' : 'Duration:'}
            </p>
            <p className="text-sm font-medium text-gray-900">
              {duration} {language === 'pl' ? 'minut' : 'minutes'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {language === 'pl'
                ? '(czas trwania pozostaje bez zmian)'
                : '(duration remains unchanged)'}
            </p>
          </div>

          {/* Admin Info */}
          <div className="text-xs text-gray-500 italic">
            {language === 'pl'
              ? `💡 Propozycja zostanie wysłana jako: ${currentUser.name}`
              : `💡 Proposal will be sent as: ${currentUser.name}`}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
            >
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </button>
            <button
              onClick={handlePropose}
              disabled={!selectedDate || !selectedTime || !reason.trim()}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {language === 'pl' ? 'Wyślij propozycję' : 'Send proposal'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}