import { useState } from 'react';
import { Order, ConsultationPackage } from '../../../types/core';
import { CreditCard, Building2, Calendar, Clock, User, ChevronLeft, Loader2 } from 'lucide-react';
import { useCurrency } from '../../../contexts/CurrencyContext';

type PaymentMethod = 'card' | 'transfer' | 'later';

type PaymentProps = {
  order: Order;
  package: ConsultationPackage;
  leaderName: string;
  scheduledStart: string;
  scheduledEnd: string;
  onSuccess: (paymentMethod: string) => void;
  onBack: () => void;
};

export function ConsultationPayment({
  order,
  package: pkg,
  leaderName,
  scheduledStart,
  scheduledEnd,
  onSuccess,
  onBack,
}: PaymentProps) {
  const { formatCurrency } = useCurrency();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = async () => {
    console.log('🔵 Starting payment process...');
    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log('🔵 Payment completed, calling onSuccess with method:', selectedMethod);
      setIsProcessing(false);
      onSuccess(selectedMethod);
      console.log('🔵 onSuccess called successfully');
    } catch (error) {
      console.error('❌ Error in handlePay:', error);
      setIsProcessing(false);
      alert('Wystąpił błąd podczas przetwarzania płatności. Spróbuj ponownie.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Summary card */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Podsumowanie zamówienia</h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Projekt:</span>
            <span className="font-medium text-gray-900">{order.packageName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">Numer zamówienia:</span>
            <span className="font-medium text-gray-900">{order.orderNumber}</span>
          </div>

          <div className="border-t border-purple-200 pt-3 mt-3"></div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700">Konsultacja z:</span>
            <span className="font-bold text-gray-900">{leaderName}</span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700">Data:</span>
            <span className="font-medium text-gray-900">
              {new Date(scheduledStart).toLocaleDateString('pl-PL', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700">Godzina:</span>
            <span className="font-medium text-gray-900">
              {new Date(scheduledStart).toLocaleTimeString('pl-PL', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              {' - '}
              {new Date(scheduledEnd).toLocaleTimeString('pl-PL', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700">Czas trwania:</span>
            <span className="font-medium text-gray-900">{pkg.duration} minut</span>
          </div>

          <div className="border-t border-purple-200 pt-3 mt-3"></div>

          <div className="flex justify-between text-lg">
            <span className="font-bold text-gray-900">Cena brutto:</span>
            <span className="font-bold text-purple-600 text-2xl">
              {formatCurrency(pkg.price)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment methods */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">Metoda płatności</h3>

        <div className="space-y-3">
          {/* Card payment */}
          <button
            onClick={() => setSelectedMethod('card')}
            className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
              selectedMethod === 'card'
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 bg-white hover:border-purple-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedMethod === 'card' ? 'border-purple-600' : 'border-gray-300'
              }`}
            >
              {selectedMethod === 'card' && (
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
              )}
            </div>
            <CreditCard className="w-6 h-6 text-gray-700" />
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-900">Karta płatnicza</p>
              <p className="text-xs text-gray-600">Natychmiastowa płatność online</p>
            </div>
          </button>

          {/* Bank transfer */}
          <button
            onClick={() => setSelectedMethod('transfer')}
            className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
              selectedMethod === 'transfer'
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 bg-white hover:border-purple-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedMethod === 'transfer' ? 'border-purple-600' : 'border-gray-300'
              }`}
            >
              {selectedMethod === 'transfer' && (
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
              )}
            </div>
            <Building2 className="w-6 h-6 text-gray-700" />
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-900">Przelew bankowy</p>
              <p className="text-xs text-gray-600">Wyślemy dane do przelewu na email</p>
            </div>
          </button>

          {/* Pay later */}
          <button
            onClick={() => setSelectedMethod('later')}
            className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
              selectedMethod === 'later'
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 bg-white hover:border-purple-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedMethod === 'later' ? 'border-purple-600' : 'border-gray-300'
              }`}
            >
              {selectedMethod === 'later' && (
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
              )}
            </div>
            <Calendar className="w-6 h-6 text-gray-700" />
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-900">Zapłać później</p>
              <p className="text-xs text-gray-600">Rezerwacja bez płatności (wymaga zatwierdzenia)</p>
            </div>
          </button>
        </div>
      </div>

      {/* Card form (if card selected) */}
      {selectedMethod === 'card' && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <p className="text-sm font-medium text-gray-700 mb-3">Dane karty płatniczej</p>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Numer karty</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Ważność</label>
              <input
                type="text"
                placeholder="MM/RR"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">CVV</label>
              <input
                type="text"
                placeholder="123"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Imię i nazwisko na karcie
            </label>
            <input
              type="text"
              placeholder="Jan Kowalski"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
            />
          </div>

          <p className="text-xs text-gray-600 mt-3">
            🔒 Płatności są zabezpieczone przez szyfrowanie SSL
          </p>
        </div>
      )}

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <strong>Co dalej?</strong>
        </p>
        <p className="text-xs text-blue-800 mt-1">
          Po opłaceniu konsultacji otrzymasz potwierdzenie na email. Producent skontaktuje się z
          Tobą w ciągu 24h roboczych z linkiem do spotkania online (Zoom/Google Meet).
        </p>
      </div>

      {/* Footer buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          onClick={onBack}
          disabled={isProcessing}
          className="px-6 py-2 text-gray-700 hover:text-gray-900 disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Wróć
        </button>
        <button
          onClick={handlePay}
          disabled={isProcessing}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 transition-all font-bold shadow-lg flex items-center gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Przetwarzanie...
            </>
          ) : (
            <>
              Opłać konsultację ({formatCurrency(pkg.price)})
            </>
          )}
        </button>
      </div>
    </div>
  );
}