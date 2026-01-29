import { useState } from 'react';
import { X, AlertTriangle, CheckCircle, Clock, Shield, Info } from 'lucide-react';
import { TalentCommitment } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface TalentCommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  commitment: TalentCommitment;
  onAccept: (commitmentId: string, acceptance: {
    understandsPriority: boolean;
    willReportIssues: boolean;
    confirmsCapacity: boolean;
  }) => void;
  onRequestException: (commitmentId: string) => void;
}

export function TalentCommitmentModal({
  isOpen,
  onClose,
  commitment,
  onAccept,
  onRequestException
}: TalentCommitmentModalProps) {
  const [step, setStep] = useState<'acceptance' | 'confirmation'>('acceptance');
  const [checkboxes, setCheckboxes] = useState({
    understandsPriority: false,
    willReportIssues: false,
    confirmsCapacity: false
  });

  if (!isOpen) return null;

  const allChecked = checkboxes.understandsPriority && 
                     checkboxes.willReportIssues && 
                     checkboxes.confirmsCapacity;

  const handleProceed = () => {
    if (allChecked) {
      setStep('confirmation');
    }
  };

  const handleConfirm = () => {
    onAccept(commitment.id, checkboxes);
    onClose();
  };

  const handleException = () => {
    onRequestException(commitment.id);
    onClose();
  };

  // Acceptance step
  if (step === 'acceptance') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl text-gray-900">Accept Project Commitment</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {commitment.orderName}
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
            {/* Project info */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-3">Project Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-blue-700 mb-1">Tasks Assigned</p>
                  <p className="text-blue-900 font-medium">{commitment.taskIds.length} tasks</p>
                </div>
                <div>
                  <p className="text-blue-700 mb-1">Skill Match</p>
                  <Badge className={`${
                    commitment.skillMatchScore >= 90 ? 'bg-green-100 text-green-800' :
                    commitment.skillMatchScore >= 70 ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {commitment.skillMatchScore}% match
                  </Badge>
                </div>
              </div>
            </div>

            {/* Commitment rules */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-gray-700" />
                <h3 className="text-sm font-medium text-gray-900">
                  Commitment Rules
                </h3>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-white border border-gray-200 rounded-lg">
                  <p className="text-sm text-gray-700 mb-4">
                    By accepting, you confirm your readiness to deliver all assigned tasks through project completion.
                  </p>
                  
                  <div className="space-y-3">
                    {/* Checkbox 1 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={checkboxes.understandsPriority}
                        onChange={(e) => setCheckboxes({ ...checkboxes, understandsPriority: e.target.checked })}
                        className="mt-0.5 w-5 h-5 text-blue-600 rounded border-gray-300"
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium group-hover:text-blue-700 transition-colors">
                          I understand and accept the priority rule
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          Previously accepted projects take priority over new assignments. I won't accept conflicting commitments.
                        </p>
                      </div>
                    </label>

                    {/* Checkbox 2 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={checkboxes.willReportIssues}
                        onChange={(e) => setCheckboxes({ ...checkboxes, willReportIssues: e.target.checked })}
                        className="mt-0.5 w-5 h-5 text-blue-600 rounded border-gray-300"
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium group-hover:text-blue-700 transition-colors">
                          I'll report issues immediately
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          If I encounter blockers, skill gaps, or timeline concerns, I'll flag AT RISK status immediately.
                        </p>
                      </div>
                    </label>

                    {/* Checkbox 3 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={checkboxes.confirmsCapacity}
                        onChange={(e) => setCheckboxes({ ...checkboxes, confirmsCapacity: e.target.checked })}
                        className="mt-0.5 w-5 h-5 text-blue-600 rounded border-gray-300"
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium group-hover:text-blue-700 transition-colors">
                          I confirm I have capacity
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          I've reviewed my schedule and can deliver within the estimated timeline.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Info box */}
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-purple-900 font-medium">Need help or have concerns?</p>
                      <p className="text-xs text-purple-800 mt-1">
                        If you're unsure about skills, timeline, or requirements, you can request an exception or ask for mentor pairing.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={handleException}
                variant="outline"
                className="flex-1 border-orange-200 hover:bg-orange-50 text-orange-700"
              >
                Can't Commit — Request Exception
              </Button>
              <Button
                onClick={handleProceed}
                disabled={!allChecked}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Proceed to Confirm →
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Confirmation step (irreversible warning)
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="max-w-lg w-full">
        <div className="p-6 space-y-6">
          {/* Warning icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          {/* Confirmation message */}
          <div className="text-center space-y-3">
            <h3 className="text-xl text-gray-900">
              Confirm Your Commitment
            </h3>
            <p className="text-sm text-gray-700">
              Are you sure you want to accept this project?
            </p>
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
              <p className="text-sm text-yellow-900 font-medium mb-2">
                ⚠️ This decision cannot be changed
              </p>
              <p className="text-xs text-yellow-800">
                Once accepted, you can only withdraw through an exception request, which requires PM approval and may affect future assignments.
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-blue-700">Project:</span>
              <span className="text-blue-900 font-medium">{commitment.orderName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-blue-700">Tasks:</span>
              <span className="text-blue-900 font-medium">{commitment.taskIds.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-blue-700">Priority:</span>
              <Badge className="bg-blue-100 text-blue-800">
                #{commitment.commitmentSequence}
              </Badge>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => setStep('acceptance')}
              variant="outline"
              className="flex-1"
            >
              ← Back
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Yes, I Confirm
            </Button>
          </div>

          {/* Footer note */}
          <p className="text-xs text-gray-500 text-center">
            By confirming, you're creating a binding commitment logged in the project audit trail.
          </p>
        </div>
      </Card>
    </div>
  );
}
