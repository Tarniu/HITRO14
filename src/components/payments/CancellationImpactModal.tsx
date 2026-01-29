import { useState } from 'react';
import { X, AlertTriangle, DollarSign, CheckCircle, XCircle, Clock, Archive } from 'lucide-react';
import { CancellationScenario } from '../../types/payments';

type CancellationImpactModalProps = {
  scenario: CancellationScenario;
  orderId: string;
  projectName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function CancellationImpactModal({
  scenario,
  orderId,
  projectName,
  onCancel,
  onConfirm
}: CancellationImpactModalProps) {
  const [understood, setUnderstood] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-red-500 to-rose-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Anulowanie projektu</h2>
              <p className="text-red-100 text-sm mt-0.5">Zrozum konsekwencje przed kontynuacją</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Project Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">{projectName}</h3>
            <p className="text-sm text-gray-600">Order ID: <span className="font-mono">#{orderId}</span></p>
          </div>

          {/* Scenario Type */}
          <div className={`rounded-lg p-4 border-2 ${
            scenario.scenarioType === 'BEFORE_START' 
              ? 'bg-blue-50 border-blue-200' 
              : 'bg-orange-50 border-orange-200'
          }`}>
            <div className="flex items-start gap-3">
              <AlertTriangle className={`w-6 h-6 flex-shrink-0 mt-0.5 ${
                scenario.scenarioType === 'BEFORE_START' ? 'text-blue-600' : 'text-orange-600'
              }`} />
              <div>
                <h4 className={`font-semibold mb-1 ${
                  scenario.scenarioType === 'BEFORE_START' ? 'text-blue-900' : 'text-orange-900'
                }`}>
                  {scenario.scenarioType === 'BEFORE_START' 
                    ? '🟢 Anulacja przed rozpoczęciem prac' 
                    : '🟠 Anulacja po rozpoczęciu prac'}
                </h4>
                <p className={`text-sm ${
                  scenario.scenarioType === 'BEFORE_START' ? 'text-blue-700' : 'text-orange-700'
                }`}>
                  {scenario.scenarioType === 'BEFORE_START'
                    ? 'Nie rozpoczęto jeszcze prac nad projektem. Zwrócimy pełną kwotę (po odliczeniu opłaty administracyjnej).'
                    : `Rozpoczęto już prace: ${scenario.completedTasksCount} z ${scenario.totalTasksCount} zadań ukończono. Zwrócimy tylko część za niewykonane zadania.`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Financial Impact */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Rozliczenie finansowe</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Zapłacono łącznie</p>
                <p className="text-2xl font-bold text-gray-900">
                  {scenario.totalPaid.toLocaleString('pl-PL')} PLN
                </p>
              </div>

              <div className={`rounded-lg p-4 ${
                scenario.scenarioType === 'BEFORE_START' ? 'bg-blue-50' : 'bg-orange-50'
              }`}>
                <p className={`text-xs mb-1 ${
                  scenario.scenarioType === 'BEFORE_START' ? 'text-blue-700' : 'text-orange-700'
                }`}>
                  Dostarczona wartość
                </p>
                <p className={`text-2xl font-bold ${
                  scenario.scenarioType === 'BEFORE_START' ? 'text-blue-900' : 'text-orange-900'
                }`}>
                  {(scenario.totalPaid - scenario.refundAmount).toLocaleString('pl-PL')} PLN
                </p>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-xs text-green-700 mb-1">Zwrot</p>
                <p className="text-2xl font-bold text-green-900">
                  {scenario.refundAmount.toLocaleString('pl-PL')} PLN
                </p>
                <p className="text-xs text-green-600 mt-1">{scenario.refundPercentage}%</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                <span>Wykonano</span>
                <span>Zwrot</span>
              </div>
              <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full flex">
                  <div 
                    className="bg-blue-500"
                    style={{ width: `${100 - scenario.refundPercentage}%` }}
                  />
                  <div 
                    className="bg-green-500"
                    style={{ width: `${scenario.refundPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Estimated refund time */}
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <p className="text-sm text-blue-900">
                  Szacowany czas zwrotu: <strong>{scenario.estimatedRefundDays} dni roboczych</strong>
                </p>
              </div>
            </div>
          </div>

          {/* What happens */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Co się stanie z projektem?</h4>
            <div className="space-y-3">
              {/* Cancelled */}
              <div className="flex items-start gap-3 pb-3 border-b border-gray-200">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Status zmieni się na "Cancelled"</p>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Projekt nie będzie już aktywny i nie pojawi się w głównym dashboard.
                  </p>
                </div>
              </div>

              {/* Archive */}
              <div className="flex items-start gap-3 pb-3 border-b border-gray-200">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Archive className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Historia zostanie zachowana</p>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Wszystkie dane, komunikacja i materiały pozostaną dostępne w archiwum.
                  </p>
                  {scenario.keepInHistory.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {scenario.keepInHistory.map((item, index) => (
                        <li key={index} className="text-xs text-gray-600 flex items-start gap-1">
                          <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Refund */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Zwrot zostanie przetworzony automatycznie</p>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Pieniądze wrócą na konto, z którego dokonano płatności.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Consequences */}
          {scenario.consequences.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h4 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Konsekwencje anulacji
              </h4>
              <ul className="space-y-2">
                {scenario.consequences.map((consequence, index) => (
                  <li key={index} className="text-sm text-orange-800 flex items-start gap-2">
                    <span className="text-orange-600 font-bold flex-shrink-0">•</span>
                    <span>{consequence}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Confirmation checkbox */}
          <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={understood}
                onChange={(e) => setUnderstood(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500 flex-shrink-0 mt-0.5"
              />
              <div>
                <p className="font-medium text-gray-900">Rozumiem konsekwencje</p>
                <p className="text-sm text-gray-600 mt-0.5">
                  Potwierdzam, że przeczytałem/am powyższe informacje i rozumiem, 
                  że anulacja projektu jest nieodwracalna. Zgadzam się na przetworzenie zwrotu zgodnie z powyższym rozliczeniem.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-4">
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Wróć do projektu
          </button>
          <button
            onClick={onConfirm}
            disabled={!understood}
            className={`px-8 py-3 rounded-lg font-semibold transition-all ${
              understood
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Anuluj projekt i rozpocznij rozliczenie
          </button>
        </div>
      </div>
    </div>
  );
}
