import { useState, useEffect } from 'react';
import { Award, CheckCircle, Zap, TrendingUp, X } from 'lucide-react';
import { KudosEvent } from '../../types/nudges';
import { Card } from '../ui/card';

interface KudosToastProps {
  kudos: KudosEvent;
  onDismiss: (kudosId: string) => void;
  autoHideMs?: number;
}

export function KudosToast({ kudos, onDismiss, autoHideMs = 8000 }: KudosToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Entrance animation
    setTimeout(() => setIsVisible(true), 100);

    // Auto-hide
    if (autoHideMs > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideMs);
      return () => clearTimeout(timer);
    }
  }, [autoHideMs]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss(kudos.id);
    }, 300);
  };

  const getKudosStyle = () => {
    switch (kudos.type) {
      case 'FAST_RESPONSE':
        return {
          gradient: 'from-blue-500 to-purple-500',
          icon: Zap,
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600'
        };
      case 'EXCELLENT_DELIVERY':
        return {
          gradient: 'from-green-500 to-emerald-500',
          icon: CheckCircle,
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600'
        };
      case 'HELPFUL_FEEDBACK':
        return {
          gradient: 'from-purple-500 to-pink-500',
          icon: Award,
          iconBg: 'bg-purple-100',
          iconColor: 'text-purple-600'
        };
      case 'RELIABLE_PARTNER':
        return {
          gradient: 'from-orange-500 to-red-500',
          icon: TrendingUp,
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600'
        };
      case 'STREAK_MILESTONE':
        return {
          gradient: 'from-yellow-500 to-orange-500',
          icon: Award,
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600'
        };
    }
  };

  const style = getKudosStyle();
  const Icon = style.icon;

  return (
    <div
      className={`fixed top-20 right-6 z-50 transition-all duration-300 ${
        isVisible && !isExiting
          ? 'translate-x-0 opacity-100'
          : 'translate-x-full opacity-0'
      }`}
    >
      <Card className="w-96 overflow-hidden border-0 shadow-2xl">
        {/* Gradient header */}
        <div className={`h-2 bg-gradient-to-r ${style.gradient}`} />

        <div className="p-5">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={`w-12 h-12 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-6 h-6 ${style.iconColor}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-medium text-gray-900">
                  Recognition Earned! ✨
                </h3>
                <button
                  onClick={handleDismiss}
                  className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <p className="text-sm text-gray-700 mb-3">
                {kudos.message}
              </p>

              {kudos.impact && (
                <div className="p-2.5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-900">
                    <strong>Impact:</strong> {kudos.impact}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar (auto-hide indicator) */}
        {autoHideMs > 0 && (
          <div className="h-1 bg-gray-100">
            <div
              className={`h-full bg-gradient-to-r ${style.gradient}`}
              style={{
                animation: `shrink ${autoHideMs}ms linear forwards`
              }}
            />
          </div>
        )}
      </Card>

      <style jsx>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * KudosToastContainer - manages multiple kudos toasts
 */

interface KudosToastContainerProps {
  kudosList: KudosEvent[];
  onDismiss: (kudosId: string) => void;
}

export function KudosToastContainer({ kudosList, onDismiss }: KudosToastContainerProps) {
  // Show only unshown kudos
  const activeKudos = kudosList.filter(k => !k.shownToUser);

  return (
    <>
      {activeKudos.map((kudos, index) => (
        <div
          key={kudos.id}
          style={{
            position: 'fixed',
            top: `${80 + index * 140}px`,  // Stack vertically with 140px spacing
            right: '24px',
            zIndex: 50 - index
          }}
        >
          <KudosToast kudos={kudos} onDismiss={onDismiss} />
        </div>
      ))}
    </>
  );
}
