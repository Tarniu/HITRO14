import React from 'react';
import { User, CheckCircle, Award, Clock, TrendingUp, MapPin, X } from 'lucide-react';
import { PMAutoAssignmentResult } from '../../types/pm-autopilot';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface AutoAssignPMModalProps {
  result: PMAutoAssignmentResult;
  onAssign: (pmId: string) => void;
  onManualOverride: () => void;
  onClose: () => void;
}

export function AutoAssignPMModal({
  result,
  onAssign,
  onManualOverride,
  onClose
}: AutoAssignPMModalProps) {
  const [selectedPM, setSelectedPM] = React.useState<string | null>(
    result.suggestions.find(s => s.recommended)?.pmId || null
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Assign Production Manager
              </h3>
              <p className="text-sm text-gray-600">
                {result.projectRequirements.type} • {result.projectRequirements.rushProject ? 'Rush Project' : 'Standard Timeline'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Deadline: {new Date(result.projectRequirements.deadline).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Fallback warning */}
          {result.fallbackToAdmin && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-orange-900 mb-1">
                    No Certified PM Available
                  </p>
                  <p className="text-xs text-orange-800">
                    {result.fallbackReason}
                  </p>
                  <p className="text-xs text-orange-700 mt-2">
                    An admin will be assigned as temporary PM until a certified PM becomes available.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Suggested PMs */}
          <div className="space-y-4 mb-6">
            {result.suggestions.map((suggestion) => (
              <button
                key={suggestion.pmId}
                onClick={() => setSelectedPM(suggestion.pmId)}
                className={`w-full text-left p-5 rounded-lg border-2 transition-all ${
                  selectedPM === suggestion.pmId
                    ? 'border-blue-500 bg-blue-50'
                    : suggestion.recommended
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    suggestion.recommended
                      ? 'bg-green-100'
                      : 'bg-blue-100'
                  }`}>
                    <User className={`w-6 h-6 ${
                      suggestion.recommended
                        ? 'text-green-600'
                        : 'text-blue-600'
                    }`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Name & badges */}
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-base font-medium text-gray-900">
                        {suggestion.pmName}
                      </h4>
                      {suggestion.recommended && (
                        <Badge className="bg-green-600 text-white text-xs">
                          ⭐ Recommended
                        </Badge>
                      )}
                      {selectedPM === suggestion.pmId && (
                        <Badge className="bg-blue-600 text-white text-xs">
                          Selected
                        </Badge>
                      )}
                    </div>

                    {/* Match score */}
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-600">Match Score</span>
                        <span className={`text-sm font-medium ${
                          suggestion.matchScore >= 90
                            ? 'text-green-700'
                            : suggestion.matchScore >= 75
                            ? 'text-blue-700'
                            : 'text-orange-700'
                        }`}>
                          {suggestion.matchScore}/100
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            suggestion.matchScore >= 90
                              ? 'bg-green-500'
                              : suggestion.matchScore >= 75
                              ? 'bg-blue-500'
                              : 'bg-orange-500'
                          }`}
                          style={{ width: `${suggestion.matchScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Reasoning chips */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {suggestion.reasoning.map((reason, index) => (
                        <Badge key={index} className="bg-blue-100 text-blue-800 text-xs">
                          {reason}
                        </Badge>
                      ))}
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{suggestion.availability}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <TrendingUp className="w-4 h-4" />
                        <span>{suggestion.currentLoad}</span>
                      </div>
                    </div>

                    {/* Pros */}
                    {suggestion.pros.length > 0 && (
                      <div className="mb-2">
                        <p className="text-xs font-medium text-gray-900 mb-1">Pros:</p>
                        <ul className="space-y-0.5">
                          {suggestion.pros.map((pro, index) => (
                            <li key={index} className="flex items-start gap-2 text-xs text-gray-700">
                              <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Cons */}
                    {suggestion.cons && suggestion.cons.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-900 mb-1">Considerations:</p>
                        <ul className="space-y-0.5">
                          {suggestion.cons.map((con, index) => (
                            <li key={index} className="flex items-start gap-2 text-xs text-gray-600">
                              <span className="text-orange-600 mt-0.5">•</span>
                              <span>{con}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Selection indicator */}
                  {selectedPM === suggestion.pmId && (
                    <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* No suggestions */}
          {result.suggestions.length === 0 && (
            <div className="mb-6 p-8 text-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900 mb-1">
                No PMs Available
              </p>
              <p className="text-xs text-gray-600">
                All certified PMs are currently at capacity. You can manually assign an admin or wait for availability.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onManualOverride}
              variant="outline"
              className="flex-1"
            >
              Manual Override
            </Button>
            <Button
              onClick={() => selectedPM && onAssign(selectedPM)}
              disabled={!selectedPM}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Assign & Notify PM
            </Button>
          </div>

          {/* Info */}
          <p className="mt-4 text-xs text-gray-600 text-center">
            The selected PM will be notified immediately and assigned to this project.
          </p>
        </div>
      </Card>
    </div>
  );
}
