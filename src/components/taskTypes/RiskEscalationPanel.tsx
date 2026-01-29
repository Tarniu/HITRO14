import { useState } from 'react';
import { Task } from '../../App';
import { assessTaskRisk } from '../../utils/taskTypeSystem';
import { AlertTriangle, Clock, BookOpen, RefreshCw, Scissors, X } from 'lucide-react';

type RiskEscalationPanelProps = {
  task: Task;
  onEscalate: (action: 'TIMEBOX' | 'SWAP' | 'MENTOR' | 'SCOPE_CUT', reason: string) => void;
  onDismiss?: () => void;
};

export function RiskEscalationPanel({ task, onEscalate, onDismiss }: RiskEscalationPanelProps) {
  const [showForm, setShowForm] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'TIMEBOX' | 'SWAP' | 'MENTOR' | 'SCOPE_CUT' | null>(null);
  const [reason, setReason] = useState('');

  const risk = assessTaskRisk(task);

  if (!risk.shouldEscalate) {
    return null;
  }

  const handleSubmit = () => {
    if (selectedAction && reason.trim()) {
      onEscalate(selectedAction, reason);
      setShowForm(false);
      setSelectedAction(null);
      setReason('');
    }
  };

  const getRiskStyles = () => {
    switch (risk.riskLevel) {
      case 'CRITICAL':
        return {
          container: 'border-red-500 bg-red-50',
          icon: 'bg-red-500',
          title: 'text-red-900',
          text: 'text-red-800',
          button: 'bg-red-600 hover:bg-red-700',
        };
      case 'HIGH':
        return {
          container: 'border-orange-500 bg-orange-50',
          icon: 'bg-orange-500',
          title: 'text-orange-900',
          text: 'text-orange-800',
          button: 'bg-orange-600 hover:bg-orange-700',
        };
      case 'MEDIUM':
        return {
          container: 'border-yellow-500 bg-yellow-50',
          icon: 'bg-yellow-500',
          title: 'text-yellow-900',
          text: 'text-yellow-800',
          button: 'bg-yellow-600 hover:bg-yellow-700',
        };
      default:
        return {
          container: 'border-blue-500 bg-blue-50',
          icon: 'bg-blue-500',
          title: 'text-blue-900',
          text: 'text-blue-800',
          button: 'bg-blue-600 hover:bg-blue-700',
        };
    }
  };

  const styles = getRiskStyles();

  if (!showForm) {
    return (
      <div className={`relative border-2 ${styles.container} rounded-lg p-4`}>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-600 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 ${styles.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className={styles.title}>Task At Risk - {risk.riskLevel}</h4>
            </div>
            
            <div className="space-y-2 mb-4">
              {risk.reasons.map((r, idx) => (
                <p key={idx} className={`text-sm ${styles.text}`}>
                  • {r}
                </p>
              ))}
            </div>

            <button
              onClick={() => setShowForm(true)}
              className={`px-4 py-2 ${styles.button} text-white rounded-lg transition-colors text-sm`}
            >
              Take Recovery Action
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`border-2 ${styles.container} rounded-lg p-4 space-y-4`}>
      <div className="flex items-center justify-between">
        <h4 className={styles.title}>Recovery Action Form</h4>
        <button
          onClick={() => setShowForm(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <label className="block text-sm text-gray-700">Select Recovery Action:</label>
        <div className="grid grid-cols-2 gap-2">
          {risk.suggestedActions.includes('TIMEBOX') && (
            <button
              onClick={() => setSelectedAction('TIMEBOX')}
              className={`
                flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left
                ${selectedAction === 'TIMEBOX' 
                  ? 'border-purple-500 bg-purple-100' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <Clock className="w-5 h-5 text-purple-600" />
              <div>
                <div className="text-sm text-gray-900">Timebox</div>
                <div className="text-xs text-gray-600">Set hard deadline</div>
              </div>
            </button>
          )}

          {risk.suggestedActions.includes('SWAP') && (
            <button
              onClick={() => setSelectedAction('SWAP')}
              className={`
                flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left
                ${selectedAction === 'SWAP' 
                  ? 'border-blue-500 bg-blue-100' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <RefreshCw className="w-5 h-5 text-blue-600" />
              <div>
                <div className="text-sm text-gray-900">Swap/Parallel</div>
                <div className="text-xs text-gray-600">Assign to another talent</div>
              </div>
            </button>
          )}

          {risk.suggestedActions.includes('MENTOR') && (
            <button
              onClick={() => setSelectedAction('MENTOR')}
              className={`
                flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left
                ${selectedAction === 'MENTOR' 
                  ? 'border-indigo-500 bg-indigo-100' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <div>
                <div className="text-sm text-gray-900">Mentor</div>
                <div className="text-xs text-gray-600">Add senior support</div>
              </div>
            </button>
          )}

          {risk.suggestedActions.includes('SCOPE_CUT') && (
            <button
              onClick={() => setSelectedAction('SCOPE_CUT')}
              className={`
                flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left
                ${selectedAction === 'SCOPE_CUT' 
                  ? 'border-red-500 bg-red-100' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <Scissors className="w-5 h-5 text-red-600" />
              <div>
                <div className="text-sm text-gray-900">Scope Cut</div>
                <div className="text-xs text-gray-600">Remove low-value work</div>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Reason Input */}
      {selectedAction && (
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Reason & Action Plan:
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain the situation and proposed recovery plan..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={4}
          />
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setShowForm(false)}
          className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={!selectedAction || !reason.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Submit Recovery Action
        </button>
      </div>
    </div>
  );
}