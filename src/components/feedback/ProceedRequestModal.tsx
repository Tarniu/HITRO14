import React from 'react';
import { AlertCircle, Clock, TrendingUp, X } from 'lucide-react';
import { ProceedRequest } from '../../types/feedback-approvals';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ProceedRequestModalProps {
  proceedData: ProceedRequest;
  onClientDecision?: (decision: 'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS', waitUntil?: string) => void;
  onPMSend?: () => void;
  onCancel: () => void;
  viewMode: 'PM_DRAFT' | 'CLIENT_DECISION';
}

export function ProceedRequestModal({
  proceedData,
  onClientDecision,
  onPMSend,
  onCancel,
  viewMode
}: ProceedRequestModalProps) {
  const [selectedOption, setSelectedOption] = React.useState<'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS' | null>(null);
  const [waitUntilDate, setWaitUntilDate] = React.useState('');
  const [clientNotes, setClientNotes] = React.useState('');

  const canSubmit = viewMode === 'CLIENT_DECISION' && (
    (selectedOption === 'PROCEED_ACCEPT_RISK') ||
    (selectedOption === 'WAIT_X_DAYS' && waitUntilDate)
  );

  const handleSubmit = () => {
    if (viewMode === 'CLIENT_DECISION' && selectedOption && onClientDecision) {
      onClientDecision(
        selectedOption,
        selectedOption === 'WAIT_X_DAYS' ? waitUntilDate : undefined
      );
    } else if (viewMode === 'PM_DRAFT' && onPMSend) {
      onPMSend();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {viewMode === 'PM_DRAFT' ? 'Request to Proceed' : 'Decision Needed: Proceed?'}
                </h3>
                <p className="text-sm text-gray-600">
                  Review Item: {proceedData.reviewItemId}
                </p>
              </div>
            </div>
            
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Context */}
          <div className="mb-6 space-y-4">
            {/* What we're waiting for */}
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                What we're waiting for:
              </h4>
              <p className="text-sm text-gray-700">
                {proceedData.whatWeAreWaitingFor}
              </p>
            </div>

            {/* Why we need to proceed */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">
                Why we need to move forward:
              </h4>
              <p className="text-sm text-blue-800">
                {proceedData.whyWeNeedToProceed}
              </p>
            </div>

            {/* Risks */}
            {proceedData.risks.length > 0 && (
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <h4 className="text-sm font-medium text-orange-900 mb-3">
                  <AlertCircle className="w-4 h-4 inline mr-1" />
                  Risks if we proceed:
                </h4>
                <ul className="space-y-2">
                  {proceedData.risks.map((risk, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-orange-800">
                      <span className="text-orange-600 mt-0.5">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Options (CLIENT_DECISION view) */}
          {viewMode === 'CLIENT_DECISION' && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Your decision:
              </h4>
              
              <div className="space-y-3">
                {proceedData.clientOptions.map((option) => {
                  const isSelected = selectedOption === option.option;
                  const optionData = option.option === 'PROCEED_ACCEPT_RISK' 
                    ? {
                        icon: TrendingUp,
                        color: 'blue'
                      }
                    : {
                        icon: Clock,
                        color: 'orange'
                      };

                  return (
                    <button
                      key={option.option}
                      onClick={() => setSelectedOption(option.option as 'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS')}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                        isSelected
                          ? `border-${optionData.color}-500 bg-${optionData.color}-50`
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => setSelectedOption(option.option as 'PROCEED_ACCEPT_RISK' | 'WAIT_X_DAYS')}
                          className="mt-0.5"
                        />
                        
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            {option.label}
                          </p>
                          <p className="text-xs text-gray-600 mb-2">
                            {option.description}
                          </p>
                          
                          <div className="p-2 bg-white border border-gray-200 rounded text-xs text-gray-700">
                            <strong>Impact:</strong> {option.impact}
                          </div>

                          {/* Wait date picker */}
                          {isSelected && option.option === 'WAIT_X_DAYS' && (
                            <div className="mt-3">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                I can provide feedback by:
                              </label>
                              <input
                                type="date"
                                value={waitUntilDate}
                                onChange={(e) => setWaitUntilDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                className="px-3 py-2 border border-gray-300 rounded text-sm"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Optional notes */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Additional notes (optional):
                </label>
                <textarea
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  placeholder="Any additional context..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          )}

          {/* PM Draft view */}
          {viewMode === 'PM_DRAFT' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="text-sm font-medium text-green-900 mb-2">
                Ready to send to client
              </h4>
              <p className="text-sm text-green-800">
                This request will be sent to the client for their decision. They'll see the context, risks, and options above.
              </p>
            </div>
          )}

          {/* Audit Note */}
          <div className="mb-6 p-3 bg-purple-50 border border-purple-200 rounded">
            <p className="text-xs text-purple-900">
              <strong>Note:</strong> This decision will be recorded for legal and billing reference.
            </p>
            <p className="text-xs text-purple-800 mt-1">
              {proceedData.auditNote}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
            >
              {viewMode === 'PM_DRAFT' ? 'Cancel' : 'I Need to Think'}
            </Button>
            
            <Button
              onClick={handleSubmit}
              disabled={viewMode === 'CLIENT_DECISION' && !canSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {viewMode === 'PM_DRAFT' ? 'Send to Client' : 'Submit Decision'}
            </Button>
          </div>

          {/* Help */}
          {viewMode === 'CLIENT_DECISION' && !canSubmit && (
            <p className="mt-3 text-xs text-gray-600 text-center">
              Please select an option {selectedOption === 'WAIT_X_DAYS' && 'and provide a date'}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
