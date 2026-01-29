import { X, Calendar, Clock, Building2, Sparkles, Mail, Phone, CheckCircle, Info, Video, UserCircle, ExternalLink, Edit } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import type { User } from '../../types/core';

type ConsultationDetailsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  user: User;
  language: 'pl' | 'en';
  onViewSpecialistProfile?: (specialistId: string) => void;
  onProposeReschedule?: () => void; // NEW: Admin can propose reschedule
};

export function ConsultationDetailsModal({
  isOpen,
  onClose,
  consultation,
  user,
  language,
  onViewSpecialistProfile,
  onProposeReschedule
}: ConsultationDetailsModalProps) {
  if (!isOpen) return null;

  console.log('🔍 ConsultationDetailsModal render:', {
    hasCallback: !!onProposeReschedule,
    userType: user.type, // ✅ CHANGED: user.type not user.role
    userName: user.name,
    consultation: consultation.brandName
  });

  const typeLabel = consultation.type === 'short' 
    ? (language === 'pl' ? 'Rozmowa ze specjalistą' : 'Specialist Consultation')
    : (language === 'pl' ? 'Warsztat całodniowy' : 'Full-day Workshop');

  const duration = consultation.type === 'short'
    ? (language === 'pl' ? 'do 1:30h' : 'up to 1:30h')
    : '9h';

  const price = consultation.type === 'short' ? '299 PLN' : '1,999 PLN';

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Apple-style Header - Clean, minimal */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">{typeLabel}</h2>
            <p className="text-gray-500 mt-0.5">{consultation.brandName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content - Apple-style clean layout */}
        <div className="px-6 py-6">
          
          {/* Primary info - Date, Time, Price in one clean row */}
          <div className="flex items-center justify-between pb-6 border-b border-gray-200">
            <div className="flex items-center gap-8">
              <div>
                <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Data' : 'Date'}</p>
                <p className="text-lg font-medium text-gray-900">{consultation.scheduledDate}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Godzina' : 'Time'}</p>
                <p className="text-lg font-medium text-gray-900">{consultation.scheduledTime}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Czas trwania' : 'Duration'}</p>
                <p className="text-lg font-medium text-gray-900">{duration}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Kwota' : 'Amount'}</p>
              <p className="text-3xl font-semibold text-gray-900">{price}</p>
            </div>
          </div>

          {/* Meeting Link - if available */}
          {consultation.meetingLink && (
            <div className="py-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Video className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{language === 'pl' ? 'Link do spotkania' : 'Meeting Link'}</p>
                    <p className="text-sm text-gray-500">{language === 'pl' ? 'Gotowy do dołączenia' : 'Ready to join'}</p>
                  </div>
                </div>
                <a
                  href={consultation.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {language === 'pl' ? 'Dołącz' : 'Join'}
                </a>
              </div>
            </div>
          )}

          {/* Consultant Info */}
          {consultation.specialistName && (
            <div className="py-6 border-b border-gray-200">
              <p className="text-sm font-medium text-gray-500 mb-3">{language === 'pl' ? 'KONSULTANT' : 'CONSULTANT'}</p>
              <div className="flex items-center gap-4">
                {consultation.specialistAvatar && (
                  <img
                    src={consultation.specialistAvatar}
                    alt={consultation.specialistName}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                )}
                <div className="flex-1">
                  <p className="text-lg font-medium text-gray-900">{consultation.specialistName}</p>
                  {consultation.specialistRole && (
                    <p className="text-gray-500">{consultation.specialistRole}</p>
                  )}
                </div>
                {consultation.specialistId && onViewSpecialistProfile && (
                  <button
                    onClick={() => onViewSpecialistProfile(consultation.specialistId!)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    {language === 'pl' ? 'Zobacz profil' : 'View Profile'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="py-6 border-b border-gray-200">
            <p className="text-sm font-medium text-gray-500 mb-3">{language === 'pl' ? 'KONTAKT' : 'CONTACT'}</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-900">{user.email}</span>
              </div>
              {user.profile?.phone && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{language === 'pl' ? 'Telefon' : 'Phone'}</span>
                  <span className="font-medium text-gray-900">{user.profile.phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Preparation */}
          <div className="py-6">
            <p className="text-sm font-medium text-gray-500 mb-3">{language === 'pl' ? 'PRZYGOTOWANIE' : 'PREPARATION'}</p>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-3 text-gray-700">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                <span>
                  {language === 'pl'
                    ? 'Link do spotkania zostanie wysłany 24 godziny przed konsultacją'
                    : 'Meeting link will be sent 24 hours before the consultation'}
                </span>
              </li>
              <li className="flex items-start gap-3 text-gray-700">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                <span>
                  {language === 'pl'
                    ? 'Przygotuj materiały brandowe: logo, zdjęcia, wytyczne'
                    : 'Prepare brand materials: logo, photos, guidelines'}
                </span>
              </li>
              <li className="flex items-start gap-3 text-gray-700">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                <span>
                  {language === 'pl'
                    ? 'Przygotuj listę pytań i wyzwań do omówienia'
                    : 'Prepare a list of questions and challenges to discuss'}
                </span>
              </li>
              {consultation.type === 'full' && (
                <li className="flex items-start gap-3 text-gray-700">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                  <span>
                    {language === 'pl'
                      ? 'Warsztat odbędzie się w siedzibie HITRO (szczegóły lokalizacji zostaną przesłane)'
                      : 'Workshop will take place at HITRO office (location details will be provided)'}
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Status footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-500">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>{language === 'pl' ? 'Zarezerwowane' : 'Booked'}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>{language === 'pl' ? 'Opłacone' : 'Paid'}</span>
              </div>
            </div>
            {/* Admin-only: Propose reschedule button */}
            {user.type === 'admin' && onProposeReschedule && (
              <button
                onClick={onProposeReschedule}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                <Edit className="w-4 h-4" />
                {language === 'pl' ? 'Zaproponuj zmianę terminu' : 'Propose reschedule'}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}