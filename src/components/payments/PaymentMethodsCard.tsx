import { CreditCard, Building2, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { PaymentMethod } from '../../types/payments';

type PaymentMethodsCardProps = {
  selectedMethod?: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  requiresVerification?: boolean;
};

export function PaymentMethodsCard({
  selectedMethod,
  onSelectMethod,
  requiresVerification = false
}: PaymentMethodsCardProps) {
  
  const methods = [
    {
      id: 'CARD' as PaymentMethod,
      name: 'Karta płatnicza',
      description: 'Visa, Mastercard, American Express',
      icon: CreditCard,
      processing: 'Natychmiastowe',
      available: true,
      recommended: true
    },
    {
      id: 'TRANSFER' as PaymentMethod,
      name: 'Przelew bankowy',
      description: 'Tradycyjny przelew na konto',
      icon: Building2,
      processing: '1-2 dni robocze',
      available: true,
      recommended: false
    },
    {
      id: 'INVOICE_14_DAYS' as PaymentMethod,
      name: 'Faktura 14 dni',
      description: 'Odroczona płatność dla firm',
      icon: FileText,
      processing: 'Termin: 14 dni',
      available: !requiresVerification,
      recommended: false,
      requiresVerification: true
    }
  ];

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200 px-6 py-4">
        <h3 className="font-semibold text-gray-900">Metody płatności</h3>
        <p className="text-sm text-gray-600 mt-1">Wybierz preferowaną metodę rozliczenia</p>
      </div>

      {/* Methods */}
      <div className="p-6 space-y-3">
        {methods.map((method) => (
          <button
            key={method.id}
            onClick={() => method.available && onSelectMethod(method.id)}
            disabled={!method.available}
            className={`w-full border-2 rounded-xl p-4 transition-all ${
              selectedMethod === method.id
                ? 'border-purple-500 bg-purple-50'
                : method.available
                ? 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
                : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
            }`}
          >
            <div className="flex items-start gap-4">
              {/* Icon */}
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                selectedMethod === method.id
                  ? 'bg-purple-600'
                  : 'bg-gray-100'
              }`}>
                <method.icon className={`w-6 h-6 ${
                  selectedMethod === method.id ? 'text-white' : 'text-gray-600'
                }`} />
              </div>

              {/* Content */}
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-gray-900">{method.name}</h4>
                  {method.recommended && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium">
                      Polecane
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{method.description}</p>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-gray-500">
                    ⚡ {method.processing}
                  </span>
                  {method.requiresVerification && !method.available && (
                    <span className="text-orange-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Wymaga weryfikacji firmy
                    </span>
                  )}
                </div>
              </div>

              {/* Checkmark */}
              {selectedMethod === method.id && method.available && (
                <div className="flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-purple-600" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Info footer */}
      <div className="bg-blue-50 border-t border-blue-200 px-6 py-4">
        <p className="text-sm text-blue-900">
          💳 Wszystkie płatności są zabezpieczone i przetwarzane przez certyfikowany system płatności (PCI DSS Level 1).
        </p>
      </div>
    </div>
  );
}
