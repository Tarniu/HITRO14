import { useState } from 'react';
import { Order, ConsultationPackage } from '../../../types/core';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useCurrency } from '../../../contexts/CurrencyContext';

const CONSULTATION_PACKAGES: ConsultationPackage[] = [
  {
    duration: 30,
    price: 300,
    label: '30 minut',
    description: 'Szybkie doprecyzowanie briefu',
    features: [
      'Przegląd obecnego briefu',
      'Identyfikacja braków',
      'Podstawowe rekomendacje',
    ],
  },
  {
    duration: 60,
    price: 500,
    label: '60 minut',
    description: 'Standardowa konsultacja',
    features: [
      'Szczegółowa analiza briefu',
      'Definicja celów i grupy docelowej',
      'Propozycje stylu wizualnego',
      'Plan komunikacji',
    ],
    recommended: true,
  },
  {
    duration: 120,
    price: 900,
    label: '120 minut',
    description: 'Kompleksowy workshop',
    features: [
      'Wszystko z pakietu 60 min',
      'Strategia contentu',
      'Referencje i moodboard',
      'Scenariusz i structure',
      'Plan dystrybucji',
    ],
  },
];

type PackageSelectorProps = {
  order: Order;
  onNext: (selectedPackage: ConsultationPackage, notes: string) => void;
  onBack: () => void;
  isReschedule?: boolean; // NEW: Reschedule mode
  paidDuration?: number; // NEW: Already paid duration
  paidPrice?: number; // NEW: Already paid price
};

export function ConsultationPackageSelector({ 
  order, 
  onNext, 
  onBack,
  isReschedule = false,
  paidDuration,
  paidPrice
}: PackageSelectorProps) {
  const { formatCurrency } = useCurrency();
  const [selectedDuration, setSelectedDuration] = useState<number>(paidDuration || 60);
  const [notes, setNotes] = useState('');

  const selectedPackage = CONSULTATION_PACKAGES.find((p) => p.duration === selectedDuration);

  // Calculate price difference for reschedule
  const priceDifference = isReschedule && paidPrice && selectedPackage 
    ? selectedPackage.price - paidPrice 
    : 0;
  const needsPayment = priceDifference > 0;
  const needsRefund = priceDifference < 0;
  const noPaymentNeeded = priceDifference === 0;

  const handleNext = () => {
    if (!selectedPackage) return;
    onNext(selectedPackage, notes);
  };

  return (
    <div className="p-6 space-y-6">
      {/* RESCHEDULE: Green box - already paid */}
      {isReschedule && paidDuration && paidPrice && (
        <div className="bg-green-50 border-2 border-green-500 rounded-xl p-5">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Konsultacja {paidDuration} min / {formatCurrency(paidPrice)} została już opłacona ✅
              </h3>
              <p className="text-sm text-gray-700">
                Wybierz tylko dogodny termin. Nie pobierzemy od Ciebie ponownie opłaty za ten sam pakiet. 
                Możesz też wybrać inny pakiet - wtedy naliczamy dopłatę lub zwrot różnicy.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Info box */}
      {!isReschedule && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900">
            <strong>Dopracujemy brief wspólnie z producentem</strong>
          </p>
          <p className="text-xs text-blue-800 mt-1">
            Podczas konsultacji wspólnie z producentem doprecyzujecie Project Goal, Target
            Audience, Key Messages i Visual Style.
          </p>
        </div>
      )}

      {/* Packages grid */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">Wybierz długość konsultacji</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CONSULTATION_PACKAGES.map((pkg) => {
            const isPaid = isReschedule && pkg.duration === paidDuration;
            const pkgPriceDiff = isReschedule && paidPrice ? pkg.price - paidPrice : 0;
            
            return (
              <button
                key={pkg.duration}
                onClick={() => setSelectedDuration(pkg.duration)}
                className={`relative p-5 rounded-xl border-2 transition-all text-left ${
                  isPaid
                    ? 'border-green-500 bg-green-50'
                    : selectedDuration === pkg.duration
                    ? 'border-purple-600 bg-purple-50 shadow-lg scale-105'
                    : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
                }`}
              >
                {/* Paid badge */}
                {isPaid && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full shadow-md">
                      Opłacone ✅
                    </span>
                  </div>
                )}
                
                {/* Recommended badge */}
                {pkg.recommended && !isPaid && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 bg-purple-600 text-white text-xs font-bold rounded-full shadow-md">
                      Polecane
                    </span>
                  </div>
                )}

                {/* Duration and price */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className={`w-5 h-5 ${isPaid ? 'text-green-600' : 'text-purple-600'}`} />
                    <span className="font-bold text-gray-900">{pkg.label}</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    {formatCurrency(pkg.price)}
                  </span>
                </div>

                {/* Price difference indicator (reschedule only) */}
                {isReschedule && !isPaid && (
                  <div className={`mb-2 px-2 py-1 rounded text-xs font-semibold ${
                    pkgPriceDiff > 0 
                      ? 'bg-orange-100 text-orange-700' 
                      : pkgPriceDiff < 0
                      ? 'bg-blue-100 text-blue-700'
                      : ''
                  }`}>
                    {pkgPriceDiff > 0 && `+ ${formatCurrency(Math.abs(pkgPriceDiff))} dopłata`}
                    {pkgPriceDiff < 0 && `- ${formatCurrency(Math.abs(pkgPriceDiff))} zwrot`}
                  </div>
                )}

                {/* Description */}
                <p className="text-sm text-gray-600 mb-3">{pkg.description}</p>

                {/* Features */}
                <ul className="space-y-1">
                  {pkg.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-gray-700 flex items-start gap-2"
                    >
                      <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Selected indicator */}
                {selectedDuration === pkg.duration && (
                  <div className="absolute top-3 right-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg ${
                      isPaid ? 'bg-green-500' : 'bg-purple-600'
                    }`}>
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
        
        {/* Price difference alert (for selected package) */}
        {isReschedule && selectedPackage && !noPaymentNeeded && (
          <div className={`mt-4 p-4 rounded-lg border-2 ${
            needsPayment 
              ? 'bg-orange-50 border-orange-300' 
              : 'bg-blue-50 border-blue-300'
          }`}>
            <div className="flex items-start gap-3">
              <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                needsPayment ? 'text-orange-600' : 'text-blue-600'
              }`} />
              <div>
                <h5 className={`font-semibold mb-1 ${
                  needsPayment ? 'text-orange-900' : 'text-blue-900'
                }`}>
                  {needsPayment 
                    ? `Dopłata ${formatCurrency(Math.abs(priceDifference))}` 
                    : `Zwrot ${formatCurrency(Math.abs(priceDifference))}`
                  }
                </h5>
                <p className={`text-sm ${
                  needsPayment ? 'text-orange-800' : 'text-blue-800'
                }`}>
                  {needsPayment 
                    ? `Wybrałeś/aś dłuższą konsultację. Dopłata zostanie pobrana przy wyborze terminu.`
                    : `Wybrałeś/aś krótszą konsultację. Różnica zostanie automatycznie zwrócona na Twoje konto.`
                  }
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Additional notes */}
      <div>
        <label className="block text-sm font-bold text-gray-900 mb-2">
          Dodatkowe uwagi (opcjonalnie)
        </label>
        <p className="text-xs text-gray-600 mb-2">
          Opisz co szczególnie chciałbyś omówić podczas konsultacji
        </p>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Np. Chciałbym doprecyzować grupę docelową i wybrać odpowiedni ton komunikacji..."
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all resize-none"
          rows={3}
        />
      </div>

      {/* Summary */}
      {selectedPackage && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-lg p-4">
          <h4 className="font-bold text-gray-900 mb-3">Podsumowanie</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-700">Projekt:</span>
              <span className="font-medium text-gray-900">{order.packageName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Konsultacja:</span>
              <span className="font-medium text-gray-900">{selectedPackage.label}</span>
            </div>
            
            {/* RESCHEDULE MODE: Show payment status */}
            {isReschedule ? (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-700">Już opłacone:</span>
                  <span className="font-medium text-gray-900">{formatCurrency(paidPrice || 0)}</span>
                </div>
                {noPaymentNeeded ? (
                  <div className="flex justify-between text-lg pt-2 border-t border-purple-200">
                    <span className="font-bold text-green-700">Brak dodatkowych opłat ✅</span>
                  </div>
                ) : needsPayment ? (
                  <div className="flex justify-between text-lg pt-2 border-t border-purple-200">
                    <span className="font-bold text-gray-900">Dopłata:</span>
                    <span className="font-bold text-orange-600">
                      {formatCurrency(Math.abs(priceDifference))}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between text-lg pt-2 border-t border-purple-200">
                    <span className="font-bold text-gray-900">Zwrot:</span>
                    <span className="font-bold text-blue-600">
                      {formatCurrency(Math.abs(priceDifference))}
                    </span>
                  </div>
                )}
              </>
            ) : (
              // NORMAL MODE: Show total to pay
              <div className="flex justify-between text-lg pt-2 border-t border-purple-200">
                <span className="font-bold text-gray-900">Do zapłaty:</span>
                <span className="font-bold text-purple-600">
                  {formatCurrency(selectedPackage.price)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors"
        >
          Anuluj
        </button>
        <button
          onClick={handleNext}
          disabled={!selectedPackage}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold shadow-lg"
        >
          {isReschedule ? (
            noPaymentNeeded ? (
              'Przejdź dalej'
            ) : needsPayment ? (
              `Przejdź dalej (dopłata ${formatCurrency(Math.abs(priceDifference))})`
            ) : (
              `Przejdź dalej (zwrot ${formatCurrency(Math.abs(priceDifference))})`
            )
          ) : (
            `Umów konsultację (${formatCurrency(selectedPackage?.price || 0)})`
          )}
        </button>
      </div>
    </div>
  );
}