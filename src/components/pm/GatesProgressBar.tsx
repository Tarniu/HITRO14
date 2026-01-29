import React from 'react';
import { CheckCircle, Circle, AlertCircle, Clock, XCircle } from 'lucide-react';
import { ProjectGatesStatus, ProjectGate, GateStatus } from '../../types/pm-autopilot';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface GatesProgressBarProps {
  gatesStatus: ProjectGatesStatus;
  onGateClick?: (gate: ProjectGate) => void;
  compact?: boolean;
}

export function GatesProgressBar({
  gatesStatus,
  onGateClick,
  compact = false
}: GatesProgressBarProps) {
  const getGateIcon = (status: GateStatus) => {
    switch (status) {
      case 'COMPLETE':
        return CheckCircle;
      case 'IN_PROGRESS':
        return Clock;
      case 'BLOCKED':
        return XCircle;
      case 'SKIPPED':
        return Circle;
      default:
        return Circle;
    }
  };

  const getGateColor = (status: GateStatus) => {
    switch (status) {
      case 'COMPLETE':
        return 'text-green-600 bg-green-100';
      case 'IN_PROGRESS':
        return 'text-blue-600 bg-blue-100';
      case 'BLOCKED':
        return 'text-red-600 bg-red-100';
      case 'SKIPPED':
        return 'text-gray-400 bg-gray-100';
      default:
        return 'text-gray-400 bg-gray-100';
    }
  };

  const getGateLabel = (gate: ProjectGate) => {
    switch (gate) {
      case 'PM_ASSIGNED':
        return 'PM';
      case 'PAYMENT_RECEIVED':
        return 'Payment';
      case 'BRIEF_COMPLETE':
        return 'Brief';
      case 'OUTCOME_PLAN':
        return 'Outcome';
      case 'CREW_ASSIGNED':
        return 'Crew';
      case 'LEGAL_COMPLETE':
        return 'Legal';
      case 'SCHEDULE_CONFIRMED':
        return 'Schedule';
    }
  };

  const gates = [
    { key: 'pmAssigned', gate: 'PM_ASSIGNED' as ProjectGate, detail: gatesStatus.gates.pmAssigned },
    { key: 'paymentReceived', gate: 'PAYMENT_RECEIVED' as ProjectGate, detail: gatesStatus.gates.paymentReceived },
    { key: 'briefComplete', gate: 'BRIEF_COMPLETE' as ProjectGate, detail: gatesStatus.gates.briefComplete },
    { key: 'outcomePlan', gate: 'OUTCOME_PLAN' as ProjectGate, detail: gatesStatus.gates.outcomePlan },
    { key: 'crewAssigned', gate: 'CREW_ASSIGNED' as ProjectGate, detail: gatesStatus.gates.crewAssigned },
    { key: 'legalComplete', gate: 'LEGAL_COMPLETE' as ProjectGate, detail: gatesStatus.gates.legalComplete },
    { key: 'scheduleConfirmed', gate: 'SCHEDULE_CONFIRMED' as ProjectGate, detail: gatesStatus.gates.scheduleConfirmed }
  ];

  if (compact) {
    return (
      <div className="p-4 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <h5 className="text-sm font-medium text-gray-900">
            Project Gates
          </h5>
          <span className="text-xs text-gray-600">
            {gatesStatus.completedGates}/{gatesStatus.totalGates} complete
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${gatesStatus.progressPercentage}%` }}
          />
        </div>
        
        {/* Gate icons */}
        <div className="flex items-center justify-between">
          {gates.map(({ gate, detail }) => {
            const Icon = getGateIcon(detail.status);
            const color = getGateColor(detail.status);
            
            return (
              <button
                key={gate}
                onClick={() => onGateClick?.(gate)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110 ${color}`}
                title={`${getGateLabel(gate)}: ${detail.status}`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-1">
            Project Ready to Start?
          </h4>
          <p className="text-sm text-gray-600">
            {gatesStatus.completedGates} of {gatesStatus.totalGates} gates complete
          </p>
        </div>
        
        <Badge className={`${
          gatesStatus.readyToStart
            ? 'bg-green-600 text-white'
            : 'bg-orange-600 text-white'
        } text-xs`}>
          {gatesStatus.readyToStart ? '✓ Ready' : 'In Progress'}
        </Badge>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              gatesStatus.progressPercentage === 100
                ? 'bg-green-600'
                : 'bg-blue-600'
            }`}
            style={{ width: `${gatesStatus.progressPercentage}%` }}
          />
        </div>
        <p className="text-xs text-gray-600 mt-1 text-right">
          {gatesStatus.progressPercentage}%
        </p>
      </div>

      {/* Gates grid */}
      <div className="grid grid-cols-1 gap-3 mb-4">
        {gates.map(({ gate, detail }) => {
          const Icon = getGateIcon(detail.status);
          const color = getGateColor(detail.status);
          
          return (
            <button
              key={gate}
              onClick={() => onGateClick?.(gate)}
              className="text-left p-3 rounded-lg border-2 transition-all hover:border-blue-300 hover:shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="text-sm font-medium text-gray-900">
                      {getGateLabel(gate)}
                    </h5>
                    <Badge className={`text-xs ${
                      detail.status === 'COMPLETE'
                        ? 'bg-green-100 text-green-800'
                        : detail.status === 'BLOCKED'
                        ? 'bg-red-100 text-red-800'
                        : detail.status === 'IN_PROGRESS'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {detail.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  
                  {detail.status === 'BLOCKED' && detail.blockedReason && (
                    <p className="text-xs text-red-700 mb-1">
                      🚫 {detail.blockedReason}
                    </p>
                  )}
                  
                  {detail.nextAction && detail.status !== 'COMPLETE' && (
                    <p className="text-xs text-blue-700">
                      → {detail.nextAction}
                    </p>
                  )}
                  
                  {detail.status === 'COMPLETE' && detail.completedAt && (
                    <p className="text-xs text-gray-600">
                      ✓ Completed {new Date(detail.completedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Blockers */}
      {gatesStatus.blockedBy.length > 0 && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-900 mb-1">
                Blocked by {gatesStatus.blockedBy.length} gate{gatesStatus.blockedBy.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-red-800">
                {gatesStatus.blockedBy.map(gate => getGateLabel(gate)).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ready message */}
      {gatesStatus.readyToStart && gatesStatus.readyToStartMessage && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-900">
              {gatesStatus.readyToStartMessage}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
