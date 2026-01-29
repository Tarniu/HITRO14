import { X, Users, TrendingUp, Clock, DollarSign, Star, CheckCircle } from 'lucide-react';
import { SwapCandidate } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface SwapDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: SwapCandidate[];
  taskName: string;
  reason: string;
  onAssignReplacement: (talentId: string) => void;
  onAssignAsBackup: (talentId: string) => void;
  onAddMentor: () => void;
}

export function SwapDrawer({
  isOpen,
  onClose,
  candidates,
  taskName,
  reason,
  onAssignReplacement,
  onAssignAsBackup,
  onAddMentor
}: SwapDrawerProps) {
  if (!isOpen) return null;

  const sortedCandidates = [...candidates].sort((a, b) => b.skillMatchScore - a.skillMatchScore);
  const topCandidates = sortedCandidates.slice(0, 5);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
      <Card className="w-full sm:max-w-4xl h-[90vh] sm:h-auto sm:max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl text-gray-900">Find Replacement Talent</h2>
            <p className="text-sm text-gray-600 mt-1">{taskName}</p>
            <Badge className="mt-2 bg-orange-100 text-orange-800 text-xs">
              Reason: {reason}
            </Badge>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Alternative: Add mentor */}
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-purple-900 mb-1">
                    Alternative: Add Mentor Instead
                  </p>
                  <p className="text-xs text-purple-800">
                    If the original talent can deliver with support, adding a mentor may be faster and cheaper than swapping.
                  </p>
                </div>
              </div>
              <Button
                onClick={onAddMentor}
                className="bg-purple-600 hover:bg-purple-700 text-white flex-shrink-0"
              >
                Add Mentor
              </Button>
            </div>
          </div>

          {/* Top candidates */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Top {topCandidates.length} Recommended Replacements
            </h3>
            <div className="space-y-3">
              {topCandidates.map((candidate, index) => (
                <Card
                  key={candidate.talentId}
                  className={`p-5 ${index === 0 ? 'border-2 border-blue-300 bg-blue-50' : ''}`}
                >
                  {index === 0 && (
                    <Badge className="mb-3 bg-blue-600 text-white">
                      <Star className="w-3 h-3 mr-1" />
                      Best Match
                    </Badge>
                  )}

                  <div className="flex items-start gap-4">
                    {/* Rank */}
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        index === 0 ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <span className={`text-sm font-medium ${
                          index === 0 ? 'text-blue-600' : 'text-gray-600'
                        }`}>
                          #{index + 1}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1">
                      {/* Name & badges */}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-1">
                            {candidate.talentName}
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            <Badge className={`text-xs ${
                              candidate.skillMatchScore >= 90 ? 'bg-green-100 text-green-800' :
                              candidate.skillMatchScore >= 70 ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {candidate.skillMatchScore}% match
                            </Badge>
                            <Badge className={`text-xs ${
                              candidate.reliability >= 90 ? 'bg-green-100 text-green-800' :
                              candidate.reliability >= 75 ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {candidate.reliability}% reliability
                            </Badge>
                            {candidate.isPreferred && (
                              <Badge className="bg-purple-100 text-purple-800 text-xs">
                                <Star className="w-3 h-3 mr-1" />
                                Preferred
                              </Badge>
                            )}
                            {candidate.previouslyWorkedWith && (
                              <Badge className="bg-gray-100 text-gray-800 text-xs">
                                Past collaboration
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-4 gap-3 mb-3 text-xs">
                        <div>
                          <p className="text-gray-600 mb-1">Projects</p>
                          <p className="text-gray-900 font-medium">{candidate.pastProjectsCount}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Rating</p>
                          <p className="text-gray-900 font-medium">{candidate.avgRating.toFixed(1)} / 5.0</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">On-time</p>
                          <p className="text-gray-900 font-medium">{candidate.onTimeRate}%</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Rate</p>
                          <p className="text-gray-900 font-medium">${candidate.estimatedRate}/h</p>
                        </div>
                      </div>

                      {/* Availability */}
                      <div className="mb-3 p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-gray-600" />
                          <span className="text-xs text-gray-600">Availability</span>
                        </div>
                        {candidate.isAvailable ? (
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-green-700">
                              Available {candidate.availableFrom && `from ${new Date(candidate.availableFrom).toLocaleDateString()}`}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <X className="w-4 h-4 text-red-600" />
                            <span className="text-sm text-red-700">
                              Not available until {candidate.availableFrom && new Date(candidate.availableFrom).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {candidate.conflictingProjects && candidate.conflictingProjects.length > 0 && (
                          <p className="text-xs text-gray-600 mt-1">
                            {candidate.conflictingProjects.length} conflicting project{candidate.conflictingProjects.length > 1 ? 's' : ''}
                          </p>
                        )}
                      </div>

                      {/* Cost impact */}
                      <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-gray-600" />
                            <span className="text-xs text-gray-600">Cost Impact</span>
                          </div>
                          <Badge className={`text-xs ${
                            candidate.costDelta > 0 ? 'bg-red-100 text-red-800' :
                            candidate.costDelta < 0 ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {candidate.costDelta > 0 ? '+' : ''}{candidate.costDelta > 0 || candidate.costDelta < 0 ? `$${Math.abs(candidate.costDelta)}` : 'Same cost'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          Estimated total: ${candidate.estimatedTotal}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          onClick={() => onAssignReplacement(candidate.talentId)}
                          disabled={!candidate.isAvailable}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Users className="w-4 h-4 mr-2" />
                          Assign as Replacement
                        </Button>
                        <Button
                          onClick={() => onAssignAsBackup(candidate.talentId)}
                          variant="outline"
                          className="flex-1"
                        >
                          Assign as Backup
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Empty state */}
          {topCandidates.length === 0 && (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Candidates Available
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                No suitable replacements found with required skills and availability.
              </p>
              <Button onClick={onAddMentor} className="bg-purple-600 hover:bg-purple-700 text-white">
                <Users className="w-4 h-4 mr-2" />
                Add Mentor Instead
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4">
          <p className="text-xs text-gray-600 text-center">
            All swaps create audit trail. Original talent performance is tracked separately.
          </p>
        </div>
      </Card>
    </div>
  );
}
