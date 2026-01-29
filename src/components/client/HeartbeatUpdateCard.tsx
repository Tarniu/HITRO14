/**
 * HEARTBEAT UPDATE CARD
 * 
 * Maksymalnie 1x/24h, gdy brak zmian
 * "Status: wszystko zgodnie z planem"
 */

import { Heart, CheckCircle, ArrowRight } from 'lucide-react';

type HeartbeatUpdateCardProps = {
  currentMilestone: string;
  nextMilestone: string;
  projectName: string;
  timestamp: string;
  onViewProject?: () => void;
};

export function HeartbeatUpdateCard({
  currentMilestone,
  nextMilestone,
  projectName,
  timestamp,
  onViewProject,
}: HeartbeatUpdateCardProps) {
  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
          <Heart className="w-6 h-6 text-green-600 animate-pulse" />
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Status: wszystko zgodnie z planem
            </h3>
          </div>

          <p className="text-sm text-gray-700 mb-3">
            <span className="font-medium">Aktualnie:</span> {currentMilestone}
          </p>

          <p className="text-sm text-gray-700 mb-4">
            <span className="font-medium">Następne:</span> {nextMilestone}
          </p>

          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Aktualizacja z {new Date(timestamp).toLocaleString('pl-PL')}
            </p>

            {onViewProject && (
              <button
                onClick={onViewProject}
                className="flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800 transition-colors"
              >
                Zobacz projekt
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
