import { Order } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { AlertTriangle, XCircle, Shield, CheckCircle } from 'lucide-react';

type DeliveryBlockModalProps = {
  order: Order;
  onConfirm: () => void;
  onCancel: () => void;
};

export const DeliveryBlockModal = ({ order, onConfirm, onCancel }: DeliveryBlockModalProps) => {
  const { locale } = useI18n();

  const fees = order.financials?.licensingFees || [];
  const unpaidFees = fees.filter(f => f.status !== 'PAID' && f.status !== 'CLIENT_DECLINED');
  const status = order.licensingStatus || 'NOT_REQUIRED';

  const canDeliver = status === 'ACTIVE_LICENSES' && order.canDeliverToClient;

  if (canDeliver) {
    // No block - all licenses are active
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 px-6 py-6 text-white">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-8 h-8 flex-shrink-0" />
            <div className="flex-1">
              <h2 className="text-xl font-bold mb-2">
                {locale === 'pl' 
                  ? '⚠️ Nie można oznaczyć projektu jako dostarczony' 
                  : '⚠️ Cannot mark project as delivered'
                }
              </h2>
              <p className="text-sm opacity-90">
                {locale === 'pl' 
                  ? 'Wynagrodzenia licencyjne nie są w pełni opłacone' 
                  : 'Licensing fees are not fully paid'
                }
              </p>
            </div>
            <button
              onClick={onCancel}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Main warning */}
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Shield className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-bold text-red-900 mb-2">
                  {locale === 'pl' 
                    ? 'Ostrzeżenie prawne' 
                    : 'Legal warning'
                  }
                </h3>
                <p className="text-sm text-red-800">
                  {locale === 'pl' 
                    ? 'Ten projekt nie ma w pełni opłaconych / aktywnych licencji wykonawców. Odbiorca nie będzie mógł legalnie eksploatować tego materiału (emitować, publikować, prowadzić kampanii).'
                    : 'This project does not have fully paid / active performer licenses. The recipient will not be able to legally exploit this material (broadcast, publish, run campaigns).'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Unpaid fees list */}
          {unpaidFees.length > 0 && (
            <div>
              <h3 className="font-bold text-gray-900 mb-3">
                {locale === 'pl' 
                  ? 'Nieopłacone wynagrodzenia licencyjne:' 
                  : 'Unpaid licensing fees:'
                }
              </h3>
              <div className="space-y-2">
                {unpaidFees.map(fee => (
                  <div key={fee.id} className="bg-gray-50 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{fee.performerName}</div>
                      <div className="text-sm text-gray-600">{fee.performerRole}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {fee.totalAmountGross} {fee.currency}
                      </div>
                      <div className="text-xs text-gray-500">
                        {fee.status === 'PROPOSED_TO_CLIENT' && (locale === 'pl' ? 'Do akceptacji' : 'To accept')}
                        {fee.status === 'CLIENT_ACCEPTED' && (locale === 'pl' ? 'Do zapłaty' : 'To pay')}
                        {fee.status === 'AUTO_ACCEPTED' && (locale === 'pl' ? 'Do zapłaty' : 'To pay')}
                        {fee.status === 'INVOICED' && (locale === 'pl' ? 'Zafakturowane' : 'Invoiced')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status explanation */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="font-bold text-blue-900 mb-2">
              {locale === 'pl' ? 'Status licencji:' : 'License status:'}
            </h4>
            <div className="text-sm text-blue-800">
              {status === 'PENDING_PROPOSAL' && (
                <p>{locale === 'pl' 
                  ? 'Licencje są w trakcie przygotowania przez admina.' 
                  : 'Licenses are being prepared by admin.'
                }</p>
              )}
              {status === 'PENDING_CLIENT_DECISION' && (
                <p>{locale === 'pl' 
                  ? 'Czekamy na akceptację licencji przez klienta.' 
                  : 'Waiting for client to accept licenses.'
                }</p>
              )}
              {status === 'PENDING_PAYMENT' && (
                <p>{locale === 'pl' 
                  ? 'Licencje zostały zaakceptowane, ale nie opłacone.' 
                  : 'Licenses have been accepted but not paid.'
                }</p>
              )}
              {status === 'PARTIAL' && (
                <p>{locale === 'pl' 
                  ? 'Część wykonawców ma opłacone licencje, część nie.' 
                  : 'Some performers have paid licenses, some do not.'
                }</p>
              )}
              {status === 'EXPIRED' && (
                <p>{locale === 'pl' 
                  ? 'Licencje wygasły i wymagają odnowienia.' 
                  : 'Licenses have expired and require renewal.'
                }</p>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <div className="font-bold text-gray-900">
              {locale === 'pl' ? 'Co możesz zrobić:' : 'What you can do:'}
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex gap-2">
                <span className="text-green-600 font-bold">1.</span>
                <span className="text-gray-700">
                  {locale === 'pl' 
                    ? 'Poczekaj aż klient opłaci wszystkie wynagrodzenia licencyjne' 
                    : 'Wait for client to pay all licensing fees'
                  }
                </span>
              </div>
              <div className="flex gap-2">
                <span className="text-green-600 font-bold">2.</span>
                <span className="text-gray-700">
                  {locale === 'pl' 
                    ? 'Skontaktuj się z klientem i przypomnij o konieczności opłacenia licencji' 
                    : 'Contact client and remind about need to pay licenses'
                  }
                </span>
              </div>
              <div className="flex gap-2">
                <span className="text-orange-600 font-bold">3.</span>
                <span className="text-gray-700">
                  {locale === 'pl' 
                    ? 'Oznacz jako dostarczony MIMO braku licencji (świadome ryzyko prawne)' 
                    : 'Mark as delivered DESPITE missing licenses (conscious legal risk)'
                  }
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center gap-4 rounded-b-xl border-t">
          <button
            onClick={onCancel}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            {locale === 'pl' ? 'Anuluj' : 'Cancel'}
          </button>
          
          <button
            onClick={() => {
              if (confirm(
                locale === 'pl'
                  ? 'Czy na pewno chcesz oznaczyć projekt jako dostarczony pomimo braku opłaconych licencji? To działanie zostanie zarejestrowane w logach projektu.'
                  : 'Are you sure you want to mark project as delivered despite missing paid licenses? This action will be logged in project events.'
              )) {
                onConfirm();
              }
            }}
            className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium flex items-center gap-2"
          >
            <AlertTriangle className="w-5 h-5" />
            {locale === 'pl' 
              ? 'Oznacz jako dostarczony (override)' 
              : 'Mark as delivered (override)'
            }
          </button>
        </div>
      </div>
    </div>
  );
};
