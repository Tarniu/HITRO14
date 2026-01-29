import React from 'react';
import { Play, Clock, Pause, AlertTriangle, Info } from 'lucide-react';
import { ProceedDecisionOptions } from '../../types/feedback';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface ProceedDecisionModalProps {
  options: ProceedDecisionOptions;
  onDecide: (type: 'PROCEED' | 'EXTEND' | 'PAUSE', note?: string) => void;
  onCancel: () => void;
}

export function ProceedDecisionModal({
  options,
  onDecide,
  onCancel
}: ProceedDecisionModalProps) {
  const [selectedOption, setSelectedOption] = React.useState<'PROCEED' | 'EXTEND' | 'PAUSE' | null>(null);
  const [note, setNote] = React.useState('');

  const proceedOption = options.options.find(o => o.type === 'PROCEED');
  const extendOption = options.options.find(o => o.type === 'EXTEND');
  const pauseOption = options.options.find(o => o.type === 'PAUSE');

  const blockingMissing = options.missingStakeholders.filter(s => s.isBlocking);
  const nonBlockingMissing = options.missingStakeholders.filter(s => !s.isBlocking);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                Not Everyone Has Responded
              </h3>
              <p className="text-sm text-gray-600">
                To keep your project on schedule, we need a decision
              </p>
            </div>
          </div>

          {/* Current status */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-xs text-blue-700 mb-1">Reviewers</p>
                <p className="text-2xl font-medium text-blue-900">
                  {options.respondedStakeholders}/{options.totalStakeholders}
                </p>
                <p className="text-xs text-blue-800">responded</p>
              </div>
              <div>
                <p className="text-xs text-blue-700 mb-1">Feedback</p>
                <p className="text-2xl font-medium text-blue-900">
                  {options.totalComments}
                </p>
                <p className="text-xs text-blue-800">comments</p>
              </div>
              <div>
                <p className="text-xs text-blue-700 mb-1">Time Left</p>
                <p className="text-2xl font-medium text-blue-900">
                  {options.hoursRemaining}h
                </p>
                <p className="text-xs text-blue-800">
                  until {new Date(options.currentDueAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {/* Missing stakeholders */}
            {options.missingStakeholders.length > 0 && (
              <div>
                <p className="text-xs font-medium text-blue-900 mb-2">
                  Waiting for:
                </p>
                <div className="space-y-1">
                  {blockingMissing.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs text-blue-800 mb-1">Key reviewers:</p>
                      {blockingMissing.map((s, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-blue-900">
                          <Badge className="bg-blue-600 text-white text-xs">Key</Badge>
                          <span>{s.name} ({s.role.replace(/_/g, ' ').toLowerCase()})</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {nonBlockingMissing.length > 0 && (
                    <div>
                      <p className="text-xs text-blue-800 mb-1">Additional reviewers:</p>
                      {nonBlockingMissing.map((s, i) => (
                        <div key={i} className="text-xs text-blue-900">
                          • {s.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Changes summary */}
            {options.totalComments > 0 && (
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs text-blue-900">
                  Current feedback: {options.mustChanges} critical, {options.shouldChanges} recommended
                </p>
              </div>
            )}
          </div>

          {/* Decision options */}
          <div className="mb-6 space-y-3">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              What would you like to do?
            </h4>

            {/* Proceed option */}
            {proceedOption && (
              <button
                onClick={() => setSelectedOption('PROCEED')}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedOption === 'PROCEED'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-green-300 hover:bg-green-50'
                } ${proceedOption.recommended ? 'ring-2 ring-green-500 ring-opacity-50' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    selectedOption === 'PROCEED' ? 'bg-green-500' : 'bg-green-100'
                  }`}>
                    <Play className={`w-5 h-5 ${selectedOption === 'PROCEED' ? 'text-white' : 'text-green-600'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h5 className="text-sm font-medium text-gray-900">
                        {proceedOption.label}
                      </h5>
                      {proceedOption.recommended && (
                        <Badge className="bg-green-600 text-white text-xs">
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-700 mb-2">
                      {proceedOption.description}
                    </p>
                    <p className="text-xs text-green-800">
                      <strong>Impact:</strong> {proceedOption.impact}
                    </p>
                  </div>
                </div>
              </button>
            )}

            {/* Extend option */}
            {extendOption && (
              <button
                onClick={() => setSelectedOption('EXTEND')}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedOption === 'EXTEND'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    selectedOption === 'EXTEND' ? 'bg-blue-500' : 'bg-blue-100'
                  }`}>
                    <Clock className={`w-5 h-5 ${selectedOption === 'EXTEND' ? 'text-white' : 'text-blue-600'}`} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-medium text-gray-900 mb-1">
                      {extendOption.label}
                    </h5>
                    <p className="text-xs text-gray-700 mb-2">
                      {extendOption.description}
                    </p>
                    <p className="text-xs text-blue-800">
                      <strong>Impact:</strong> {extendOption.impact}
                    </p>
                  </div>
                </div>
              </button>
            )}

            {/* Pause option */}
            {pauseOption && (
              <button
                onClick={() => setSelectedOption('PAUSE')}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedOption === 'PAUSE'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-red-300 hover:bg-red-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    selectedOption === 'PAUSE' ? 'bg-red-500' : 'bg-red-100'
                  }`}>
                    <Pause className={`w-5 h-5 ${selectedOption === 'PAUSE' ? 'text-white' : 'text-red-600'}`} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-medium text-gray-900 mb-1">
                      {pauseOption.label}
                    </h5>
                    <p className="text-xs text-gray-700 mb-2">
                      {pauseOption.description}
                    </p>
                    <p className="text-xs text-red-800">
                      <strong>Impact:</strong> {pauseOption.impact}
                    </p>
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Optional note */}
          {selectedOption && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Add a note (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any additional context for your decision..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              />
            </div>
          )}

          {/* Info box */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-blue-900 mb-1">
                  Your decision unblocks production
                </p>
                <p className="text-xs text-blue-800">
                  We'll notify all reviewers of your choice and continue with your project timeline.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedOption && onDecide(selectedOption, note)}
              disabled={!selectedOption}
              className={`flex-1 text-white ${
                selectedOption === 'PROCEED' ? 'bg-green-600 hover:bg-green-700' :
                selectedOption === 'EXTEND' ? 'bg-blue-600 hover:bg-blue-700' :
                selectedOption === 'PAUSE' ? 'bg-red-600 hover:bg-red-700' :
                'bg-gray-400'
              }`}
            >
              {selectedOption === 'PROCEED' && 'Proceed with Current Feedback'}
              {selectedOption === 'EXTEND' && 'Extend Review Window'}
              {selectedOption === 'PAUSE' && 'Pause Project'}
              {!selectedOption && 'Select an Option'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
