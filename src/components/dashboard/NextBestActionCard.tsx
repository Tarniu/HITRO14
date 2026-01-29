/**
 * NEXT BEST ACTION CARD - Główne zalecane działanie dla użytkownika
 * 
 * Duży, wyraźny przycisk pokazujący JEDNO najważniejsze działanie
 * + lista secondary actions poniżej
 */

import { NextAction } from '../../types/core';
import { ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

type NextBestActionCardProps = {
  primaryAction?: NextAction;
  secondaryActions?: NextAction[];
  onActionClick: (action: NextAction) => void;
};

export function NextBestActionCard({ primaryAction, secondaryActions, onActionClick }: NextBestActionCardProps) {
  if (!primaryAction && (!secondaryActions || secondaryActions.length === 0)) {
    // All good - no actions needed
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6"
      >
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">Wszystko domknięte! 🎉</h3>
            <p className="text-gray-700">
              Nie ma nic pilnego do zrobienia. Projekt biegnie sprawnie – możesz odpocząć lub sprawdzić szczegóły.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* PRIMARY ACTION - Duży, wyraźny przycisk */}
      {primaryAction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`
            border-2 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-lg
            ${getPriorityColors(primaryAction.priority).bg}
            ${getPriorityColors(primaryAction.priority).border}
          `}
          onClick={() => onActionClick(primaryAction)}
        >
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={`
              flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center
              ${getPriorityColors(primaryAction.priority).icon}
            `}>
              {getPriorityIcon(primaryAction.priority)}
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-gray-900">{primaryAction.title}</h3>
                <span className={`
                  px-2 py-0.5 rounded text-xs font-bold uppercase
                  ${getPriorityBadgeColors(primaryAction.priority)}
                `}>
                  {getPriorityLabel(primaryAction.priority)}
                </span>
              </div>
              
              <p className="text-gray-700 mb-3">{primaryAction.description}</p>
              
              {primaryAction.benefit && (
                <div className="p-3 bg-white/60 rounded-lg border border-gray-200 mb-4">
                  <p className="text-sm text-gray-700">
                    <strong className="text-gray-900">💡 Co zyskujesz:</strong> {primaryAction.benefit}
                  </p>
                </div>
              )}

              {/* CTA Button */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onActionClick(primaryAction);
                }}
                className={`
                  px-6 py-3 rounded-lg font-bold transition-all flex items-center gap-2
                  ${getPriorityButtonColors(primaryAction.priority)}
                `}
              >
                {primaryAction.ctaLabel}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* SECONDARY ACTIONS - Smaller list */}
      {secondaryActions && secondaryActions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-2"
        >
          <p className="text-sm font-semibold text-gray-600 px-2">Inne rzeczy, które możesz zrobić:</p>
          {secondaryActions.map((action, index) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
              onClick={() => onActionClick(action)}
            >
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1">{action.title}</h4>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </div>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-indigo-100 hover:text-indigo-700 transition-all text-sm font-medium flex items-center gap-2">
                  {action.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ============================================================================
// Helper Functions - Priority styling
// ============================================================================

function getPriorityColors(priority: string): { bg: string; border: string; icon: string } {
  switch (priority) {
    case 'CRITICAL':
      return {
        bg: 'bg-gradient-to-r from-red-50 to-rose-50',
        border: 'border-red-300',
        icon: 'bg-red-600',
      };
    case 'HIGH':
      return {
        bg: 'bg-gradient-to-r from-orange-50 to-amber-50',
        border: 'border-orange-300',
        icon: 'bg-orange-600',
      };
    case 'MEDIUM':
      return {
        bg: 'bg-gradient-to-r from-blue-50 to-indigo-50',
        border: 'border-blue-300',
        icon: 'bg-blue-600',
      };
    default:
      return {
        bg: 'bg-gradient-to-r from-gray-50 to-slate-50',
        border: 'border-gray-300',
        icon: 'bg-gray-600',
      };
  }
}

function getPriorityIcon(priority: string) {
  switch (priority) {
    case 'CRITICAL':
      return <Zap className="w-8 h-8 text-white" />;
    case 'HIGH':
      return <Zap className="w-8 h-8 text-white" />;
    default:
      return <CheckCircle className="w-7 h-7 text-white" />;
  }
}

function getPriorityBadgeColors(priority: string): string {
  switch (priority) {
    case 'CRITICAL':
      return 'bg-red-600 text-white';
    case 'HIGH':
      return 'bg-orange-600 text-white';
    case 'MEDIUM':
      return 'bg-blue-600 text-white';
    default:
      return 'bg-gray-600 text-white';
  }
}

function getPriorityButtonColors(priority: string): string {
  switch (priority) {
    case 'CRITICAL':
      return 'bg-red-600 text-white hover:bg-red-700';
    case 'HIGH':
      return 'bg-orange-600 text-white hover:bg-orange-700';
    case 'MEDIUM':
      return 'bg-blue-600 text-white hover:bg-blue-700';
    default:
      return 'bg-indigo-600 text-white hover:bg-indigo-700';
  }
}

function getPriorityLabel(priority: string): string {
  switch (priority) {
    case 'CRITICAL':
      return 'Pilne';
    case 'HIGH':
      return 'Ważne';
    case 'MEDIUM':
      return 'Do zrobienia';
    default:
      return 'Opcjonalne';
  }
}