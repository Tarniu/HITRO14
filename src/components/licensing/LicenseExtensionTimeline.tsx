import { LicensingFee, LicenseExtension } from '../../App';
import { Badge } from '../ui/badge';
import { Calendar, DollarSign, MapPin, ArrowRight, Clock, FileText } from 'lucide-react';
import { formatTimestampToLongDate } from '../../utils/dateUtils';

type LicenseExtensionTimelineProps = {
  fees: LicensingFee[];
  performerId: string;
  performerName: string;
};

export const LicenseExtensionTimeline = ({ 
  fees, 
  performerId,
  performerName 
}: LicenseExtensionTimelineProps) => {
  const { locale } = useI18n();
  const { formatPrice } = useCurrency();

  // Filter fees for this performer and sort by creation date
  const performerFees = fees
    .filter(f => f.performerId === performerId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  if (performerFees.length === 0) {
    return null;
  }

  // Separate original and extensions
  const originalFee = performerFees.find(f => f.feeType === 'TALENT_IMAGE_RIGHTS');
  const extensions = performerFees.filter(f => f.feeType === 'LICENSE_EXTENSION');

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

  const getTerritoryLabel = (territory: string, custom?: string) => {
    const labels: Record<string, { pl: string; en: string }> = {
      PL: { pl: 'Polska', en: 'Poland' },
      EU: { pl: 'Unia Europejska', en: 'European Union' },
      WORLD: { pl: 'Cały świat', en: 'Worldwide' },
      CUSTOM: { pl: custom || 'Niestandardowe', en: custom || 'Custom' },
    };
    return labels[territory]?.[locale] || territory;
  };

  return (
    <div className="bg-white border-2 border-blue-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {locale === 'pl' 
            ? `Historia licencji - ${performerName}` 
            : `License history - ${performerName}`
          }
        </h3>
      </div>

      <div className="p-6">
        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-blue-200" />

          <div className="space-y-6">
            {/* Original license */}
            {originalFee && (
              <div className="relative pl-16">
                {/* Timeline dot */}
                <div className="absolute left-4 top-3 w-4 h-4 bg-green-500 rounded-full border-4 border-white shadow" />
                
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-xs text-green-700 font-medium mb-1">
                        {formatTimestampToLongDate(originalFee.createdAt, locale === 'pl' ? 'pl-PL' : 'en-US')}
                      </div>
                      <h4 className="font-bold text-green-900">
                        {locale === 'pl' ? '🎬 Pierwotna licencja' : '🎬 Original license'}
                      </h4>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-900">
                        {formatPrice(originalFee.totalAmountGross, originalFee.currency)}
                      </div>
                      <div className="text-xs text-green-700">
                        {originalFee.status === 'PAID' 
                          ? (locale === 'pl' ? 'Opłacone' : 'Paid')
                          : (locale === 'pl' ? 'Oczekuje' : 'Pending')
                        }
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Okres' : 'Duration'}
                      </div>
                      <div className="font-medium text-gray-900">
                        {originalFee.duration}
                      </div>
                    </div>
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Terytorium' : 'Territory'}
                      </div>
                      <div className="font-medium text-gray-900 text-xs">
                        {getTerritoryLabel(originalFee.territory, originalFee.territoryCustom)}
                      </div>
                    </div>
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Media' : 'Media'}
                      </div>
                      <div className="font-medium text-gray-900 text-xs">
                        {originalFee.media.length} {locale === 'pl' ? 'kanały' : 'channels'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Extensions */}
            {extensions.map((extension, index) => (
              <div key={extension.id} className="relative pl-16">
                {/* Timeline dot */}
                <div className="absolute left-4 top-3 w-4 h-4 bg-blue-500 rounded-full border-4 border-white shadow" />
                
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-xs text-blue-700 font-medium mb-1">
                        {formatTimestampToLongDate(extension.createdAt, locale === 'pl' ? 'pl-PL' : 'en-US')}
                      </div>
                      <h4 className="font-bold text-blue-900 flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        {locale === 'pl' ? 'Rozszerzenie licencji' : 'License extension'} #{index + 1}
                      </h4>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-900">
                        {formatPrice(extension.totalAmountGross, extension.currency)}
                      </div>
                      <div className="text-xs text-blue-700">
                        {extension.status === 'PAID' 
                          ? (locale === 'pl' ? 'Opłacone' : 'Paid')
                          : (locale === 'pl' ? 'Oczekuje' : 'Pending')
                        }
                      </div>
                    </div>
                  </div>

                  {/* What changed */}
                  <div className="mb-3">
                    <div className="text-xs font-medium text-blue-900 mb-2">
                      {locale === 'pl' ? 'Co się zmieniło:' : 'What changed:'}
                    </div>
                    <div className="bg-white rounded-lg p-3 text-sm space-y-2">
                      {/* Territory comparison */}
                      {originalFee && extension.territory !== originalFee.territory && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            {getTerritoryLabel(originalFee.territory, originalFee.territoryCustom)}
                          </span>
                          <ArrowRight className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-900">
                            {getTerritoryLabel(extension.territory, extension.territoryCustom)}
                          </span>
                        </div>
                      )}

                      {/* Duration comparison */}
                      {originalFee && extension.duration !== originalFee.duration && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{originalFee.duration}</span>
                          <ArrowRight className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-900">{extension.duration}</span>
                        </div>
                      )}

                      {/* Media comparison */}
                      {originalFee && JSON.stringify(extension.media) !== JSON.stringify(originalFee.media) && (
                        <div className="flex items-start gap-2">
                          <Tv className="w-4 h-4 text-gray-400 mt-0.5" />
                          <div className="flex-1">
                            <div className="text-xs text-gray-500 mb-1">
                              {locale === 'pl' ? 'Dodano kanały:' : 'Added channels:'}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {extension.media
                                .filter(m => !originalFee.media.includes(m))
                                .map(m => (
                                  <span key={m} className="px-2 py-0.5 bg-blue-100 text-blue-900 rounded text-xs font-medium">
                                    {getMediaLabel(m)}
                                  </span>
                                ))
                              }
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {extension.notes && (
                        <div className="text-xs text-gray-700 italic pt-2 border-t">
                          "{extension.notes}"
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Current scope after extension */}
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Okres' : 'Duration'}
                      </div>
                      <div className="font-medium text-gray-900">
                        {extension.duration}
                      </div>
                    </div>
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Terytorium' : 'Territory'}
                      </div>
                      <div className="font-medium text-gray-900 text-xs">
                        {getTerritoryLabel(extension.territory, extension.territoryCustom)}
                      </div>
                    </div>
                    <div className="bg-white rounded px-3 py-2">
                      <div className="text-xs text-gray-500 mb-1">
                        {locale === 'pl' ? 'Media' : 'Media'}
                      </div>
                      <div className="font-medium text-gray-900 text-xs">
                        {extension.media.length} {locale === 'pl' ? 'kanały' : 'channels'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* No extensions message */}
            {extensions.length === 0 && originalFee && (
              <div className="relative pl-16">
                <div className="absolute left-4 top-3 w-4 h-4 bg-gray-300 rounded-full border-4 border-white shadow" />
                <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600">
                    {locale === 'pl' 
                      ? 'Brak rozszerzeń licencji' 
                      : 'No license extensions'
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};