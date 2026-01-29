import React from 'react';
import { Mail, Link2, Shield, Clock, X, CheckCircle, AlertCircle } from 'lucide-react';
import { 
  InviteMethod, 
  CollaboratorRole, 
  PermissionPreset, 
  LinkSecurityLevel,
  TabAccessPermissions 
} from '../../types/client-team';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface InviteModalProps {
  projectId: string;
  currentApprover?: {
    id: string;
    name: string;
    email: string;
  };
  onInvite: (inviteData: {
    email: string;
    name?: string;
    department?: string;
    role: CollaboratorRole;
    preset: PermissionPreset;
    method: InviteMethod;
    linkOptions?: any;
    message?: string;
  }) => void;
  onCancel: () => void;
}

export function InviteModal({
  projectId,
  currentApprover,
  onInvite,
  onCancel
}: InviteModalProps) {
  const [method, setMethod] = React.useState<InviteMethod>('EMAIL');
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [department, setDepartment] = React.useState('');
  const [role, setRole] = React.useState<CollaboratorRole>('COMMENTER');
  const [preset, setPreset] = React.useState<PermissionPreset>('COMMENTER_FEEDBACK');
  const [matrixMode, setMatrixMode] = React.useState<'SIMPLE' | 'ADVANCED'>('SIMPLE');
  const [personalMessage, setPersonalMessage] = React.useState('');

  // Secure link options
  const [linkSecurity, setLinkSecurity] = React.useState<LinkSecurityLevel>('7_DAYS');
  const [requireEmailVerification, setRequireEmailVerification] = React.useState(true);
  const [domainRestriction, setDomainRestriction] = React.useState('');
  const [viewLimit, setViewLimit] = React.useState<number | undefined>(undefined);

  const [showApproverWarning, setShowApproverWarning] = React.useState(false);

  // Check if selecting Approver when one exists
  React.useEffect(() => {
    if (role === 'APPROVER' && currentApprover) {
      setShowApproverWarning(true);
    } else {
      setShowApproverWarning(false);
    }
  }, [role, currentApprover]);

  // Update preset when role changes
  React.useEffect(() => {
    switch (role) {
      case 'VIEWER':
        setPreset('VIEWER_SIMPLE');
        break;
      case 'COMMENTER':
        setPreset('COMMENTER_FEEDBACK');
        break;
      case 'APPROVER':
        setPreset('APPROVER_FULL');
        break;
    }
  }, [role]);

  const getRoleDescription = (r: CollaboratorRole) => {
    switch (r) {
      case 'VIEWER':
        return 'Can view project but cannot comment or make decisions';
      case 'COMMENTER':
        return 'Can leave feedback and comments, no final approval';
      case 'APPROVER':
        return 'Final decision maker with access to payments and approvals';
    }
  };

  const getPresetDescription = (p: PermissionPreset) => {
    switch (p) {
      case 'VIEWER_SIMPLE':
        return 'Read-only access to most sections';
      case 'COMMENTER_FEEDBACK':
        return 'Can comment on briefs, review videos, see timeline';
      case 'APPROVER_FULL':
        return 'Full access including payments, contracts, and final decisions';
      case 'CUSTOM':
        return 'Customize access per section';
    }
  };

  const canSubmit = method === 'EMAIL' ? email && role : role;

  const handleSubmit = () => {
    const inviteData = {
      email: method === 'EMAIL' ? email : '',
      name: name || undefined,
      department: department || undefined,
      role,
      preset,
      method,
      linkOptions: method === 'SECURE_LINK' ? {
        securityLevel: linkSecurity,
        requiresEmailVerification: requireEmailVerification,
        domainRestriction: domainRestriction || undefined,
        viewLimit: viewLimit || undefined
      } : undefined,
      message: personalMessage || undefined
    };
    
    onInvite(inviteData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-xl font-medium text-gray-900 mb-1">
                Invite Team Member
              </h3>
              <p className="text-sm text-gray-600">
                Add someone from your company to this project
              </p>
            </div>
            
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Method Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Invite Method:
            </label>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMethod('EMAIL')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  method === 'EMAIL'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Mail className={`w-5 h-5 ${method === 'EMAIL' ? 'text-blue-600' : 'text-gray-500'}`} />
                  <span className="text-sm font-medium text-gray-900">Email Invite</span>
                  <Badge className="bg-green-600 text-white text-xs ml-auto">
                    Recommended
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">
                  Send personal invitation via email
                </p>
              </button>

              <button
                onClick={() => setMethod('SECURE_LINK')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  method === 'SECURE_LINK'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Link2 className={`w-5 h-5 ${method === 'SECURE_LINK' ? 'text-blue-600' : 'text-gray-500'}`} />
                  <span className="text-sm font-medium text-gray-900">Secure Link</span>
                </div>
                <p className="text-xs text-gray-600">
                  Share access link with team
                </p>
              </button>
            </div>
          </div>

          {/* Email Invite Fields */}
          {method === 'EMAIL' && (
            <div className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Department (optional)
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Marketing"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Secure Link Options */}
          {method === 'SECURE_LINK' && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-4">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-blue-900 mb-3">
                    Link Security Settings
                  </h4>
                  
                  {/* Expiry */}
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-blue-900 mb-2">
                      Link Expiration:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['7_DAYS', '24_HOURS', 'PERPETUAL'] as LinkSecurityLevel[]).map((level) => (
                        <button
                          key={level}
                          onClick={() => setLinkSecurity(level)}
                          className={`p-2 rounded border-2 transition-all text-xs ${
                            linkSecurity === level
                              ? 'border-blue-600 bg-blue-100 text-blue-900'
                              : 'border-blue-300 bg-white text-blue-800 hover:border-blue-500'
                          }`}
                        >
                          {level === '7_DAYS' && '7 Days'}
                          {level === '24_HOURS' && '24 Hours'}
                          {level === 'PERPETUAL' && 'Never'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Email Verification */}
                  <div className="mb-3">
                    <label className="flex items-center gap-2 text-xs text-blue-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requireEmailVerification}
                        onChange={(e) => setRequireEmailVerification(e.target.checked)}
                        className="rounded"
                      />
                      <span>Require email verification</span>
                    </label>
                  </div>

                  {/* Domain Restriction */}
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-blue-900 mb-2">
                      Domain Restriction (optional):
                    </label>
                    <input
                      type="text"
                      value={domainRestriction}
                      onChange={(e) => setDomainRestriction(e.target.value)}
                      placeholder="@company.com"
                      className="w-full px-2 py-1.5 text-xs border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* View Limit */}
                  <div>
                    <label className="block text-xs font-medium text-blue-900 mb-2">
                      Max People (optional):
                    </label>
                    <input
                      type="number"
                      value={viewLimit || ''}
                      onChange={(e) => setViewLimit(e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="Unlimited"
                      min="1"
                      className="w-full px-2 py-1.5 text-xs border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Role:
            </label>
            
            <div className="space-y-2">
              {(['VIEWER', 'COMMENTER', 'APPROVER'] as CollaboratorRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    role === r
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={role === r}
                      onChange={() => setRole(r)}
                      className="mt-0.5"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">
                          {r.charAt(0) + r.slice(1).toLowerCase()}
                        </span>
                        {r === 'APPROVER' && (
                          <Badge className="bg-purple-600 text-white text-xs">
                            Decision Owner
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">
                        {getRoleDescription(r)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Approver Warning */}
          {showApproverWarning && currentApprover && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-300 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-orange-900 mb-1">
                    Only 1 Approver Allowed
                  </p>
                  <p className="text-sm text-orange-800 mb-3">
                    <strong>{currentApprover.name}</strong> ({currentApprover.email}) is currently the Approver.
                  </p>
                  <p className="text-xs text-orange-800">
                    This invitation will replace them as the decision owner. They'll become a Commenter.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Permission Preset */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-900">
                Permissions:
              </label>
              <button
                onClick={() => setMatrixMode(matrixMode === 'SIMPLE' ? 'ADVANCED' : 'SIMPLE')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                {matrixMode === 'SIMPLE' ? 'Advanced' : 'Simple'} →
              </button>
            </div>

            {matrixMode === 'SIMPLE' && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-900 mb-2">
                  <strong>{preset.replace(/_/g, ' ')}</strong>
                </p>
                <p className="text-xs text-gray-600">
                  {getPresetDescription(preset)}
                </p>
              </div>
            )}

            {matrixMode === 'ADVANCED' && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-xs text-gray-600 mb-3">
                  Advanced permission matrix coming soon. For now, use Simple presets.
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-white border border-gray-200 rounded">
                    <p className="font-medium text-gray-900 mb-1">Mission Control</p>
                    <p className="text-gray-600">View</p>
                  </div>
                  <div className="p-2 bg-white border border-gray-200 rounded">
                    <p className="font-medium text-gray-900 mb-1">Brief & Docs</p>
                    <p className="text-gray-600">
                      {role === 'APPROVER' ? 'Edit' : role === 'COMMENTER' ? 'Comment' : 'View'}
                    </p>
                  </div>
                  <div className="p-2 bg-white border border-gray-200 rounded">
                    <p className="font-medium text-gray-900 mb-1">Feedback</p>
                    <p className="text-gray-600">
                      {role === 'VIEWER' ? 'None' : 'Comment'}
                    </p>
                  </div>
                  <div className="p-2 bg-white border border-gray-200 rounded">
                    <p className="font-medium text-gray-900 mb-1">Payments</p>
                    <p className="text-gray-600">
                      {role === 'APPROVER' ? 'Full Access' : 'None'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Personal Message */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Personal Message (optional):
            </label>
            <textarea
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              placeholder="Add a personal note to the invitation..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Summary */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-green-900 mb-2">
                  Ready to Send
                </h4>
                <ul className="space-y-1 text-xs text-green-800">
                  <li>• Method: <strong>{method === 'EMAIL' ? 'Email Invitation' : 'Secure Link'}</strong></li>
                  <li>• Role: <strong>{role.charAt(0) + role.slice(1).toLowerCase()}</strong></li>
                  <li>• Permissions: <strong>{preset.replace(/_/g, ' ')}</strong></li>
                  {method === 'SECURE_LINK' && (
                    <li>• Link expires: <strong>{linkSecurity === 'PERPETUAL' ? 'Never' : linkSecurity === '7_DAYS' ? '7 days' : '24 hours'}</strong></li>
                  )}
                </ul>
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
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {method === 'EMAIL' ? 'Send Invitation' : 'Generate Link'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
