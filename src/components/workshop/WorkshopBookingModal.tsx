/**
 * WORKSHOP BOOKING MODAL
 * 
 * Główny modal do rezerwacji Outcome Workshop
 * Obsługuje:
 * - Wybór pakietu (30/60/90/120/540 min)
 * - Wybór terminu
 * - Płatność
 * - Logikę "już opłacone" (reschedule bez płatności)
 */

import { useState } from 'react';
import { 
  X, 
  ArrowLeft, 
  Calendar, 
  Clock,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Phone,
  FileText
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { PaymentStep } from '../wizard/PaymentStep';
import { toast } from 'sonner';
import { 
  WorkshopPackageType, 
  WorkshopOrder,
  WorkshopDuration,
  DEFAULT_WORKSHOP_PACKAGES,
  WorkshopOrderStatus
} from '../../types/workshopTypes';
import { workshopService } from '../../services/workshopService';

type BookingStep = 'package-select' | 'date-time' | 'phone-verify' | 'payment' | 'confirmation';

type WorkshopBookingModalProps = {
  projectId: string;
  orderId: string;
  brandId?: string;
  brandName?: string;
  existingWorkshop?: WorkshopOrder; // If rescheduling or has paid package
  onClose: () => void;
  onComplete: (workshop: WorkshopOrder) => void;
};

// Mock available dates (next 2 weeks, business days only)
const generateAvailableDates = () => {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    
    // Skip weekends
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

export function WorkshopBookingModal({
  projectId,
  orderId,
  brandId,
  brandName,
  existingWorkshop,
  onClose,
  onComplete
}: WorkshopBookingModalProps) {
  const { language } = useI18n();
  const { currentUser } = useUser();
  
  const [currentStep, setCurrentStep] = useState<BookingStep>(
    existingWorkshop?.isPaid ? 'date-time' : 'package-select'
  );
  
  const [selectedPackage, setSelectedPackage] = useState<WorkshopPackageType | null>(
    existingWorkshop?.packageType || null
  );
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '');
  const [clientNotes, setClientNotes] = useState('');
  
  const hasPhone = !!currentUser?.phoneNumber;
  const isRescheduling = !!existingWorkshop?.isPaid;
  const requiresPayment = !existingWorkshop?.isPaid;
  
  const packageDetails = selectedPackage ? DEFAULT_WORKSHOP_PACKAGES[selectedPackage] : null;
  
  const handleContinue = () => {
    if (currentStep === 'package-select') {
      if (!selectedPackage) {
        toast.error(language === 'pl' ? 'Wybierz pakiet' : 'Select a package');
        return;
      }
      setCurrentStep('date-time');
    } else if (currentStep === 'date-time') {
      if (!selectedDate || !selectedTime) {
        toast.error(language === 'pl' ? 'Wybierz datę i godzinę' : 'Select date and time');
        return;
      }
      
      if (!hasPhone) {
        setCurrentStep('phone-verify');
      } else if (requiresPayment) {
        setCurrentStep('payment');
      } else {
        handleFinalizeBooking();
      }
    } else if (currentStep === 'phone-verify') {
      if (!phoneNumber || phoneNumber.length < 9) {
        toast.error(language === 'pl' ? 'Podaj prawidłowy numer telefonu' : 'Enter valid phone number');
        return;
      }
      
      if (requiresPayment) {
        setCurrentStep('payment');
      } else {
        handleFinalizeBooking();
      }
    }
  };
  
  const handleFinalizeBooking = (paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    if (!selectedPackage || !selectedDate || !selectedTime) return;
    
    const pkg = DEFAULT_WORKSHOP_PACKAGES[selectedPackage];
    
    const workshop: WorkshopOrder = {
      id: existingWorkshop?.id || `workshop_${Date.now()}`,
      projectId,
      orderId,
      brandId,
      brandName,
      
      packageType: selectedPackage,
      duration: pkg.duration,
      price: pkg.price,
      currency: pkg.currency,
      
      status: 'scheduled',
      
      isPaid: true,
      paidAt: new Date().toISOString(),
      paymentMethod,
      
      paidMinutesTotal: pkg.duration,
      paidMinutesUsed: 0,
      paidMinutesRemaining: pkg.duration,
      
      scheduledDate: selectedDate,
      scheduledTime: selectedTime,
      scheduledTimezone: 'Europe/Warsaw',
      scheduledDateFormatted: formatDate(selectedDate),
      
      specialistId: 'producer_1',
      specialistName: 'Anna Kowalska',
      specialistRole: 'Senior Producer',
      
      clientId: currentUser?.id || '',
      clientName: currentUser?.name || '',
      clientEmail: currentUser?.email || '',
      clientPhone: phoneNumber,
      
      clientNotes,
      
      rescheduleCount: existingWorkshop?.rescheduleCount || 0,
      rescheduleHistory: existingWorkshop?.rescheduleHistory || [],
      maxReschedules: 3,
      
      createdAt: existingWorkshop?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser?.id || ''
    };
    
    setCurrentStep('confirmation');
    
    setTimeout(() => {
      onComplete(workshop);
      toast.success(
        language === 'pl'
          ? 'Warsztat zarezerwowany!'
          : 'Workshop booked!'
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
  
  const handleBack = () => {
    if (currentStep === 'date-time') {
      if (isRescheduling) {
        onClose(); // Can't go back when rescheduling
      } else {
        setCurrentStep('package-select');
      }
    } else if (currentStep === 'phone-verify') {
      setCurrentStep('date-time');
    } else if (currentStep === 'payment') {
      if (hasPhone) {
        setCurrentStep('date-time');
      } else {
        setCurrentStep('phone-verify');
      }
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {currentStep !== 'package-select' && currentStep !== 'confirmation' && (
              <button
                onClick={handleBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            <div>
              <h2 className="text-xl text-gray-900">
                {isRescheduling
                  ? (language === 'pl' ? 'Zmień termin warsztatu' : 'Reschedule workshop')
                  : (language === 'pl' ? 'Umów Outcome Workshop' : 'Book Outcome Workshop')}
              </h2>
              <p className="text-sm text-gray-600 mt-0.5">
                {currentStep === 'package-select'
                  ? (language === 'pl' ? 'Wybierz pakiet' : 'Choose package')
                  : currentStep === 'date-time'
                  ? (language === 'pl' ? 'Wybierz termin' : 'Choose date & time')
                  : currentStep === 'phone-verify'
                  ? (language === 'pl' ? 'Weryfikacja telefonu' : 'Phone verification')
                  : currentStep === 'payment'
                  ? (language === 'pl' ? 'Płatność' : 'Payment')
                  : (language === 'pl' ? 'Potwierdzenie' : 'Confirmation')}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Package Selection */}
          {currentStep === 'package-select' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Wybierz pakiet warsztatu' : 'Choose workshop package'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Konsultacja 30-120 min lub warsztat całodniowy 9h'
                    : 'Consultation 30-120 min or full-day 9h workshop'}
                </p>
              </div>
              
              {/* Short packages (30-120 min) */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Konsultacja' : 'Consultation'}
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {(['quick_outcome_30', 'outcome_sprint_60', 'outcome_deep_90', 'outcome_strategy_120'] as WorkshopPackageType[]).map(
                    (pkgType) => {
                      const pkg = DEFAULT_WORKSHOP_PACKAGES[pkgType];
                      const isSelected = selectedPackage === pkgType;
                      const isPaid = existingWorkshop?.packageType === pkgType && existingWorkshop.isPaid;
                      
                      return (
                        <button
                          key={pkgType}
                          onClick={() => !isPaid && setSelectedPackage(pkgType)}
                          disabled={isPaid}
                          className={`p-5 rounded-xl border-2 text-left transition-all ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50'
                              : isPaid
                              ? 'border-green-300 bg-green-50 cursor-default'
                              : 'border-gray-200 hover:border-indigo-300 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 mb-1">
                                {pkg.name[language]}
                              </h5>
                              <p className="text-xs text-gray-600 mb-2">
                                {pkg.subtitle[language]}
                              </p>
                            </div>
                            {isPaid && (
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg font-medium">
                                {language === 'pl' ? 'Opłacone' : 'Paid'}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 mb-3">
                            <div className="flex items-center gap-1.5 text-sm text-gray-700">
                              <Clock className="w-4 h-4" />
                              <span>{pkg.duration} min</span>
                            </div>
                            <div className="text-sm font-semibold text-gray-900">
                              {workshopService.formatWorkshopPrice(pkg.price, pkg.currency, language)}
                            </div>
                          </div>
                          
                          <p className="text-xs text-gray-600">
                            {pkg.deliverables[language][0]}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
              
              {/* Full-day workshop */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Warsztat całodniowy' : 'Full-day workshop'}
                </h4>
                {(() => {
                  const pkg = DEFAULT_WORKSHOP_PACKAGES.outcome_day_540;
                  const isSelected = selectedPackage === 'outcome_day_540';
                  const isPaid = existingWorkshop?.packageType === 'outcome_day_540' && existingWorkshop.isPaid;
                  
                  return (
                    <button
                      onClick={() => !isPaid && setSelectedPackage('outcome_day_540')}
                      disabled={isPaid}
                      className={`w-full p-5 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50'
                          : isPaid
                          ? 'border-green-300 bg-green-50 cursor-default'
                          : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-1">
                                {pkg.name[language]}
                              </h5>
                              <p className="text-sm text-gray-600">
                                {pkg.subtitle[language]}
                              </p>
                            </div>
                            {isPaid && (
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg font-medium ml-4">
                                {language === 'pl' ? 'Opłacone' : 'Paid'}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 mb-3">
                            <div className="flex items-center gap-1.5 text-sm text-gray-700">
                              <Clock className="w-4 h-4" />
                              <span>9h</span>
                            </div>
                            <div className="text-sm font-semibold text-gray-900">
                              {workshopService.formatWorkshopPrice(pkg.price, pkg.currency, language)}
                            </div>
                          </div>
                          
                          <p className="text-xs text-gray-600 mb-2">
                            {pkg.recommendedFor[language]}
                          </p>
                          
                          <div className="text-xs text-gray-500">
                            {language === 'pl' ? 'Zawiera:' : 'Includes:'} {pkg.deliverables[language].slice(0, 3).join(', ')}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })()}
              </div>
            </div>
          )}
          
          {/* Step 2: Date & Time */}
          {currentStep === 'date-time' && packageDetails && (
            <div className="space-y-6">
              {isRescheduling && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 mb-1">
                        {language === 'pl' 
                          ? 'Zmiana terminu bez dopłat' 
                          : 'Reschedule without payment'}
                      </p>
                      <p className="text-sm text-blue-700">
                        {language === 'pl'
                          ? `Masz opłacone ${packageDetails.duration} minut (${workshopService.formatWorkshopPrice(packageDetails.price, packageDetails.currency, language)}). Wybierz tylko dogodny termin — resztą zajmiemy się my.`
                          : `You have paid for ${packageDetails.duration} minutes (${workshopService.formatWorkshopPrice(packageDetails.price, packageDetails.currency, language)}). Just choose a convenient time — we'll handle the rest.`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Wybierz termin' : 'Choose date & time'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Dostępne terminy na podstawie kalendarza specjalistów HITRO.'
                    : 'Available slots based on HITRO specialist calendar.'}
                </p>
              </div>
              
              {/* Selected package summary */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-0.5">
                      {language === 'pl' ? 'Wybrany pakiet:' : 'Selected package:'}
                    </p>
                    <p className="font-medium text-gray-900">
                      {packageDetails.name[language]} • {packageDetails.duration} min
                    </p>
                  </div>
                </div>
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
              
              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Dodatkowe informacje (opcjonalne)' : 'Additional notes (optional)'}
                </label>
                <textarea
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl'
                    ? 'Np. konkretne pytania, które chcesz omówić...'
                    : 'E.g. specific questions you want to discuss...'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          )}
          
          {/* Step 3: Phone Verification */}
          {currentStep === 'phone-verify' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      {language === 'pl' ? 'Potrzebujemy Twojego numeru telefonu' : 'We need your phone number'}
                    </p>
                    <p className="text-sm text-blue-700">
                      {language === 'pl'
                        ? 'Aby potwierdzić rezerwację i wysłać przypomnienie o spotkaniu.'
                        : 'To confirm the booking and send you a meeting reminder.'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  {language === 'pl' ? 'Numer telefonu' : 'Phone number'}
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+48 123 456 789"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-2">
                  {language === 'pl'
                    ? 'Ten numer zostanie zapisany w Twoim profilu.'
                    : 'This number will be saved to your profile.'}
                </p>
              </div>
            </div>
          )}
          
          {/* Step 4: Payment */}
          {currentStep === 'payment' && packageDetails && (
            <div className="space-y-6">
              {/* Summary Card */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6">
                <h3 className="text-lg text-gray-900 mb-4">
                  {language === 'pl' ? 'Podsumowanie rezerwacji' : 'Booking summary'}
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">
                        {language === 'pl' ? 'Pakiet warsztatu' : 'Workshop package'}
                      </p>
                      <p className="font-medium text-gray-900">
                        {packageDetails.name[language]}
                      </p>
                      <p className="text-sm text-indigo-700 mt-0.5">
                        {language === 'pl' ? 'Czas trwania:' : 'Duration:'} {packageDetails.duration} min
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">
                        {language === 'pl' ? 'Termin spotkania' : 'Meeting date'}
                      </p>
                      <p className="font-medium text-gray-900">
                        {formatDate(selectedDate)}
                      </p>
                      <p className="text-sm text-indigo-700 mt-0.5">
                        {language === 'pl' ? 'Godzina:' : 'Time:'} {selectedTime}
                      </p>
                    </div>
                  </div>
                  
                  {clientNotes && (
                    <div className="pt-4 border-t border-indigo-200">
                      <p className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Twoje notatki:' : 'Your notes:'}
                      </p>
                      <p className="text-sm text-gray-700 italic">"{clientNotes}"</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Payment Component */}
              <PaymentStep
                totalAmount={packageDetails.price}
                packageName={`${packageDetails.name[language]} - Outcome Workshop`}
                language={language}
                onPaymentComplete={(paymentMethod) => handleFinalizeBooking(paymentMethod)}
              />
            </div>
          )}
          
          {/* Step 5: Confirmation */}
          {currentStep === 'confirmation' && packageDetails && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl text-gray-900 mb-3">
                {language === 'pl' ? 'Warsztat zarezerwowany!' : 'Workshop booked!'}
              </h3>
              <p className="text-gray-600 mb-6">
                {language === 'pl'
                  ? 'Wysłaliśmy potwierdzenie na Twój email i SMS.'
                  : 'We sent a confirmation to your email and SMS.'}
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 max-w-md mx-auto">
                <p className="text-sm text-gray-600 mb-1">
                  {language === 'pl' ? 'Twój warsztat:' : 'Your workshop:'}
                </p>
                <p className="font-semibold text-gray-900 mb-4">
                  {formatDate(selectedDate)} • {selectedTime}
                </p>
                <p className="text-sm text-gray-600">
                  {packageDetails.name[language]} • {packageDetails.duration} min
                </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        {currentStep !== 'confirmation' && currentStep !== 'payment' && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {packageDetails && !isRescheduling && (
                  <span>
                    {workshopService.formatWorkshopPrice(packageDetails.price, packageDetails.currency, language)}
                  </span>
                )}
              </div>
              <button
                onClick={handleContinue}
                disabled={
                  (currentStep === 'package-select' && !selectedPackage) ||
                  (currentStep === 'date-time' && (!selectedDate || !selectedTime))
                }
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {language === 'pl' ? 'Dalej' : 'Continue'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
