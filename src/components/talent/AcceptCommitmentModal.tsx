import React from 'react';
import { CheckCircle, AlertTriangle, X, DollarSign, Clock, Briefcase } from 'lucide-react';
import { AcceptCommitmentData } from '../../types/talent-reliability';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface AcceptCommitmentModalProps {
  data: AcceptCommitmentData;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
}

export function AcceptCommitmentModal({
  data,
  onAccept,
  onDecline,
  onClose
}: AcceptCommitmentModalProps) {
  const [understood, setUnderstood] = React.useState(false);
  const [isAccepting, setIsAccepting] = React.useState(false);

  const handleAccept = () => {
    setIsAccepting(true);
    onAccept();
  };

  const hasErrors = data.conflicts?.some(c => c.severity === 'ERROR');
  const hasWarnings = data.conflicts?.some(c => c.severity === 'WARNING');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Accept Project Commitment
                </h3>
                <p className="text-sm text-gray-600">
                  {data.commitment.projectName} — {data.commitment.role}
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

          {/* Conflicts (if any) */}
          {data.hasConflicts && data.conflicts && (
            <div className="mb-6 space-y-2">
              {data.conflicts.map((conflict, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    conflict.severity === 'ERROR'
                      ? 'bg-red-50 border-red-300'
                      : 'bg-yellow-50 border-yellow-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                      conflict.severity === 'ERROR' ? 'text-red-600' : 'text-yellow-600'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className={`text-sm font-medium ${
                          conflict.severity === 'ERROR' ? 'text-red-900' : 'text-yellow-900'
                        }`}>
                          {conflict.type.replace(/_/g, ' ')} Conflict
                        </h5>
                        <Badge className={`text-xs ${
                          conflict.severity === 'ERROR'
                            ? 'bg-red-600 text-white'
                            : 'bg-yellow-600 text-white'
                        }`}>
                          {conflict.severity}
                        </Badge>
                      </div>
                      <p className={`text-sm ${
                        conflict.severity === 'ERROR' ? 'text-red-800' : 'text-yellow-800'
                      }`}>
                        {conflict.description}
                      </p>
                      {conflict.suggestion && (
                        <p className={`text-xs mt-2 ${
                          conflict.severity === 'ERROR' ? 'text-red-700' : 'text-yellow-700'
                        }`}>
                          💡 {conflict.suggestion}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Terms */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Project Details
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Tasks */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-4 h-4 text-gray-500" />
                  <p className="text-xs text-gray-600">Tasks</p>
                </div>
                <p className="text-lg font-medium text-gray-900">
                  {data.terms.tasksCount}
                </p>
              </div>

              {/* Hours */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <p className="text-xs text-gray-600">Est. Hours</p>
                </div>
                <p className="text-lg font-medium text-gray-900">
                  {data.terms.estimatedHours}h
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs font-medium text-blue-900 mb-1">Timeline</p>
              <p className="text-sm text-blue-800">
                {data.terms.timeline}
              </p>
            </div>
          </div>

          {/* Earnings */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                <h4 className="text-sm font-medium text-green-900">
                  Estimated Earnings
                </h4>
              </div>
              <span className="text-xl font-bold text-green-900">
                {data.terms.estimatedEarnings} PLN
              </span>
            </div>
            
            <div className="p-3 bg-white border border-green-200 rounded">
              <p className="text-xs text-green-800 mb-2">
                <strong>Potential bonus:</strong> Up to +{data.terms.bonusPotential} PLN (20%)
              </p>
              <ul className="space-y-1 text-xs text-green-700">
                <li>✓ On-time bonus: +8%</li>
                <li>✓ Quality bonus: +8%</li>
                <li>✓ Proactivity bonus: +4%</li>
              </ul>
            </div>
          </div>

          {/* Commitment statement */}
          <div className="mb-6 p-4 bg-gray-50 border-2 border-gray-300 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              ⚠️ Commitment Terms
            </h4>
            <p className="text-sm text-gray-700 mb-4">
              {data.statementText}
            </p>
            
            {data.requiresCheckbox && (
              <div className="flex items-start gap-3 p-3 bg-white border border-gray-300 rounded">
                <input
                  type="checkbox"
                  id="understand-commitment"
                  checked={understood}
                  onChange={(e) => setUnderstood(e.target.checked)}
                  className="mt-0.5"
                />
                <label
                  htmlFor="understand-commitment"
                  className="text-sm text-gray-900 cursor-pointer flex-1"
                >
                  {data.checkboxText}
                </label>
              </div>
            )}
          </div>

          {/* Important notes */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h5 className="text-xs font-medium text-blue-900 mb-2">
              💡 Important to Know:
            </h5>
            <ul className="space-y-1 text-xs text-blue-800">
              <li>• This commitment cannot be reversed without PM approval</li>
              <li>• Tasks will appear in your "Priority Queue" after acceptance</li>
              <li>• Older projects have priority over new ones</li>
              <li>• You can request mentor support if needed</li>
              <li>• In case of emergency, submit a Withdrawal Request</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onDecline}
              variant="outline"
              className="flex-1"
              disabled={isAccepting}
            >
              Decline
            </Button>
            <Button
              onClick={handleAccept}
              disabled={(data.requiresCheckbox && !understood) || hasErrors || isAccepting}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {isAccepting ? 'Accepting...' : 'Accept Commitment'}
            </Button>
          </div>

          {/* Disabled reason */}
          {hasErrors && (
            <p className="mt-3 text-xs text-red-600 text-center">
              Cannot accept due to critical conflicts. Please contact your PM.
            </p>
          )}
          {data.requiresCheckbox && !understood && !hasErrors && (
            <p className="mt-3 text-xs text-gray-600 text-center">
              Please confirm you understand the commitment terms
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
