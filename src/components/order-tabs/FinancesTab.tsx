import { Order } from '../../types/core';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  DollarSign, 
  CreditCard, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Download,
  ExternalLink,
  XCircle,
  TrendingUp,
  Users,
  Shield,
  ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useState } from 'react';
import { toast } from 'sonner';
import { PaymentModal } from '../modals/PaymentModal';
import { useOrders } from '../../contexts/OrderContext';

type FinancesTabProps = {
  order: Order;
  onNavigateToFinances?: () => void;
};

type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'REFUNDED';
type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'REFUNDED';

type Invoice = {
  id: string;
  number: string;
  date: string;
  type: 'BASE_COMPENSATION' | 'ADDITIONAL_COSTS' | 'LICENSING_FEES' | 'REFUND' | 'BRIEF_CONSULTATION';
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  relatedTo?: string; // Description of what this invoice is for
};

type AdditionalCost = {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'PROPOSAL' | 'ACCEPTED' | 'REJECTED' | 'INVOICED';
  relatedTask?: string;
  proposedBy: string;
};

type LicensingFee = {
  id: string;
  performer: string;
  type: 'IMAGE_RIGHTS' | 'VOICE' | 'PERFORMANCE' | 'MUSIC';
  scope: string; // e.g., "2 lata, EU, Social + YouTube"
  amount: number;
  status: 'PROPOSAL' | 'ACCEPTED' | 'PAID';
};

type Refund = {
  id: string;
  date: string;
  type: 'PARTIAL_REFUND' | 'UNUSED_COSTS' | 'CANCELLATION';
  amount: number;
  status: 'PENDING' | 'PAID';
  method: string;
};

export function FinancesTab({ order, onNavigateToFinances }: FinancesTabProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Format price using the currency from the order
  const formatOrderPrice = (amount: number): string => {
    const orderCurrency = order.currency || 'PLN';
    try {
      return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: orderCurrency,
        currencyDisplay: 'symbol',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }).format(Math.round(amount));
    } catch (error) {
      console.error('Error formatting currency:', error);
      return `${orderCurrency} ${Math.round(amount)}`;
    }
  };

  // Calculate financial summary
  // FALLBACK: Use order.totalPrice if financials.baseCompensation doesn't exist
  const baseCompensation = order.financials?.baseCompensation?.amount || order.totalPrice || 0;
  
  // Check payment status - prioritize order.paymentStatus, fallback to financials
  const baseCompensationPaid = order.paymentStatus === 'PAID' || order.financials?.baseCompensation?.paid || false;
  
  const additionalCosts = (order.financials?.additionalFees || [])
    .filter(f => ['APPROVED', 'PAID'].includes(f.status))
    .reduce((sum, f) => sum + f.amount, 0);
  
  const licensingFees = order.licensingFees?.reduce((sum, f) => sum + f.totalCost, 0) || 0;
  
  const totalProjectValue = baseCompensation + additionalCosts + licensingFees;
  const totalPaid = (baseCompensationPaid ? baseCompensation : 0) + 
                    (order.financials?.additionalFees || []).filter(f => f.status === 'PAID').reduce((sum, f) => sum + f.amount, 0);
  const totalRemaining = totalProjectValue - totalPaid;
  
  // Mock invoices (in production: fetch from database)
  const mockInvoices: Invoice[] = [
    {
      id: 'inv1',
      number: 'FV/2025/001',
      date: order.createdAt,
      type: 'BASE_COMPENSATION',
      amount: baseCompensation,
      status: baseCompensationPaid ? 'PAID' : 'PENDING',
      dueDate: new Date(new Date(order.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      relatedTo: `Wynagrodzenie podstawowe - ${order.packageName}`
    }
  ];

  // Add brief consultation to invoices if it exists
  if (order.consultation) {
    const consultation = order.consultation;
    let consultationStatus: InvoiceStatus = 'PENDING';
    
    // Determine consultation invoice status
    if (consultation.status === 'CANCELLED') {
      consultationStatus = consultation.paymentStatus === 'PAID' ? 'REFUNDED' : 'CANCELLED';
    } else if (consultation.paymentStatus === 'PAID') {
      consultationStatus = 'PAID';
    } else if (consultation.paymentStatus === 'REFUNDED') {
      consultationStatus = 'REFUNDED';
    }
    
    mockInvoices.push({
      id: `consultation-${consultation.id}`,
      number: `FV/2025/CONS-${consultation.id.slice(-3)}`,
      date: consultation.createdAt,
      type: 'BRIEF_CONSULTATION',
      amount: consultation.price,
      status: consultationStatus,
      dueDate: consultation.scheduledStart || new Date(new Date(consultation.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      relatedTo: `Konsultacja brief (${consultation.duration} min)${consultation.status === 'CANCELLED' ? ' - ANULOWANA' : ''}`
    });
  }

  // Mock additional costs (in production: map from order.financials.additionalFees)
  const mockAdditionalCosts: AdditionalCost[] = (order.financials?.additionalFees || []).map(fee => ({
    id: fee.id,
    date: fee.createdAt,
    description: fee.description || fee.name,
    amount: fee.amount,
    status: fee.status === 'PENDING_APPROVAL' ? 'PROPOSAL' : 
            fee.status === 'APPROVED' ? 'ACCEPTED' : 
            fee.status === 'PAID' ? 'INVOICED' : 'REJECTED',
    relatedTask: fee.name,
    proposedBy: 'Opiekun produkcji'
  }));

  // Mock licensing fees
  const mockLicensingFees: LicensingFee[] = order.licensingFees?.map(license => ({
    id: license.id,
    performer: license.talentName,
    type: license.type === 'TALENT_IMAGE_RIGHTS' ? 'IMAGE_RIGHTS' : 
          license.type === 'TALENT_VOICE' ? 'VOICE' : 'PERFORMANCE',
    scope: `${license.duration} miesiące, ${license.territories.join(', ')}, ${license.channels.join(' + ')}`,
    amount: license.totalCost,
    status: license.clientApproval === 'APPROVED' && license.paymentStatus === 'PAID' ? 'PAID' :
            license.clientApproval === 'APPROVED' ? 'ACCEPTED' : 'PROPOSAL'
  })) || [];

  // Mock refunds
  const mockRefunds: Refund[] = [];

  // Payment status badge
  const getPaymentStatusBadge = (): { text: string; className: string } => {
    if (totalPaid === 0) {
      return { text: 'DO OPŁACENIA', className: 'bg-red-100 text-red-800' };
    } else if (totalPaid < totalProjectValue) {
      return { text: 'CZĘŚCIOWO OPŁACONE', className: 'bg-yellow-100 text-yellow-800' };
    } else if (totalPaid === totalProjectValue) {
      return { text: 'OPŁACONE', className: 'bg-green-100 text-green-800' };
    } else {
      return { text: 'W TRAKCIE ROZLICZENIA', className: 'bg-blue-100 text-blue-800' };
    }
  };

  const paymentStatus = getPaymentStatusBadge();

  const handlePayInvoice = (invoice: Invoice) => {
    setShowPaymentModal(true);
  };

  const handlePayBaseCompensation = () => {
    setShowPaymentModal(true);
  };

  const handleAcceptCost = (cost: AdditionalCost) => {
    toast.success('Koszt zaakceptowany', {
      description: `${cost.description} został zaakceptowany i zostanie dołączony do rozliczenia.`
    });
    // In production: update cost status in database
  };

  const handleRejectCost = (cost: AdditionalCost) => {
    toast.info('Koszt odrzucony', {
      description: `${cost.description} został odrzucony. Możesz omówić szczegóły z opiekunem produkcji w czacie.`
    });
    // In production: update cost status in database
  };

  const handleAcceptLicense = (license: LicensingFee) => {
    toast.success('Wynagrodzenie licencyjne zaakceptowane', {
      description: `Wynagrodzenie dla ${license.performer} zostało zaakceptowane.`
    });
    // In production: update license status in database
  };

  const handleDiscussLicense = (license: LicensingFee) => {
    toast.info('Otwórz czat', {
      description: 'Za chwilę zostaniesz przeniesiony do czatu z opiekunem produkcji.'
    });
    // In production: navigate to chat and mention production manager
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold">Finanse projektu</h3>
        <p className="text-gray-600">Pełny przegląd płatności, kosztów i rozliczeń</p>
      </div>

      {/* 1. PODSUMOWANIE FINANSOWE */}
      <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">Podsumowanie finansowe</h4>
            <p className="text-sm text-gray-600">Stan rozliczeń projektu</p>
          </div>
          <Badge className={`${paymentStatus.className} text-lg px-4 py-2`}>
            {paymentStatus.text}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-gray-600">Cena bazowa pakietu</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatOrderPrice(baseCompensation)}</p>
            <Badge className={baseCompensationPaid ? 'bg-green-100 text-green-800 mt-2' : 'bg-red-100 text-red-800 mt-2'}>
              {baseCompensationPaid ? 'OPŁACONE' : 'DO ZAPŁATY'}
            </Badge>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <p className="text-sm text-gray-600">Koszty dodatkowe</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatOrderPrice(additionalCosts)}</p>
            <p className="text-xs text-gray-500 mt-2">{mockAdditionalCosts.filter(c => c.status === 'PROPOSAL').length} oczekuje na decyzję</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-purple-600" />
              <p className="text-sm text-gray-600">Wynagrodzenia licencyjne</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatOrderPrice(licensingFees)}</p>
            <p className="text-xs text-gray-500 mt-2">{mockLicensingFees.filter(l => l.status === 'PROPOSAL').length} oczekuje na akceptację</p>
          </div>
        </div>

        <div className="border-t border-gray-300 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Łączna wartość projektu</p>
            <p className="text-3xl font-bold text-gray-900">{formatOrderPrice(totalProjectValue)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Łącznie zapłacono</p>
            <p className="text-3xl font-bold text-green-600">{formatOrderPrice(totalPaid)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Pozostało do zapłaty</p>
            <p className="text-3xl font-bold text-red-600">{formatOrderPrice(totalRemaining)}</p>
          </div>
        </div>

        {!baseCompensationPaid && (
          <div className="mt-6 bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-gray-900 mb-2">Aby rozpocząć produkcję, opłać podstawowe wynagrodzenie za projekt.</p>
                <p className="text-sm text-gray-700 mb-3">
                  Bez opłacenia wynagrodzenia podstawowego zespół nie może rozpocząć prac nad Twoim projektem.
                </p>
                <button 
                  onClick={handlePayBaseCompensation}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Opłać projekt teraz
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* 2. RACHUNKI I FAKTURY */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xl font-bold text-gray-900">Rachunki i faktury</h4>
            <p className="text-sm text-gray-600">Wszystkie dokumenty rozliczeniowe</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Data wystawienia</th>
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Numer dokumentu</th>
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Typ</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">Kwota brutto</th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Termin płatności</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {mockInvoices.map(invoice => (
                <tr key={invoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-2 text-sm">
                    {format(new Date(invoice.date), 'dd MMM yyyy', { locale: pl })}
                  </td>
                  <td className="py-3 px-2 text-sm font-mono font-semibold">{invoice.number}</td>
                  <td className="py-3 px-2 text-sm">
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {invoice.type === 'BASE_COMPENSATION' && 'Wynagrodzenie podstawowe'}
                        {invoice.type === 'ADDITIONAL_COSTS' && 'Koszty dodatkowe'}
                        {invoice.type === 'LICENSING_FEES' && 'Wynagrodzenia licencyjne'}
                        {invoice.type === 'REFUND' && 'Korekta / Nota'}
                        {invoice.type === 'BRIEF_CONSULTATION' && 'Konsultacja brief'}
                      </span>
                      <span className="text-xs text-gray-500">{invoice.relatedTo}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-sm text-right font-semibold">
                    {formatOrderPrice(invoice.amount)}
                  </td>
                  <td className="py-3 px-2 text-center">
                    <Badge className={
                      invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      invoice.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      invoice.status === 'OVERDUE' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }>
                      {invoice.status === 'PAID' && 'Opłacone'}
                      {invoice.status === 'PENDING' && 'Do zapłaty'}
                      {invoice.status === 'OVERDUE' && 'Przeterminowane'}
                      {invoice.status === 'DRAFT' && 'Szkic'}
                      {invoice.status === 'CANCELLED' && 'Anulowane'}
                      {invoice.status === 'REFUNDED' && 'Zwrócone'}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-sm">
                    {format(new Date(invoice.dueDate), 'dd MMM yyyy', { locale: pl })}
                  </td>
                  <td className="py-3 px-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Pobierz PDF">
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                      {invoice.status === 'PENDING' && (
                        <button 
                          onClick={() => handlePayInvoice(invoice)}
                          className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm flex items-center gap-1"
                        >
                          <CreditCard className="w-3 h-3" />
                          Opłać
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 3. KOSZTY DODATKOWE I LICENCYJNE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A) Koszty dodatkowe produkcji */}
        <Card className="p-6">
          <h4 className="text-xl font-bold text-gray-900 mb-2">Koszty dodatkowe produkcji</h4>
          <p className="text-sm text-gray-600 mb-4">Powiązane z umową (§6 - Zmiany i koszty dodatkowe)</p>

          {mockAdditionalCosts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <DollarSign className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Brak dodatkowych kosztów w tym projekcie</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mockAdditionalCosts.map(cost => (
                <div key={cost.id} className={`border-2 rounded-lg p-4 ${
                  cost.status === 'PROPOSAL' ? 'border-yellow-300 bg-yellow-50' :
                  cost.status === 'ACCEPTED' ? 'border-green-300 bg-green-50' :
                  cost.status === 'REJECTED' ? 'border-red-300 bg-red-50' :
                  'border-gray-300 bg-gray-50'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{cost.description}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        Zaproponowano: {format(new Date(cost.date), 'dd MMM yyyy', { locale: pl })}
                      </p>
                      {cost.relatedTask && (
                        <p className="text-xs text-gray-500 mt-1">Powiązane: {cost.relatedTask}</p>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-lg font-bold text-gray-900">{formatOrderPrice(cost.amount)}</p>
                      <Badge className={
                        cost.status === 'PROPOSAL' ? 'bg-yellow-100 text-yellow-800 mt-1' :
                        cost.status === 'ACCEPTED' ? 'bg-green-100 text-green-800 mt-1' :
                        cost.status === 'REJECTED' ? 'bg-red-100 text-red-800 mt-1' :
                        'bg-blue-100 text-blue-800 mt-1'
                      }>
                        {cost.status === 'PROPOSAL' && 'Czeka na decyzję'}
                        {cost.status === 'ACCEPTED' && 'Zaakceptowane'}
                        {cost.status === 'REJECTED' && 'Odrzucone'}
                        {cost.status === 'INVOICED' && 'Zafakturowane'}
                      </Badge>
                    </div>
                  </div>

                  {cost.status === 'PROPOSAL' && (
                    <div className="flex gap-2 mt-3">
                      <button 
                        onClick={() => handleAcceptCost(cost)}
                        className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Akceptuję koszt
                      </button>
                      <button 
                        onClick={() => handleRejectCost(cost)}
                        className="flex-1 px-3 py-2 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all text-sm flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Odrzucam
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* B) Wynagrodzenia licencyjne */}
        <Card className="p-6">
          <h4 className="text-xl font-bold text-gray-900 mb-2">Wynagrodzenia licencyjne</h4>
          <p className="text-sm text-gray-600 mb-4">Powiązane z umową (§7 - Licensing Fees)</p>

          {mockLicensingFees.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Brak wynagrodzeń licencyjnych w tym projekcie</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mockLicensingFees.map(license => (
                <div key={license.id} className={`border-2 rounded-lg p-4 ${
                  license.status === 'PROPOSAL' ? 'border-purple-300 bg-purple-50' :
                  license.status === 'ACCEPTED' ? 'border-blue-300 bg-blue-50' :
                  'border-green-300 bg-green-50'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{license.performer}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {license.type === 'IMAGE_RIGHTS' && '🎭 Prawa do wizerunku'}
                        {license.type === 'VOICE' && '🎙️ Prawa do głosu'}
                        {license.type === 'PERFORMANCE' && '🎬 Wykonanie artystyczne'}
                        {license.type === 'MUSIC' && '🎵 Licencja muzyczna'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{license.scope}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-lg font-bold text-gray-900">{formatOrderPrice(license.amount)}</p>
                      <Badge className={
                        license.status === 'PROPOSAL' ? 'bg-purple-100 text-purple-800 mt-1' :
                        license.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800 mt-1' :
                        'bg-green-100 text-green-800 mt-1'
                      }>
                        {license.status === 'PROPOSAL' && 'Oczekuje'}
                        {license.status === 'ACCEPTED' && 'Do opłacenia'}
                        {license.status === 'PAID' && 'Opłacone'}
                      </Badge>
                    </div>
                  </div>

                  {license.status === 'PROPOSAL' && (
                    <div>
                      <p className="text-xs text-gray-700 mb-3 bg-yellow-50 border border-yellow-200 rounded p-2">
                        ⚖️ <strong>Uwaga:</strong> Akceptacja wynagrodzeń licencyjnych jest warunkiem legalnej emisji filmu.
                      </p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleAcceptLicense(license)}
                          className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-sm flex items-center justify-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Akceptuję
                        </button>
                        <button 
                          onClick={() => handleDiscussLicense(license)}
                          className="flex-1 px-3 py-2 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all text-sm flex items-center justify-center gap-1"
                        >
                          <Users className="w-4 h-4" />
                          Chcę omówić
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 4. ZWROTY I KOREKTY */}
      {mockRefunds.length > 0 && (
        <Card className="p-6">
          <h4 className="text-xl font-bold text-gray-900 mb-2">Zwroty i korekty</h4>
          <p className="text-sm text-gray-600 mb-4">Zwroty środków i korekty rozliczeń</p>

          <div className="space-y-3">
            {mockRefunds.map(refund => (
              <div key={refund.id} className="border-2 border-blue-300 bg-blue-50 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {refund.type === 'PARTIAL_REFUND' && 'Zwrot części wynagrodzenia'}
                      {refund.type === 'UNUSED_COSTS' && 'Zwrot niewykorzystanych kosztów'}
                      {refund.type === 'CANCELLATION' && 'Korekta po anulowaniu'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {format(new Date(refund.date), 'dd MMM yyyy', { locale: pl })}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Sposób zwrotu: {refund.method}</p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-lg font-bold text-green-600">+{formatOrderPrice(refund.amount)}</p>
                    <Badge className={refund.status === 'PAID' ? 'bg-green-100 text-green-800 mt-1' : 'bg-yellow-100 text-yellow-800 mt-1'}>
                      {refund.status === 'PAID' ? 'Wypłacone' : 'W przygotowaniu'}
                    </Badge>
                  </div>
                </div>

                {refund.status === 'PENDING' && (
                  <div className="mt-3 bg-blue-100 border border-blue-200 rounded p-3">
                    <p className="text-sm text-gray-700">
                      💰 Masz zaplanowany zwrot środków w wysokości {formatOrderPrice(refund.amount)}. 
                      Środki zostaną zwrócone na rachunek podany w umowie w ciągu 14 dni roboczych.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Info box for closed/cancelled projects */}
      {(order.status === 'completed' || order.status === 'cancelled') && (
        <Card className="p-4 bg-gray-50 border-gray-300">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Projekt {order.status === 'completed' ? 'zakończony' : 'anulowany'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                W tej zakładce możesz przeglądać historię rozliczeń i ewentualne zwroty. 
                Wszystkie dokumenty finansowe pozostają dostępne do pobrania.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        order={order}
        onClose={() => setShowPaymentModal(false)}
        onPaymentComplete={(orderId, paymentMethod) => {
          setShowPaymentModal(false);
          toast.success('Płatność zakończona pomyślnie!', {
            description: 'Twoje zamówienie zostało opłacone.'
          });
        }}
      />
    </div>
  );
}