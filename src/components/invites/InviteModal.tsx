import React from 'react';
import { UserPlus, Mail, Link as LinkIcon, Shield, Clock, X } from 'lucide-react';
import { InviteModalData, RolePreset, AccessRole } from '../../types/invites';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface InviteModalProps {
  data: InviteModalData;
  onInvite: (inviteData: {
    email: string;
    name?: string;
    role: AccessRole;
    isExternalGuest: boolean;
    generateMagicLink: boolean;
    linkExpiresInDays: number;
    canComment: boolean;
    personalMessage?: string;
  }) => void;
  onClose: () => void;
}

export function InviteModal({
  data,
  onInvite,
  onClose
}: InviteModalProps) {
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [selectedRole, setSelectedRole] = React.useState<AccessRole>(data.defaultRole);
  const [isExternalGuest, setIsExternalGuest] = React.useState(false);
  const [generateMagicLink, setGenerateMagicLink] = React.useState(false);
  const [linkExpiresInDays, setLinkExpiresInDays] = React.useState(data.defaultLinkExpiry);
  const [canComment, setCanComment] = React.useState(true);
  const [personalMessage, setPersonalMessage] = React.useState('');

  const handleSubmit = () => {
    if (!email) return;
    
    onInvite({
      email,
      name: name || undefined,
      role: selectedRole,
      isExternalGuest,
      generateMagicLink: isExternalGuest && generateMagicLink,
      linkExpiresInDays,
      canComment,
      personalMessage: personalMessage || undefined
    });
  };

  const selectedPreset = data.availableRoles.find(r => r.role === selectedRole);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <UserPlus className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Invite to {data.scopeName}
                </h3>
                <p className="text-sm text-gray-600">
                  {data.scopeType.replace(/_/g, ' ').toLowerCase()}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Email & Name */}
          <div className="mb-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Name (optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Access Level
            </label>
            <div className="space-y-2">
              {data.availableRoles.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedRole(preset.role)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedRole === preset.role
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      selectedRole === preset.role ? 'bg-blue-500' : 'bg-gray-100'
                    }`}>
                      <Shield className={`w-5 h-5 ${
                        selectedRole === preset.role ? 'text-white' : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <h5 className="text-sm font-medium text-gray-900 mb-1">
                        {preset.name}
                      </h5>
                      <p className="text-xs text-gray-600 mb-2">
                        {preset.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {preset.permissions.map((perm, idx) => (
                          <Badge key={idx} className="bg-gray-100 text-gray-800 text-xs">
                            {perm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* External Guest Options */}
          {data.allowExternalGuests && (
            <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-3 mb-3">
                <input
                  type="checkbox"
                  id="external-guest"
                  checked={isExternalGuest}
                  onChange={(e) => {
                    setIsExternalGuest(e.target.checked);
                    if (e.target.checked) {
                      setGenerateMagicLink(true);
                    }
                  }}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <label htmlFor="external-guest" className="text-sm font-medium text-purple-900 cursor-pointer">
                    External Guest (No Account Required)
                  </label>
                  <p className="text-xs text-purple-800 mt-1">
                    They'll receive a magic link — no login needed
                  </p>
                </div>
              </div>

              {isExternalGuest && (
                <div className="space-y-3 mt-4 pl-7">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="generate-magic-link"
                      checked={generateMagicLink}
                      onChange={(e) => setGenerateMagicLink(e.target.checked)}
                    />
                    <label htmlFor="generate-magic-link" className="text-sm text-purple-900 cursor-pointer flex items-center gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Generate magic link
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm text-purple-900 mb-2">
                      Link expires in:
                    </label>
                    <select
                      value={linkExpiresInDays}
                      onChange={(e) => setLinkExpiresInDays(parseInt(e.target.value))}
                      className="px-3 py-2 border border-purple-300 rounded-lg text-sm"
                    >
                      <option value={1}>1 day</option>
                      <option value={3}>3 days</option>
                      <option value={7}>7 days</option>
                      <option value={14}>14 days</option>
                      <option value={30}>30 days</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="can-comment"
                      checked={canComment}
                      onChange={(e) => setCanComment(e.target.checked)}
                    />
                    <label htmlFor="can-comment" className="text-sm text-purple-900 cursor-pointer">
                      Can leave comments
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Personal Message */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Personal Message (optional)
            </label>
            <textarea
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              placeholder="Add a personal note to the invitation..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm resize-none"
            />
          </div>

          {/* Info Box */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-blue-900 mb-1">
                  What happens next:
                </p>
                <p className="text-xs text-blue-800">
                  {isExternalGuest 
                    ? 'They'll receive an email with a magic link. No account creation needed.'
                    : 'They'll receive an invitation email to join your workspace.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!email}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Invitation
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
