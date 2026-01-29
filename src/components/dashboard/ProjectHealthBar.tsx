/**
 * PROJECT HEALTH BAR - Wizualizacja "zdrowia" projektu
 * 
 * Pokazuje:
 * - Health (0-100%) z kolorowym paskiem
 * - Progress (% zadań done)
 * - Czytelne etykiety
 */

import { TrendingUp, AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { motion } from 'motion/react';

type ProjectHealthBarProps = {
  health: number; // 0-100
  healthLabel: string;
  progress: number; // 0-100
  compact?: boolean; // Mniejsza wersja dla list
};

export function ProjectHealthBar({ health, healthLabel, progress, compact = false }: ProjectHealthBarProps) {
  const healthColor = getHealthColor(health);
  const healthIcon = getHealthIcon(health);

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        {/* Health indicator */}
        <div className="flex items-center gap-2">
          {healthIcon}
          <span className="text-sm font-medium text-gray-700">{health}%</span>
        </div>

        {/* Progress bar */}
        <div className="flex-1">
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${healthColor.bg}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>

        <span className="text-sm text-gray-600">{progress}%</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Health Score */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${healthColor.bg}`}>
            {healthIcon}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Zdrowie projektu</p>
            <p className={`text-2xl font-bold ${healthColor.text}`}>{health}%</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`font-bold ${healthColor.text}`}>{healthLabel}</p>
        </div>
      </div>

      {/* Health bar */}
      <div>
        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${healthColor.bg}`}
            initial={{ width: 0 }}
            animate={{ width: `${health}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Progress Score */}
      <div className="pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-600" />
            <p className="text-sm font-medium text-gray-600">Postęp projektu</p>
          </div>
          <p className="text-xl font-bold text-gray-900">{progress}%</p>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">Na podstawie zakończonych zadań</p>
      </div>
    </div>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function getHealthColor(health: number): { bg: string; text: string } {
  if (health >= 80) {
    return { bg: 'bg-green-500', text: 'text-green-700' };
  } else if (health >= 60) {
    return { bg: 'bg-blue-500', text: 'text-blue-700' };
  } else if (health >= 40) {
    return { bg: 'bg-orange-500', text: 'text-orange-700' };
  } else {
    return { bg: 'bg-red-500', text: 'text-red-700' };
  }
}

function getHealthIcon(health: number) {
  if (health >= 80) {
    return <CheckCircle className="w-6 h-6 text-white" />;
  } else if (health >= 60) {
    return <TrendingUp className="w-6 h-6 text-white" />;
  } else if (health >= 40) {
    return <AlertTriangle className="w-6 h-6 text-white" />;
  } else {
    return <AlertTriangle className="w-6 h-6 text-white animate-pulse" />;
  }
}
