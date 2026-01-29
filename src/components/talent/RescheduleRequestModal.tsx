import { useState } from 'react';
import { X, Calendar, Clock, AlertCircle } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';

type RescheduleRequestModalProps = {
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  onSubmit: (reason: string, proposedSlots: string[]) => void;
  onCancel: () => void;
};

export function RescheduleRequestModal({
  consultation,
  onSubmit,
  onCancel
}: RescheduleRequestModalProps) {
  const [reason, setReason] = useState('');
  const [slot1, setSlot1] = useState('');
  const [slot2, setSlot2] = useState('');
  const [slot3, setSlot3] = useState('');

  const canSubmit = reason.trim().length > 10 && slot1.trim().length > 0;

  const handleSubmit = () => {
    const slots = [slot1, slot2, slot3].filter(s => s.trim().length > 0);
    onSubmit(reason, slots);
  };

  // Calculate hours notice
  const getHoursNotice = () => {
    if (!consultation.scheduledDateTime) return 999;
    const now = new Date();
    const scheduled = new Date(consultation.scheduledDateTime);
    const diffHours = (scheduled.getTime() - now.getTime()) / (1000 * 60 * 60);
    return Math.floor(diffHours);
  };

  const hoursNotice = getHoursNotice();
  const isTooLate = hoursNotice < 12;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl text-gray-900">Request Reschedule</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                Wymaga akceptacji PM
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Consultation Info */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">{consultation.brandName}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{consultation.scheduledDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{consultation.scheduledTime}</span>
              </div>
            </div>
          </div>

          {/* Time Notice Warning */}
          {isTooLate && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-red-900 mb-1">
                    Uwaga: Zostało mniej niż 12 godzin!
                  </p>
                  <p className="text-red-700">
                    Przełożenie w tak krótkim czasie może nie być akceptowane przez PM.
                    Rozważ użycie przycisku "Emergency" jeśli to pilna sytuacja.
                  </p>
                </div>
              </div>
            </div>
          )}

          {hoursNotice >= 12 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-green-900">
                    Zostało {hoursNotice} godzin do konsultacji
                  </p>
                  <p className="text-green-700">
                    To wystarczająco dużo czasu — prawdopodobnie PM zaakceptuje prośbę.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Powód przełożenia (min. 10 znaków)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="np. Konflikt w kalendarzu, inna ważna konsultacja..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {reason.length} / min. 10 znaków
            </p>
          </div>

          {/* Proposed Slots */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Zaproponuj nowe terminy (min. 1, max. 3)
            </label>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Termin 1 (wymagany)</label>
                <input
                  type="text"
                  value={slot1}
                  onChange={(e) => setSlot1(e.target.value)}
                  placeholder="np. Piątek, 10 stycznia, 14:00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Termin 2 (opcjonalny)</label>
                <input
                  type="text"
                  value={slot2}
                  onChange={(e) => setSlot2(e.target.value)}
                  placeholder="np. Poniedziałek, 13 stycznia, 10:00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Termin 3 (opcjonalny)</label>
                <input
                  type="text"
                  value={slot3}
                  onChange={(e) => setSlot3(e.target.value)}
                  placeholder="np. Wtorek, 14 stycznia, 11:00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* What Happens */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 mb-2">Co się stanie?</p>
                <ul className="text-gray-700 space-y-1 list-disc list-inside">
                  <li>PM dostanie powiadomienie o Twojej prośbie</li>
                  <li>PM skontaktuje się z klientem i zaproponuje nowe terminy</li>
                  <li>Dostaniesz odpowiedź w ciągu 24h</li>
                  <li>
                    {hoursNotice >= 12 
                      ? 'Payout: 100% (przy dokończeniu w nowym terminie)'
                      : 'Payout: 0% (przełożenie < 12h przed startem)'}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-4">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Anuluj
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`
              px-8 py-3 rounded-lg font-medium transition-all
              ${canSubmit
                ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            Wyślij prośbę o przełożenie
          </button>
        </div>
      </div>
    </div>
  );
}
