import React from 'react';
import { Briefcase, Calendar, DollarSign, Clock, AlertTriangle, CheckCircle, Award } from 'lucide-react';
import { ProjectCommitment, CommitmentStatus } from '../../types/talent-reliability';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface CommitmentCardProps {
  commitment: ProjectCommitment;
  onStart?: () => void;
  onRequestHelp?: () => void;
  onRequestMentor?: () => void;
  onWithdraw?: () => void;
  showActions?: boolean;
}

export function CommitmentCard({
  commitment,
  onStart,
  onRequestHelp,
  onRequestMentor,
  onWithdraw,
  showActions = true
}: CommitmentCardProps) {
  const getStatusConfig = (status: CommitmentStatus) => {
    switch (status) {
      case 'INVITED':
        return { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Pending Response' };
      case 'ACCEPTED':
        return { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Accepted' };
      case 'ACTIVE':
        return { bg: 'bg-green-100', text: 'text-green-800', label: 'Active' };
      case 'COMPLETED':
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Completed' };
      case 'WITHDRAW_REQUESTED':
        return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Withdrawal Pending' };
      case 'DECLINED':
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Declined' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    }
  };

  const statusConfig = getStatusConfig(commitment.status);
  
  const daysUntilDeadline = Math.ceil(
    (new Date(commitment.endWindow).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  
  const isUrgent = daysUntilDeadline <= 3;

  return (
    <Card className={`p-5 border-2 transition-all ${
      isUrgent && commitment.status === 'ACTIVE' 
        ? 'border-orange-300 bg-orange-50' 
        : 'border-gray-200 hover:border-blue-300'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-5 h-5 text-blue-600" />
          </div>
          
          <div className="flex-1">
            <h4 className="text-base font-medium text-gray-900 mb-1">
              {commitment.projectName}
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-blue-600 text-white text-xs">
                {commitment.role}
              </Badge>
              <Badge className={`${statusConfig.bg} ${statusConfig.text} text-xs`}>
                {statusConfig.label}
              </Badge>
              {isUrgent && commitment.status === 'ACTIVE' && (
                <Badge className="bg-orange-600 text-white text-xs">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Due Soon
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Tasks */}
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-gray-500" />
            <p className="text-xs text-gray-600">Tasks</p>
          </div>
          <p className="text-lg font-medium text-gray-900">
            {commitment.tasksIncluded.length}
          </p>
        </div>

        {/* Hours */}
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-gray-500" />
            <p className="text-xs text-gray-600">Est. Hours</p>
          </div>
          <p className="text-lg font-medium text-gray-900">
            {commitment.estimatedHours}h
          </p>
        </div>

        {/* Deadline */}
        <div className={`p-3 rounded-lg border ${
          isUrgent 
            ? 'bg-orange-50 border-orange-200' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className={`w-4 h-4 ${isUrgent ? 'text-orange-500' : 'text-gray-500'}`} />
            <p className={`text-xs ${isUrgent ? 'text-orange-600' : 'text-gray-600'}`}>
              Deadline
            </p>
          </div>
          <p className={`text-lg font-medium ${isUrgent ? 'text-orange-900' : 'text-gray-900'}`}>
            {daysUntilDeadline}d
          </p>
        </div>
      </div>

      {/* Earnings forecast */}
      <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            <h5 className="text-sm font-medium text-green-900">
              Earnings Forecast
            </h5>
          </div>
          <span className="text-lg font-medium text-green-900">
            {commitment.estimatedEarnings.total} {commitment.estimatedEarnings.currency}
          </span>
        </div>
        
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between text-green-800">
            <span>Base Pay</span>
            <span>{commitment.estimatedEarnings.basePay} {commitment.estimatedEarnings.currency}</span>
          </div>
          <div className="flex items-center justify-between text-green-700">
            <span>Holdback (10%)</span>
            <span>{commitment.estimatedEarnings.holdback} {commitment.estimatedEarnings.currency}</span>
          </div>
          <div className="flex items-center justify-between text-green-700">
            <span>
              <Award className="w-3 h-3 inline mr-1" />
              Potential Bonus (up to 20%)
            </span>
            <span>+{commitment.estimatedEarnings.potentialBonus} {commitment.estimatedEarnings.currency}</span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mb-4 text-xs text-gray-600 space-y-1">
        <p>
          <strong>Start window:</strong> {new Date(commitment.startWindow).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          })}
        </p>
        <p>
          <strong>Due by:</strong> {new Date(commitment.endWindow).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
        {commitment.acceptedAt && (
          <p className="text-green-700">
            <CheckCircle className="w-3 h-3 inline mr-1" />
            Accepted: {new Date(commitment.acceptedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </p>
        )}
      </div>

      {/* Withdrawal request (if any) */}
      {commitment.withdrawalRequested && !commitment.withdrawalDecision && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs font-medium text-yellow-900 mb-1">
            ⏳ Withdrawal Request Pending
          </p>
          <p className="text-xs text-yellow-800">
            Reason: {commitment.withdrawalRequested.reasonDetails}
          </p>
          <p className="text-xs text-yellow-700 mt-1">
            Awaiting PM decision
          </p>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div className="flex gap-2">
          {commitment.status === 'ACTIVE' && onStart && (
            <Button
              onClick={onStart}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Start Task
            </Button>
          )}
          
          {(commitment.status === 'ACTIVE' || commitment.status === 'ACCEPTED') && (
            <>
              {onRequestMentor && (
                <Button
                  onClick={onRequestMentor}
                  variant="outline"
                  className="text-xs px-3"
                  title="Request mentor support"
                >
                  Request Mentor
                </Button>
              )}
              
              {onRequestHelp && (
                <Button
                  onClick={onRequestHelp}
                  variant="outline"
                  className="text-xs px-3"
                  title="Contact PM"
                >
                  Request Help
                </Button>
              )}
              
              {onWithdraw && (
                <Button
                  onClick={onWithdraw}
                  variant="outline"
                  className="text-xs px-3 text-orange-700 hover:bg-orange-50"
                  title="Request withdrawal"
                >
                  Withdraw Request
                </Button>
              )}
            </>
          )}
          
          {commitment.status === 'COMPLETED' && (
            <div className="flex-1 text-center py-2">
              <CheckCircle className="w-5 h-5 text-green-600 inline mr-2" />
              <span className="text-sm font-medium text-green-900">Completed</span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
