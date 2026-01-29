import { Package, CheckCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react';

type BaseScopeCardProps = {
  amount: number;
  currency: string;
  isPaid: boolean;
  paymentDueDate: string;
  scopeDescription: string;
  scopeDetailsUrl?: string;
  onPayNow?: () => void;
};

export function BaseScopeCard({
  amount,
  currency,
  isPaid,
  paymentDueDate,
  scopeDescription,
  scopeDetailsUrl,
  onPayNow
}: BaseScopeCardProps) {
  const isOverdue = new Date(paymentDueDate) < new Date();

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">Wynagrodzenie Podstawowe</h3>
            <p className="text-sm text-gray-600 mt-0.5">Pakiet usług produkcyjnych</p>
          </div>
          {isPaid ? (
            <div className="px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-sm font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Opłacone
            </div>
          ) : isOverdue ? (
            <div className="px-3 py-1.5 bg-red-100 text-red-800 rounded-lg text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Po terminie
            </div>
          ) : (
            <div className="px-3 py-1.5 bg-orange-100 text-orange-800 rounded-lg text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Do opłacenia
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Amount */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-1">Kwota</p>
          <p className="text-3xl font-bold text-gray-900">
            {amount.toLocaleString('pl-PL')} {currency}
          </p>
        </div>

        {/* What's included */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Co obejmuje</h4>
          <p className="text-sm text-gray-700">{scopeDescription}</p>
          {scopeDetailsUrl && (
            <a
              href={scopeDetailsUrl}
              className="inline-flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 mt-2 font-medium"
            >
              Zobacz pełny zakres
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Payment due date */}
        {!isPaid && (
          <div className={`rounded-lg p-4 mb-4 ${isOverdue ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'}`}>
            <div className="flex items-start gap-2">
              <Clock className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isOverdue ? 'text-red-600' : 'text-blue-600'}`} />
              <div>
                <p className={`text-sm font-medium ${isOverdue ? 'text-red-900' : 'text-blue-900'}`}>
                  {isOverdue ? 'Termin płatności minął' : 'Termin płatności'}
                </p>
                <p className={`text-sm ${isOverdue ? 'text-red-700' : 'text-blue-700'} mt-0.5`}>
                  {new Date(paymentDueDate).toLocaleDateString('pl-PL', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CTA or Success message */}
        {isPaid ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-900 font-medium">
                Płatność otrzymana — projekt może wystartować
              </p>
            </div>
          </div>
        ) : (
          <>
            <button
              onClick={onPayNow}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl mb-3"
            >
              Opłać Wynagrodzenie Podstawowe
            </button>
            <p className="text-xs text-gray-600 text-center">
              To uruchamia projekt. Bez tego nie przypiszemy zespołu i nie aktywujemy zadań.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
