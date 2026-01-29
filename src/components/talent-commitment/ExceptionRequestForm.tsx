import { useState } from 'react';
import { X, AlertTriangle, Send } from 'lucide-react';
import { ExceptionReason } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface ExceptionRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  commitmentId: string;
  orderName: string;
  taskCount: number;
  onSubmit: (request: {
    reason: ExceptionReason;
    details: string;
    canCompletePartial: boolean;
    partialScope?: string;
    returnDate?: string;
    needsImmediateReplacement: boolean;
  }) => void;
}

export function ExceptionRequestForm({
  isOpen,
  onClose,
  commitmentId,
  orderName,
  taskCount,
  onSubmit
}: ExceptionRequestFormProps) {
  const [reason, setReason] = useState<ExceptionReason>('EMERGENCY');
  const [details, setDetails] = useState('');
  const [canCompletePartial, setCanCompletePartial] = useState(false);
  const [partialScope, setPartialScope] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [needsImmediateReplacement, setNeedsImmediateReplacement] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!details.trim()) return;

    onSubmit({
      reason,
      details: details.trim(),
      canCompletePartial,
      partialScope: canCompletePartial ? partialScope.trim() : undefined,
      returnDate: returnDate || undefined,
      needsImmediateReplacement
    });
    onClose();
  };

  const reasonLabels: Record<ExceptionReason, string> = {
    ILLNESS: 'Illness / Health Issue',
    EMERGENCY: 'Personal Emergency',
    SCHEDULING_CONFLICT: 'Unavoidable Scheduling Conflict',
    EQUIPMENT_FAILURE: 'Equipment Failure / Technical Issue',
    SKILL_MISMATCH: 'Skill Mismatch (realized after acceptance)',
    OTHER: 'Other Reason'
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Request Exception
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {orderName} ({taskCount} tasks)
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Warning */}
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-orange-900 mb-1">
                  Important Notice
                </p>
                <p className="text-xs text-orange-800">
                  Exception requests are reviewed by your PM and may affect future assignment eligibility. 
                  Please be honest and provide complete information to help us find the best solution.
                </p>
              </div>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Exception <span className="text-red-600">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as ExceptionReason)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {Object.entries(reasonLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Explanation <span className="text-red-600">*</span>
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Please explain your situation in detail. The more information you provide, the better we can help..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
            />
            <p className="text-xs text-gray-600 mt-1">
              {details.length}/500 characters
            </p>
          </div>

          {/* Can complete partial? */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={canCompletePartial}
                onChange={(e) => setCanCompletePartial(e.target.checked)}
                className="mt-0.5 w-5 h-5 text-blue-600 rounded"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900 mb-1">
                  I can complete part of the work
                </p>
                <p className="text-xs text-blue-800">
                  If you can finish some tasks before your unavailability, this helps minimize project impact.
                </p>
              </div>
            </label>

            {canCompletePartial && (
              <div className="mt-3">
                <label className="block text-sm text-blue-900 mb-2">
                  Which tasks can you complete?
                </label>
                <textarea
                  value={partialScope}
                  onChange={(e) => setPartialScope(e.target.value)}
                  placeholder="e.g., I can finish the primary edit but not the color grading..."
                  rows={2}
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg resize-none bg-white"
                />
              </div>
            )}
          </div>

          {/* Return date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              When will you be available again? (optional)
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
            <p className="text-xs text-gray-600 mt-1">
              Helps us plan if your return aligns with project timeline
            </p>
          </div>

          {/* Immediate replacement */}
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={needsImmediateReplacement}
                onChange={(e) => setNeedsImmediateReplacement(e.target.checked)}
                className="mt-0.5 w-5 h-5 text-purple-600 rounded"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-purple-900 mb-1">
                  Project needs immediate replacement
                </p>
                <p className="text-xs text-purple-800">
                  Check this if timeline is tight. We'll start searching for replacement immediately.
                </p>
              </div>
            </label>
          </div>

          {/* What happens next */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              What happens next:
            </h4>
            <ul className="space-y-2 text-xs text-gray-700">
              <li className="flex items-start gap-2">
                <Badge className="bg-blue-100 text-blue-800 flex-shrink-0">1</Badge>
                <span>PM reviews your request (usually within 2 hours)</span>
              </li>
              <li className="flex items-start gap-2">
                <Badge className="bg-blue-100 text-blue-800 flex-shrink-0">2</Badge>
                <span>If approved, we find replacement or adjust timeline</span>
              </li>
              <li className="flex items-start gap-2">
                <Badge className="bg-blue-100 text-blue-800 flex-shrink-0">3</Badge>
                <span>You'll be notified of decision and next steps</span>
              </li>
              <li className="flex items-start gap-2">
                <Badge className="bg-blue-100 text-blue-800 flex-shrink-0">4</Badge>
                <span>Client is only notified if timeline is affected</span>
              </li>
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
              disabled={!details.trim()}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 mr-2" />
              Submit Exception Request
            </Button>
          </div>

          {/* Footer note */}
          <p className="text-xs text-gray-500 text-center">
            We understand that unexpected situations happen. We're here to find the best solution together.
          </p>
        </div>
      </Card>
    </div>
  );
}
