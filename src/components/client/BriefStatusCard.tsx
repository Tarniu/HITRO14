import { AlertCircle, Sparkles, Edit3, Calendar } from 'lucide-react';
import { Order } from '../../App';

type BriefStatusCardProps = {
  order: Order;
  onFillBrief: () => void;
  onScheduleConsultation: () => void;
};

export function BriefStatusCard({ order, onFillBrief, onScheduleConsultation }: BriefStatusCardProps) {
  const completeness = order.brief?.completenessScore || 0;
  const hasConsultation = order.consultation && 
    (order.consultation.status === 'SCHEDULED' || order.consultation.status === 'COMPLETED');

  // Don't show if brief is strong enough
  if (completeness >= 70) return null;

  // Don't show if project is already completed/cancelled
  if (order.status === 'completed' || order.status === 'cancelled' || order.status === 'archived') {
    return null;
  }

  const getSeverity = () => {
    if (completeness < 30) return 'critical';
    if (completeness < 50) return 'warning';
    return 'info';
  };

  const severity = getSeverity();

  const severityConfig = {
    critical: {
      bgGradient: 'from-red-50 to-orange-50',
      border: 'border-red-300',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      textColor: 'text-red-800',
      buttonPrimary: 'bg-red-600 hover:bg-red-700',
      buttonSecondary: 'border-red-300 text-red-700 hover:bg-red-50',
    },
    warning: {
      bgGradient: 'from-amber-50 to-yellow-50',
      border: 'border-amber-300',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      titleColor: 'text-amber-900',
      textColor: 'text-amber-800',
      buttonPrimary: 'bg-amber-600 hover:bg-amber-700',
      buttonSecondary: 'border-amber-300 text-amber-700 hover:bg-amber-50',
    },
    info: {
      bgGradient: 'from-blue-50 to-indigo-50',
      border: 'border-blue-300',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      textColor: 'text-blue-800',
      buttonPrimary: 'bg-blue-600 hover:bg-blue-700',
      buttonSecondary: 'border-blue-300 text-blue-700 hover:bg-blue-50',
    },
  };

  const config = severityConfig[severity];

  return (
    <div className={`bg-gradient-to-r ${config.bgGradient} border-2 ${config.border} rounded-xl p-6 mb-6`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 ${config.iconBg} rounded-full flex items-center justify-center flex-shrink-0`}>
          <AlertCircle className={`w-6 h-6 ${config.iconColor}`} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className={`font-bold mb-2 ${config.titleColor}`}>
            {completeness < 30 && 'Brief projektu wymaga uzupełnienia'}
            {completeness >= 30 && completeness < 50 && 'Brief projektu jest niekompletny'}
            {completeness >= 50 && completeness < 70 && 'Brief projektu można poprawić'}
          </h3>

          <p className={`text-sm mb-4 ${config.textColor}`}>
            {completeness < 30 && (
              <>
                Twój brief dla projektu <strong>"{order.packageName}"</strong> jest bardzo niepełny ({completeness}%). 
                Zespół potrzebuje więcej informacji o celu projektu, grupie docelowej i kluczowych komunikatach, 
                aby zaprojektować odpowiedni film.
              </>
            )}
            {completeness >= 30 && completeness < 50 && (
              <>
                Brief projektu <strong>"{order.packageName}"</strong> zawiera podstawy ({completeness}%), 
                ale brakuje kluczowych szczegółów. Uzupełnij informacje o stylu wizualnym, kanałach dystrybucji 
                i inspiracjach, aby zespół mógł stworzyć dokładnie to, czego potrzebujesz.
              </>
            )}
            {completeness >= 50 && completeness < 70 && (
              <>
                Brief projektu <strong>"{order.packageName}"</strong> jest OK ({completeness}%), 
                ale dodatkowe informacje pomogą zespołowi lepiej dopasować film do Twoich oczekiwań.
              </>
            )}
          </p>

          {/* Completion bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className={config.textColor}>Kompletność briefu</span>
              <span className={`font-bold ${config.titleColor}`}>{completeness}%</span>
            </div>
            <div className="h-2 bg-white/50 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all ${
                  severity === 'critical' ? 'bg-red-500' :
                  severity === 'warning' ? 'bg-amber-500' :
                  'bg-blue-500'
                }`}
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>

          {/* Consultation status if exists */}
          {hasConsultation && (
            <div className="mb-4 bg-gradient-to-r from-purple-100 to-indigo-100 border-2 border-purple-300 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-purple-900 font-bold mb-1">
                    {order.consultation!.status === 'SCHEDULED' && (
                      <>
                        Masz umówioną konsultację briefu na{' '}
                        <span className="text-purple-700">
                          {new Date(order.consultation!.scheduledStart!).toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'long',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </>
                    )}
                    {order.consultation!.status === 'COMPLETED' && (
                      <>Konsultacja briefu zakończona</>
                    )}
                  </p>
                  {order.consultation!.status === 'SCHEDULED' && (
                    <p className="text-xs text-purple-700 mt-1">
                      Możesz już teraz częściowo uzupełnić brief samodzielnie - konsultacja będzie bardziej efektywna!
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onFillBrief}
              className={`px-5 py-2.5 ${config.buttonPrimary} text-white rounded-lg font-medium transition-all flex items-center gap-2 shadow-sm hover:shadow`}
            >
              <Edit3 className="w-4 h-4" />
              Uzupełnij brief samodzielnie
            </button>

            {!hasConsultation && (
              <button
                onClick={onScheduleConsultation}
                className={`px-5 py-2.5 bg-white border-2 ${config.buttonSecondary} rounded-lg font-medium transition-all flex items-center gap-2`}
              >
                <Sparkles className="w-4 h-4" />
                Umów konsultację z producentem
              </button>
            )}
          </div>

          {/* Help text */}
          <p className="text-xs text-gray-600 mt-3">
            💡 <strong>Wskazówka:</strong> Im pełniejszy brief, tym lepiej dopasowany będzie film do Twoich potrzeb 
            i tym szybciej rozpoczniemy produkcję.
          </p>
        </div>
      </div>
    </div>
  );
}