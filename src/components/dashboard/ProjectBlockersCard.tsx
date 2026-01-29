/**
 * PROJECT BLOCKERS CARD - Wyświetla co blokuje projekt
 * 
 * Pokazuje listę blockerów w zależności od roli użytkownika
 * (różne opisy dla klienta / talentu / admina)
 */

import { ProjectBlocker, ViewMode } from '../../types/core';
import { AlertCircle, AlertTriangle, Info, XCircle } from 'lucide-react';
import { motion } from 'motion/react';

type ProjectBlockersCardProps = {
  blockers: ProjectBlocker[];
  viewMode: ViewMode;
  onBlockerClick?: (blocker: ProjectBlocker) => void;
};

export function ProjectBlockersCard({ blockers, viewMode, onBlockerClick }: ProjectBlockersCardProps) {
  if (blockers.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border-2 border-orange-200 rounded-xl p-6"
    >
      <div className="flex items-center gap-3 mb-4">
        <AlertTriangle className="w-6 h-6 text-orange-600" />
        <h3 className="text-lg font-bold text-gray-900">
          {viewMode === 'client' && 'Co wymaga Twojej uwagi'}
          {viewMode === 'talent' && 'Ograniczenia projektu'}
          {(viewMode === 'admin' || viewMode === 'production_manager') && 'Blokery projektu'}
        </h3>
      </div>

      <div className="space-y-3">
        {blockers.map((blocker, index) => (
          <motion.div
            key={blocker.type}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
              p-4 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md
              ${getSeverityColors(blocker.severity).bg}
              ${getSeverityColors(blocker.severity).border}
            `}
            onClick={() => onBlockerClick && onBlockerClick(blocker)}
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {getSeverityIcon(blocker.severity)}
              </div>

              {/* Content */}
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 mb-1">
                  {getBlockerTitle(blocker, viewMode)}
                </h4>
                <p className="text-sm text-gray-700">
                  {getBlockerDescription(blocker, viewMode)}
                </p>
                
                {blocker.estimatedImpactDays && blocker.estimatedImpactDays > 0 && blocker.estimatedImpactDays < 999 && (
                  <p className="text-xs text-gray-600 mt-2">
                    ⏱ Potencjalne opóźnienie: ~{blocker.estimatedImpactDays} {blocker.estimatedImpactDays === 1 ? 'dzień' : 'dni'}
                  </p>
                )}
              </div>

              {/* CTA if available */}
              {blocker.actionLabel && (viewMode === 'admin' || viewMode === 'production_manager' || viewMode === 'client') && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onBlockerClick) {
                      onBlockerClick(blocker);
                    }
                  }}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${getSeverityButtonColors(blocker.severity)}
                  `}
                >
                  {blocker.actionLabel}
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Info for talents */}
      {viewMode === 'talent' && blockers.length > 0 && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            💡 Te ograniczenia są poza Twoją kontrolą. Opiekun produkcji pracuje nad ich rozwiązaniem. 
            Możesz skupić się na swoich zadaniach lub innych projektach.
          </p>
        </div>
      )}
    </motion.div>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function getBlockerTitle(blocker: ProjectBlocker, viewMode: ViewMode): string {
  switch (viewMode) {
    case 'client':
      return blocker.titleForClient;
    case 'talent':
      return blocker.titleForTalent;
    case 'admin':
    case 'production_manager':
      return blocker.titleForAdmin;
    default:
      return blocker.titleForAdmin;
  }
}

function getBlockerDescription(blocker: ProjectBlocker, viewMode: ViewMode): string {
  switch (viewMode) {
    case 'client':
      return blocker.descriptionForClient;
    case 'talent':
      return blocker.descriptionForTalent;
    case 'admin':
    case 'production_manager':
      return blocker.descriptionForAdmin;
    default:
      return blocker.descriptionForAdmin;
  }
}

function getSeverityColors(severity: string): { bg: string; border: string } {
  switch (severity) {
    case 'CRITICAL':
      return { bg: 'bg-red-50', border: 'border-l-red-600' };
    case 'HIGH':
      return { bg: 'bg-orange-50', border: 'border-l-orange-600' };
    case 'MEDIUM':
      return { bg: 'bg-yellow-50', border: 'border-l-yellow-600' };
    default:
      return { bg: 'bg-blue-50', border: 'border-l-blue-600' };
  }
}

function getSeverityIcon(severity: string) {
  switch (severity) {
    case 'CRITICAL':
      return <XCircle className="w-5 h-5 text-red-600" />;
    case 'HIGH':
      return <AlertCircle className="w-5 h-5 text-orange-600" />;
    case 'MEDIUM':
      return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
    default:
      return <Info className="w-5 h-5 text-blue-600" />;
  }
}

function getSeverityButtonColors(severity: string): string {
  switch (severity) {
    case 'CRITICAL':
      return 'bg-red-600 text-white hover:bg-red-700';
    case 'HIGH':
      return 'bg-orange-600 text-white hover:bg-orange-700';
    case 'MEDIUM':
      return 'bg-yellow-600 text-white hover:bg-yellow-700';
    default:
      return 'bg-blue-600 text-white hover:bg-blue-700';
  }
}