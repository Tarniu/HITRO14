import { useState } from 'react';
import { X, CheckCircle, XCircle, UserX, Calendar } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';

type MarkOutcomeModalProps = {
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  onSubmit: (outcome: 'attended' | 'client-no-show' | 'talent-no-show' | 'rescheduled', notes?: string) => void;
  onCancel: () => void;
};

export function MarkOutcomeModal({
  consultation,
  onSubmit,
  onCancel
}: MarkOutcomeModalProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<'attended' | 'client-no-show' | 'talent-no-show' | 'rescheduled'>('attended');
  const [notes, setNotes] = useState('');

  const outcomes = [
    {
      value: 'attended' as const,
      label: 'Attended',
      description: 'Meeting completed successfully',
      icon: CheckCircle,
      color: 'green'
    },
    {
      value: 'client-no-show' as const,
      label: 'Client no-show',
      description: 'Client did not attend',
      icon: XCircle,
      color: 'red'
    },
    {
      value: 'talent-no-show' as const,
      label: 'Talent/host no-show',
      description: 'I could not attend',
      icon: UserX,
      color: 'orange'
    },
    {
      value: 'rescheduled' as const,
      label: 'Rescheduled',
      description: 'Meeting was moved to another time',
      icon: Calendar,
      color: 'blue'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Mark outcome</h2>
            <p className="text-sm text-gray-500 mt-0.5">{consultation.brandName} · {consultation.scheduledDate}</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-900 mb-3">How did it go?</p>
            <div className="space-y-2">
              {outcomes.map((outcome) => {
                const Icon = outcome.icon;
                const isSelected = selectedOutcome === outcome.value;
                
                return (
                  <button
                    key={outcome.value}
                    onClick={() => setSelectedOutcome(outcome.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? outcome.color === 'green'
                          ? 'border-green-500 bg-green-50'
                          : outcome.color === 'red'
                          ? 'border-red-500 bg-red-50'
                          : outcome.color === 'orange'
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isSelected
                          ? outcome.color === 'green'
                            ? 'bg-green-100'
                            : outcome.color === 'red'
                            ? 'bg-red-100'
                            : outcome.color === 'orange'
                            ? 'bg-orange-100'
                            : 'bg-blue-100'
                          : 'bg-gray-100'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          isSelected
                            ? outcome.color === 'green'
                              ? 'text-green-600'
                              : outcome.color === 'red'
                              ? 'text-red-600'
                              : outcome.color === 'orange'
                              ? 'text-orange-600'
                              : 'text-blue-600'
                            : 'text-gray-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{outcome.label}</p>
                        <p className="text-sm text-gray-600 mt-0.5">{outcome.description}</p>
                      </div>
                      {isSelected && (
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          outcome.color === 'green'
                            ? 'bg-green-600'
                            : outcome.color === 'red'
                            ? 'bg-red-600'
                            : outcome.color === 'orange'
                            ? 'bg-orange-600'
                            : 'bg-blue-600'
                        }`}>
                          <CheckCircle className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Show additional options for no-show */}
          {selectedOutcome === 'client-no-show' && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm font-medium text-gray-900 mb-2">Need to reschedule?</p>
              <p className="text-sm text-gray-700 mb-3">
                You can offer a new time slot at no extra charge as a courtesy.
              </p>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                Offer new time
              </button>
            </div>
          )}

          {/* Notes (optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional context or notes..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-2xl flex items-center justify-between">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={() => onSubmit(selectedOutcome, notes)}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Save outcome
          </button>
        </div>
      </div>
    </div>
  );
}
