import { useState } from 'react';
import { DollarSign, AlertTriangle, CheckCircle, Clock, FileText, Plus, X, Send, Lock, Unlock, TrendingDown, Users } from 'lucide-react';
import { Order, ProjectFinancials, AdditionalFee, AdditionalFeeType, AdditionalFeeStatus } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { calculateDowntimeCost, getDelayStatsByResponsibility, calculateDelayDays } from '../../utils/delayTracking';
import { LicensingFeesManager } from '../licensing/LicensingFeesManager';

type FinancialsTabProps = {
  order: Order;
};

export function FinancialsTab({ order }: FinancialsTabProps) {
  const { language, t } = useI18n();
  const { currentUser } = useUser();
  const isAdmin = currentUser?.type === 'admin';
  const isClient = currentUser?.type === 'client';

  const [showAddFeeModal, setShowAddFeeModal] = useState(false);

  const financials = order.financials;

  if (!financials) {
    return (
      <div className="p-6">
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-yellow-900 mb-2">
                {language === 'pl' ? 'Brak danych finansowych' : 'No financial data'}
              </h4>
              <p className="text-sm text-yellow-800">
                {language === 'pl' 
                  ? 'Ten projekt nie ma jeszcze skonfigurowanych danych finansowych zgodnych z umową.'
                  : 'This project does not have financial data configured yet.'}
              </p>
              {isAdmin && (
                <button
                  onClick={() => {
                    toast.info(language === 'pl' ? 'Funkcja w budowie' : 'Feature in development');
                  }}
                  className="mt-3 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
                >
                  {language === 'pl' ? 'Skonfiguruj dane finansowe' : 'Configure financials'}
                </button>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const getStatusBadge = (status: AdditionalFeeStatus) => {
    const badges = {
      DRAFT: { color: 'bg-gray-500', label: language === 'pl' ? 'Szkic' : 'Draft' },
      SENT_TO_CLIENT: { color: 'bg-blue-500', label: language === 'pl' ? 'Wysłano' : 'Sent' },
      ACCEPTED: { color: 'bg-green-500', label: language === 'pl' ? 'Zaakceptowano' : 'Accepted' },
      REJECTED: { color: 'bg-red-500', label: language === 'pl' ? 'Odrzucono' : 'Rejected' },
      AUTO_ACCEPTED: { color: 'bg-green-600', label: language === 'pl' ? 'Auto-zaakceptowano' : 'Auto-accepted' },
    };
    const badge = badges[status];
    return <Badge className={`${badge.color} text-white`}>{badge.label}</Badge>;
  };

  const getFeeTypeLabel = (type: AdditionalFeeType) => {
    const labels: Record<AdditionalFeeType, string> = {
      EXTRA_DAY: language === 'pl' ? 'Dodatkowy dzień zdjęciowy' : 'Extra shoot day',
      SCOPE_CHANGE: language === 'pl' ? 'Zmiana koncepcji' : 'Concept change',
      CLIENT_DELAY: language === 'pl' ? 'Opóźnienie klienta' : 'Client delay',
      SCOPE_EXPANSION: language === 'pl' ? 'Rozszerzenie zakresu' : 'Scope expansion',
      THIRD_PARTY_INCREASE: language === 'pl' ? 'Wzrost kosztów podmiotów trzecich' : 'Third-party cost increase',
      FORCE_MAJEURE: language === 'pl' ? 'Siła wyższa' : 'Force majeure',
      OTHER: language === 'pl' ? 'Inne' : 'Other',
    };
    return labels[type];
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-gray-900 mb-2">
          {language === 'pl' ? 'Finanse projektu' : 'Project Financials'}
        </h2>
        <p className="text-sm text-gray-600">
          {language === 'pl' 
            ? 'Szczegółowe rozliczenie zgodne z umową (Sekcja 6 – Wynagrodzenie)'
            : 'Detailed billing according to contract (Section 6 - Compensation)'}
        </p>
      </div>

      {/* ========================================
          WYNAGRODZENIE PODSTAWOWE (6.1-6.3)
          ======================================== */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl text-gray-900">
                {language === 'pl' ? 'Wynagrodzenie Podstawowe (ryczałt)' : 'Base Fee (Lump Sum)'}
              </h3>
              <p className="text-sm text-blue-700">
                {language === 'pl' ? 'Umowa § 6.1–6.3' : 'Contract § 6.1–6.3'}
              </p>
            </div>
          </div>
          
          {/* Status payment badge */}
          <div>
            {financials.baseFeeStatus === 'PAID' ? (
              <Badge className="bg-green-600 text-white flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                {language === 'pl' ? 'Opłacono' : 'Paid'}
              </Badge>
            ) : financials.baseFeeStatus === 'OVERDUE' ? (
              <Badge className="bg-red-600 text-white flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" />
                {language === 'pl' ? 'Zaległość' : 'Overdue'}
              </Badge>
            ) : (
              <Badge className="bg-orange-500 text-white flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {language === 'pl' ? 'Oczekuje' : 'Pending'}
              </Badge>
            )}
          </div>
        </div>

        {/* Base fee amounts */}
        <div className="bg-white rounded-lg p-4 space-y-2 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'Kwota netto' : 'Net amount'}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.baseFee, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {language === 'pl' ? `VAT (${financials.baseFeeVatRate}%)` : `VAT (${financials.baseFeeVatRate}%)`}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.baseFeeVatAmount, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="border-t pt-2 flex justify-between items-center">
            <span className="text-gray-900">
              {language === 'pl' ? 'Kwota brutto' : 'Gross amount'}
            </span>
            <span className="text-xl text-blue-600">
              {formatCurrency(financials.baseFeeGross, financials.baseFeeCurrency)}
            </span>
          </div>
        </div>

        {/* Scope description */}
        <div className="bg-blue-100 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-900 mb-1">
            <strong>{language === 'pl' ? '📋 Zakres obejmuje:' : '📋 Scope includes:'}</strong>
          </p>
          <p className="text-sm text-blue-800">
            {financials.baseFeeScopeDescription}
          </p>
        </div>

        {/* Payment info */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-700">
              {language === 'pl' ? 'Termin płatności:' : 'Payment due:'}
            </span>
            <span className={`${isOverdue(financials.baseFeeDueDate) && financials.baseFeeStatus !== 'PAID' ? 'text-red-600' : 'text-gray-900'}`}>
              {formatDate(financials.baseFeeDueDate)}
              {isOverdue(financials.baseFeeDueDate) && financials.baseFeeStatus !== 'PAID' && (
                <span className="ml-2 text-red-600">({language === 'pl' ? 'po terminie' : 'overdue'})</span>
              )}
            </span>
          </div>

          {financials.baseFeePaidAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">
                {language === 'pl' ? 'Data opłacenia:' : 'Paid on:'}
              </span>
              <span className="text-green-600">
                {formatDate(financials.baseFeePaidAt)}
              </span>
            </div>
          )}

          {financials.baseFeePaymentMethod && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">
                {language === 'pl' ? 'Metoda płatności:' : 'Payment method:'}
              </span>
              <span className="text-gray-900 capitalize">
                {financials.baseFeePaymentMethod}
              </span>
            </div>
          )}
        </div>

        {/* Stage III lock warning */}
        {!financials.canStartStageIII && (
          <div className="mt-4 bg-orange-100 border-2 border-orange-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-orange-900">
                  <strong>
                    {language === 'pl' 
                      ? '⚠️ Blokada Etapu III (realizacja)' 
                      : '⚠️ Stage III blocked (production)'}
                  </strong>
                </p>
                <p className="text-sm text-orange-800 mt-1">
                  {language === 'pl' 
                    ? 'Zgodnie z umową § 6.2, nie możemy rozpocząć Etapu III (np. zdjęcia, produkcja) dopóki Wynagrodzenie Podstawowe nie zostanie opłacone.'
                    : 'According to contract § 6.2, we cannot start Stage III (e.g., shoot, production) until the Base Fee is paid.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {financials.canStartStageIII && (
          <div className="mt-4 bg-green-100 border-2 border-green-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Unlock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-green-900">
                  <strong>
                    {language === 'pl' 
                      ? '✅ Etap III odblokowany' 
                      : '✅ Stage III unlocked'}
                  </strong>
                </p>
                <p className="text-sm text-green-800 mt-1">
                  {language === 'pl' 
                    ? 'Wynagrodzenie Podstawowe zostało opłacone. Możemy rozpocząć realizację.'
                    : 'Base Fee has been paid. We can start production.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* ========================================
          WYNAGRODZENIE DODATKOWE (6.4-6.6)
          ======================================== */}
      <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl text-gray-900">
                {language === 'pl' ? 'Wynagrodzenie Dodatkowe (kosztorysowe)' : 'Additional Fees (Cost-based)'}
              </h3>
              <p className="text-sm text-orange-700">
                {language === 'pl' ? 'Umowa § 6.4–6.6' : 'Contract § 6.4–6.6'}
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddFeeModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <Plus className="w-4 h-4" />
              {language === 'pl' ? 'Dodaj koszt' : 'Add fee'}
            </button>
          )}
        </div>

        {/* Info box */}
        <div className="bg-orange-100 rounded-lg p-4 mb-4">
          <p className="text-sm text-orange-900">
            <strong>💡 {language === 'pl' ? 'Jak działają koszty dodatkowe?' : 'How do additional fees work?'}</strong>
          </p>
          <p className="text-sm text-orange-800 mt-1">
            {language === 'pl' 
              ? 'Koszty dodatkowe powstają w wyniku rzeczywistych zdarzeń (zmiany zakresu, dodatkowe dni zdjęciowe, opóźnienia klienta, wzrost kosztów podmiotów trzecich, siła wyższa). Każdy koszt jest wysyłany do klienta z 24h terminem akceptacji. Brak odpowiedzi = auto-akceptacja.'
              : 'Additional fees arise from actual events (scope changes, extra shoot days, client delays, third-party cost increases, force majeure). Each fee is sent to client with 24h acceptance deadline. No response = auto-accept.'}
          </p>
        </div>

        {/* Additional fees list */}
        {financials.additionalFees.length === 0 ? (
          <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-gray-500">
              {language === 'pl' 
                ? 'Brak kosztów dodatkowych. Projekt realizowany zgodnie z pierwotnym zakresem.'
                : 'No additional fees. Project proceeding according to original scope.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {financials.additionalFees.map((fee) => (
              <AdditionalFeeCard
                key={fee.id}
                fee={fee}
                isAdmin={isAdmin}
                isClient={isClient}
                language={language}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
                getStatusBadge={getStatusBadge}
                getFeeTypeLabel={getFeeTypeLabel}
              />
            ))}
          </div>
        )}

        {/* Total additional fees */}
        <div className="mt-4 bg-white rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'Suma kosztów dodatkowych (netto)' : 'Total additional fees (net)'}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.totalAdditionalFeesNet, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {language === 'pl' ? `VAT (${financials.baseFeeVatRate}%)` : `VAT (${financials.baseFeeVatRate}%)`}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.totalAdditionalFeesVat, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="border-t pt-2 flex justify-between items-center">
            <span className="text-gray-900">
              {language === 'pl' ? 'Suma kosztów dodatkowych (brutto)' : 'Total additional fees (gross)'}
            </span>
            <span className="text-xl text-red-600">
              {formatCurrency(financials.totalAdditionalFeesGross, financials.baseFeeCurrency)}
            </span>
          </div>
        </div>
      </Card>

      {/* ========================================
          WYNAGRODZENIE LICENCYJNE (§ 7) - WYKONAWCY
          ======================================== */}
      <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-6">
        <div className="mb-4">
          <h3 className="text-xl text-gray-900 mb-2">
            {language === 'pl' ? '📄 Wynagrodzenie Licencyjne' : '📄 Licensing Fees'}
          </h3>
          <p className="text-sm text-purple-700">
            {language === 'pl' 
              ? 'Umowa § 7 - Wykonawcy (aktorzy, lektorzy, modele, statyści)' 
              : 'Contract § 7 - Performers (actors, voice talents, models, extras)'}
          </p>
          <p className="text-sm text-purple-600 mt-2">
            {language === 'pl' 
              ? '⚖️ Wynagrodzenie licencyjne NIE jest elementem Wynagrodzenia Podstawowego. Dotyczy wyłącznie praw wykonawców do wizerunku, głosu i artystycznego wykonania.' 
              : '⚖️ Licensing fees are NOT part of the Base Fee. They exclusively cover performers\' rights to image, voice, and artistic performance.'}
          </p>
        </div>

        <LicensingFeesManager
          order={order}
          currentUser={currentUser!}
          onUpdate={(updatedOrder) => {
            // Update order in parent component
            toast.success(language === 'pl' ? 'Zaktualizowano licencje' : 'Licenses updated');
          }}
        />
      </div>

      {/* ========================================
          SUMA CAŁKOWITA
          ======================================== */}
      <Card className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300">
        <h3 className="text-xl text-gray-900 mb-4">
          {language === 'pl' ? 'Wartość projektu całkowita' : 'Total Project Value'}
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">
              {language === 'pl' ? 'Wynagrodzenie Podstawowe (brutto)' : 'Base Fee (gross)'}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.baseFeeGross, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">
              {language === 'pl' ? 'Wynagrodzenie Dodatkowe (brutto)' : 'Additional Fees (gross)'}
            </span>
            <span className="text-gray-900">
              {formatCurrency(financials.totalAdditionalFeesGross, financials.baseFeeCurrency)}
            </span>
          </div>
          <div className="border-t-2 border-gray-400 pt-3 flex justify-between items-center">
            <span className="text-xl text-gray-900">
              {language === 'pl' ? 'RAZEM do zapłaty' : 'TOTAL to pay'}
            </span>
            <span className="text-3xl text-gray-900">
              {formatCurrency(financials.totalProjectValueGross, financials.baseFeeCurrency)}
            </span>
          </div>
        </div>

        {/* Contract info */}
        {financials.contractNumber && (
          <div className="mt-4 pt-4 border-t text-sm text-gray-600">
            <p>
              {language === 'pl' ? 'Numer umowy:' : 'Contract number:'} <strong>{financials.contractNumber}</strong>
            </p>
            {financials.contractSignedAt && (
              <p>
                {language === 'pl' ? 'Data zawarcia:' : 'Signed on:'} {formatDate(financials.contractSignedAt)}
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Add Fee Modal (placeholder) */}
      {showAddFeeModal && (
        <AddFeeModal
          orderId={order.id}
          onClose={() => setShowAddFeeModal(false)}
          onAdd={(fee) => {
            toast.success(language === 'pl' ? 'Koszt dodatkowy utworzony' : 'Additional fee created');
            setShowAddFeeModal(false);
          }}
          language={language}
          currency={financials.baseFeeCurrency}
        />
      )}
    </div>
  );
}

// Additional Fee Card Component
type AdditionalFeeCardProps = {
  fee: AdditionalFee;
  isAdmin: boolean;
  isClient: boolean;
  language: string;
  formatCurrency: (amount: number, currency: string) => string;
  formatDate: (dateString: string) => string;
  getStatusBadge: (status: AdditionalFeeStatus) => JSX.Element;
  getFeeTypeLabel: (type: AdditionalFeeType) => string;
};

function AdditionalFeeCard({
  fee,
  isAdmin,
  isClient,
  language,
  formatCurrency,
  formatDate,
  getStatusBadge,
  getFeeTypeLabel,
}: AdditionalFeeCardProps) {
  const [expanded, setExpanded] = useState(false);

  const canClientRespond = isClient && fee.status === 'SENT_TO_CLIENT';
  const isAwaitingResponse = fee.status === 'SENT_TO_CLIENT' && fee.clientResponseDeadline;
  const deadlinePassed = isAwaitingResponse && new Date(fee.clientResponseDeadline!) < new Date();

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-gray-900">{fee.title}</h4>
              {getStatusBadge(fee.status)}
            </div>
            <p className="text-sm text-gray-600">
              {getFeeTypeLabel(fee.type)}
              {fee.legalReference && (
                <span className="ml-2 text-blue-600">({fee.legalReference})</span>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl text-gray-900">
              {formatCurrency(fee.amount, fee.currency)}
            </p>
            <p className="text-xs text-gray-500">
              {language === 'pl' ? 'netto' : 'net'}
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-3">
          {fee.description}
        </p>

        {/* Deadline warning */}
        {isAwaitingResponse && (
          <div className={`mb-3 p-3 rounded-lg ${deadlinePassed ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'}`}>
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 ${deadlinePassed ? 'text-red-600' : 'text-blue-600'}`} />
              <p className={`text-sm ${deadlinePassed ? 'text-red-800' : 'text-blue-800'}`}>
                {deadlinePassed ? (
                  language === 'pl' 
                    ? '⚠️ Termin akceptacji minął - koszt zostanie auto-zaakceptowany'
                    : '⚠️ Acceptance deadline passed - fee will be auto-accepted'
                ) : (
                  <>
                    {language === 'pl' ? 'Termin odpowiedzi:' : 'Response deadline:'} {formatDate(fee.clientResponseDeadline!)}
                  </>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Client action buttons */}
        {canClientRespond && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                toast.success(language === 'pl' ? 'Koszt zaakceptowany' : 'Fee accepted');
              }}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              <CheckCircle className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Akceptuję' : 'Accept'}
            </button>
            <button
              onClick={() => {
                toast.info(language === 'pl' ? 'Koszt odrzucony - skontaktujemy się' : 'Fee rejected - we will contact you');
              }}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
            >
              <X className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Odrzucam' : 'Reject'}
            </button>
          </div>
        )}

        {/* Expand details */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 text-sm text-blue-600 hover:text-blue-700"
        >
          {expanded 
            ? (language === 'pl' ? '▲ Zwiń szczegóły' : '▲ Hide details')
            : (language === 'pl' ? '▼ Pokaż szczegóły' : '▼ Show details')}
        </button>

        {/* Expanded details */}
        {expanded && (
          <div className="mt-3 pt-3 border-t space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{language === 'pl' ? 'Utworzono:' : 'Created:'}</span>
              <span className="text-gray-900">{formatDate(fee.createdAt)}</span>
            </div>
            {fee.sentToClientAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">{language === 'pl' ? 'Wysłano:' : 'Sent:'}</span>
                <span className="text-gray-900">{formatDate(fee.sentToClientAt)}</span>
              </div>
            )}
            {fee.respondedAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">{language === 'pl' ? 'Odpowiedź:' : 'Response:'}</span>
                <span className="text-gray-900">{formatDate(fee.respondedAt)}</span>
              </div>
            )}
            {fee.clientFeedback && (
              <div>
                <p className="text-gray-600">{language === 'pl' ? 'Komentarz klienta:' : 'Client feedback:'}</p>
                <p className="text-gray-900 mt-1">{fee.clientFeedback}</p>
              </div>
            )}
            {isAdmin && fee.internalNotes && (
              <div className="bg-yellow-50 rounded p-2">
                <p className="text-gray-600">{language === 'pl' ? 'Notatki wewnętrzne:' : 'Internal notes:'}</p>
                <p className="text-gray-900 mt-1">{fee.internalNotes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Add Fee Modal Component (simplified for now)
type AddFeeModalProps = {
  orderId: string;
  onClose: () => void;
  onAdd: (fee: AdditionalFee) => void;
  language: string;
  currency: string;
};

function AddFeeModal({ orderId, onClose, onAdd, language, currency }: AddFeeModalProps) {
  const [feeType, setFeeType] = useState<AdditionalFeeType>('EXTRA_DAY');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const feeTypes: AdditionalFeeType[] = [
    'EXTRA_DAY',
    'SCOPE_CHANGE',
    'CLIENT_DELAY',
    'SCOPE_EXPANSION',
    'THIRD_PARTY_INCREASE',
    'FORCE_MAJEURE',
    'OTHER',
  ];

  const getLegalReference = (type: AdditionalFeeType) => {
    const refs: Record<AdditionalFeeType, string> = {
      EXTRA_DAY: 'Umowa § 6.5.1',
      SCOPE_CHANGE: 'Umowa § 6.5.2',
      CLIENT_DELAY: 'Umowa § 6.5.3',
      SCOPE_EXPANSION: 'Umowa § 6.5.4',
      THIRD_PARTY_INCREASE: 'Umowa § 6.5.5',
      FORCE_MAJEURE: 'Umowa § 6.5.6',
      OTHER: 'Umowa § 6.5',
    };
    return refs[type];
  };

  const handleSubmit = () => {
    if (!title || !description || !amount) {
      toast.error(language === 'pl' ? 'Wypełnij wszystkie pola' : 'Fill all fields');
      return;
    }

    // Create mock fee
    const newFee: AdditionalFee = {
      id: `fee-${Date.now()}`,
      orderId,
      type: feeType,
      causeCategory: 'UNFORESEEN', // Default category
      title,
      description,
      amount: parseFloat(amount),
      currency: currency as 'PLN' | 'EUR' | 'USD',
      status: 'DRAFT',
      requiresUpfrontPayment: false,
      paid: false,
      legalReference: getLegalReference(feeType),
      createdAt: new Date().toISOString(),
      createdBy: 'current-admin-id',
    };

    onAdd(newFee);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h3 className="text-xl text-gray-900">
              {language === 'pl' ? 'Dodaj koszt dodatkowy' : 'Add additional fee'}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Fee type */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Typ kosztu' : 'Fee type'}
            </label>
            <select
              value={feeType}
              onChange={(e) => setFeeType(e.target.value as AdditionalFeeType)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              {feeTypes.map((type) => (
                <option key={type} value={type}>
                  {type} - {getLegalReference(type)}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Tytuł' : 'Title'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'pl' ? 'np. Dodatkowy dzień zdjęciowy 15.12.2025' : 'e.g., Extra shoot day 15.12.2025'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Opis szczegółowy' : 'Detailed description'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder={language === 'pl' 
                ? 'Opisz dlaczego powstał koszt dodatkowy, odwołaj się do zapisów umowy...'
                : 'Describe why additional fee was incurred, reference contract clauses...'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Kwota (netto)' : 'Amount (net)'}
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
              />
              <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg flex items-center">
                {currency}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            {language === 'pl' ? 'Utwórz koszt' : 'Create fee'}
          </button>
        </div>
      </div>
    </div>
  );
}