import { useState } from 'react';
import { CheckCircle, Calendar, Plus, Sparkles } from 'lucide-react';
import { ConsultationBookingModal } from './ConsultationBookingModal';
import { ConsultationStatus } from '../../types/userProfile';

type ConsultationType = 'short' | 'full';

type CompactConsultationCardProps = {
  existingConsultation: ConsultationStatus;
  userBrands: Array<{ id: string; name: string }>;
  language: 'pl' | 'en';
  onBookingComplete?: (booking: ConsultationStatus) => void;
};

export function CompactConsultationCard({
  existingConsultation,
  userBrands,
  language,
  onBookingComplete
}: CompactConsultationCardProps) {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingType, setBookingType] = useState<ConsultationType>('short');

  return (
    <>
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Current consultation info */}
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-900">
                {language === 'pl' ? 'Masz zarezerwowaną konsultację' : 'You have a scheduled consultation'}
              </p>
              <div className="flex items-center gap-2 text-xs text-green-700 mt-0.5">
                <Calendar className="w-3 h-3" />
                <span className="truncate">
                  {existingConsultation.scheduledDate} • {existingConsultation.scheduledTime}
                  {existingConsultation.brandName && ` • ${existingConsultation.brandName}`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Add another button */}
          <button
            onClick={() => {
              setBookingType('short');
              setIsBookingModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors whitespace-nowrap flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">
              {language === 'pl' ? 'Dodaj kolejną' : 'Add another'}
            </span>
            <span className="sm:hidden">+</span>
          </button>
        </div>
      </div>

      {isBookingModalOpen && userBrands.length > 0 && (
        <ConsultationBookingModal
          brandId={userBrands[0].id}
          brandName={userBrands[0].name}
          selectedType={bookingType}
          onClose={() => setIsBookingModalOpen(false)}
          onTypeChange={setBookingType}
          onComplete={(booking) => {
            setIsBookingModalOpen(false);
            if (onBookingComplete) {
              onBookingComplete(booking);
            }
          }}
        />
      )}
    </>
  );
}
