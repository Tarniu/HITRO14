/**
 * WORKSHOP RESCHEDULE MODAL
 * 
 * Modal do zmiany terminu warsztatu БEZ ponownej płatności
 * Pokazuje "Masz opłacone X minut" i pozwala wybrać nowy termin
 */

import { useState } from 'react';
import { X, ArrowLeft, Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';
import { 
  WorkshopOrder, 
  WorkshopRescheduleEntry,
  DEFAULT_WORKSHOP_PACKAGES 
} from '../../types/workshopTypes';
import { workshopService } from '../../services/workshopService';

type RescheduleStep = 'date-time' | 'reason' | 'confirmation';

type WorkshopRescheduleModalProps = {
  workshop: WorkshopOrder;
  onClose: () => void;
  onComplete: (updatedWorkshop: WorkshopOrder) => void;
};

// Mock available dates (next 2 weeks, business days only)
const generateAvailableDates = () => {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    
    const dayOfWeek = date.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      dates.push(date.toISOString().split('T')[0]);
    }
  }
  
  return dates;
};

const AVAILABLE_DATES = generateAvailableDates();

const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];

export function WorkshopRescheduleModal({
  workshop,
  onClose,
  onComplete
}: WorkshopRescheduleModalProps) {
  const { language } = useI18n();
  const [currentStep, setCurrentStep] = useState<RescheduleStep>('date-time');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  
  const pkg = DEFAULT_WORKSHOP_PACKAGES[workshop.packageType];
  const canReschedule = workshopService.canRescheduleWorkshop(workshop);
  
  const handleContinue = () => {
    if (currentStep === 'date-time') {
      if (!selectedDate || !selectedTime) {
        toast.error(language === 'pl' ? 'Wybierz datę i godzinę' : 'Select date and time');
        return;
      }
      setCurrentStep('reason');
    } else if (currentStep === 'reason') {
      handleFinalizeReschedule();
    }
  };
  
  const handleFinalizeReschedule = () => {
    const rescheduleEntry: WorkshopRescheduleEntry = {
      id: `reschedule_${Date.now()}`,
      fromDate: workshop.scheduledDate || '',
      fromTime: workshop.scheduledTime || '',
      toDate: selectedDate,
      toTime: selectedTime,
      reason: rescheduleReason,
      rescheduledBy: 'current_user_id',
      rescheduledByName: 'Current User',
      rescheduledAt: new Date().toISOString()
    };
    
    const updatedWorkshop: WorkshopOrder = {
      ...workshop,
      status: 'scheduled',
      scheduledDate: selectedDate,
      scheduledTime: selectedTime,
      scheduledDateFormatted: formatDate(selectedDate),
      rescheduleCount: workshop.rescheduleCount + 1,
      rescheduleHistory: [...workshop.rescheduleHistory, rescheduleEntry],
      updatedAt: new Date().toISOString()
    };
    
    setCurrentStep('confirmation');
    
    setTimeout(() => {
      onComplete(updatedWorkshop);
      toast.success(
        language === 'pl'
          ? 'Termin zmieniony!'
          : 'Rescheduled successfully!'
      );
    }, 2000);
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  if (!canReschedule.canReschedule) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl text-gray-900">
                {language === 'pl' ? 'Nie można przełożyć' : 'Cannot reschedule'}
              </h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-900 mb-1">
                    {language === 'pl' ? 'Nie można przełożyć warsztatu' : 'Cannot reschedule workshop'}
                  </p>
                  <p className="text-sm text-red-700">
                    {canReschedule.reason}
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium"
            >
              {language === 'pl' ? 'Zamknij' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {currentStep === 'reason' && (
              <button
                onClick={() => setCurrentStep('date-time')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            <div>
              <h2 className="text-xl text-gray-900">
                {language === 'pl' ? 'Zmień termin warsztatu' : 'Reschedule workshop'}
              </h2>
              <p className="text-sm text-gray-600 mt-0.5">
                {language === 'pl' ? 'Bez ponownej płatności' : 'No additional payment'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Date & Time */}
          {currentStep === 'date-time' && (
            <div className="space-y-6">
              {/* Info banner */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      {language === 'pl' 
                        ? 'Masz opłacony pakiet' 
                        : 'You have a paid package'}
                    </p>
                    <p className="text-sm text-blue-700">
                      {language === 'pl'
                        ? `Masz opłacone ${pkg.duration} minut (${workshopService.formatWorkshopPrice(pkg.price, pkg.currency, language)}). Wybierz tylko dogodny termin — resztą zajmiemy się my.`
                        : `You have paid for ${pkg.duration} minutes (${workshopService.formatWorkshopPrice(pkg.price, pkg.currency, language)}). Just choose a convenient time — we'll handle the rest.`}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Current booking */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Obecny termin' : 'Current date'}
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-900 font-medium">
                    {workshop.scheduledDateFormatted} • {workshop.scheduledTime}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {pkg.name[language]} • {pkg.duration} min
                  </p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Wybierz nowy termin' : 'Choose new date & time'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Dostępne terminy na podstawie kalendarza specjalistów.'
                    : 'Available slots based on specialist calendar.'}
                </p>
              </div>
              
              {/* Date Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Wybierz dzień' : 'Select day'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {AVAILABLE_DATES.map(date => {
                    const dateObj = new Date(date);
                    const dayName = dateObj.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', { weekday: 'short' });
                    const dayNum = dateObj.getDate();
                    const monthName = dateObj.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', { month: 'short' });
                    
                    return (
                      <button
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
                          selectedDate === date
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <p className="text-xs text-gray-600 mb-1">{dayName}</p>
                        <p className="font-semibold text-gray-900">{dayNum}</p>
                        <p className="text-xs text-gray-500">{monthName}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              
              {/* Time Selection */}
              {selectedDate && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    {language === 'pl' ? 'Wybierz godzinę' : 'Select time'}
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {TIME_SLOTS.map(time => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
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
              )}
            </div>
          )}
          
          {/* Step 2: Reason */}
          {currentStep === 'reason' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Powód zmiany (opcjonalnie)' : 'Reason for change (optional)'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Pomaga nam lepiej dopasować czas do Twoich potrzeb.'
                    : 'Helps us better match time to your needs.'}
                </p>
              </div>
              
              {/* New date summary */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">
                  {language === 'pl' ? 'Nowy termin:' : 'New date:'}
                </p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatDate(selectedDate)} • {selectedTime}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Powód zmiany' : 'Reason'}
                </label>
                <textarea
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl'
                    ? 'Np. Zmiana priorytetów, nieoczekiwane spotkanie...'
                    : 'E.g. Priority change, unexpected meeting...'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          )}
          
          {/* Step 3: Confirmation */}
          {currentStep === 'confirmation' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl text-gray-900 mb-3">
                {language === 'pl' ? 'Termin zmieniony!' : 'Rescheduled!'}
              </h3>
              <p className="text-gray-600 mb-6">
                {language === 'pl'
                  ? 'Wysłaliśmy nowe potwierdzenie na Twój email.'
                  : 'We sent a new confirmation to your email.'}
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 max-w-md mx-auto">
                <p className="text-sm text-gray-600 mb-1">
                  {language === 'pl' ? 'Nowy termin:' : 'New date:'}
                </p>
                <p className="font-semibold text-gray-900 mb-4">
                  {formatDate(selectedDate)} • {selectedTime}
                </p>
                <p className="text-sm text-gray-600">
                  {pkg.name[language]} • {pkg.duration} min
                </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        {currentStep !== 'confirmation' && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {language === 'pl' ? 'Bez dodatkowych opłat' : 'No additional fees'}
              </div>
              <button
                onClick={handleContinue}
                disabled={
                  (currentStep === 'date-time' && (!selectedDate || !selectedTime))
                }
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {language === 'pl' ? 'Potwierdź' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
