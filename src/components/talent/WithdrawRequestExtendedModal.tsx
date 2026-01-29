import React from 'react';
import { AlertCircle, Calendar, X } from 'lucide-react';
import { WithdrawRequestExtended, WithdrawalReason } from '../../types/talent-commitments-extended';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface WithdrawRequestExtendedModalProps {
  withdrawData: Partial<WithdrawRequestExtended>;
  onSubmit: (data: {
    reason: WithdrawalReason;
    reasonDetails: string;
    canCompleteAfterDate?: string;
    needsReplacement: boolean;
    canCompletePartialTasks: boolean;
    partialTaskIds?: string[];
  }) => void;
  onClose: () => void;
}

export function WithdrawRequestExtendedModal({
  withdrawData,
  onSubmit,
  onClose
}: WithdrawRequestExtendedModalProps) {
  const [reason, setReason] = React.useState<WithdrawalReason>('OTHER');
  const [reasonDetails, setReasonDetails] = React.useState('');
  const [canCompleteAfterDate, setCanCompleteAfterDate] = React.useState('');
  const [needsReplacement, setNeedsReplacement] = React.useState(true);
  const [canCompletePartialTasks, setCanCompletePartialTasks] = React.useState(false);

  const reasonOptions: Array<{
    value: WithdrawalReason;
    label: string;
    description: string;
  }> = [
    {
      value: 'ILLNESS',
      label: 'Illness / Health Issue',
      description: 'You or a family member is ill'
    },
    {
      value: 'PERSONAL_EMERGENCY',
      label: 'Personal Emergency',
      description: 'Unexpected personal situation'
    },
    {
      value: 'SCHEDULING_CONFLICT',
      label: 'Scheduling Conflict',
      description: 'Unavoidable conflict (e.g., family event)'
    },
    {
      value: 'SKILL_MISMATCH',
      label: 'Skill Mismatch',
      description: 'Task requires skills/tools you don\'t have'
    },
    {
      value: 'CLIENT_VIOLATION',
      label: 'Client Not Responding',
      description: 'Client not providing required feedback/assets'
    },
    {
      value: 'OTHER',
      label: 'Other Reason',
      description: 'Please explain in details'
    }
  ];

  const handleSubmit = () => {
    onSubmit({
      reason,
      reasonDetails,
      canCompleteAfterDate: canCompleteAfterDate || undefined,
      needsReplacement,
      canCompletePartialTasks,
      partialTaskIds: canCompletePartialTasks ? withdrawData.tasksCompleted ? [] : undefined : undefined
    });
  };

  const canSubmit = reasonDetails.trim().length >= 20;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Request Withdrawal
                </h3>
                <p className="text-sm text-gray-600">
                  {withdrawData.projectName} — {withdrawData.role}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Current state */}
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Current Progress:
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-600">Total Tasks</p>
                <p className="font-medium text-gray-900">
                  {withdrawData.tasksTotal || 0}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Completed</p>
                <p className="font-medium text-gray-900">
                  {withdrawData.tasksCompleted || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Reason selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Reason for Withdrawal:
            </label>
            
            <div className="space-y-2">
              {reasonOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setReason(option.value)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    reason === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={reason === option.value}
                      onChange={() => setReason(option.value)}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        {option.label}
                      </p>
                      <p className="text-xs text-gray-600">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Please explain (minimum 20 characters):
            </label>
            <textarea
              value={reasonDetails}
              onChange={(e) => setReasonDetails(e.target.value)}
              placeholder="Provide context so your PM can help..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <p className="mt-1 text-xs text-gray-600">
              {reasonDetails.length}/20 characters minimum
            </p>
          </div>

          {/* Can complete after date */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Can you complete this project later?
            </label>
            
            <div className="space-y-3">
              <button
                onClick={() => setNeedsReplacement(false)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                  !needsReplacement
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    checked={!needsReplacement}
                    onChange={() => setNeedsReplacement(false)}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Yes, I can finish after a specific date
                    </p>
                    {!needsReplacement && (
                      <div className="mt-2">
                        <label className="block text-xs text-gray-600 mb-1">
                          Available to resume from:
                        </label>
                        <input
                          type="date"
                          value={canCompleteAfterDate}
                          onChange={(e) => setCanCompleteAfterDate(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded text-sm"
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => setNeedsReplacement(true)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                  needsReplacement
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    checked={needsReplacement}
                    onChange={() => setNeedsReplacement(true)}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      No, I need a replacement
                    </p>
                    <p className="text-xs text-gray-600">
                      PM will assign someone else to complete the work
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Partial completion */}
          {withdrawData.tasksTotal && withdrawData.tasksTotal > 1 && (
            <div className="mb-6">
              <div className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <input
                  type="checkbox"
                  id="partial-completion"
                  checked={canCompletePartialTasks}
                  onChange={(e) => setCanCompletePartialTasks(e.target.checked)}
                  className="mt-0.5"
                />
                <label
                  htmlFor="partial-completion"
                  className="text-sm text-gray-900 cursor-pointer flex-1"
                >
                  I can complete some tasks (not all)
                  <p className="text-xs text-gray-600 mt-1">
                    PM will review which tasks you can finish
                  </p>
                </label>
              </div>
            </div>
          )}

          {/* Impact preview */}
          {withdrawData.impact && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Impact of Withdrawal:
              </h4>
              
              <div className="space-y-2 text-sm">
                <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                  <p className="font-medium text-orange-900 mb-1">Project:</p>
                  <p className="text-orange-800">{withdrawData.impact.onProject}</p>
                </div>
                
                <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="font-medium text-blue-900 mb-1">Timeline:</p>
                  <p className="text-blue-800">{withdrawData.impact.onTimeline}</p>
                </div>
                
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="font-medium text-yellow-900 mb-1">Your Earnings:</p>
                  <p className="text-yellow-800">{withdrawData.impact.onEarnings}</p>
                </div>
                
                <div className="p-3 bg-purple-50 border border-purple-200 rounded">
                  <p className="font-medium text-purple-900 mb-1">Reliability:</p>
                  <p className="text-purple-800">{withdrawData.impact.onReliability}</p>
                </div>
              </div>
            </div>
          )}

          {/* Important note */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900 mb-2">
              <strong>Important:</strong>
            </p>
            <ul className="space-y-1 text-sm text-blue-800">
              <li>• Your PM will review this request within 24 hours</li>
              <li>• Valid reasons (illness, emergency) won't result in penalties</li>
              <li>• You'll be compensated fairly for work completed</li>
              <li>• Communication is key — we're here to help</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            >
              Submit Withdrawal Request
            </Button>
          </div>

          {/* Help */}
          {!canSubmit && (
            <p className="mt-3 text-xs text-gray-600 text-center">
              Please provide at least 20 characters explaining your situation
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
