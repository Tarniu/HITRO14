import { useState } from 'react';
import { AlertTriangle, Send } from 'lucide-react';
import { AtRiskReason } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface AtRiskFormProps {
  taskId: string;
  taskName: string;
  onSubmit: (report: {
    reason: AtRiskReason;
    blockers?: string;
    needsMentor?: boolean;
    needsAssets?: boolean;
    needsClarification?: boolean;
    toolUnfamiliar?: string;
  }) => void;
  onCancel: () => void;
}

export function AtRiskForm({ taskId, taskName, onSubmit, onCancel }: AtRiskFormProps) {
  const [reason, setReason] = useState<AtRiskReason>('BEHIND_SCHEDULE');
  const [blockers, setBlockers] = useState('');
  const [needsMentor, setNeedsMentor] = useState(false);
  const [needsAssets, setNeedsAssets] = useState(false);
  const [needsClarification, setNeedsClarification] = useState(false);
  const [toolUnfamiliar, setToolUnfamiliar] = useState('');

  const handleSubmit = () => {
    onSubmit({
      reason,
      blockers: blockers.trim() || undefined,
      needsMentor,
      needsAssets,
      needsClarification,
      toolUnfamiliar: toolUnfamiliar.trim() || undefined
    });
  };

  const reasonLabels: Record<AtRiskReason, string> = {
    BEHIND_SCHEDULE: 'Behind Schedule (70%+ time used)',
    LOW_CONFIDENCE: 'Low Confidence in Delivery',
    NO_ACTIVITY: 'Blocked / No Recent Activity',
    SKILL_GAP: 'Skill Gap Identified',
    MISSING_ASSETS: 'Missing Assets from Client',
    TOOL_UNFAMILIARITY: 'Unfamiliar Tool/Technique',
    SCOPE_CREEP: 'Scope Changed / Requirements Unclear'
  };

  return (
    <Card className="p-6 border-2 border-orange-300 bg-orange-50">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h3 className="text-sm font-medium text-gray-900">Report AT RISK Status</h3>
          <p className="text-xs text-gray-600">{taskName}</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Reason */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            What's blocking progress? <span className="text-red-600">*</span>
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as AtRiskReason)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {Object.entries(reasonLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Details */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            Details (what specifically is the issue?)
          </label>
          <textarea
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            placeholder="e.g., Color grading technique too complex, missing client feedback, software keeps crashing..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
          />
        </div>

        {/* Quick checks */}
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={needsMentor}
              onChange={(e) => setNeedsMentor(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">I need mentor support</span>
          </label>

          <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={needsAssets}
              onChange={(e) => setNeedsAssets(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Missing assets/brief/feedback from client</span>
          </label>

          <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={needsClarification}
              onChange={(e) => setNeedsClarification(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Need clarification on requirements</span>
          </label>
        </div>

        {/* Tool unfamiliarity */}
        {reason === 'TOOL_UNFAMILIARITY' && (
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Which tool/technique?
            </label>
            <input
              type="text"
              value={toolUnfamiliar}
              onChange={(e) => setToolUnfamiliar(e.target.value)}
              placeholder="e.g., DaVinci Resolve, specific plugin, technique..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        )}

        {/* Info */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-900">
            <strong>Good news:</strong> Reporting issues early helps us find solutions together. 
            Your PM will review this immediately and provide support (mentor, assets, timeline adjustment, etc.).
          </p>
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
            onClick={handleSubmit}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
          >
            <Send className="w-4 h-4 mr-2" />
            Submit Report
          </Button>
        </div>
      </div>
    </Card>
  );
}
