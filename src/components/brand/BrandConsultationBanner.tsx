import { useState } from 'react';
import { Sparkles, Clock, CheckCircle, Star } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { ConsultationBookingModal } from './ConsultationBookingModal';
import { ConsultationStatus } from '../../types/userProfile';

type ConsultationType = 'short' | 'full';

type BrandConsultationBannerProps = {
  brandId: string;
  brandName: string;
  language?: 'pl' | 'en';
  existingBooking?: ConsultationStatus;
  onBookingComplete?: (booking: ConsultationStatus) => void;
};

export function BrandConsultationBanner({
  brandId,
  brandName,
  language,
  existingBooking,
  onBookingComplete
}: BrandConsultationBannerProps) {
  const { language: i18nLanguage } = useI18n();
  const [selectedType, setSelectedType] = useState<ConsultationType>('short');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingType, setBookingType] = useState<ConsultationType>('short');

  if (existingBooking?.isBooked) {
    return (
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-green-900 mb-1">
                {language === 'pl' ? 'Rozmowa zaplanowana' : 'Consultation scheduled'}
              </h4>
              <p className="text-sm text-green-700 mb-3">
                {existingBooking.scheduledDate} • {existingBooking.scheduledTime}
                {' • '}
                {existingBooking.type === 'short' 
                  ? (language === 'pl' ? 'Rozmowa (1:30h)' : 'Consultation (1:30h)')
                  : (language === 'pl' ? 'Warsztat (9h)' : 'Workshop (9h)')
                }
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsBookingModalOpen(true)}
                  className="text-sm text-green-700 hover:text-green-900 font-medium"
                >
                  {language === 'pl' ? 'Zmień termin' : 'Change date'}
                </button>
                <span className="text-green-300">|</span>
                <button
                  onClick={() => {/* Navigate to details */}}
                  className="text-sm text-green-700 hover:text-green-900 font-medium"
                >
                  {language === 'pl' ? 'Przejdź do szczegółów' : 'View details'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 rounded-2xl p-8 mb-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl text-gray-900 mb-2">
              {language === 'pl' 
                ? 'Chcesz dopiąć ten brand pod produkcję?' 
                : 'Want to prepare this brand for production?'}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {language === 'pl'
                ? 'Umów rozmowę ze specjalistą HITRO. Przejdziemy przez assets, spójność komunikacji i przygotujemy wszystko tak, żeby produkcja poszła szybko i bez chaosu.'
                : 'Schedule a call with a HITRO specialist. We\'ll review assets, communication consistency, and prepare everything for smooth, chaos-free production.'}
            </p>
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Option A - Short */}
          <button
            onClick={() => setSelectedType('short')}
            className={`relative bg-white rounded-xl p-6 border-2 transition-all text-left ${
              selectedType === 'short'
                ? 'border-indigo-500 shadow-lg shadow-indigo-100'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            }`}
          >
            {/* Badge */}
            <div className="absolute -top-3 left-4">
              <span className="px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-medium rounded-full shadow-md flex items-center gap-1">
                <Star className="w-3 h-3" />
                {language === 'pl' ? 'Najczęściej wybierane' : 'Most popular'}
              </span>
            </div>

            <div className="flex items-start gap-3 mb-4 mt-2">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                selectedType === 'short' ? 'bg-indigo-100' : 'bg-gray-100'
              }`}>
                <Clock className={`w-5 h-5 ${
                  selectedType === 'short' ? 'text-indigo-600' : 'text-gray-400'
                }`} />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">
                  {language === 'pl' 
                    ? 'Rozmowa ze specjalistą' 
                    : 'Consultation with specialist'}
                </h4>
                <p className="text-sm text-gray-500">
                  {language === 'pl' ? 'do 1:30h' : 'up to 1:30h'}
                </p>
              </div>
              {selectedType === 'short' && (
                <div className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              )}
            </div>

            <ul className="space-y-2 mb-4">
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Szybki przegląd brandu i materiałów' 
                    : 'Quick brand and assets review'}
                </span>
              </li>
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Lista braków + rekomendacje (co uzupełnić)' 
                    : 'Gap list + recommendations (what to add)'}
                </span>
              </li>
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Propozycja kierunku wizualnego pod film' 
                    : 'Visual direction proposal for video'}
                </span>
              </li>
            </ul>

            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">299 PLN</span>
                {' '}{language === 'pl' ? '/ sesja' : '/ session'}
              </p>
            </div>
          </button>

          {/* Option B - Full */}
          <button
            onClick={() => setSelectedType('full')}
            className={`relative bg-white rounded-xl p-6 border-2 transition-all text-left ${
              selectedType === 'full'
                ? 'border-purple-500 shadow-lg shadow-purple-100'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            }`}
          >
            {/* Badge */}
            <div className="absolute -top-3 left-4">
              <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium rounded-full shadow-md flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {language === 'pl' ? 'Najmocniejszy efekt' : 'Strongest impact'}
              </span>
            </div>

            <div className="flex items-start gap-3 mb-4 mt-2">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                selectedType === 'full' ? 'bg-purple-100' : 'bg-gray-100'
              }`}>
                <Clock className={`w-5 h-5 ${
                  selectedType === 'full' ? 'text-purple-600' : 'text-gray-400'
                }`} />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">
                  {language === 'pl' 
                    ? 'Warsztat całodniowy' 
                    : 'Full-day workshop'}
                </h4>
                <p className="text-sm text-gray-500">
                  {language === 'pl' ? '9h' : '9h'}
                </p>
              </div>
              {selectedType === 'full' && (
                <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              )}
            </div>

            <ul className="space-y-2 mb-4">
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Pełny audit brandu + komunikacji' 
                    : 'Full brand + communication audit'}
                </span>
              </li>
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Ustalenie messagingu, stylu, referencji' 
                    : 'Define messaging, style, references'}
                </span>
              </li>
              <li className="text-sm text-gray-700 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                <span>
                  {language === 'pl' 
                    ? 'Gotowy pakiet do produkcji: brief + checklisty' 
                    : 'Production-ready package: brief + checklists'}
                </span>
              </li>
            </ul>

            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">1,999 PLN</span>
                {' '}{language === 'pl' ? '/ dzień' : '/ day'}
              </p>
            </div>
          </button>
        </div>

        {/* Bottom Info & CTA */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-indigo-100">
          <div className="flex-1">
            <p className="text-xs text-gray-600 mb-2">
              <span className="font-medium text-gray-900">
                {language === 'pl' ? 'Dla kogo to jest?' : 'Who is this for?'}
              </span>
              {' '}
              {language === 'pl'
                ? 'Jeśli masz brandbook, ale assets są rozproszone — ta rozmowa oszczędzi Ci 3–7h chaosu w produkcji.'
                : 'If you have a brandbook but assets are scattered — this call will save you 3–7h of production chaos.'}
            </p>
            <button className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
              {language === 'pl' ? '→ Co przygotować do rozmowy?' : '→ What to prepare for the call?'}
            </button>
          </div>
          
          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-medium whitespace-nowrap"
          >
            {language === 'pl' ? 'Wybierz termin' : 'Choose date'}
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && (
        <ConsultationBookingModal
          brandId={brandId}
          brandName={brandName}
          selectedType={selectedType}
          onClose={() => setIsBookingModalOpen(false)}
          onTypeChange={setSelectedType}
          onComplete={(booking) => {
            setIsBookingModalOpen(false);
            onBookingComplete?.(booking);
          }}
        />
      )}
    </>
  );
}