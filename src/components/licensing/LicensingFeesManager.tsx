import { useState, useEffect } from 'react';
import { Order, User } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useLicensingFees } from '../../hooks/useLicensingFees';
import { LicensingFeeCard } from './LicensingFeeCard';
import { AddLicensingFeeModal } from './AddLicensingFeeModal';
import { Plus, AlertCircle, CheckCircle, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

type LicensingFeesManagerProps = {
  order: Order;
  currentUser: User;
  onUpdate: (updatedOrder: Order) => void;
};

export const LicensingFeesManager = ({ 
  order, 
  currentUser, 
  onUpdate 
}: LicensingFeesManagerProps) => {
  const { t, locale } = useI18n();
  const { formatPrice } = useCurrency();
  const {
    fees,
    calculations,
    feesByPerformer,
    createLicensingFee,
    proposeToClient,
    clientAccept,
    clientDecline,
    markAsInvoiced,
    markAsPaid,
    checkAutoAcceptance,
    canStartProduction,
  } = useLicensingFees(order);

  const [showAddModal, setShowAddModal] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [paidAmount, setPaidAmount] = useState(0);
  const [showDeclineModal, setShowDeclineModal] = useState<string | null>(null);
  const [declineNote, setDeclineNote] = useState('');

  const isAdmin = currentUser.type === 'admin';
  const isClient = currentUser.type === 'client';

  // Auto-check for auto-acceptance on mount and every minute
  useEffect(() => {
    checkAutoAcceptance();
    const interval = setInterval(checkAutoAcceptance, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkAutoAcceptance]);

  // Update order when fees change
  useEffect(() => {
    if (!order.financials) return;

    const updatedOrder: Order = {
      ...order,
      financials: {
        ...order.financials,
        licensingFees: fees,
        totalLicensingFeesNet: calculations.totalNet,
        totalLicensingFeesVat: calculations.totalVat,
        totalLicensingFeesGross: calculations.totalGross,
        allLicenseFeesPaid: calculations.allPaid,
        pendingLicenseFeesCount: calculations.pendingCount,
      },
    };

    onUpdate(updatedOrder);
  }, [fees, calculations]);

  // Get available performers from project tasks/assignments
  const getAvailablePerformers = () => {
    // Mock performers - in real app, this would come from order tasks/assignments
    // Looking for roles like: actor, voice talent, model, extra, etc.
    const performers = [
      { id: 'perf-1', name: 'Jan Kowalski', role: 'Główny aktor' },
      { id: 'perf-2', name: 'Anna Nowak', role: 'Aktorka drugoplanowa' },
      { id: 'perf-3', name: 'Piotr Wiśniewski', role: 'Lektor' },
      { id: 'perf-4', name: 'Maria Kamińska', role: 'Model' },
      { id: 'perf-5', name: 'Tomasz Lewandowski', role: 'Statysta' },
    ];

    return performers;
  };

  const handleAddFee = (data: any) => {
    createLicensingFee(
      data.performerId,
      data.performerName,
      data.performerRole,
      data.type,
      data.baseAmountNet,
      data.currency,
      data.territory,
      data.duration,
      data.media,
      data.notes,
      data.isAdCampaign,
      currentUser.id
    );
    
    setShowAddModal(false);
    
    toast.success(
      locale === 'pl' 
        ? 'Dodano wynagrodzenie licencyjne' 
        : 'Licensing fee added'
    );
  };

  const handleProposeToClient = (feeId: string) => {
    proposeToClient(feeId);
    toast.success(
      locale === 'pl' 
        ? 'Wysłano propozycję do klienta. Deadline: 2 dni robocze.' 
        : 'Proposal sent to client. Deadline: 2 business days.'
    );
  };

  const handleClientAccept = (feeId: string) => {
    clientAccept(feeId, currentUser.id, undefined);
    toast.success(
      locale === 'pl' 
        ? 'Zaakceptowano wynagrodzenie licencyjne' 
        : 'Licensing fee accepted'
    );
  };

  const handleClientDecline = (feeId: string) => {
    if (!declineNote.trim()) {
      toast.error(
        locale === 'pl' 
          ? 'Podaj powód odrzucenia' 
          : 'Please provide decline reason'
      );
      return;
    }

    clientDecline(feeId, currentUser.id, declineNote);
    setShowDeclineModal(null);
    setDeclineNote('');
    
    toast.success(
      locale === 'pl' 
        ? 'Odrzucono wynagrodzenie licencyjne' 
        : 'Licensing fee declined'
    );
  };

  const handleInvoice = (feeId: string) => {
    if (!invoiceNumber.trim()) {
      toast.error(
        locale === 'pl' 
          ? 'Podaj numer faktury' 
          : 'Please provide invoice number'
      );
      return;
    }

    markAsInvoiced(feeId, invoiceNumber);
    setShowInvoiceModal(null);
    setInvoiceNumber('');
    
    toast.success(
      locale === 'pl' 
        ? 'Wystawiono fakturę' 
        : 'Invoice issued'
    );
  };

  const handleMarkPaid = (feeId: string) => {
    const fee = fees.find(f => f.id === feeId);
    if (!fee || paidAmount <= 0) {
      toast.error(
        locale === 'pl' 
          ? 'Podaj kwotę płatności' 
          : 'Please provide payment amount'
      );
      return;
    }

    markAsPaid(feeId, paidAmount);
    setShowPaymentModal(null);
    setPaidAmount(0);
    
    toast.success(
      locale === 'pl' 
        ? 'Oznaczono jako opłacone' 
        : 'Marked as paid'
    );
  };

  const productionStatus = canStartProduction();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {locale === 'pl' 
              ? '📄 Wynagrodzenie Licencyjne' 
              : '📄 Licensing Fees'
            }
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {locale === 'pl' 
              ? 'Zgodnie z § 7 umowy - wykonawcy (aktorzy, lektorzy, modele, statyści)' 
              : 'Per § 7 of contract - performers (actors, voice talents, models, extras)'
            }
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {locale === 'pl' ? 'Dodaj licencję' : 'Add license'}
          </button>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Liczba licencji' : 'Total licenses'}
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {calculations.totalCount}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Wartość brutto' : 'Gross value'}
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {formatPrice(calculations.totalGross, order.currency || 'PLN')}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Oczekujące' : 'Pending'}
          </div>
          <div className="text-2xl font-bold text-orange-600">
            {calculations.pendingCount}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Status płatności' : 'Payment status'}
          </div>
          <div className={`text-sm font-medium ${calculations.allPaid ? 'text-green-600' : 'text-red-600'}`}>
            {calculations.allPaid 
              ? (locale === 'pl' ? '✓ Wszystko opłacone' : '✓ All paid')
              : (locale === 'pl' ? `⚠ ${calculations.unpaidCount} nieopłacone` : `⚠ ${calculations.unpaidCount} unpaid`)
            }
          </div>
        </div>
      </div>

      {/* Production blocker warning */}
      {!productionStatus.canStart && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-900 mb-2">
                {locale === 'pl' 
                  ? '🚫 Blokada rozpoczęcia produkcji' 
                  : '🚫 Production start blocked'
                }
              </h3>
              <p className="text-red-800 mb-4">
                {productionStatus.reason}
              </p>
              
              {productionStatus.unpaidPerformers && productionStatus.unpaidPerformers.length > 0 && (
                <div className="bg-white border border-red-200 rounded-lg p-4">
                  <div className="text-sm font-medium text-red-900 mb-2">
                    {locale === 'pl' ? 'Wykonawcy wymagający opłaty:' : 'Performers requiring payment:'}
                  </div>
                  <ul className="space-y-2">
                    {productionStatus.unpaidPerformers.map((p: any) => (
                      <li key={p.id} className="flex items-center justify-between text-sm">
                        <span className="text-red-900">
                          <strong>{p.name}</strong> - {p.role}
                        </span>
                        <span className="font-medium text-red-700">
                          {formatPrice(p.amount, p.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {fees.length === 0 && (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {locale === 'pl' 
              ? 'Brak wynagrodzeń licencyjnych' 
              : 'No licensing fees'
            }
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {locale === 'pl' 
              ? 'Jeśli w projekcie występują wykonawcy (aktorzy, lektorzy, modele, statyści), należy dodać wynagrodzenia licencyjne zgodnie z § 7 umowy.' 
              : 'If the project includes performers (actors, voice talents, models, extras), licensing fees must be added per § 7 of the contract.'
            }
          </p>
          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {locale === 'pl' ? 'Dodaj pierwszą licencję' : 'Add first license'}
            </button>
          )}
        </div>
      )}

      {/* Fees list */}
      {fees.length > 0 && (
        <div className="space-y-4">
          {fees.map(fee => (
            <LicensingFeeCard
              key={fee.id}
              fee={fee}
              userRole={isAdmin ? 'ADMIN' : 'CLIENT'}
              onAccept={isClient ? () => handleClientAccept(fee.id) : undefined}
              onDecline={isClient ? () => {
                setShowDeclineModal(fee.id);
                setDeclineNote('');
              } : undefined}
              onInvoice={isAdmin ? () => {
                setShowInvoiceModal(fee.id);
                setInvoiceNumber('');
              } : undefined}
              onMarkPaid={isAdmin ? () => {
                setShowPaymentModal(fee.id);
                setPaidAmount(fee.totalAmountGross);
              } : undefined}
            />
          ))}
        </div>
      )}

      {/* Draft fees - admin can propose */}
      {isAdmin && fees.some(f => f.status === 'DRAFT') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">
            {locale === 'pl' ? 'Szkice do wysłania:' : 'Drafts to send:'}
          </h3>
          <div className="space-y-2">
            {fees.filter(f => f.status === 'DRAFT').map(fee => (
              <div key={fee.id} className="flex items-center justify-between bg-white border border-blue-200 rounded-lg p-3">
                <div>
                  <div className="font-medium text-blue-900">{fee.performerName}</div>
                  <div className="text-sm text-blue-700">{formatPrice(fee.totalAmountGross, fee.currency)}</div>
                </div>
                <button
                  onClick={() => handleProposeToClient(fee.id)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  {locale === 'pl' ? 'Wyślij do klienta' : 'Send to client'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddLicensingFeeModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddFee}
          availablePerformers={getAvailablePerformers()}
        />
      )}

      {/* Invoice modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {locale === 'pl' ? 'Wystaw fakturę' : 'Issue invoice'}
            </h3>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder={locale === 'pl' ? 'Numer faktury (np. FV/2025/12/001)' : 'Invoice number (e.g., INV/2025/12/001)'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowInvoiceModal(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {locale === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                onClick={() => handleInvoice(showInvoiceModal)}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                {locale === 'pl' ? 'Wystaw' : 'Issue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {locale === 'pl' ? 'Potwierdź płatność' : 'Confirm payment'}
            </h3>
            <input
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
              placeholder={locale === 'pl' ? 'Kwota zapłacona' : 'Amount paid'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              step="0.01"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowPaymentModal(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {locale === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                onClick={() => handleMarkPaid(showPaymentModal)}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
              >
                {locale === 'pl' ? 'Potwierdź' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {locale === 'pl' ? 'Odrzuć wynagrodzenie licencyjne' : 'Decline licensing fee'}
            </h3>
            <textarea
              value={declineNote}
              onChange={(e) => setDeclineNote(e.target.value)}
              placeholder={locale === 'pl' ? 'Powód odrzucenia...' : 'Reason for declining...'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              rows={4}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeclineModal(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {locale === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                onClick={() => handleClientDecline(showDeclineModal)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                {locale === 'pl' ? 'Odrzuć' : 'Decline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
