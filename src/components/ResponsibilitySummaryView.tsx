import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle, AlertCircle, Users, User } from 'lucide-react';
import { ResponsibilitySummary } from '../types/briefing';
import { motion } from 'motion/react';

type ResponsibilitySummaryViewProps = {
  summary: ResponsibilitySummary;
  language?: 'pl' | 'en';
  compact?: boolean;
};

export function ResponsibilitySummaryView({
  summary,
  language = 'pl',
  compact = false,
}: ResponsibilitySummaryViewProps) {
  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Kto za co odpowiada?', en: 'Who is Responsible for What?' },
      hitroResponsible: { pl: 'HITRO odpowiada za', en: 'HITRO is Responsible for' },
      clientResponsible: {
        pl: 'Klient odpowiada za',
        en: 'Client is Responsible for',
      },
      noClientResponsibilities: {
        pl: 'Wszystko jest po stronie HITRO ✓',
        en: 'Everything is on HITRO side ✓',
      },
      fullService: {
        pl: 'Pełna obsługa projektu',
        en: 'Full service project',
      },
    };
    return translations[key]?.[language] || key;
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {/* HITRO Responsibilities - Compact */}
        {summary.hitroResponsibilities.length > 0 && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900 mb-1">
                {t('hitroResponsible')}:
              </p>
              <div className="flex flex-wrap gap-1">
                {summary.hitroResponsibilities.slice(0, 5).map((resp) => (
                  <Badge key={resp.element} variant="outline" className="text-xs">
                    {resp.element}
                  </Badge>
                ))}
                {summary.hitroResponsibilities.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{summary.hitroResponsibilities.length - 5}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Client Responsibilities - Compact */}
        {summary.clientResponsibilities.length > 0 ? (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900 mb-1">
                {t('clientResponsible')}:
              </p>
              <div className="flex flex-wrap gap-1">
                {summary.clientResponsibilities.map((resp) => (
                  <Badge
                    key={resp.element}
                    className="text-xs bg-orange-100 text-orange-800"
                  >
                    {resp.element}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-sm text-green-800 font-semibold">
              {t('noClientResponsibilities')}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
          <Users className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold">{t('title')}</h3>
          <p className="text-sm text-gray-600">
            {language === 'pl'
              ? 'Przejrzysta dystrybucja odpowiedzialności'
              : 'Clear distribution of responsibilities'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* HITRO Responsibilities */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <h4 className="font-bold text-lg">{t('hitroResponsible')}</h4>
          </div>

          <div className="space-y-3">
            {summary.hitroResponsibilities.length > 0 ? (
              summary.hitroResponsibilities.map((resp, index) => (
                <motion.div
                  key={resp.element}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100"
                >
                  <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-indigo-900">
                      {resp.element}
                    </p>
                    <p className="text-xs text-indigo-700 mt-1">{resp.description}</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic">
                {language === 'pl'
                  ? 'Brak odpowiedzialności po stronie HITRO'
                  : 'No HITRO responsibilities'}
              </p>
            )}
          </div>
        </div>

        {/* Client Responsibilities */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-orange-600" />
            </div>
            <h4 className="font-bold text-lg">{t('clientResponsible')}</h4>
          </div>

          <div className="space-y-3">
            {summary.clientResponsibilities.length > 0 ? (
              summary.clientResponsibilities.map((resp, index) => (
                <motion.div
                  key={resp.element}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-orange-900">
                      {resp.element}
                    </p>
                    <p className="text-xs text-orange-700 mt-1">{resp.description}</p>
                    {resp.reason && (
                      <p className="text-xs text-orange-600 mt-1 italic">
                        {language === 'pl' ? 'Powód: ' : 'Reason: '}
                        {resp.reason}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="font-semibold text-green-900">{t('fullService')}</p>
                </div>
                <p className="text-xs text-green-700">
                  {t('noClientResponsibilities')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="mt-6 p-4 bg-gray-100 border-l-4 border-gray-400 rounded">
        <p className="text-xs font-bold text-gray-900 mb-1">
          {language === 'pl' ? '📋 WAŻNE' : '📋 IMPORTANT'}
        </p>
        <p className="text-xs text-gray-700">
          {language === 'pl'
            ? 'Elementy po stronie klienta muszą być dostarczone na czas i w odpowiedniej jakości. Opóźnienia lub problemy z tymi elementami mogą wpłynąć na timeline i koszty projektu.'
            : 'Client-side elements must be delivered on time and in appropriate quality. Delays or issues with these elements may affect project timeline and costs.'}
        </p>
      </div>
    </Card>
  );
}
