import { ClientActionItem } from '../../types/core';
import { ChevronRight, X, AlertTriangle, Info } from 'lucide-react';

type ActionCenterPanelProps = {
  actionItems: ClientActionItem[];
  onNavigate: (actionItem: ClientActionItem) => void;
  onClose: () => void;
};

const priorityBadgeStyles = {
  HIGH: 'bg-red-100 text-red-700 border border-red-200',
  MEDIUM: 'bg-orange-100 text-orange-700 border border-orange-200',
  LOW: 'bg-blue-100 text-blue-700 border border-blue-200',
};

const priorityLabels = {
  HIGH: 'Pilne',
  MEDIUM: 'Ważne',
  LOW: 'Do rozważenia',
};

export function ActionCenterPanel({ actionItems, onNavigate, onClose }: ActionCenterPanelProps) {
  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl p-6 mb-8 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Twoje aktualne działania</h3>
          <p className="text-gray-600 text-sm mt-1">
            Poniżej lista rzeczy, które czekają na Twoją uwagę
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Zamknij"
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        {actionItems.map((item) => (
          <div
            key={item.id}
            className="border-2 border-gray-200 rounded-lg p-5 hover:border-purple-300 hover:shadow-md transition-all bg-gradient-to-r from-white to-gray-50"
          >
            {/* Header with icon and title */}
            <div className="flex items-start gap-4 mb-3">
              {/* Icon */}
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">
                {item.icon || '📋'}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="font-bold text-gray-900 text-lg">{item.title}</h4>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
                      priorityBadgeStyles[item.priority]
                    }`}
                  >
                    {priorityLabels[item.priority]}
                  </span>
                </div>

                {/* Project info */}
                <p className="text-sm text-gray-600 mb-2">
                  Projekt: <span className="font-medium text-gray-900">{item.orderName}</span> •{' '}
                  {item.orderNumber}
                </p>

                {/* Description */}
                <p className="text-gray-700 text-sm mb-3">{item.description}</p>

                {/* Due date if exists */}
                {item.dueDate && (
                  <div className="flex items-center gap-1 text-xs text-orange-600 mb-3">
                    <AlertTriangle className="w-3 h-3" />
                    <span>
                      Termin:{' '}
                      {new Date(item.dueDate).toLocaleDateString('pl-PL', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                  {/* Main CTA */}
                  <button
                    onClick={() => onNavigate(item)}
                    className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all font-medium flex items-center gap-2 shadow-md"
                  >
                    {item.ctaLabel}
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {/* Secondary link to project */}
                  <button
                    onClick={() => {
                      // Navigate to project details
                      console.log('Navigate to project:', item.orderId);
                    }}
                    className="px-4 py-2 text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all text-sm"
                  >
                    Zobacz projekt
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info box at the bottom */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <strong>Dlaczego widzę te działania?</strong>
          <p className="text-blue-800 mt-1">
            Każde działanie oznacza moment, kiedy Twoja decyzja lub informacja jest potrzebna, aby
            projekt mógł ruszyć dalej. Po wykonaniu akcji, znika ona z tej listy automatycznie.
          </p>
        </div>
      </div>
    </div>
  );
}
