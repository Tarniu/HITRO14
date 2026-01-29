import { TalentReliabilityMetrics, ReliabilityBadge } from '../../types/userProfile';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, Ban } from 'lucide-react';

type TalentReliabilityDashboardProps = {
  metrics: TalentReliabilityMetrics;
  badge: ReliabilityBadge;
};

export function TalentReliabilityDashboard({ metrics, badge }: TalentReliabilityDashboardProps) {
  const getBadgeIcon = (badge: ReliabilityBadge) => {
    switch (badge) {
      case 'Wysoka':
        return '⭐⭐⭐';
      case 'Średnia':
        return '⭐⭐';
      case 'Weryfikowana':
        return '⭐';
      case 'Nowy':
        return '🆕';
    }
  };

  const getBadgeColor = (badge: ReliabilityBadge) => {
    switch (badge) {
      case 'Wysoka':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Średnia':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Weryfikowana':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Nowy':
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg text-gray-900 mb-4">Niezawodność Konsultacji</h3>

      {/* Main Stats Card */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6 mb-4">
        {/* Badge */}
        <div className="flex items-center justify-between mb-6">
          <div className={`px-4 py-2 rounded-lg border-2 ${getBadgeColor(badge)}`}>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getBadgeIcon(badge)}</span>
              <div>
                <p className="text-xs font-medium">Reliability Badge</p>
                <p className="font-semibold">{badge}</p>
              </div>
            </div>
          </div>
          
          {metrics.isOnProbation && (
            <div className="px-4 py-2 bg-red-100 text-red-800 rounded-lg border-2 border-red-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <div>
                  <p className="text-xs font-medium">Status</p>
                  <p className="font-semibold">Probation</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* On-time Rate */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">On-time rate</span>
            <span className="font-bold text-2xl text-gray-900">{metrics.onTimeRate.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all ${
                metrics.onTimeRate >= 95 ? 'bg-green-500' :
                metrics.onTimeRate >= 85 ? 'bg-blue-500' :
                'bg-orange-500'
              }`}
              style={{ width: `${metrics.onTimeRate}%` }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-xs text-green-700 font-medium">Punktualne</span>
            </div>
            <p className="text-2xl font-bold text-green-900">
              {metrics.totalConsultations - metrics.noShowCount - metrics.lateCount}
            </p>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-orange-600" />
              <span className="text-xs text-orange-700 font-medium">Spóźnione</span>
            </div>
            <p className="text-2xl font-bold text-orange-900">{metrics.lateCount}</p>
            {metrics.averageLateMinutes > 0 && (
              <p className="text-xs text-orange-600">śr. {metrics.averageLateMinutes} min</p>
            )}
          </div>

          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Ban className="w-4 h-4 text-red-600" />
              <span className="text-xs text-red-700 font-medium">No-show</span>
            </div>
            <p className="text-2xl font-bold text-red-900">{metrics.noShowCount}</p>
            {metrics.lastNoShowDate && (
              <p className="text-xs text-red-600">ostatni: {new Date(metrics.lastNoShowDate).toLocaleDateString('pl-PL')}</p>
            )}
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-blue-700 font-medium">Emergency</span>
            </div>
            <p className="text-2xl font-bold text-blue-900">{metrics.emergencyCount}</p>
          </div>
        </div>

        {/* Total */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Łączna liczba konsultacji</span>
            <span className="font-bold text-lg text-gray-900">{metrics.totalConsultations}</span>
          </div>
        </div>
      </div>

      {/* Probation Warning */}
      {metrics.isOnProbation && metrics.probationUntil && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Status: Probation</h4>
              <p className="text-sm text-red-700 mb-3">
                {metrics.lastNoShowDate && `Przyczyna: No-show w konsultacji (${new Date(metrics.lastNoShowDate).toLocaleDateString('pl-PL')})`}
              </p>
              <div className="space-y-2 text-sm text-red-700">
                <p>• Twoje konsultacje wymagają akceptacji PM</p>
                <p>• Badge: "Weryfikowana" ⭐</p>
                <p>• Po 2 konsultacjach bez problemów — wracasz do normalnego statusu</p>
              </div>
              <div className="mt-3 pt-3 border-t border-red-200">
                <p className="text-xs text-red-600">
                  Probation kończy się: {new Date(metrics.probationUntil).toLocaleDateString('pl-PL', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors">
              Kontakt z PM
            </button>
            <button className="px-4 py-2 bg-white text-red-700 border border-red-300 rounded-lg text-sm hover:bg-red-50 transition-colors">
              Zobacz szczegóły
            </button>
          </div>
        </div>
      )}

      {/* Quality Review Warning */}
      {metrics.qualityReviewRequired && (
        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-orange-900 mb-1">Quality Review Required</h4>
              <p className="text-sm text-orange-700 mb-2">
                PM skontaktuje się z Tobą w ciągu 24h w celu omówienia sytuacji.
              </p>
              <p className="text-sm text-orange-700">
                Tymczasowo wstrzymujemy przypisywanie nowych konsultacji.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <button className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm hover:bg-orange-700 transition-colors">
              Kontakt z PM natychmiast
            </button>
          </div>
        </div>
      )}

      {/* Cannot Take Consultations */}
      {!metrics.canTakeConsultations && (
        <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Ban className="w-6 h-6 text-gray-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-1">Konsultacje zawieszone</h4>
              <p className="text-sm text-gray-700">
                Obecnie nie możesz brać nowych konsultacji. Skontaktuj się z PM w celu wyjaśnienia sytuacji.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Stats */}
      {metrics.monthlyStats && metrics.monthlyStats.length > 0 && (
        <div className="mt-4">
          <details className="bg-white rounded-lg border border-gray-200 p-4">
            <summary className="cursor-pointer text-sm font-medium text-gray-900 flex items-center justify-between">
              <span>Historia ostatnich miesięcy</span>
              <span className="text-gray-500">▼</span>
            </summary>
            <div className="mt-4 space-y-3">
              {metrics.monthlyStats.map((month) => (
                <div key={month.month} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{month.month}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-green-600">✓ {month.onTime}</span>
                    <span className="text-orange-600">⏰ {month.late}</span>
                    <span className="text-red-600">✗ {month.noShow}</span>
                    <span className="text-gray-500">({month.totalConsultations} total)</span>
                  </div>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
