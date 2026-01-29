import { useState } from 'react';
import { Download, DollarSign, CheckCircle, AlertTriangle } from 'lucide-react';
import { PaymentStatusHeaderCard } from './PaymentStatusHeaderCard';
import { BaseScopeCard } from './BaseScopeCard';
import { ChangeOrderCard } from './ChangeOrderCard';
import { LicensingFeesTable } from './LicensingFeesTable';
import { RefundSummaryCard } from './RefundSummaryCard';
import { TransactionHistoryTable } from './TransactionHistoryTable';
import { PaymentMethodsCard } from './PaymentMethodsCard';
import { InvoiceList } from './InvoiceList';
import { CancellationImpactModal } from './CancellationImpactModal';
import { NextPaymentDueCard } from './Sidebar/NextPaymentDueCard';
import { ProjectGatesCard } from './Sidebar/ProjectGatesCard';
import { HelpChatWidget } from './Sidebar/HelpChatWidget';
import { ClientCostTransparency } from '../pm/ClientCostTransparency';
import {
  PaymentStatus,
  PaymentMethod,
  ChangeOrder,
  LicensingFee,
  RefundCalculation,
  CancellationScenario,
  PaymentTransaction,
  Invoice,
  ProjectGate,
  NextPaymentDue
} from '../../types/payments';

type PaymentsAndCostsTabProps = {
  orderId: string;
  projectName: string;
  userRole: 'client' | 'pm' | 'admin';
};

export function PaymentsAndCostsTab({ orderId, projectName, userRole }: PaymentsAndCostsTabProps) {
  // State
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>();

  // Mock data - Payment Status
  const paymentStatus: PaymentStatus = 'PENDING';
  const orderCreatedAt = '2025-01-15T10:30:00Z';

  // Mock data - Project Gates
  const projectGates: ProjectGate[] = [
    {
      type: 'BASE_PAYMENT',
      label: 'Wynagrodzenie podstawowe',
      description: 'Opłać pakiet usług produkcyjnych',
      isBlocking: true,
      actionRequired: 'Opłać 15,000 PLN do 22.01.2025'
    },
    {
      type: 'OUTCOME_PLAN',
      label: 'Outcome Plan',
      description: 'Zaakceptuj plan projektu',
      isBlocking: true,
      actionRequired: 'Przejdź do zakładki Outcome Plan'
    }
  ];

  // Mock data - Base Scope
  const baseScope = {
    amount: 15000,
    currency: 'PLN',
    isPaid: false,
    paymentDueDate: '2025-01-22T23:59:59Z',
    scopeDescription: 'Film promocyjny 60s, scenariusz, preprodukcja, 1 dzień zdjęciowy, montaż, korekta kolorystyczna, звук.'
  };

  // Mock data - Change Orders
  const changeOrders: ChangeOrder[] = [
    {
      id: 'co-001',
      orderId: orderId,
      title: 'Dodatkowy dzień zdjęciowy',
      description: 'Rozszerzenie planu zdjęciowego o drugi dzień dla dodatkowych ujęć outdoor.',
      reason: 'SCOPE_CHANGE',
      reasonLabel: 'Zmiana zakresu po stronie klienta',
      cost: 5000,
      currency: 'PLN',
      timelineImpact: '+3 dni',
      status: 'PENDING_APPROVAL',
      createdBy: 'pm-001',
      createdByName: 'Anna Kowalska',
      createdAt: '2025-01-18T14:00:00Z',
      approvalDeadline: '2025-01-20T14:00:00Z'
    },
    {
      id: 'co-002',
      orderId: orderId,
      title: 'Rozszerzenie montażu o wersję 30s',
      description: 'Dodatkowa wersja filmu skrócona do 30s dla social media.',
      reason: 'SCOPE_CHANGE',
      reasonLabel: 'Zmiana zakresu po stronie klienta',
      cost: 1500,
      currency: 'PLN',
      timelineImpact: '+1 dzień',
      status: 'ACCEPTED',
      createdBy: 'pm-001',
      createdByName: 'Anna Kowalska',
      createdAt: '2025-01-16T10:00:00Z',
      approvalDeadline: '2025-01-18T10:00:00Z',
      approvedAt: '2025-01-17T16:30:00Z'
    }
  ];

  // Mock data - Licensing Fees
  const licensingFees: LicensingFee[] = [
    {
      id: 'lic-001',
      orderId: orderId,
      performerName: 'Jan Nowak',
      performerRole: 'Główny aktor',
      scope: ['Przekaz wizerunku', 'Nieograniczone użycie', 'Prawo do edycji'],
      media: ['TV', 'Online ads', 'Social media', 'Sponsored content'],
      territory: 'Polska',
      duration: '1 rok',
      cost: 2000,
      currency: 'PLN',
      status: 'PENDING_APPROVAL',
      createdAt: '2025-01-17T12:00:00Z',
      approvalDeadline: '2025-01-19T12:00:00Z',
      notes: 'Standardowa licencja dla kampanii reklamowej. Wymagana przed rozpoczęciem zdjęć.',
      blockingTasks: ['task-003', 'task-004']
    },
    {
      id: 'lic-002',
      orderId: orderId,
      performerName: 'Maria Wiśniewska',
      performerRole: 'Lektor',
      scope: ['Prawo do nagrania głosu', 'Nieograniczone użycie'],
      media: ['TV', 'Online ads', 'Radio'],
      territory: 'Polska',
      duration: '2 lata',
      cost: 1500,
      currency: 'PLN',
      status: 'PAID',
      createdAt: '2025-01-15T09:00:00Z',
      paidAt: '2025-01-16T14:20:00Z'
    }
  ];

  // Mock data - Refund (only if cancelled)
  const refundData: RefundCalculation | null = null;

  // Mock data - Transactions
  const transactions: PaymentTransaction[] = [
    {
      id: 'txn-001',
      orderId: orderId,
      type: 'LICENSING_FEE',
      amount: 1500,
      currency: 'PLN',
      status: 'SUCCEEDED',
      method: 'CARD',
      timestamp: '2025-01-16T14:20:00Z',
      invoiceUrl: '/invoices/inv-002.pdf',
      paymentReference: 'PAY-20250116-001',
      description: 'Licencja - Maria Wiśniewska (Lektor)'
    },
    {
      id: 'txn-002',
      orderId: orderId,
      type: 'BASE_PAYMENT',
      amount: 15000,
      currency: 'PLN',
      status: 'PENDING',
      timestamp: '2025-01-18T10:00:00Z',
      description: 'Wynagrodzenie podstawowe - Film promocyjny 60s',
      relatedEntityId: 'base-001'
    }
  ];

  // Mock data - Invoices
  const invoices: Invoice[] = [
    {
      id: 'inv-002',
      orderId: orderId,
      number: 'INV-2025-002',
      issueDate: '2025-01-16T00:00:00Z',
      dueDate: '2025-01-30T23:59:59Z',
      amount: 1500,
      currency: 'PLN',
      status: 'PAID',
      pdfUrl: '/invoices/inv-002.pdf',
      items: [
        {
          description: 'Licencja wizerunkowo-głosowa - Maria Wiśniewska',
          quantity: 1,
          unitPrice: 1500,
          totalPrice: 1500,
          taxRate: 23
        }
      ]
    }
  ];

  // Mock data - Next Payment Due
  const nextPaymentDue: NextPaymentDue = {
    type: 'BASE',
    amount: 15000,
    dueDate: '2025-01-22T23:59:59Z',
    isOverdue: false,
    description: 'Wynagrodzenie podstawowe',
    ctaLabel: 'Opłać teraz (15,000 PLN)',
    ctaAction: () => console.log('Payment initiated')
  };

  // Mock data - Cancellation Scenario
  const cancellationScenario: CancellationScenario = {
    scenarioType: 'BEFORE_START',
    workStarted: false,
    completedTasksCount: 0,
    totalTasksCount: 24,
    totalPaid: 1500,
    refundAmount: 1350,
    refundPercentage: 90,
    keepInHistory: [
      'Wszystkie wiadomości w czacie',
      'Dokumenty i załączniki',
      'Historia transakcji',
      'Notatki PM'
    ],
    consequences: [
      'Projekt zostanie oznaczony jako "Cancelled" i zniknie z głównego dashboard',
      'Zespół produkcyjny zostanie zwolniony z przydziału',
      'Zarezerwowane terminy zdjęciowe zostaną anulowane',
      'Możesz stracić priorytet w kolejce na przyszłe projekty',
      'Opłata administracyjna (10%) nie podlega zwrotowi'
    ],
    estimatedRefundDays: 5
  };

  // Handlers
  const handlePayNow = () => {
    console.log('Open payment flow');
  };

  const handleAcceptChangeOrder = (id: string) => {
    console.log('Accept change order:', id);
  };

  const handleRejectChangeOrder = (id: string, reason: string) => {
    console.log('Reject change order:', id, reason);
  };

  const handleRequestMoreTime = (id: string) => {
    console.log('Request more time for:', id);
  };

  const handleAskPM = (id: string) => {
    console.log('Ask PM about:', id);
  };

  const handlePayChangeOrder = (id: string) => {
    console.log('Pay change order:', id);
  };

  const handleAcceptLicense = (id: string) => {
    console.log('Accept license:', id);
  };

  const handleRejectLicense = (id: string, reason: string) => {
    console.log('Reject license:', id, reason);
  };

  const handlePayLicense = (id: string) => {
    console.log('Pay license:', id);
  };

  const handleExportPDF = () => {
    console.log('Export PDF statement');
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    console.log('Download invoice:', invoiceId);
  };

  const handleSendInvoiceEmail = (invoiceId: string, email: string) => {
    console.log('Send invoice to:', email);
  };

  const handleCancelOrder = () => {
    console.log('Order cancelled - process refund');
    setShowCancellationModal(false);
  };

  const handleOpenChat = () => {
    console.log('Open chat with PM');
  };

  // Get billing status badge
  const getBillingStatusBadge = () => {
    switch (paymentStatus) {
      case 'PAID':
        return { label: 'PAID', color: 'bg-green-100 text-green-800' };
      case 'PENDING':
        return { label: 'ACTION NEEDED', color: 'bg-orange-100 text-orange-800' };
      case 'OVERDUE':
        return { label: 'OVERDUE', color: 'bg-red-100 text-red-800' };
      case 'REFUND_PENDING':
        return { label: 'REFUND PENDING', color: 'bg-blue-100 text-blue-800' };
      default:
        return { label: 'UNKNOWN', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const billingBadge = getBillingStatusBadge();

  // Get primary CTA
  const getPrimaryCTA = () => {
    if (paymentStatus === 'PENDING' || paymentStatus === 'OVERDUE') {
      return {
        label: 'Opłać teraz',
        action: handlePayNow,
        variant: 'primary'
      };
    }
    if (changeOrders.some(co => co.status === 'PENDING_APPROVAL') || 
        licensingFees.some(lf => lf.status === 'PENDING_APPROVAL')) {
      return {
        label: 'Podejmij decyzję',
        action: () => console.log('Scroll to approvals'),
        variant: 'warning'
      };
    }
    return {
      label: 'Pobierz zestawienie',
      action: handleExportPDF,
      variant: 'secondary'
    };
  };

  const primaryCTA = getPrimaryCTA();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-40 bg-white border-b-2 border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Project info */}
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{projectName}</h1>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-sm text-gray-600">Order #{orderId}</p>
                <span className={`px-2 py-1 ${billingBadge.color} rounded text-xs font-medium`}>
                  {billingBadge.label}
                </span>
              </div>
            </div>

            {/* Primary CTA */}
            <button
              onClick={primaryCTA.action}
              className={`px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center gap-2 ${
                primaryCTA.variant === 'primary'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
                  : primaryCTA.variant === 'warning'
                  ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-700 hover:to-amber-700'
                  : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {primaryCTA.variant === 'primary' && <DollarSign className="w-5 h-5" />}
              {primaryCTA.variant === 'warning' && <AlertTriangle className="w-5 h-5" />}
              {primaryCTA.variant === 'secondary' && <Download className="w-5 h-5" />}
              {primaryCTA.label}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* A) Payment Status Summary */}
            <section id="payment-status">
              <PaymentStatusHeaderCard
                orderId={orderId}
                orderCreatedAt={orderCreatedAt}
                paymentStatus={paymentStatus}
                gates={projectGates}
                timezone="Europe/Warsaw"
              />
            </section>

            {/* B) Invoice & Methods */}
            <section id="payment-methods">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Metody płatności & Faktury</h2>
              <div className="space-y-4">
                <PaymentMethodsCard
                  selectedMethod={selectedPaymentMethod}
                  onSelectMethod={setSelectedPaymentMethod}
                  requiresVerification={false}
                />
                <InvoiceList
                  invoices={invoices}
                  onDownload={handleDownloadInvoice}
                  onSendEmail={handleSendInvoiceEmail}
                />
              </div>
            </section>

            {/* C) Base Scope */}
            <section id="base-scope">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Wynagrodzenie Podstawowe</h2>
              <div className="space-y-4">
                <BaseScopeCard
                  amount={baseScope.amount}
                  currency={baseScope.currency}
                  isPaid={baseScope.isPaid}
                  paymentDueDate={baseScope.paymentDueDate}
                  scopeDescription={baseScope.scopeDescription}
                  onPayNow={handlePayNow}
                />
                
                {/* Cost Transparency - Show surcharge breakdown */}
                <ClientCostTransparency
                  basePrice={baseScope.amount}
                  currency={baseScope.currency}
                  language="pl"
                />
              </div>
            </section>

            {/* D) Change Orders */}
            <section id="change-orders">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Orders — Zmiany & Dopłaty</h2>
              {changeOrders.length === 0 ? (
                <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
                  <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Brak change orders</p>
                  <p className="text-sm text-gray-400 mt-1">Projekt idzie zgodnie z planem</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {changeOrders.map(co => (
                    <ChangeOrderCard
                      key={co.id}
                      changeOrder={co}
                      onAccept={handleAcceptChangeOrder}
                      onReject={handleRejectChangeOrder}
                      onRequestMoreTime={handleRequestMoreTime}
                      onAskPM={handleAskPM}
                      onPay={handlePayChangeOrder}
                      userRole={userRole}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* E) Licensing Fees */}
            <section id="licensing">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Licencje</h2>
              <LicensingFeesTable
                fees={licensingFees}
                onAccept={handleAcceptLicense}
                onReject={handleRejectLicense}
                onPay={handlePayLicense}
                onAskPM={handleAskPM}
                userRole={userRole}
              />
            </section>

            {/* F) Refunds (only if applicable) */}
            {refundData && (
              <section id="refunds">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Zwroty & Rozliczenia</h2>
                <RefundSummaryCard
                  refund={refundData}
                  onViewBreakdown={() => console.log('View breakdown')}
                />
              </section>
            )}

            {/* Transaction History */}
            <section id="transaction-history">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Historia transakcji</h2>
              <TransactionHistoryTable
                transactions={transactions}
                onExportPDF={handleExportPDF}
              />
            </section>

            {/* Cancel Order */}
            {userRole === 'client' && (
              <section id="cancel-order" className="pt-8 border-t-2 border-gray-200">
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-red-900 mb-2">Anulowanie projektu</h3>
                      <p className="text-sm text-red-700 mb-4">
                        Jeśli musisz anulować projekt, pokażemy Ci dokładne rozliczenie przed potwierdzeniem. 
                        Zwrócimy środki za niewykonane zadania.
                      </p>
                      <button
                        onClick={() => setShowCancellationModal(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                      >
                        Zobacz konsekwencje anulacji
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Next Payment Due */}
            <NextPaymentDueCard payment={nextPaymentDue} />

            {/* Project Gates */}
            <ProjectGatesCard gates={projectGates} />

            {/* Help & Chat */}
            <HelpChatWidget onOpenChat={handleOpenChat} />
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancellationModal && (
        <CancellationImpactModal
          scenario={cancellationScenario}
          orderId={orderId}
          projectName={projectName}
          onCancel={() => setShowCancellationModal(false)}
          onConfirm={handleCancelOrder}
        />
      )}
    </div>
  );
}