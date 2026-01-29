import { Shield, CheckCircle, Clock, AlertCircle, X, Info } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useState } from 'react';

type Gate = {
  id: string;
  name: string;
  status: 'completed' | 'in_progress' | 'pending' | 'not_started';
  type: 'hard' | 'soft';
  description?: string;
  resolveAction?: string;
};

type ProjectGatesPanelProps = {
  gates: Gate[];
  orderId: string;
  userRole: 'admin' | 'pm' | 'producer' | 'finance_admin';
};

export function ProjectGatesPanel({ gates, orderId, userRole }: ProjectGatesPanelProps) {
  const [overrideGate, setOverrideGate] = useState<string | null>(null);
  const [overrideReason, setOverrideReason] = useState('');

  const gateDescriptions: Record<string, { why: string; resolve: string }> = {
    base_paid: {
      why: 'Production cannot start without base scope payment. Protects HITRO and ensures client commitment.',
      resolve: 'Send payment request or mark as paid in Payment section'
    },
    outcome_approved: {
      why: 'Ensures project goals are aligned. Can be overridden if client prefers to start immediately.',
      resolve: 'Complete Outcome Plan in Brief tab or override with reason'
    },
    licensing_paid: {
      why: 'Talent cannot appear on camera without signed and paid licensing agreements. Legal requirement.',
      resolve: 'Create and send licensing plan in Licensing section'
    },
    team_assigned: {
      why: 'Project needs PM and key talents assigned before production planning can begin.',
      resolve: 'Assign team members in Team tab'
    },
    schedule_locked: {
      why: 'Prevents chaos and double-booking. All parties must confirm availability.',
      resolve: 'Lock schedule in Schedule tab after client approval'
    }
  };

  const handleOverrideGate = (gateId: string) => {
    if (!overrideReason.trim()) return;

    // TODO: Call API to override gate with reason
    console.log('Override gate:', gateId, 'Reason:', overrideReason);

    // Generate client message template
    const clientMessage = `Hi! We're moving forward with your project while we finalize ${gates.find(g => g.id === gateId)?.name}. We'll keep you updated on progress. If you have any questions, please let us know.`;

    console.log('Client message template:', clientMessage);

    setOverrideGate(null);
    setOverrideReason('');
  };

  const completedGates = gates.filter(g => g.status === 'completed').length;
  const totalGates = gates.length;
  const progress = (completedGates / totalGates) * 100;

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg text-gray-900">Project Gates & Start Conditions</h2>
          </div>
          <Badge variant="outline" className="text-xs">
            {completedGates}/{totalGates} Complete
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {progress === 100
              ? 'All gates cleared - project ready to start'
              : `${Math.round(progress)}% ready - ${totalGates - completedGates} gates remaining`}
          </p>
        </div>

        {/* Gates List */}
        <div className="space-y-3">
          {gates.map((gate) => {
            const desc = gateDescriptions[gate.id];
            const StatusIcon =
              gate.status === 'completed' ? CheckCircle :
              gate.status === 'in_progress' ? Clock :
              AlertCircle;

            const statusColor =
              gate.status === 'completed' ? 'text-green-600' :
              gate.status === 'in_progress' ? 'text-blue-600' :
              gate.status === 'pending' ? 'text-amber-600' :
              'text-gray-400';

            return (
              <div
                key={gate.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  <StatusIcon className={`w-5 h-5 ${statusColor} flex-shrink-0`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">{gate.name}</span>
                      {gate.type === 'soft' && (
                        <Badge variant="outline" className="text-xs">
                          Soft Gate
                        </Badge>
                      )}
                      {gate.type === 'hard' && (
                        <Badge className="text-xs bg-red-100 text-red-800">
                          Hard Gate
                        </Badge>
                      )}
                    </div>
                    {desc && (
                      <p className="text-xs text-gray-600 mt-1">{desc.why}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {gate.status !== 'completed' && desc && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        // TODO: Navigate to resolve action
                        console.log('Resolve:', desc.resolve);
                      }}
                    >
                      Resolve
                    </Button>
                  )}

                  {gate.type === 'soft' && gate.status !== 'completed' && userRole === 'admin' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-amber-600 hover:text-amber-700"
                      onClick={() => setOverrideGate(gate.id)}
                    >
                      Override
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-blue-900">
            <p className="font-medium mb-1">How gates work</p>
            <p>
              <strong>Hard gates</strong> must be cleared before production starts (legal/payment requirements).{' '}
              <strong>Soft gates</strong> can be overridden by admin with reason (quality/process recommendations).
            </p>
          </div>
        </div>
      </Card>

      {/* Override Modal */}
      {overrideGate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg text-gray-900">Override Gate</h3>
              <button
                onClick={() => {
                  setOverrideGate(null);
                  setOverrideReason('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                You're overriding: <strong>{gates.find(g => g.id === overrideGate)?.name}</strong>
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
                ⚠️ Overriding this gate means production can start without this requirement being met.
                This may introduce risk. Please provide a clear reason for audit trail.
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Reason for override (required)
              </label>
              <textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                rows={3}
                placeholder="e.g., Client urgently needs to start, will provide Outcome Plan within 3 days"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Message to client (auto-generated)
              </label>
              <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs text-gray-700">
                Hi! We're moving forward with your project while we finalize{' '}
                {gates.find(g => g.id === overrideGate)?.name}. We'll keep you updated on progress.
                If you have any questions, please let us know.
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setOverrideGate(null);
                  setOverrideReason('');
                }}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleOverrideGate(overrideGate)}
                disabled={!overrideReason.trim()}
                className="flex-1 bg-amber-600 hover:bg-amber-700"
              >
                Override Gate
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
