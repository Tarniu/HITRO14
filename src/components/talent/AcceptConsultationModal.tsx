import { useState } from 'react';
import { X, AlertTriangle, CheckCircle, Clock, Shield, AlertCircle } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';

type AcceptConsultationModalProps = {
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  onConfirm: () => void;
  onCancel: () => void;
};

export function AcceptConsultationModal({
  consultation,
  onConfirm,
  onCancel
}: AcceptConsultationModalProps) {
  const [checkbox1, setCheckbox1] = useState(false);
  const [checkbox2, setCheckbox2] = useState(false);

  const canConfirm = checkbox1 && checkbox2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl text-gray-900">Potwierdzasz prowadzenie konsultacji?</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                To rezerwuje Twój czas i uruchamia zobowiązania wobec klienta.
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
          {/* Consultation Details */}
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{consultation.brandName}</h3>
                <p className="text-sm text-gray-600">
                  {consultation.type === 'short' ? 'Consultation (up to 1:30h)' : 'Full-day Workshop (9h)'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-600" />
                <span className="text-gray-900">{consultation.scheduledDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-600" />
                <span className="text-gray-900">{consultation.scheduledTime}</span>
              </div>
            </div>
          </div>

          {/* What This Means */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Co to oznacza
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-blue-600">1</span>
                </div>
                <p className="text-sm text-gray-700">
                  Zobowiązujesz się być obecny/a o ustalonej godzinie.
                </p>
              </div>
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-blue-600">2</span>
                </div>
                <p className="text-sm text-gray-700">
                  Jeśli potrzebujesz przełożyć — zgłaszasz to najpóźniej <strong>12 godzin wcześniej</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-blue-600">3</span>
                </div>
                <p className="text-sm text-gray-700">
                  W razie nieobecności system uruchomi procedurę zastępstwa + zapis w Twojej niezawodności.
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Info */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 mb-1">Nagła sytuacja losowa?</p>
                <p className="text-gray-700">
                  Jeśli wydarzy się nieprzewidziana sytuacja, użyj przycisku{' '}
                  <strong>"Emergency"</strong> w konsultacji — opiekun produkcji pomoże.
                </p>
              </div>
            </div>
          </div>

          {/* Required Confirmations */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Potwierdzenia wymagane</h3>
            
            <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={checkbox1}
                onChange={(e) => setCheckbox1(e.target.checked)}
                className="mt-1 w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
              />
              <div className="text-sm">
                <p className="font-medium text-gray-900">
                  Rozumiem, że tej decyzji nie można cofnąć samodzielnie.
                </p>
                <p className="text-gray-600 mt-1">
                  Po potwierdzeniu tylko zgłoszenie do PM/admina pozwoli zmienić termin.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={checkbox2}
                onChange={(e) => setCheckbox2(e.target.checked)}
                className="mt-1 w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
              />
              <div className="text-sm">
                <p className="font-medium text-gray-900">
                  Mam pewność co do terminu i dostępności.
                </p>
                <p className="text-gray-600 mt-1">
                  Sprawdziłem/am swój kalendarz i jestem pewien/a dostępności.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-4">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Wróć
          </button>
          <button
            onClick={onConfirm}
            disabled={!canConfirm}
            className={`
              px-8 py-3 rounded-lg font-medium transition-all
              ${canConfirm
                ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            Tak, potwierdzam (decyzja ostateczna)
          </button>
        </div>
      </div>
    </div>
  );
}
