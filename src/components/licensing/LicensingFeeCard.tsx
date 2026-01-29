import { LicensingFee, LicensingFeeStatus } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { CheckCircle, XCircle, Clock, AlertCircle, FileText, DollarSign } from 'lucide-react';

type LicensingFeeCardProps = {
  fee: LicensingFee;
  onAccept?: () => void;
  onDecline?: () => void;
  onInvoice?: () => void;
  onMarkPaid?: () => void;
  userRole: 'CLIENT' | 'ADMIN';
};

export const LicensingFeeCard = ({ 
  fee, 
  onAccept, 
  onDecline, 
  onInvoice, 
  onMarkPaid,
  userRole 
}: LicensingFeeCardProps) => {
  const { t, locale } = useI18n();
  const { formatPrice } = useCurrency();

  // Status styling
  const getStatusConfig = (status: LicensingFeeStatus) => {
    switch (status) {
      case 'DRAFT':
        return { 
          icon: Clock, 
          color: 'text-gray-500', 
          bg: 'bg-gray-100',
          label: locale === 'pl' ? 'Szkic' : 'Draft'
        };
      case 'PROPOSED_TO_CLIENT':
        return { 
          icon: AlertCircle, 
          color: 'text-orange-600', 
          bg: 'bg-orange-50',
          label: locale === 'pl' ? 'Oczekuje na akceptację' : 'Awaiting acceptance'
        };
      case 'CLIENT_ACCEPTED':
        return { 
          icon: CheckCircle, 
          color: 'text-green-600', 
          bg: 'bg-green-50',
          label: locale === 'pl' ? 'Zaakceptowane' : 'Accepted'
        };
      case 'CLIENT_DECLINED':
        return { 
          icon: XCircle, 
          color: 'text-red-600', 
          bg: 'bg-red-50',
          label: locale === 'pl' ? 'Odrzucone' : 'Declined'
        };
      case 'AUTO_ACCEPTED':
        return { 
          icon: CheckCircle, 
          color: 'text-blue-600', 
          bg: 'bg-blue-50',
          label: locale === 'pl' ? 'Auto-akceptacja' : 'Auto-accepted'
        };
      case 'INVOICED':
        return { 
          icon: FileText, 
          color: 'text-purple-600', 
          bg: 'bg-purple-50',
          label: locale === 'pl' ? 'Zafakturowane' : 'Invoiced'
        };
      case 'PAID':
        return { 
          icon: DollarSign, 
          color: 'text-emerald-600', 
          bg: 'bg-emerald-50',
          label: locale === 'pl' ? 'Opłacone' : 'Paid'
        };
    }
  };

  const statusConfig = getStatusConfig(fee.status);
  const StatusIcon = statusConfig.icon;

  // Type labels
  const getTypeLabel = (type: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      PERFORMANCE: { pl: 'Artystyczne wykonanie', en: 'Performance' },
      IMAGE: { pl: 'Wizerunek / Podobizna', en: 'Image rights' },
      VOICE: { pl: 'Głos', en: 'Voice rights' },
      LICENSE_CORE: { pl: 'Licencja podstawowa', en: 'Core license' },
      LICENSE_EXTENSION: { pl: 'Rozszerzenie licencji', en: 'License extension' },
      AD_CAMPAIGN_USE: { pl: 'Kampania reklamowa', en: 'Ad campaign' },
      OTHER_RELATED_RIGHT: { pl: 'Inne prawa pokrewne', en: 'Other rights' },
    };
    return labels[type]?.[locale] || type;
  };

  // Territory labels
  const getTerritoryLabel = (territory: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      PL: { pl: 'Polska', en: 'Poland' },
      EU: { pl: 'Unia Europejska', en: 'European Union' },
      WORLD: { pl: 'Świat', en: 'Worldwide' },
      CUSTOM: { pl: 'Niestandardowe', en: 'Custom' },
    };
    return labels[territory]?.[locale] || territory;
  };

  // Media labels
  const getMediaLabel = (media: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      TV: { pl: 'Telewizja', en: 'TV' },
      ONLINE: { pl: 'Online', en: 'Online' },
      SOCIAL: { pl: 'Social Media', en: 'Social Media' },
      DOOH: { pl: 'DOOH', en: 'DOOH' },
      CINEMA: { pl: 'Kino', en: 'Cinema' },
      PRINT: { pl: 'Druk', en: 'Print' },
      ALL: { pl: 'Wszystkie', en: 'All media' },
    };
    return labels[media]?.[locale] || media;
  };

  // Deadline calculation
  const getDeadlineInfo = () => {
    if (fee.status !== 'PROPOSED_TO_CLIENT' || !fee.clientDecisionDeadline) {
      return null;
    }

    const now = new Date();
    const deadline = new Date(fee.clientDecisionDeadline);
    const hoursLeft = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursLeft < 0) {
      return {
        text: locale === 'pl' ? 'Termin minął - auto-akceptacja' : 'Deadline passed - auto-accepting',
        urgent: true,
      };
    }

    if (hoursLeft < 24) {
      return {
        text: locale === 'pl' 
          ? `Pozostało ${Math.floor(hoursLeft)}h` 
          : `${Math.floor(hoursLeft)}h left`,
        urgent: true,
      };
    }

    const daysLeft = Math.floor(hoursLeft / 24);
    return {
      text: locale === 'pl' 
        ? `Pozostało ${daysLeft} dni` 
        : `${daysLeft} days left`,
      urgent: false,
    };
  };

  const deadlineInfo = getDeadlineInfo();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {fee.performerName}
            </h3>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs ${statusConfig.bg} ${statusConfig.color}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig.label}
            </span>
          </div>
          <p className="text-sm text-gray-600">{fee.performerRole}</p>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {formatPrice(fee.totalAmountGross, fee.currency)}
          </div>
          <div className="text-xs text-gray-500">
            {locale === 'pl' ? 'brutto' : 'gross'} • VAT {fee.vatRate}%
          </div>
        </div>
      </div>

      {/* License details */}
      <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
        <div>
          <div className="text-xs text-gray-500 mb-1">
            {locale === 'pl' ? 'Typ licencji' : 'License type'}
          </div>
          <div className="text-sm font-medium text-gray-900">
            {getTypeLabel(fee.type)}
          </div>
        </div>
        
        <div>
          <div className="text-xs text-gray-500 mb-1">
            {locale === 'pl' ? 'Terytorium' : 'Territory'}
          </div>
          <div className="text-sm font-medium text-gray-900">
            {getTerritoryLabel(fee.territory)}
            {fee.territoryCustom && ` (${fee.territoryCustom})`}
          </div>
        </div>
        
        <div>
          <div className="text-xs text-gray-500 mb-1">
            {locale === 'pl' ? 'Okres' : 'Duration'}
          </div>
          <div className="text-sm font-medium text-gray-900">
            {fee.duration}
          </div>
        </div>
        
        <div>
          <div className="text-xs text-gray-500 mb-1">
            {locale === 'pl' ? 'Media' : 'Media'}
          </div>
          <div className="text-sm font-medium text-gray-900">
            {fee.media.map(m => getMediaLabel(m)).join(', ')}
          </div>
        </div>
      </div>

      {/* Notes */}
      {fee.notes && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
          <div className="text-xs text-blue-700 mb-1">
            {locale === 'pl' ? 'Szczegóły' : 'Details'}
          </div>
          <p className="text-sm text-blue-900">{fee.notes}</p>
        </div>
      )}

      {/* Ad campaign flag */}
      {fee.isAdCampaign && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="text-xs font-medium text-amber-800 mb-1">
            {locale === 'pl' ? '📢 Kampania reklamowa' : '📢 Advertising campaign'}
          </div>
          {fee.adCampaignDetails && (
            <p className="text-sm text-amber-900">{fee.adCampaignDetails}</p>
          )}
        </div>
      )}

      {/* Auto-accepted message */}
      {fee.autoAccepted && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            {locale === 'pl' 
              ? '⚖️ Automatycznie zaakceptowane po upływie 2 dni zgodnie z § 7.4 umowy'
              : '⚖️ Automatically accepted after 2 days per § 7.4 of contract'
            }
          </p>
        </div>
      )}

      {/* Client decision deadline */}
      {deadlineInfo && (
        <div className={`mb-4 p-3 rounded-lg ${deadlineInfo.urgent ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${deadlineInfo.urgent ? 'text-red-600' : 'text-yellow-600'}`} />
            <span className={`text-sm font-medium ${deadlineInfo.urgent ? 'text-red-900' : 'text-yellow-900'}`}>
              {deadlineInfo.text}
            </span>
          </div>
        </div>
      )}

      {/* Client decision note */}
      {fee.clientDecisionNote && (
        <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-xs text-gray-500 mb-1">
            {locale === 'pl' ? 'Komentarz klienta' : 'Client note'}
          </div>
          <p className="text-sm text-gray-900">{fee.clientDecisionNote}</p>
        </div>
      )}

      {/* Invoice info */}
      {fee.invoiceNumber && (
        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="text-xs text-purple-700 mb-1">
            {locale === 'pl' ? 'Faktura' : 'Invoice'}
          </div>
          <p className="text-sm font-medium text-purple-900">{fee.invoiceNumber}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-gray-200">
        {/* CLIENT ACTIONS */}
        {userRole === 'CLIENT' && fee.status === 'PROPOSED_TO_CLIENT' && (
          <>
            <button
              onClick={onAccept}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              {locale === 'pl' ? 'Akceptuję' : 'Accept'}
            </button>
            <button
              onClick={onDecline}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              {locale === 'pl' ? 'Odrzucam' : 'Decline'}
            </button>
          </>
        )}

        {/* ADMIN ACTIONS */}
        {userRole === 'ADMIN' && fee.status === 'CLIENT_ACCEPTED' && onInvoice && (
          <button
            onClick={onInvoice}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {locale === 'pl' ? 'Wystaw fakturę' : 'Issue invoice'}
          </button>
        )}

        {userRole === 'ADMIN' && fee.status === 'AUTO_ACCEPTED' && onInvoice && (
          <button
            onClick={onInvoice}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {locale === 'pl' ? 'Wystaw fakturę' : 'Issue invoice'}
          </button>
        )}

        {userRole === 'ADMIN' && fee.status === 'INVOICED' && onMarkPaid && (
          <button
            onClick={onMarkPaid}
            className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            {locale === 'pl' ? 'Oznacz jako opłacone' : 'Mark as paid'}
          </button>
        )}
      </div>

      {/* Timestamps */}
      <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 space-y-1">
        {fee.proposedToClientAt && (
          <div>
            {locale === 'pl' ? 'Wysłano:' : 'Sent:'} {new Date(fee.proposedToClientAt).toLocaleString(locale)}
          </div>
        )}
        {fee.clientDecisionDate && (
          <div>
            {locale === 'pl' ? 'Decyzja:' : 'Decision:'} {new Date(fee.clientDecisionDate).toLocaleString(locale)}
          </div>
        )}
        {fee.invoicedAt && (
          <div>
            {locale === 'pl' ? 'Faktura:' : 'Invoiced:'} {new Date(fee.invoicedAt).toLocaleString(locale)}
          </div>
        )}
        {fee.paidAt && (
          <div>
            {locale === 'pl' ? 'Opłacono:' : 'Paid:'} {new Date(fee.paidAt).toLocaleString(locale)}
          </div>
        )}
      </div>
    </div>
  );
};
