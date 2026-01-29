import { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  CheckCircle, 
  CreditCard,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  Building2,
  Plus
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { PaymentStep } from '../wizard/PaymentStep';
import { toast } from 'sonner';
import { ConsultationStatus } from '../../types/userProfile';
import { TimeContextBadge } from './TimeContextBadge';

type ConsultationType = 'short' | 'full';

type BookingStep = 'brand-select' | 'date-time' | 'phone-verify' | 'payment' | 'confirmation';

type ConsultationBookingModalProps = {
  brandId: string;
  brandName: string;
  selectedType: ConsultationType;
  onClose: () => void;
  onTypeChange: (type: ConsultationType) => void;
  onComplete: (booking: ConsultationStatus) => void;
  existingBooking?: ConsultationStatus;
};

// Generate available dates dynamically - always future dates
const generateAvailableDates = () => {
  const dates: string[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Generate next 30 days, excluding weekends
  let currentDate = new Date(today);
  currentDate.setDate(currentDate.getDate() + 1); // Start from tomorrow
  
  while (dates.length < 15) {
    const dayOfWeek = currentDate.getDay();
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      dates.push(currentDate.toISOString().split('T')[0]);
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return dates;
};

const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];

export function ConsultationBookingModal({
  brandId,
  brandName,
  selectedType,
  onClose,
  onTypeChange,
  onComplete,
  existingBooking
}: ConsultationBookingModalProps) {
  const { language } = useI18n();
  const { currentUser } = useUser();
  const [currentStep, setCurrentStep] = useState<BookingStep>('brand-select');
  const [selectedBrandId, setSelectedBrandId] = useState(brandId);
  const [selectedBrandName, setSelectedBrandName] = useState(brandName);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '');
  const [notes, setNotes] = useState('');

  const myBrands = currentUser?.profile?.myBrands || [];
  const hasPhone = !!currentUser?.phoneNumber;

  const isRebooking = !!existingBooking?.isBooked;
  const requiresPayment = !existingBooking?.isPaid;

  const typeDetails = {
    short: {
      title: language === 'pl' ? 'Rozmowa ze specjalistą' : 'Consultation with specialist',
      duration: language === 'pl' ? 'do 1:30h' : 'up to 1:30h',
      price: 299,
      priceLabel: language === 'pl' ? '299 PLN' : '299 PLN'
    },
    full: {
      title: language === 'pl' ? 'Warsztat całodniowy' : 'Full-day workshop',
      duration: '9h',
      price: 1999,
      priceLabel: language === 'pl' ? '1,999 PLN' : '1,999 PLN'
    }
  };

  const handleContinue = () => {
    if (currentStep === 'brand-select') {
      setCurrentStep('date-time');
    } else if (currentStep === 'date-time') {
      if (!selectedDate || !selectedTime) {
        toast.error(language === 'pl' ? 'Wybierz datę i godzinę' : 'Select date and time');
        return;
      }
      // Check if user has phone in profile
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
    } else if (currentStep === 'payment') {
      // Simulate payment
      handleFinalizeBooking();
    }
  };

  const handleFinalizeBooking = (paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    // Construct full ISO datetime string
    // IMPORTANT: scheduledDate is ISO format "2026-01-06", scheduledTime is "10:00"
    const [hours, minutes] = selectedTime.split(':');
    const scheduledDateTime = new Date(`${selectedDate}T${hours}:${minutes}:00`);
    
    const selectedTypeDetails = typeDetails[selectedType];
    const booking: ConsultationStatus = {
      isBooked: true,
      type: selectedType,
      scheduledDate: selectedDate, // Keep as ISO format: "2026-01-06"
      scheduledTime: selectedTime,
      scheduledDateTime: scheduledDateTime.toISOString(), // Full ISO: "2026-01-06T10:00:00.000Z"
      isPaid: true,
      brandId: selectedBrandId,
      brandName: selectedBrandName,
      price: selectedTypeDetails.price,
      duration: selectedType === 'short' ? 90 : 540, // 90 min or 9 hours
      currency: 'PLN',
      status: 'SCHEDULED_AWAITING_CONFIRMATION',
      bookingDate: new Date().toISOString(),
      assignedSpecialistId: 'specialist-001',
      assignedSpecialistName: 'Specialist',
      bookingId: `booking-${Date.now()}`,
      // Production Manager details (for emergency contacts)
      productionManagerId: 'pm-001',
      productionManagerName: 'Anna Kowalska',
      productionManagerAvatar: 'https://i.pravatar.cc/150?img=5',
      productionManagerRole: 'Senior Producer',
      productionManagerPhone: '+48 123 456 789',
      productionManagerEmail: 'anna.kowalska@hitro.pl'
    };

    console.log('🎯 Finalized booking with correct datetime:', {
      selectedDate,
      selectedTime,
      scheduledDateTime: booking.scheduledDateTime,
      now: new Date().toISOString()
    });

    setCurrentStep('confirmation');
    
    setTimeout(() => {
      onComplete(booking);
      toast.success(
        language === 'pl' 
          ? 'Konsultacja zarezerwowana!' 
          : 'Consultation booked!'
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
    if (currentStep === 'date-time') setCurrentStep('brand-select');
    else if (currentStep === 'phone-verify') setCurrentStep('date-time');
    else if (currentStep === 'payment') {
      // Go back based on whether we needed phone verification
      if (hasPhone) {
        setCurrentStep('date-time');
      } else {
        setCurrentStep('phone-verify');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {currentStep !== 'brand-select' && currentStep !== 'confirmation' && (
              <button
                onClick={handleBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            <div>
              <h2 className="text-xl text-gray-900">
                {language === 'pl' ? 'Rezerwacja konsultacji' : 'Book consultation'}
              </h2>
              <p className="text-sm text-gray-600 mt-0.5">
                {currentStep === 'brand-select' 
                  ? (language === 'pl' ? 'Wybierz markę' : 'Choose brand')
                  : selectedBrandName
                }
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Brand Selection */}
          {currentStep === 'brand-select' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Wybierz markę' : 'Choose brand'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl' 
                    ? 'Dla której marki chcesz umówić konsultację?' 
                    : 'Which brand would you like to schedule a consultation for?'}
                </p>
              </div>

              {/* Selected Type Summary */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {selectedType === 'short' ? (
                      <Clock className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-purple-600" />
                    )}
                    <div>
                      <p className="text-sm text-gray-600 mb-0.5">
                        {language === 'pl' ? 'Wybrana opcja:' : 'Selected option:'}
                      </p>
                      <p className="font-medium text-gray-900">
                        {typeDetails[selectedType].title} • {typeDetails[selectedType].duration} • {typeDetails[selectedType].priceLabel}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Existing Brands */}
                {myBrands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => {
                      setSelectedBrandId(brand.id);
                      setSelectedBrandName(brand.name);
                      setCurrentStep('date-time');
                    }}
                    className={`p-6 rounded-xl border-2 text-left transition-all hover:border-indigo-300 hover:shadow-md ${
                      selectedBrandId === brand.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      {brand.logo ? (
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 mb-1 truncate">
                          {brand.name}
                        </h4>
                        {brand.description && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {brand.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}

                {/* New Brand Option */}
                <button
                  onClick={() => {
                    setSelectedBrandId('new');
                    setSelectedBrandName(language === 'pl' ? 'Nowa marka' : 'New brand');
                    setCurrentStep('date-time');
                  }}
                  className="p-6 rounded-xl border-2 border-dashed border-gray-300 text-left transition-all hover:border-indigo-400 hover:bg-indigo-50 bg-gray-50"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Plus className="w-6 h-6 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Nowa marka' : 'New brand'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {language === 'pl' 
                          ? 'Omów planowaną markę' 
                          : 'Discuss a planned brand'}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {myBrands.length === 0 && (
                <div className="text-center py-6 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">
                    {language === 'pl'
                      ? 'Nie masz jeszcze żadnych marek. Możesz omówić planowaną markę.'
                      : 'You don\'t have any brands yet. You can discuss a planned brand.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Date & Time */}
          {currentStep === 'date-time' && (
            <div className="space-y-6">
              {/* TIME CONTEXT - PRODUCTION */}
              <TimeContextBadge variant="full" showWarnings={true} />
              
              <div>
                <h3 className="text-lg text-gray-900 mb-2">
                  {language === 'pl' ? 'Wybierz termin' : 'Choose date & time'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl' 
                    ? 'Dostępne terminy na podstawie kalendarza specjalistów HITRO.' 
                    : 'Available slots based on HITRO specialist calendar.'}
                </p>
                <p className="text-xs text-indigo-600 mt-1">
                  {language === 'pl'
                    ? '💡 Terminy są zawsze w przyszłość względem Twojego czasu lokalnego.'
                    : '💡 All times are scheduled in the future relative to your local time.'}
                </p>
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Wybierz dzień' : 'Select day'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {generateAvailableDates().map(date => {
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
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
          {currentStep === 'payment' && (
            <div className="space-y-6">
              {/* Consultation Summary Card - DETAILED */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6">
                <h3 className="text-lg text-gray-900 mb-4">
                  {language === 'pl' ? 'Podsumowanie rezerwacji' : 'Booking summary'}
                </h3>
                
                <div className="space-y-4">
                  {/* Consultation Type & Duration */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                      {selectedType === 'short' ? (
                        <Clock className="w-5 h-5 text-indigo-600" />
                      ) : (
                        <Sparkles className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">
                        {language === 'pl' ? 'Typ konsultacji' : 'Consultation type'}
                      </p>
                      <p className="font-medium text-gray-900">
                        {typeDetails[selectedType].title}
                      </p>
                      <p className="text-sm text-indigo-700 mt-0.5">
                        {language === 'pl' ? 'Czas trwania:' : 'Duration:'} {typeDetails[selectedType].duration}
                      </p>
                    </div>
                  </div>
                  
                  {/* Brand */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">
                        {language === 'pl' ? 'Dla marki' : 'For brand'}
                      </p>
                      <p className="font-medium text-gray-900">{selectedBrandName}</p>
                    </div>
                  </div>
                  
                  {/* Date & Time */}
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
                  
                  {/* Additional notes if any */}
                  {notes && (
                    <div className="pt-4 border-t border-indigo-200">
                      <p className="text-xs text-gray-600 mb-1">
                        {language === 'pl' ? 'Twoje notatki:' : 'Your notes:'}
                      </p>
                      <p className="text-sm text-gray-700 italic">"{notes}"</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Payment Component */}
              <PaymentStep
                totalAmount={typeDetails[selectedType].price}
                packageName={`${typeDetails[selectedType].title} - ${selectedBrandName}`}
                language={language}
                onPaymentComplete={(paymentMethod) => handleFinalizeBooking(paymentMethod)}
              />
            </div>
          )}

          {/* Step 5: Confirmation */}
          {currentStep === 'confirmation' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl text-gray-900 mb-3">
                {language === 'pl' ? 'Rezerwacja potwierdzona!' : 'Booking confirmed!'}
              </h3>
              <p className="text-gray-600 mb-6">
                {language === 'pl'
                  ? 'Wysłaliśmy potwierdzenie na Twój email i SMS.'
                  : 'We sent a confirmation to your email and SMS.'}
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 max-w-md mx-auto">
                <p className="text-sm text-gray-600 mb-1">
                  {language === 'pl' ? 'Twoja konsultacja:' : 'Your consultation:'}
                </p>
                <p className="font-semibold text-gray-900 mb-4">
                  {formatDate(selectedDate)} • {selectedTime}
                </p>
                <p className="text-sm text-gray-600">
                  {typeDetails[selectedType].title}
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
              </div>
              <button
                onClick={handleContinue}
                disabled={currentStep === 'date-time' && (!selectedDate || !selectedTime)}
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