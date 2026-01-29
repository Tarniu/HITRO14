import { Order } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { Shield, AlertTriangle, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

type LicensingStatusBadgeProps = {
  order: Order;
  onClick?: () => void;
  detailed?: boolean;
};

export const LicensingStatusBadge = ({ order, onClick, detailed = false }: LicensingStatusBadgeProps) => {
  const { locale } = useI18n();

  const status = order.licensingStatus || 'NOT_REQUIRED';

  const getStatusConfig = () => {
    switch (status) {
      case 'NOT_REQUIRED':
        return {
          icon: Shield,
          color: 'bg-gray-100 text-gray-700 border-gray-300',
          label: locale === 'pl' ? 'Licencje: nie wymagane' : 'Licenses: not required',
          description: locale === 'pl' ? 'Brak wykonawców wymagających licencji' : 'No performers requiring licenses',
        };
      case 'PENDING_PROPOSAL':
        return {
          icon: Clock,
          color: 'bg-blue-100 text-blue-700 border-blue-300',
          label: locale === 'pl' ? 'Licencje: w przygotowaniu' : 'Licenses: in preparation',
          description: locale === 'pl' ? 'Admin przygotowuje propozycje wynagrodzeń licencyjnych' : 'Admin is preparing licensing fee proposals',
        };
      case 'PENDING_CLIENT_DECISION':
        return {
          icon: AlertCircle,
          color: 'bg-yellow-100 text-yellow-800 border-yellow-400',
          label: locale === 'pl' ? 'Licencje: wymagają uwagi' : 'Licenses: require attention',
          description: locale === 'pl' ? 'Czekamy na Twoją decyzję' : 'Waiting for your decision',
        };
      case 'PENDING_PAYMENT':
        return {
          icon: AlertTriangle,
          color: 'bg-orange-100 text-orange-800 border-orange-400',
          label: locale === 'pl' ? 'Licencje: wymagają płatności' : 'Licenses: payment required',
          description: locale === 'pl' ? 'Zaakceptowane, oczekujące na płatność' : 'Accepted, awaiting payment',
        };
      case 'ACTIVE_LICENSES':
        return {
          icon: CheckCircle,
          color: 'bg-green-100 text-green-800 border-green-400',
          label: locale === 'pl' ? 'Licencje: OK' : 'Licenses: OK',
          description: locale === 'pl' ? 'Wszystkie licencje opłacone i aktywne' : 'All licenses paid and active',
        };
      case 'EXPIRED':
        return {
          icon: XCircle,
          color: 'bg-red-100 text-red-800 border-red-500',
          label: locale === 'pl' ? 'Licencje: wygasły' : 'Licenses: expired',
          description: locale === 'pl' ? 'Licencje wymagają odnowienia' : 'Licenses require renewal',
        };
      case 'PARTIAL':
        return {
          icon: AlertTriangle,
          color: 'bg-orange-100 text-orange-800 border-orange-400',
          label: locale === 'pl' ? 'Licencje: częściowe' : 'Licenses: partial',
          description: locale === 'pl' ? 'Część wykonawców bez aktywnych licencji' : 'Some performers without active licenses',
        };
      default:
        return {
          icon: Shield,
          color: 'bg-gray-100 text-gray-700 border-gray-300',
          label: locale === 'pl' ? 'Licencje: nieznany status' : 'Licenses: unknown status',
          description: '',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  // Warning for expiring licenses
  const showExpirationWarning = order.licenseDurationSummary?.expiringIn30Days;

  if (!detailed) {
    // Compact badge version
    return (
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${config.color} ${
          onClick ? 'hover:shadow-md cursor-pointer' : 'cursor-default'
        }`}
      >
        <Icon className="w-4 h-4" />
        {config.label}
        {showExpirationWarning && (
          <span className="ml-1 text-xs">⚠️</span>
        )}
      </button>
    );
  }

  // Detailed version with description
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border-2 ${config.color} ${
        onClick ? 'hover:shadow-lg cursor-pointer transition-all' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold mb-1">{config.label}</div>
          {config.description && (
            <p className="text-sm opacity-90">{config.description}</p>
          )}

          {/* Legal exploitation status */}
          {order.canLegallyExploit !== undefined && (
            <div className="mt-2 text-xs">
              {order.canLegallyExploit ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {locale === 'pl' ? 'Legalna eksploatacja: TAK' : 'Legal exploitation: YES'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {locale === 'pl' ? 'Legalna eksploatacja: NIE' : 'Legal exploitation: NO'}
                </span>
              )}
            </div>
          )}

          {/* Expiration warning */}
          {showExpirationWarning && (
            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-300 rounded text-xs">
              ⚠️ {locale === 'pl' 
                ? 'Niektóre licencje wygasają w ciągu 30 dni' 
                : 'Some licenses expiring within 30 days'
              }
            </div>
          )}

          {/* Territory & Duration summary */}
          {status === 'ACTIVE_LICENSES' && (
            <div className="mt-3 space-y-1 text-xs opacity-80">
              {order.licenseTerritorySummary && (
                <div>
                  🌍 {locale === 'pl' ? 'Terytorium:' : 'Territory:'} {order.licenseTerritorySummary}
                </div>
              )}
              {order.licenseDurationSummary && order.licenseDurationSummary.earliestExpiration && (
                <div>
                  📅 {locale === 'pl' ? 'Ważne do:' : 'Valid until:'}{' '}
                  {new Date(order.licenseDurationSummary.earliestExpiration).toLocaleDateString(locale)}
                  {order.licenseDurationSummary.isPerpetual && (
                    <span className="ml-1">({locale === 'pl' ? 'niektóre bezterminowe' : 'some perpetual'})</span>
                  )}
                </div>
              )}
              {order.licenseMediaSummary && order.licenseMediaSummary.length > 0 && (
                <div>
                  📺 {locale === 'pl' ? 'Media:' : 'Media:'} {order.licenseMediaSummary.join(', ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
