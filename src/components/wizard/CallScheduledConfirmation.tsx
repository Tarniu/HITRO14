import { Check, Calendar, Clock, MessageCircle, ChevronRight, X } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

type CallScheduledConfirmationProps = {
  startAt: string;
  location?: string;
  onReschedule?: () => void;
  onCancel?: () => void;
  onPlaceOrder: () => void;
};

export function CallScheduledConfirmation({
  startAt,
  location,
  onReschedule,
  onCancel,
  onPlaceOrder
}: CallScheduledConfirmationProps) {
  const { language } = useI18n();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Confirmation Card */}
      <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
            <Check className="w-7 h-7 text-white" />
          </div>
          <div>
            <h4 className="text-xl text-green-900">
              {language === 'pl' ? 'Rozmowa umówiona ✅' : 'Call Scheduled ✅'}
            </h4>
            <p className="text-sm text-green-700">
              {language === 'pl' ? 'Otrzymasz email z potwierdzeniem' : 'You\'ll receive a confirmation email'}
            </p>
          </div>
        </div>
        
        <div className="space-y-2 mb-4 text-gray-900">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            <span>
              <strong>{language === 'pl' ? 'Data:' : 'Date:'}</strong>{' '}
              {new Date(startAt).toLocaleDateString(
                language === 'pl' ? 'pl-PL' : 'en-US',
                { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-green-600" />
            <span>
              <strong>{language === 'pl' ? 'Godzina:' : 'Time:'}</strong>{' '}
              {new Date(startAt).toLocaleTimeString(
                language === 'pl' ? 'pl-PL' : 'en-US',
                { hour: '2-digit', minute: '2-digit' }
              )}
            </span>
          </div>
          {location && (
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-green-600" />
              <span>
                <strong>{language === 'pl' ? 'Typ:' : 'Type:'}</strong>{' '}
                {location === 'video' 
                  ? (language === 'pl' ? 'Wideorozmowa' : 'Video call')
                  : location === 'phone'
                  ? (language === 'pl' ? 'Telefon' : 'Phone')
                  : (language === 'pl' ? 'Spotkanie osobiste' : 'In person')}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-4 pt-2">
          {onReschedule && (
            <button
              onClick={onReschedule}
              className="text-sm text-green-700 hover:text-green-900 underline"
            >
              {language === 'pl' ? 'Zmień termin rozmowy' : 'Change call time'}
            </button>
          )}
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-sm text-red-600 hover:text-red-800 underline"
            >
              {language === 'pl' ? 'Anuluj rozmowę' : 'Cancel call'}
            </button>
          )}
        </div>
      </div>

      {/* CTA: Place Order */}
      <button
        onClick={onPlaceOrder}
        className="w-full p-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:shadow-lg transition-all text-left"
      >
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-2xl text-white mb-2">
              {language === 'pl' ? 'Złóż zamówienie' : 'Place Order'}
            </h4>
            <p className="text-sm text-indigo-100">
              {language === 'pl'
                ? 'Przejdź do finalizacji zamówienia i rozpocznij współpracę'
                : 'Continue to finalize your order and start collaboration'}
            </p>
          </div>
          <ChevronRight className="w-8 h-8 text-white" />
        </div>
      </button>
    </div>
  );
}