import React from 'react';
import { AlertTriangle, Calendar, Clock, X } from 'lucide-react';
import { ConflictDetectionResult } from '../../types/talent-commitments-extended';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ConflictModalProps {
  conflictResult: ConflictDetectionResult;
  newProjectName: string;
  onProceedAnyway: () => void;
  onDecline: () => void;
  onClose: () => void;
}

export function ConflictModal({
  conflictResult,
  newProjectName,
  onProceedAnyway,
  onDecline,
  onClose
}: ConflictModalProps) {
  const [understood, setUnderstood] = React.useState(false);

  const hasBlockingConflicts = conflictResult.conflicts.some(c => c.severity === 'BLOCKING');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Priority Conflict Detected
                </h3>
                <p className="text-sm text-gray-600">
                  New project: {newProjectName}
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

          {/* Message */}
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-900">
              {conflictResult.talentMessage}
            </p>
          </div>

          {/* Conflicts */}
          <div className="mb-6 space-y-3">
            <h4 className="text-sm font-medium text-gray-900">
              Conflicts:
            </h4>
            
            {conflictResult.conflicts.map((conflict, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 ${
                  conflict.severity === 'BLOCKING'
                    ? 'bg-red-50 border-red-300'
                    : 'bg-yellow-50 border-yellow-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    conflict.severity === 'BLOCKING'
                      ? 'bg-red-100'
                      : 'bg-yellow-100'
                  }`}>
                    {conflict.severity === 'BLOCKING' ? (
                      <X className="w-4 h-4 text-red-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={`text-xs ${
                        conflict.severity === 'BLOCKING'
                          ? 'bg-red-600 text-white'
                          : 'bg-yellow-600 text-white'
                      }`}>
                        {conflict.severity}
                      </Badge>
                      <span className={`text-xs font-medium ${
                        conflict.severity === 'BLOCKING'
                          ? 'text-red-900'
                          : 'text-yellow-900'
                      }`}>
                        {conflict.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    
                    <p className={`text-sm mb-3 ${
                      conflict.severity === 'BLOCKING'
                        ? 'text-red-800'
                        : 'text-yellow-800'
                    }`}>
                      {conflict.description}
                    </p>
                    
                    {conflict.affectedProjectName && (
                      <div className="mb-3 p-2 bg-white border border-gray-200 rounded">
                        <div className="flex items-center gap-2 text-xs text-gray-700">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span>
                            <strong>Affected project:</strong> {conflict.affectedProjectName}
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-3 bg-white rounded border border-gray-200">
                      <p className="text-xs font-medium text-gray-900 mb-1">
                        💡 Recommendation:
                      </p>
                      <p className="text-xs text-gray-700">
                        {conflict.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Override warning (if can override) */}
          {conflictResult.canOverride && !hasBlockingConflicts && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900 mb-3">
                You can proceed anyway, but this confirms you understand the risks:
              </p>
              
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="understand-risks"
                  checked={understood}
                  onChange={(e) => setUnderstood(e.target.checked)}
                  className="mt-0.5"
                />
                <label
                  htmlFor="understand-risks"
                  className="text-sm text-blue-900 cursor-pointer flex-1"
                >
                  I understand that accepting this project may impact my current commitments. I confirm this won't delay ongoing projects.
                </label>
              </div>
            </div>
          )}

          {/* Requires approval warning */}
          {conflictResult.overrideRequiresApproval && conflictResult.canOverride && (
            <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-xs text-yellow-900">
                ⚠️ Proceeding will require PM approval due to the nature of conflicts.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onDecline}
              variant="outline"
              className="flex-1"
            >
              Decline This Project
            </Button>
            
            {conflictResult.canOverride && !hasBlockingConflicts ? (
              <Button
                onClick={onProceedAnyway}
                disabled={!understood}
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
              >
                {conflictResult.overrideRequiresApproval 
                  ? 'Request Approval to Proceed' 
                  : 'Proceed Anyway'
                }
              </Button>
            ) : (
              <div className="flex-1 text-center py-2 px-4 bg-gray-100 rounded text-sm text-gray-600">
                Cannot proceed with blocking conflicts
              </div>
            )}
          </div>

          {/* Help text */}
          <p className="mt-4 text-xs text-gray-600 text-center">
            Recommended: Complete your current projects before taking on new work.
          </p>
        </div>
      </Card>
    </div>
  );
}
