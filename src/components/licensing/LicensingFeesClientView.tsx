import { CheckCircle, XCircle, Clock, AlertCircle, MessageCircle, Users, Shield, Calendar, Globe, Tv, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { Order, User, LicensingFee } from '../../types/core';
import { LicensingStatusBadge } from './LicensingStatusBadge';
import { LicenseUsagePanel } from './LicenseUsagePanel';
import { LicenseExtensionTimeline } from './LicenseExtensionTimeline';

type LicensingFeesClientViewProps = {
  order: Order;
  currentUser: User;
  onUpdate: (updatedOrder: Order) => void;
  onOpenChat: () => void;
};

export const LicensingFeesClientView = ({ 
  order, 
  currentUser, 
  onUpdate,
  onOpenChat 
}: LicensingFeesClientViewProps) => {
  const { locale } = useI18n();
  const { formatPrice } = useCurrency();

  const fees = order.financials?.licensingFees || [];
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  // Group fees by status
  const proposedFees = fees.filter(f => f.status === 'PROPOSED_TO_CLIENT');
  const acceptedFees = fees.filter(f => ['CLIENT_ACCEPTED', 'AUTO_ACCEPTED'].includes(f.status));
  const invoicedOrPaidFees = fees.filter(f => ['INVOICED', 'PAID'].includes(f.status));
  const declinedFees = fees.filter(f => f.status === 'CLIENT_DECLINED');

  // Calculate totals
  const totalProposed = proposedFees.reduce((sum, f) => sum + f.totalAmountGross, 0);
  const totalAccepted = [...acceptedFees, ...invoicedOrPaidFees].reduce((sum, f) => sum + f.totalAmountGross, 0);

  // Check deadline
  const hasActiveProposal = proposedFees.length > 0;
  const nearestDeadline = proposedFees.reduce((nearest, fee) => {
    if (!fee.clientDecisionDeadline) return nearest;
    const deadline = new Date(fee.clientDecisionDeadline);
    return !nearest || deadline < nearest ? deadline : nearest;
  }, null as Date | null);

  const timeUntilDeadline = nearestDeadline ? nearestDeadline.getTime() - new Date().getTime() : 0;
  const hoursLeft = Math.floor(timeUntilDeadline / (1000 * 60 * 60));
  const deadlineUrgent = hoursLeft < 24;
  const deadlinePassed = timeUntilDeadline < 0;

  // Auto-accept if deadline passed (this would normally happen on backend)
  useEffect(() => {
    if (deadlinePassed && proposedFees.length > 0) {
      // Trigger auto-acceptance
      console.log('Auto-accepting fees due to deadline passed');
    }
  }, [deadlinePassed, proposedFees.length]);

  // Accept all proposed fees
  const handleAcceptAll = () => {
    if (proposedFees.length === 0) return;

    const now = new Date().toISOString();
    const updatedFees = fees.map(fee => {
      if (fee.status === 'PROPOSED_TO_CLIENT') {
        return {
          ...fee,
          status: 'CLIENT_ACCEPTED' as const,
          clientDecisionDate: now,
          clientDecisionBy: currentUser.id,
        };
      }
      return fee;
    });

    const updatedOrder: Order = {
      ...order,
      financials: order.financials ? {
        ...order.financials,
        licensingFees: updatedFees,
      } : undefined,
    };

    onUpdate(updatedOrder);

    toast.success(
      locale === 'pl' 
        ? '✅ Zaakceptowano wszystkie wynagrodzenia licencyjne' 
        : '✅ All licensing fees accepted'
    );
  };

  // Get media label
  const getMediaLabel = (media: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      TV: { pl: 'TV', en: 'TV' },
      ONLINE: { pl: 'Online', en: 'Online' },
      SOCIAL: { pl: 'Social Media', en: 'Social Media' },
      DOOH: { pl: 'DOOH', en: 'DOOH' },
      CINEMA: { pl: 'Kino', en: 'Cinema' },
      PRINT: { pl: 'Druk', en: 'Print' },
      ALL: { pl: 'Wszystkie kanały', en: 'All channels' },
    };
    return labels[media]?.[locale] || media;
  };

  // Get territory label
  const getTerritoryLabel = (territory: string, custom?: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      PL: { pl: 'Polska', en: 'Poland' },
      EU: { pl: 'Unia Europejska', en: 'European Union' },
      WORLD: { pl: 'Cały świat', en: 'Worldwide' },
      CUSTOM: { pl: custom || 'Niestandardowe', en: custom || 'Custom' },
    };
    return labels[territory]?.[locale] || territory;
  };

  // Get unique performers for timeline
  const uniquePerformers = [...new Set(fees.map(f => f.performerId))];
  const hasExtensions = fees.some(f => f.feeType === 'LICENSE_EXTENSION');

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* ========================================
          EDUCATIONAL HEADER
          ======================================== */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-blue-900 mb-3">
              {locale === 'pl' 
                ? '📄 Licencje i prawa do wizerunku' 
                : '📄 Licenses and image rights'
              }
            </h2>
            
            <div className="space-y-2 text-blue-900">
              <p className="text-sm leading-relaxed">
                {locale === 'pl' 
                  ? '💡 Te wynagrodzenia licencyjne to opłaty dla aktorów, lektorów, modeli i innych wykonawców za ich udział w filmie oraz prawa do wizerunku, głosu i artystycznego wykonania.'
                  : '💡 These licensing fees are payments to actors, voice talents, models and other performers for their participation in the film and rights to image, voice and artistic performance.'
                }
              </p>
              <p className="text-sm leading-relaxed">
                {locale === 'pl' 
                  ? '⚖️ Nie są one częścią podstawowego wynagrodzenia za produkcję filmu – są osobną pozycją.'
                  : '⚖️ They are NOT part of the base fee for film production – they are a separate item.'
                }
              </p>
              <p className="text-sm leading-relaxed font-medium">
                {locale === 'pl' 
                  ? '🚫 Bez ich opłacenia nie możesz legalnie korzystać z gotowego filmu (emitować go, publikować, prowadzić kampanii).'
                  : '🚫 Without paying them, you cannot legally use the finished film (broadcast it, publish it, run campaigns).'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================
          ACCEPTANCE BANNER (2-day deadline)
          ======================================== */}
      {hasActiveProposal && !deadlinePassed && (
        <div className={`rounded-xl p-6 border-2 ${
          deadlineUrgent 
            ? 'bg-red-50 border-red-500' 
            : 'bg-yellow-50 border-yellow-400'
        }`}>
          <div className="flex items-start gap-4 mb-4">
            <Clock className={`w-8 h-8 flex-shrink-0 ${
              deadlineUrgent ? 'text-red-600' : 'text-yellow-600'
            }`} />
            <div className="flex-1">
              <h3 className={`text-lg font-bold mb-2 ${
                deadlineUrgent ? 'text-red-900' : 'text-yellow-900'
              }`}>
                {locale === 'pl' 
                  ? '⏰ Decyzja wymagana w ciągu 2 dni' 
                  : '⏰ Decision required within 2 days'
                }
              </h3>
              <p className={`text-sm mb-3 ${
                deadlineUrgent ? 'text-red-800' : 'text-yellow-800'
              }`}>
                {locale === 'pl' 
                  ? `Masz ${hoursLeft > 0 ? `${hoursLeft} godzin` : 'mniej niż godzinę'} na akceptację wynagrodzeń licencyjnych. Brak decyzji w terminie będzie oznaczać automatyczną akceptację.`
                  : `You have ${hoursLeft > 0 ? `${hoursLeft} hours` : 'less than an hour'} to accept licensing fees. No decision by the deadline means automatic acceptance.`
                }
              </p>
              <div className={`text-xs px-3 py-2 rounded-lg inline-flex items-center gap-2 ${
                deadlineUrgent ? 'bg-red-100 text-red-900' : 'bg-yellow-100 text-yellow-900'
              }`}>
                <Calendar className="w-4 h-4" />
                <span>
                  {locale === 'pl' ? 'Termin:' : 'Deadline:'} {nearestDeadline?.toLocaleString(locale)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleAcceptAll}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              {locale === 'pl' 
                ? 'Akceptuję wszystkie wynagrodzenia licencyjne' 
                : 'I accept all licensing fees'
              }
            </button>
            <button
              onClick={onOpenChat}
              className="px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              {locale === 'pl' 
                ? 'Mam pytania / chcę negocjować' 
                : 'I have questions / want to negotiate'
              }
            </button>
          </div>
        </div>
      )}

      {/* AUTO-ACCEPTED BANNER */}
      {fees.some(f => f.autoAccepted) && (
        <div className="bg-blue-50 border-2 border-blue-400 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-8 h-8 text-blue-600 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-blue-900 mb-2">
                {locale === 'pl' 
                  ? '✅ Wynagrodzenia licencyjne zostały automatycznie zaakceptowane' 
                  : '✅ Licensing fees have been automatically accepted'
                }
              </h3>
              <p className="text-sm text-blue-800">
                {locale === 'pl' 
                  ? 'Brak odpowiedzi w terminie 2 dni został potraktowany jako akceptacja zgodnie z umową.'
                  : 'No response within 2 days was treated as acceptance according to the contract.'
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          SUMMARY STATS
          ======================================== */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Do akceptacji' : 'To accept'}
          </div>
          <div className="text-2xl font-bold text-orange-600">
            {proposedFees.length}
          </div>
          {totalProposed > 0 && (
            <div className="text-sm text-gray-700 mt-1">
              {formatPrice(totalProposed, order.currency || 'PLN')}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Zaakceptowane' : 'Accepted'}
          </div>
          <div className="text-2xl font-bold text-green-600">
            {acceptedFees.length + invoicedOrPaidFees.length}
          </div>
          {totalAccepted > 0 && (
            <div className="text-sm text-gray-700 mt-1">
              {formatPrice(totalAccepted, order.currency || 'PLN')}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {locale === 'pl' ? 'Opłacone' : 'Paid'}
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {invoicedOrPaidFees.filter(f => f.status === 'PAID').length}
          </div>
        </div>
      </div>

      {/* ========================================
          LICENSE USAGE PANEL - "Gdzie i jak możesz używać"
          ======================================== */}
      <LicenseUsagePanel order={order} />

      {/* ========================================
          PERFORMERS LIST
          ======================================== */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5" />
            {locale === 'pl' ? 'Wykonawcy i ich licencje' : 'Performers and their licenses'}
          </h3>
        </div>

        {fees.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              {locale === 'pl' 
                ? 'Brak wykonawców wymagających wynagrodzeń licencyjnych.' 
                : 'No performers requiring licensing fees.'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {fees.map((fee) => (
              <PerformerLicenseRow 
                key={fee.id} 
                fee={fee} 
                locale={locale}
                formatPrice={formatPrice}
                getMediaLabel={getMediaLabel}
                getTerritoryLabel={getTerritoryLabel}
              />
            ))}
          </div>
        )}
      </div>

      {/* ========================================
          PAYMENT INFO
          ======================================== */}
      {(acceptedFees.length > 0 || invoicedOrPaidFees.length > 0) && (
        <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-purple-900 mb-2">
                {locale === 'pl' 
                  ? '💳 Płatności za licencje' 
                  : '💳 License payments'
                }
              </h3>
              <p className="text-sm text-purple-800 mb-3">
                {locale === 'pl' 
                  ? 'Nie rozpoczniemy zdjęć z udziałem aktorów / lektorów zanim licencje nie zostaną opłacone.'
                  : 'We will not start shooting with actors / voice talents until licenses are paid.'
                }
              </p>

              <div className="bg-white rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">
                    {locale === 'pl' ? 'Kwota do zapłaty:' : 'Amount to pay:'}
                  </span>
                  <span className="text-lg font-bold text-purple-900">
                    {formatPrice(totalAccepted, order.currency || 'PLN')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">
                    {locale === 'pl' ? 'Status:' : 'Status:'}
                  </span>
                  <span className={`font-medium ${
                    invoicedOrPaidFees.every(f => f.status === 'PAID') 
                      ? 'text-green-600' 
                      : 'text-orange-600'
                  }`}>
                    {invoicedOrPaidFees.every(f => f.status === 'PAID')
                      ? (locale === 'pl' ? '✅ Opłacone' : '✅ Paid')
                      : (locale === 'pl' ? '⏳ Do zapłaty' : '⏳ To pay')
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          DECLINED FEES - OPTIONS
          ======================================== */}
      {declinedFees.length > 0 && (
        <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6">
          <div className="flex items-start gap-4 mb-4">
            <XCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-900 mb-2">
                {locale === 'pl' 
                  ? 'Odrzucone wynagrodzenia - co dalej?' 
                  : 'Declined fees - what next?'
                }
              </h3>
              <p className="text-sm text-red-800 mb-4">
                {locale === 'pl' 
                  ? 'Odrzuciłeś niektóre wynagrodzenia licencyjne. Wybierz jedną z opcji:' 
                  : 'You declined some licensing fees. Choose one of the options:'
                }
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    toast.info(locale === 'pl' ? 'Funkcja w rozwoju' : 'Feature in development');
                  }}
                  className="w-full px-4 py-3 bg-white border-2 border-blue-500 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors text-left"
                >
                  <div className="font-medium mb-1">
                    1️⃣ {locale === 'pl' ? 'Zmień obsadę / szukaj tańszych wykonawców' : 'Change cast / find cheaper performers'}
                  </div>
                  <div className="text-sm opacity-80">
                    {locale === 'pl' 
                      ? 'Wróć do panelu castingowego i wybierz innych wykonawców' 
                      : 'Return to casting panel and select other performers'
                    }
                  </div>
                </button>

                <button
                  onClick={onOpenChat}
                  className="w-full px-4 py-3 bg-white border-2 border-purple-500 text-purple-700 rounded-lg hover:bg-purple-50 transition-colors text-left"
                >
                  <div className="font-medium mb-1">
                    2️⃣ {locale === 'pl' ? 'Zmień zakres licencji' : 'Change license scope'}
                  </div>
                  <div className="text-sm opacity-80">
                    {locale === 'pl' 
                      ? 'Skontaktuj się z nami aby negocjować inne warunki licencji' 
                      : 'Contact us to negotiate different license terms'
                    }
                  </div>
                </button>

                <button
                  onClick={() => {
                    toast.info(locale === 'pl' ? 'Funkcja w rozwoju' : 'Feature in development');
                  }}
                  className="w-full px-4 py-3 bg-white border-2 border-red-500 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-left"
                >
                  <div className="font-medium mb-1">
                    3️⃣ {locale === 'pl' ? 'Rezygnuję z tych wykonawców' : 'I resign from these performers'}
                  </div>
                  <div className="text-sm opacity-80">
                    {locale === 'pl' 
                      ? 'Usuń wykonawców z projektu (zmieni to harmonogram i zakres)' 
                      : 'Remove performers from project (will change timeline and scope)'
                    }
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          LICENSE EXTENSION TIMELINE (if exists)
          ======================================== */}
      {hasExtensions && uniquePerformers.map(performerId => {
        const performerFees = fees.filter(f => f.performerId === performerId);
        if (performerFees.length <= 1) return null; // No extensions for this performer
        
        const performerName = performerFees[0].performerName;
        
        return (
          <LicenseExtensionTimeline
            key={performerId}
            fees={fees}
            performerId={performerId}
            performerName={performerName}
          />
        );
      })}
    </div>
  );
};

// ========================================
// PERFORMER LICENSE ROW
// ========================================

type PerformerLicenseRowProps = {
  fee: LicensingFee;
  locale: string;
  formatPrice: (amount: number, currency: string) => string;
  getMediaLabel: (media: string) => string;
  getTerritoryLabel: (territory: string, custom?: string) => string;
};

function PerformerLicenseRow({ 
  fee, 
  locale, 
  formatPrice,
  getMediaLabel,
  getTerritoryLabel 
}: PerformerLicenseRowProps) {
  const [expanded, setExpanded] = useState(false);

  const getStatusBadge = () => {
    switch (fee.status) {
      case 'PROPOSED_TO_CLIENT':
        return (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '⏳ Do akceptacji' : '⏳ To accept'}
          </span>
        );
      case 'CLIENT_ACCEPTED':
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '✅ Zaakceptowane' : '✅ Accepted'}
          </span>
        );
      case 'AUTO_ACCEPTED':
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '✅ Auto-akceptacja' : '✅ Auto-accepted'}
          </span>
        );
      case 'INVOICED':
        return (
          <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '📄 Zafakturowane' : '📄 Invoiced'}
          </span>
        );
      case 'PAID':
        return (
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '💰 Opłacone' : '💰 Paid'}
          </span>
        );
      case 'CLIENT_DECLINED':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs rounded-full font-medium">
            {locale === 'pl' ? '❌ Odrzucone' : '❌ Declined'}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-lg font-bold text-gray-900">{fee.performerName}</h4>
            {getStatusBadge()}
          </div>
          <p className="text-sm text-gray-600">{fee.performerRole}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {formatPrice(fee.totalAmountGross, fee.currency)}
          </div>
          <div className="text-xs text-gray-500">
            {locale === 'pl' ? 'brutto' : 'gross'}
          </div>
        </div>
      </div>

      {/* License scope overview */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-xs text-gray-500">
              {locale === 'pl' ? 'Okres' : 'Duration'}
            </div>
            <div className="font-medium text-gray-900">{fee.duration}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Globe className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-xs text-gray-500">
              {locale === 'pl' ? 'Terytorium' : 'Territory'}
            </div>
            <div className="font-medium text-gray-900">
              {getTerritoryLabel(fee.territory, fee.territoryCustom)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Tv className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-xs text-gray-500">
              {locale === 'pl' ? 'Media' : 'Media'}
            </div>
            <div className="font-medium text-gray-900">
              {fee.media.length} {locale === 'pl' ? 'kanały' : 'channels'}
            </div>
          </div>
        </div>
      </div>

      {/* Expand button */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        {expanded 
          ? (locale === 'pl' ? '▲ Zwiń szczegóły' : '▲ Hide details')
          : (locale === 'pl' ? '▼ Pokaż pełne szczegóły licencji' : '▼ Show full license details')
        }
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
          <div className="bg-blue-50 rounded-lg p-4">
            <h5 className="text-sm font-medium text-blue-900 mb-2">
              {locale === 'pl' ? 'Na co się zgadzasz:' : 'What you agree to:'}
            </h5>
            <p className="text-sm text-blue-800">{fee.notes}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-gray-500 mb-1">
                {locale === 'pl' ? 'Kanały mediów:' : 'Media channels:'}
              </div>
              <div className="flex flex-wrap gap-1">
                {fee.media.map(m => (
                  <span key={m} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                    {getMediaLabel(m)}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500 mb-1">
                {locale === 'pl' ? 'Rozliczenie:' : 'Breakdown:'}
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Netto:</span>
                  <span className="font-medium">{formatPrice(fee.baseAmountNet, fee.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">VAT {fee.vatRate}%:</span>
                  <span className="font-medium">{formatPrice(fee.vatAmount, fee.currency)}</span>
                </div>
              </div>
            </div>
          </div>

          {fee.isAdCampaign && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="text-xs font-medium text-amber-800 mb-1">
                📢 {locale === 'pl' ? 'Kampania reklamowa' : 'Advertising campaign'}
              </div>
              {fee.adCampaignDetails && (
                <p className="text-sm text-amber-900">{fee.adCampaignDetails}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}