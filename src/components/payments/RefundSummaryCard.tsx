import { DollarSign, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { RefundCalculation } from '../../types/payments';

type RefundSummaryCardProps = {
  refund: RefundCalculation;
  onViewBreakdown: () => void;
};

export function RefundSummaryCard({ refund, onViewBreakdown }: RefundSummaryCardProps) {
  const getStatusConfig = () => {
    switch (refund.refundStatus) {
      case 'PENDING':
        return {
          icon: Clock,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          label: 'Oczekuje',
          message: 'Przygotowujemy zwrot — potrwa to do 5 dni roboczych.'
        };
      case 'PROCESSING':
        return {
          icon: Clock,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          label: 'Przetwarzanie',
          message: 'Zwrot został wysłany do systemu płatności.'
        };
      case 'COMPLETED':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          label: 'Ukończone',
          message: 'Zwrot został zrealizowany. Sprawdź swoje konto.'
        };
      case 'FAILED':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          label: 'Błąd',
          message: 'Problem z przetwarzaniem zwrotu. Skontaktuj się z nami.'
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  const refundPercentage = refund.totalPaid > 0 
    ? Math.round((refund.refundableAmount / refund.totalPaid) * 100)
    : 0;

  return (
    <div className={`bg-white rounded-xl border-2 ${config.borderColor} overflow-hidden`}>
      {/* Header */}
      <div className={`${config.bgColor} border-b ${config.borderColor} px-6 py-4`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${config.bgColor} rounded-lg flex items-center justify-center border-2 ${config.borderColor}`}>
            <StatusIcon className={`w-5 h-5 ${config.color}`} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">Zwrot</h3>
            <p className={`text-sm ${config.color} mt-0.5`}>{config.message}</p>
          </div>
          <div className={`px-3 py-1.5 bg-white ${config.borderColor} border-2 rounded-lg text-sm font-medium ${config.color}`}>
            {config.label}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Summary Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Zapłacono</p>
            <p className="text-lg font-bold text-gray-900">
              {refund.totalPaid.toLocaleString('pl-PL')} PLN
            </p>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-xs text-blue-700 mb-1">Dostarczona wartość</p>
            <p className="text-lg font-bold text-blue-900">
              {refund.deliveredValue.toLocaleString('pl-PL')} PLN
            </p>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-xs text-green-700 mb-1">Do zwrotu</p>
            <p className="text-lg font-bold text-green-900">
              {refund.refundableAmount.toLocaleString('pl-PL')} PLN
            </p>
            <p className="text-xs text-green-600 mt-1">{refundPercentage}% zapłaty</p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
            <span>Dostarczona wartość</span>
            <span>Do zwrotu</span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full flex">
              <div 
                className="bg-blue-500"
                style={{ width: `${((refund.deliveredValue / refund.totalPaid) * 100)}%` }}
              />
              <div 
                className="bg-green-500"
                style={{ width: `${refundPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Estimated date */}
        {refund.estimatedRefundDate && refund.refundStatus !== 'COMPLETED' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-900">
                Szacowana data zwrotu: <strong>{new Date(refund.estimatedRefundDate).toLocaleDateString('pl-PL')}</strong>
              </p>
            </div>
          </div>
        )}

        {/* Refund method */}
        {refund.refundMethod && (
          <div className="text-sm text-gray-600">
            Metoda zwrotu: <span className="font-medium text-gray-900">
              {refund.refundMethod === 'CARD' ? 'Karta płatnicza' : 
               refund.refundMethod === 'TRANSFER' ? 'Przelew bankowy' : 
               'Faktura'}
            </span>
          </div>
        )}

        {/* Refund reference */}
        {refund.refundReference && (
          <div className="text-sm text-gray-600">
            Numer referencyjny: <span className="font-mono font-medium text-gray-900">{refund.refundReference}</span>
          </div>
        )}

        {/* View breakdown button */}
        <button
          onClick={onViewBreakdown}
          className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
        >
          Zobacz szczegółowe rozliczenie
        </button>

        {/* Contact support */}
        {refund.refundStatus === 'FAILED' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900 mb-1">Wystąpił problem</p>
                <p className="text-sm text-red-700 mb-3">
                  Nie udało się przetworzyć zwrotu automatycznie. Nasz zespół został powiadomiony i skontaktuje się z Tobą w ciągu 24h.
                </p>
                <a
                  href="mailto:support@hitro.pl"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                >
                  Skontaktuj się z nami
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
