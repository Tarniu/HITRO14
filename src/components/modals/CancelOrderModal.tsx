import { useState } from 'react';
import { AlertTriangle, XCircle, CheckCircle, DollarSign, Clock, FileText, Calendar } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

type CancelOrderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
  orderData: {
    orderNumber: string;
    projectStatus: 'draft' | 'pending_payment' | 'confirmed' | 'in_progress' | 'paused' | 'delayed' | 'completed' | 'cancelled';
    hasStarted: boolean; // Czy są taski IN_PROGRESS lub COMPLETED
    paidAmount: number;
    completedTasksValue: number;
    totalProjectValue: number;
    potentialRefund: number;
    currency: string;
    completedTasksCount: number;
    totalTasksCount: number;
  };
  viewMode: 'client' | 'admin';
};

export function CancelOrderModal({
  isOpen,
  onClose,
  onConfirm,
  orderData,
  viewMode
}: CancelOrderModalProps) {
  const [adminReason, setAdminReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const {
    orderNumber,
    hasStarted,
    paidAmount,
    completedTasksValue,
    potentialRefund,
    currency,
    completedTasksCount,
    totalTasksCount
  } = orderData;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: currency || 'PLN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    await onConfirm(viewMode === 'admin' ? adminReason : undefined);
    setIsSubmitting(false);
  };

  // WERSJA A: Projekt nie rozpoczęty
  if (!hasStarted) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full bg-white shadow-2xl">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-xl text-gray-900">
                    Na pewno chcesz anulować to zamówienie?
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Zamówienie: <span className="font-medium">{orderNumber}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="mb-2">
                    <strong>Projekt nie został jeszcze rozpoczęty.</strong> Po anulowaniu:
                  </p>
                  <ul className="space-y-1 ml-4">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>zamówienie zostanie przeniesione do statusu <strong>ANULOWANE</strong>,</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>nie będą wykonywane żadne prace produkcyjne,</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>wszystkie ustalone harmonogramy i rezerwacje zostaną zwolnione.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Refund Info */}
            {paidAmount > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-900">
                    <p className="mb-1">
                      <strong>Kwota do zwrotu:</strong>
                    </p>
                    <p className="text-2xl font-bold text-green-700">
                      {formatCurrency(paidAmount)}
                    </p>
                    <p className="text-xs text-green-800 mt-1">
                      Pełna przedpłata zostanie zwrócona, ponieważ nie wykonaliśmy jeszcze żadnych prac.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Admin reason field */}
            {viewMode === 'admin' && (
              <div className="space-y-2">
                <label className="text-sm text-gray-700">
                  Powód anulowania (wewnętrzny / dla klienta):
                </label>
                <textarea
                  value={adminReason}
                  onChange={(e) => setAdminReason(e.target.value)}
                  placeholder="Np. Klient zmienił plany, projekt przełożony na Q2..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                  rows={3}
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-4">
            <Button
              onClick={onClose}
              variant="outline"
              size="lg"
              disabled={isSubmitting}
              className="flex-1"
            >
              Jednak zostaw zamówienie aktywne
            </Button>
            <Button
              onClick={handleConfirm}
              size="lg"
              disabled={isSubmitting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Anuluję...</span>
                </div>
              ) : (
                'Tak, anuluj zamówienie'
              )}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // WERSJA B: Projekt rozpoczęty
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="max-w-3xl w-full bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-red-50">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl text-gray-900">
                  Projekt już jest w trakcie. Na pewno chcesz go anulować?
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Zamówienie: <span className="font-medium">{orderNumber}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Warning explanation */}
          <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-orange-900">
                <p className="mb-2">
                  <strong>Projekt już się rozpoczął i część prac została wykonana.</strong>
                </p>
                <p className="mb-2">
                  Jeśli teraz anulujesz:
                </p>
                <ul className="space-y-1 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-1">•</span>
                    <span>zatrzymamy wynagrodzenie za zadania, które już zostały wykonane,</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-1">•</span>
                    <span>pozostałe niewykonane zadania nie będą realizowane,</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-1">•</span>
                    <span>zwrócimy Ci kwotę przypadającą na niewykonane zadania (o ile była już opłacona).</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Financial breakdown */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
            <h4 className="text-base text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-gray-600" />
              Podsumowanie finansowe
            </h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Zapłaciłeś łącznie:</span>
                <span className="text-base font-medium text-gray-900">
                  {formatCurrency(paidAmount)}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-600">
                    Wartość wykonanych zadań ({completedTasksCount}/{totalTasksCount}):
                  </span>
                </div>
                <span className="text-base font-medium text-gray-900">
                  {formatCurrency(completedTasksValue)}
                </span>
              </div>
              
              <div className="flex items-center justify-between py-3 bg-green-100 rounded-lg px-4 mt-3">
                <span className="font-medium text-green-900">Szacowany zwrot:</span>
                <span className="text-xl font-bold text-green-700">
                  {formatCurrency(potentialRefund)}
                </span>
              </div>
            </div>
          </div>

          {/* Important notice */}
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-900">
                <p className="mb-2">
                  <strong>Ważna informacja:</strong>
                </p>
                <p>
                  Nie odzyskasz kwoty za zadania, które zostały już wykonane – płacisz tylko za realnie wykonaną pracę. 
                  Po anulowaniu projekt przejdzie w status <strong>ANULOWANY</strong>. 
                  Nie będziemy już kontynuować prac ani dostarczać kolejnych wersji materiałów.
                </p>
              </div>
            </div>
          </div>

          {/* Admin reason field */}
          {viewMode === 'admin' && (
            <div className="space-y-2">
              <label className="text-sm text-gray-700">
                Powód anulowania (wewnętrzny / dla klienta):
              </label>
              <textarea
                value={adminReason}
                onChange={(e) => setAdminReason(e.target.value)}
                placeholder="Np. Klient poprosił o anulowanie z powodu..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                rows={3}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex flex-col gap-3">
          <Button
            onClick={handleConfirm}
            size="lg"
            disabled={isSubmitting}
            className="w-full bg-red-600 hover:bg-red-700 text-white h-auto py-4"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Anuluję projekt...</span>
              </div>
            ) : (
              <div className="text-center w-full">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <XCircle className="w-5 h-5" />
                  <span>Tak, rozumiem warunki – anuluj projekt</span>
                </div>
                <p className="text-xs opacity-90">
                  Płacisz tylko za wykonane zadania
                </p>
              </div>
            )}
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            Wracam do projektu
          </Button>
        </div>
      </Card>
    </div>
  );
}
