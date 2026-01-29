/**
 * SLA WIDGET - Timer pokazujący SLA i następną aktualizację
 * 
 * Wyświetla:
 * - "Odpowiadamy w <2h (dni robocze)"
 * - "Najbliższa aktualizacja statusu: za 01:12:45"
 * - Jeśli jest wątek czekający: "Czekamy na decyzję: [nazwa]"
 */

import { useEffect, useState } from 'react';
import { Clock, AlertCircle, CheckCircle } from 'lucide-react';

type SLAWidgetProps = {
  nextUpdateAt?: string; // ISO timestamp
  waitingForDecision?: string; // Nazwa decyzji czekającej
  slaStatus?: 'normal' | 'urgent' | 'offline'; // normal = w SLA, urgent = po SLA, offline = weekend
};

export function SLAWidget({
  nextUpdateAt,
  waitingForDecision,
  slaStatus = 'normal',
}: SLAWidgetProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    if (!nextUpdateAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const target = new Date(nextUpdateAt).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeRemaining('już niedługo');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(
        `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [nextUpdateAt]);

  const getStatusColors = () => {
    switch (slaStatus) {
      case 'urgent':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-700',
          icon: 'text-red-600',
        };
      case 'offline':
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-700',
          icon: 'text-gray-600',
        };
      default:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-700',
          icon: 'text-blue-600',
        };
    }
  };

  const colors = getStatusColors();

  return (
    <div
      className={`
        ${colors.bg} border ${colors.border} rounded-xl p-4
      `}
    >
      <div className="space-y-3">
        {/* SLA Response Time */}
        <div className="flex items-center gap-3">
          <div className={`flex-shrink-0 ${colors.icon}`}>
            {slaStatus === 'urgent' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <CheckCircle className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1">
            <p className={`text-sm font-medium ${colors.text}`}>
              {slaStatus === 'offline'
                ? 'Biuro niedostępne (weekend)'
                : slaStatus === 'urgent'
                ? 'SLA przekroczone - kontaktujemy się wkrótce'
                : 'Odpowiadamy w <2h (dni robocze)'}
            </p>
          </div>
        </div>

        {/* Next Update Timer */}
        {nextUpdateAt && timeRemaining && (
          <div className="flex items-center gap-3">
            <div className={`flex-shrink-0 ${colors.icon}`}>
              <Clock className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className={`text-sm ${colors.text}`}>
                Najbliższa aktualizacja statusu:{' '}
                <span className="font-mono font-bold">{timeRemaining}</span>
              </p>
            </div>
          </div>
        )}

        {/* Waiting for Decision */}
        {waitingForDecision && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Czekamy na decyzję: <span className="font-semibold text-gray-900">{waitingForDecision}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
