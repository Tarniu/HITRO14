import { AlertTriangle, CheckCircle, Clock, Zap, ChevronRight, Flag } from 'lucide-react';
import { TalentCommitment, CommitmentStatus } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface TalentCommitmentsPanelProps {
  commitments: TalentCommitment[];
  onViewCommitment: (commitmentId: string) => void;
  onTakeAction: (commitmentId: string, action: TalentCommitment['nextAction']) => void;
}

export function TalentCommitmentsPanel({
  commitments,
  onViewCommitment,
  onTakeAction
}: TalentCommitmentsPanelProps) {
  // Sort by priority (commitmentSequence)
  const sortedCommitments = [...commitments].sort((a, b) => a.commitmentSequence - b.commitmentSequence);
  
  const activeCommitments = sortedCommitments.filter(c => 
    c.status === 'ACCEPTED' || c.status === 'ACTIVE' || c.status === 'AT_RISK'
  );
  
  const atRiskCount = commitments.filter(c => c.status === 'AT_RISK').length;
  const completedCount = commitments.filter(c => c.status === 'COMPLETED').length;

  const getStatusColor = (status: CommitmentStatus) => {
    switch (status) {
      case 'PROPOSED': return 'bg-blue-100 text-blue-800';
      case 'ACCEPTED': return 'bg-green-100 text-green-800';
      case 'ACTIVE': return 'bg-purple-100 text-purple-800';
      case 'AT_RISK': return 'bg-red-100 text-red-800';
      case 'EXCEPTION_REQUESTED': return 'bg-orange-100 text-orange-800';
      case 'REPLACEMENT_ASSIGNED': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED': return 'bg-gray-100 text-gray-800';
      case 'NO_SHOW': return 'bg-red-100 text-red-800';
    }
  };

  const getStatusIcon = (status: CommitmentStatus) => {
    switch (status) {
      case 'PROPOSED': return Clock;
      case 'ACCEPTED': return CheckCircle;
      case 'ACTIVE': return Zap;
      case 'AT_RISK': return AlertTriangle;
      case 'EXCEPTION_REQUESTED': return Flag;
      case 'COMPLETED': return CheckCircle;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-gray-900 mb-1">Your Commitments</h2>
        <p className="text-sm text-gray-600">
          Ordered by priority — older projects come first
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Zap className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{activeCommitments.length}</p>
              <p className="text-xs text-gray-600">Active</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{atRiskCount}</p>
              <p className="text-xs text-gray-600">At Risk</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{completedCount}</p>
              <p className="text-xs text-gray-600">Completed</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Commitments */}
      {activeCommitments.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-600" />
            Active Projects (priority order)
          </h3>
          <div className="space-y-3">
            {activeCommitments.map((commitment, index) => {
              const StatusIcon = getStatusIcon(commitment.status);
              
              return (
                <Card key={commitment.id} className="p-5 hover:shadow-md transition-shadow">
                  {/* Priority indicator */}
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        index === 0 ? 'bg-purple-100' : 'bg-gray-100'
                      }`}>
                        <span className={`text-sm font-medium ${
                          index === 0 ? 'text-purple-600' : 'text-gray-600'
                        }`}>
                          #{index + 1}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 mb-1">
                            {commitment.orderName}
                          </h4>
                          <p className="text-xs text-gray-600">
                            {commitment.taskIds.length} tasks assigned
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(commitment.status) + ' text-xs'}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {commitment.status.replace('_', ' ')}
                          </Badge>
                          {index === 0 && (
                            <Badge className="bg-purple-100 text-purple-800 text-xs">
                              Highest Priority
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Skill match */}
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-xs text-gray-600">Skill Match:</span>
                        <Badge className={`${
                          commitment.skillMatchScore >= 90 ? 'bg-green-100 text-green-800' :
                          commitment.skillMatchScore >= 70 ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        } text-xs`}>
                          {commitment.skillMatchScore}%
                        </Badge>
                        {commitment.mentorSessions.length > 0 && (
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            {commitment.mentorSessions.length} mentor session{commitment.mentorSessions.length > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>

                      {/* Next action */}
                      {commitment.nextAction && (
                        <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1">
                              <p className="text-xs text-blue-700 mb-1">Next Action</p>
                              <p className="text-sm text-blue-900 font-medium">
                                {commitment.nextAction.description}
                              </p>
                              {commitment.nextAction.deadline && (
                                <p className="text-xs text-blue-700 mt-1">
                                  Due: {new Date(commitment.nextAction.deadline).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              )}
                            </div>
                            <Button
                              onClick={() => onTakeAction(commitment.id, commitment.nextAction!)}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
                            >
                              Take Action
                              <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* At risk warning */}
                      {commitment.status === 'AT_RISK' && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-xs text-red-900 font-medium mb-1">
                                Risk Detected
                              </p>
                              {commitment.riskFlags.length > 0 && (
                                <ul className="text-xs text-red-800 space-y-1">
                                  {commitment.riskFlags.filter(f => !f.resolvedAt).map((flag, idx) => (
                                    <li key={idx}>
                                      • {flag.reason.replace(/_/g, ' ').toLowerCase()}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* View details */}
                      <button
                        onClick={() => onViewCommitment(commitment.id)}
                        className="mt-3 text-xs text-blue-600 hover:text-blue-700 underline"
                      >
                        View full details →
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {activeCommitments.length === 0 && (
        <Card className="p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Active Commitments
          </h3>
          <p className="text-sm text-gray-600">
            You're all caught up! New project assignments will appear here.
          </p>
        </Card>
      )}
    </div>
  );
}
