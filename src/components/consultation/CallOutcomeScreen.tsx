import { X, AlertCircle, Calendar, DollarSign, Gift, MessageCircle, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { ConsultationStatus } from '../../types/userProfile';

interface CallOutcomeScreenProps {
  isOpen: boolean;
  onClose: () => void;
  consultation: ConsultationStatus;
  userType: 'client' | 'consultant';
  language: 'pl' | 'en';
  onReschedule: () => void;
  onRequestRefund: () => void;
  onConfirmPresence: () => void;
  onOfferSlots: () => void;
  onExplain: () => void;
  onEscalate: () => void;
}

export function CallOutcomeScreen({
  isOpen,
  onClose,
  consultation,
  userType,
  language,
  onReschedule,
  onRequestRefund,
  onConfirmPresence,
  onOfferSlots,
  onExplain,
  onEscalate
}: CallOutcomeScreenProps) {
  if (!isOpen) return null;

  // Determine scenario based on status
  const scenario = 
    consultation.status === 'MISSED_CLIENT_NO_SHOW' ? 'client_no_show' :
    consultation.status === 'MISSED_CONSULTANT_NO_SHOW' ? 'consultant_no_show' :
    consultation.status === 'MISSED_BOTH_ABSENT' ? 'both_absent' :
    'unknown';

  const remainingMinutes = consultation.duration || 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {language === 'pl' ? 'Ta konsultacja się nie odbyła' : 'This consultation didn\'t happen'}
                </h2>
                <p className="text-gray-500 text-sm mt-0.5">
                  {language === 'pl' ? 'Naprawimy to w 30 sekund' : 'We\'ll fix this in 30 seconds'}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          {/* Consultation info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {consultation.brandName}
                </p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {consultation.scheduledDate} • {consultation.scheduledTime}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  {language === 'pl' ? 'Czas trwania' : 'Duration'}
                </p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {consultation.duration} min
                </p>
              </div>
            </div>
          </div>

          {/* Scenario A: Client No-Show */}
          {scenario === 'client_no_show' && userType === 'client' && (
            <div className="space-y-4">
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg mb-6">
                <p className="text-sm text-orange-900">
                  {language === 'pl'
                    ? '😔 Nie dołączyłeś do rozmowy. Konsultant był obecny i czekał.'
                    : '😔 You didn\'t join the call. The consultant was present and waiting.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Reschedule option */}
                <button
                  onClick={onReschedule}
                  className="p-6 bg-white border-2 border-indigo-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Przełóż (bez dopłaty)' : 'Reschedule (no charge)'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Jedno darmowe przełożenie w ramach zakupionej konsultacji'
                          : 'One free reschedule within your purchased consultation'}
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1 text-xs text-indigo-600 font-medium">
                        {language === 'pl' ? 'Polecane' : 'Recommended'}
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </button>

                {/* Refund option */}
                <button
                  onClick={onRequestRefund}
                  className="p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Poproś o zwrot' : 'Request refund'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Możesz poprosić o zwrot środków (wymaga review)'
                          : 'You can request a refund (requires review)'}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Info about prepaid minutes */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  ℹ️ {language === 'pl'
                    ? `Masz jeszcze ${remainingMinutes} minut prepaid`
                    : `You still have ${remainingMinutes} minutes prepaid`}
                </p>
              </div>
            </div>
          )}

          {scenario === 'client_no_show' && userType === 'consultant' && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
                <p className="text-sm text-green-900">
                  {language === 'pl'
                    ? '✅ Klient nie dołączył. Jeśli byłeś obecny, potwierdź to poniżej.'
                    : '✅ Client didn\'t join. If you were present, confirm below.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={onConfirmPresence}
                  className="p-6 bg-white border-2 border-green-200 rounded-xl hover:border-green-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Potwierdź obecność' : 'Confirm presence'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Byłem obecny i czekałem na klienta'
                          : 'I was present and waited for the client'}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOfferSlots}
                  className="p-6 bg-white border-2 border-indigo-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Zaproponuj nowe terminy' : 'Offer new slots'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Pomóż klientowi przełożyć konsultację'
                          : 'Help client reschedule consultation'}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  ℹ️ {language === 'pl'
                    ? 'Wypłata za tę konsultację zostanie wstrzymana do czasu rozwiązania sytuacji'
                    : 'Payout for this consultation will be on hold until resolution'}
                </p>
              </div>
            </div>
          )}

          {/* Scenario B: Consultant No-Show */}
          {scenario === 'consultant_no_show' && userType === 'client' && (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
                <p className="text-sm text-red-900">
                  {language === 'pl'
                    ? '😞 Konsultant nie pojawił się na rozmowie. Przepraszamy za niedogodność.'
                    : '😞 Consultant missed the call. We apologize for the inconvenience.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={onReschedule}
                  className="p-6 bg-white border-2 border-indigo-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Przełóż ASAP' : 'Reschedule ASAP'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Dostaniesz priorytetowy termin'
                          : 'You\'ll get priority scheduling'}
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1 px-2 py-1 bg-orange-100 rounded text-xs text-orange-800 font-medium">
                        {language === 'pl' ? 'Priorytet' : 'Priority'}
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onRequestRefund}
                  className="p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Opcja zwrotu' : 'Refund option'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Zwrot środków dostępny bez pytań'
                          : 'Full refund available, no questions asked'}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Gift className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-purple-900">
                    <strong>{language === 'pl' ? 'Bonus:' : 'Bonus:'}</strong>{' '}
                    {language === 'pl'
                      ? 'Dodamy +15 min gratis przy przełożeniu jako przeprosiny'
                      : 'We\'ll add +15 min free when rescheduling as an apology'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {scenario === 'consultant_no_show' && userType === 'consultant' && (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
                <p className="text-sm text-red-900">
                  {language === 'pl'
                    ? '⚠️ Nie dołączyłeś do rozmowy. Klient czekał.'
                    : '⚠️ You didn\'t join the call. The client was waiting.'}
                </p>
              </div>

              <button
                onClick={onExplain}
                className="w-full p-6 bg-white border-2 border-orange-200 rounded-xl hover:border-orange-400 hover:shadow-lg transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {language === 'pl' ? 'Wyjaśnij / Poproś o przełożenie' : 'Explain / Request reschedule'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {language === 'pl'
                        ? 'Opisz sytuację i zaproponuj nowe terminy'
                        : 'Describe the situation and propose new slots'}
                    </p>
                  </div>
                </div>
              </button>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">
                  <strong>{language === 'pl' ? 'Konsekwencje:' : 'Consequences:'}</strong>
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4 list-disc">
                  <li>{language === 'pl' ? 'Wpływ na reputację' : 'Impact on reputation'}</li>
                  <li>{language === 'pl' ? 'Brak wypłaty za konsultację' : 'No payout for consultation'}</li>
                  <li>{language === 'pl' ? 'Review przez administratora' : 'Admin review required'}</li>
                </ul>
              </div>
            </div>
          )}

          {/* Scenario C: Both Absent */}
          {scenario === 'both_absent' && (
            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-6">
                <p className="text-sm text-yellow-900">
                  {language === 'pl'
                    ? '🤔 Wygląda na to, że żadna ze stron nie dołączyła.'
                    : '🤔 Looks like neither side joined.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={onReschedule}
                  className="p-6 bg-white border-2 border-indigo-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Przełóż teraz' : 'Reschedule now'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Znajdźmy nowy termin który pasuje obu stronom'
                          : 'Let\'s find a new time that works for both'}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onEscalate}
                  className="p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {language === 'pl' ? 'Poproś HITRO o rozwiązanie' : 'Ask HITRO to resolve'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {language === 'pl'
                          ? 'Pomożemy wyjaśnić co się stało'
                          : 'We\'ll help clarify what happened'}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  ℹ️ {language === 'pl'
                    ? 'Potwierdzimy co się stało i zastosujemy najbardziej fair rozwiązanie'
                    : 'We\'ll confirm what happened and apply the fairest outcome'}
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              {language === 'pl'
                ? 'Automatycznie śledzimy obecność, aby uniknąć sporów. Wszystkie akcje są logowane.'
                : 'We track attendance automatically to avoid disputes. All actions are logged.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
