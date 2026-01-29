import { Order } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { Globe, Calendar, Tv, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';

type LicenseUsagePanelProps = {
  order: Order;
};

export const LicenseUsagePanel = ({ order }: LicenseUsagePanelProps) => {
  const { locale } = useI18n();

  const fees = order.financials?.licensingFees || [];
  const activeFees = fees.filter(f => f.status === 'PAID');
  const status = order.licensingStatus || 'NOT_REQUIRED';

  // Calculate usage rights
  const territories = [...new Set(activeFees.map(f => {
    if (f.territory === 'CUSTOM' && f.territoryCustom) return f.territoryCustom;
    const labels: Record<string, string> = {
      PL: locale === 'pl' ? 'Polska' : 'Poland',
      EU: locale === 'pl' ? 'Unia Europejska' : 'European Union',
      WORLD: locale === 'pl' ? 'Cały świat' : 'Worldwide',
    };
    return labels[f.territory] || f.territory;
  }))];

  const allMedia = new Set<string>();
  activeFees.forEach(f => f.media.forEach(m => allMedia.add(m)));
  const media = Array.from(allMedia);

  const getMediaLabel = (m: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      TV: { pl: 'Telewizja', en: 'Television' },
      ONLINE: { pl: 'Online', en: 'Online' },
      SOCIAL: { pl: 'Social Media', en: 'Social Media' },
      DOOH: { pl: 'DOOH (Digital Out Of Home)', en: 'DOOH (Digital Out Of Home)' },
      CINEMA: { pl: 'Kino', en: 'Cinema' },
      PRINT: { pl: 'Druk', en: 'Print' },
      ALL: { pl: 'Wszystkie kanały', en: 'All channels' },
    };
    return labels[m]?.[locale] || m;
  };

  // Calculate expiration
  const now = new Date();
  let earliestExpiration: Date | null = null;
  let latestExpiration: Date | null = null;
  let hasPerpetual = false;
  let daysUntilExpiration = Infinity;

  activeFees.forEach(fee => {
    if (!fee.durationMonths) {
      hasPerpetual = true;
      return;
    }

    const paidDate = fee.paidAt ? new Date(fee.paidAt) : new Date();
    const expirationDate = new Date(paidDate);
    expirationDate.setMonth(expirationDate.getMonth() + fee.durationMonths);

    if (!earliestExpiration || expirationDate < earliestExpiration) {
      earliestExpiration = expirationDate;
    }
    if (!latestExpiration || expirationDate > latestExpiration) {
      latestExpiration = expirationDate;
    }

    const days = (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (days < daysUntilExpiration) {
      daysUntilExpiration = days;
    }
  });

  const expiringIn30Days = daysUntilExpiration <= 30 && daysUntilExpiration > 0;
  const expired = daysUntilExpiration <= 0;

  // Warning state
  const hasWarning = status !== 'ACTIVE_LICENSES' || expiringIn30Days || expired;

  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Globe className="w-5 h-5" />
          {locale === 'pl' 
            ? '🌍 Gdzie i jak możesz legalnie używać tego filmu?' 
            : '🌍 Where and how can you legally use this film?'
          }
        </h3>
      </div>

      <div className="p-6 space-y-6">
        {/* ========================================
            WARNING BANNER
            ======================================== */}
        {hasWarning && (
          <div className={`rounded-lg p-4 border-2 ${
            status !== 'ACTIVE_LICENSES' || expired
              ? 'bg-red-50 border-red-400'
              : 'bg-yellow-50 border-yellow-400'
          }`}>
            <div className="flex items-start gap-3">
              {status !== 'ACTIVE_LICENSES' || expired ? (
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
              )}
              <div className="flex-1">
                {status !== 'ACTIVE_LICENSES' && !expired && (
                  <div>
                    <div className="font-bold text-red-900 mb-1">
                      {locale === 'pl' 
                        ? '⚠️ Uwaga: licencje nie są w pełni aktywne' 
                        : '⚠️ Warning: licenses are not fully active'
                      }
                    </div>
                    <p className="text-sm text-red-800">
                      {locale === 'pl' 
                        ? 'Ten film nie może być jeszcze w pełni legalnie eksploatowany. Dokończ proces akceptacji i płatności licencji.' 
                        : 'This film cannot yet be fully legally exploited. Complete the license acceptance and payment process.'
                      }
                    </p>
                  </div>
                )}
                
                {expired && (
                  <div>
                    <div className="font-bold text-red-900 mb-1">
                      {locale === 'pl' 
                        ? '🚫 Licencje wygasły' 
                        : '🚫 Licenses expired'
                      }
                    </div>
                    <p className="text-sm text-red-800 mb-2">
                      {locale === 'pl' 
                        ? 'Licencje do tego filmu wygasły. Nie możesz już legalnie używać tego materiału.' 
                        : 'Licenses for this film have expired. You can no longer legally use this material.'
                      }
                    </p>
                    <button className="text-sm font-medium text-red-900 underline hover:no-underline">
                      {locale === 'pl' 
                        ? 'Skontaktuj się w sprawie przedłużenia licencji →' 
                        : 'Contact us about license renewal →'
                      }
                    </button>
                  </div>
                )}
                
                {!expired && expiringIn30Days && status === 'ACTIVE_LICENSES' && (
                  <div>
                    <div className="font-bold text-yellow-900 mb-1">
                      {locale === 'pl' 
                        ? `⏰ Licencje wygasają za ${Math.ceil(daysUntilExpiration)} dni` 
                        : `⏰ Licenses expiring in ${Math.ceil(daysUntilExpiration)} days`
                      }
                    </div>
                    <p className="text-sm text-yellow-800 mb-2">
                      {locale === 'pl' 
                        ? 'Jeśli chcesz dalej używać tego filmu po tej dacie, skontaktuj się z nami w sprawie przedłużenia licencji.' 
                        : 'If you want to continue using this film after this date, contact us about license renewal.'
                      }
                    </p>
                    <button className="text-sm font-medium text-yellow-900 underline hover:no-underline">
                      {locale === 'pl' 
                        ? 'Przedłuż licencje teraz →' 
                        : 'Renew licenses now →'
                      }
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================
            ACTIVE LICENSES - USAGE RIGHTS
            ======================================== */}
        {status === 'ACTIVE_LICENSES' && activeFees.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span className="font-bold">
                {locale === 'pl' 
                  ? 'Możesz legalnie używać tego filmu w następującym zakresie:' 
                  : 'You can legally use this film in the following scope:'
                }
              </span>
            </div>

            {/* Territory */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-start gap-3">
                <Globe className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <div className="font-bold text-blue-900 mb-2">
                    {locale === 'pl' ? '🌍 Terytorium' : '🌍 Territory'}
                  </div>
                  <div className="text-sm text-blue-800">
                    {territories.length === 0 ? (
                      <span className="italic">
                        {locale === 'pl' ? 'Brak aktywnych licencji' : 'No active licenses'}
                      </span>
                    ) : territories.length === 1 && territories[0].includes(locale === 'pl' ? 'Cały świat' : 'Worldwide') ? (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🌎</span>
                        <span className="font-medium">{territories[0]}</span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {territories.map(t => (
                          <span key={t} className="px-3 py-1 bg-blue-100 text-blue-900 rounded-full font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Duration */}
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <div className="font-bold text-purple-900 mb-2">
                    {locale === 'pl' ? '📅 Okres licencji' : '📅 License period'}
                  </div>
                  <div className="text-sm text-purple-800 space-y-2">
                    {hasPerpetual && !earliestExpiration ? (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">♾️</span>
                        <span className="font-medium">
                          {locale === 'pl' 
                            ? 'Bezterminowo (perpetual license)' 
                            : 'Perpetual (unlimited time)'
                          }
                        </span>
                      </div>
                    ) : earliestExpiration ? (
                      <div className="space-y-1">
                        <div>
                          <span className="font-medium">
                            {locale === 'pl' ? 'Ważne do:' : 'Valid until:'}
                          </span>{' '}
                          <span className="text-purple-900 font-bold">
                            {earliestExpiration.toLocaleDateString(locale, { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </span>
                          {hasPerpetual && (
                            <span className="ml-2 text-xs">
                              ({locale === 'pl' ? 'niektóre licencje bezterminowe' : 'some licenses perpetual'})
                            </span>
                          )}
                        </div>
                        <div className="text-xs opacity-80">
                          {locale === 'pl' 
                            ? `Najwcześniejsza data wygaśnięcia (najsłabsze ogniwo)` 
                            : `Earliest expiration date (weakest link)`
                          }
                        </div>
                      </div>
                    ) : (
                      <span className="italic">
                        {locale === 'pl' ? 'Brak informacji o okresie' : 'No period information'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Media */}
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-start gap-3">
                <Tv className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <div className="font-bold text-green-900 mb-2">
                    {locale === 'pl' ? '📺 Kanały mediów' : '📺 Media channels'}
                  </div>
                  <div className="text-sm text-green-800">
                    {media.length === 0 ? (
                      <span className="italic">
                        {locale === 'pl' ? 'Brak aktywnych kanałów' : 'No active channels'}
                      </span>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {media.map(m => (
                          <div key={m} className="flex items-center gap-2 bg-green-100 rounded px-3 py-2">
                            <CheckCircle className="w-4 h-4 text-green-700 flex-shrink-0" />
                            <span className="font-medium text-green-900">{getMediaLabel(m)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================
            NO ACTIVE LICENSES
            ======================================== */}
        {activeFees.length === 0 && (
          <div className="text-center py-12">
            <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-600 mb-2">
              {locale === 'pl' 
                ? 'Brak aktywnych licencji' 
                : 'No active licenses'
              }
            </div>
            <p className="text-sm text-gray-500">
              {locale === 'pl' 
                ? 'Dokończ proces akceptacji i płatności aby uzyskać prawa do eksploatacji filmu.' 
                : 'Complete acceptance and payment process to gain film exploitation rights.'
              }
            </p>
          </div>
        )}

        {/* ========================================
            IMPORTANT NOTES
            ======================================== */}
        {status === 'ACTIVE_LICENSES' && activeFees.length > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="text-xs text-gray-700 space-y-1">
              <div className="font-bold mb-2">
                {locale === 'pl' ? '📋 Ważne informacje:' : '📋 Important information:'}
              </div>
              <div className="flex gap-2">
                <span>•</span>
                <span>
                  {locale === 'pl' 
                    ? 'Używanie filmu poza określonym zakresem (terytorium, okres, media) jest nielegalne i narusza prawa wykonawców.' 
                    : 'Using the film outside the specified scope (territory, period, media) is illegal and violates performers\' rights.'
                  }
                </span>
              </div>
              <div className="flex gap-2">
                <span>•</span>
                <span>
                  {locale === 'pl' 
                    ? 'Jeśli chcesz rozszerzyć zakres licencji (np. nowe terytorium, dłuższy okres), skontaktuj się z nami.' 
                    : 'If you want to extend the license scope (e.g., new territory, longer period), contact us.'
                  }
                </span>
              </div>
              <div className="flex gap-2">
                <span>•</span>
                <span>
                  {locale === 'pl' 
                    ? 'Data „ważne do" to najwcześniejsza data wygaśnięcia licencji któregokolwiek z wykonawców.' 
                    : 'The "valid until" date is the earliest expiration date of any performer\'s license.'
                  }
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
