import { useState } from 'react';
import { User } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { 
  Shield, 
  Key, 
  Smartphone, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  X,
  Eye,
  EyeOff,
  LogOut,
  Trash2
} from 'lucide-react';

type SecuritySettingsProps = {
  user: User;
  onUpdate?: (updates: Partial<User>) => void;
};

type SessionInfo = {
  id: string;
  deviceName: string;
  location: string;
  lastActive: string;
  ipAddress: string;
  isCurrent: boolean;
};

export function SecuritySettings({ user, onUpdate }: SecuritySettingsProps) {
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user.twoFactorEnabled || false);
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);

  // Mock sessions - w rzeczywistości z API/database
  const [sessions, setSessions] = useState<SessionInfo[]>([
    {
      id: 'session_current',
      deviceName: 'Chrome on MacBook Pro',
      location: 'Wrocław, Poland',
      lastActive: 'Active now',
      ipAddress: '83.238.xxx.xxx',
      isCurrent: true
    },
    {
      id: 'session_2',
      deviceName: 'Safari on iPhone 14',
      location: 'Wrocław, Poland',
      lastActive: '2 hours ago',
      ipAddress: '83.238.xxx.xxx',
      isCurrent: false
    },
    {
      id: 'session_3',
      deviceName: 'Firefox on Windows PC',
      location: 'Warsaw, Poland',
      lastActive: '1 day ago',
      ipAddress: '195.149.xxx.xxx',
      isCurrent: false
    }
  ]);

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    if (newPassword.length < 8) {
      alert('Password must be at least 8 characters!');
      return;
    }
    // W rzeczywistości wysłalibyśmy do API
    alert('Password changed successfully!');
    setShowPasswordChange(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleEnable2FA = () => {
    setShowTwoFactorSetup(true);
  };

  const handleConfirm2FA = () => {
    setTwoFactorEnabled(true);
    setShowTwoFactorSetup(false);
    if (onUpdate) {
      onUpdate({ twoFactorEnabled: true });
    }
    alert('Two-factor authentication enabled successfully!');
  };

  const handleDisable2FA = () => {
    if (confirm('Are you sure you want to disable two-factor authentication?')) {
      setTwoFactorEnabled(false);
      if (onUpdate) {
        onUpdate({ twoFactorEnabled: false });
      }
    }
  };

  const handleTerminateSession = (sessionId: string) => {
    if (confirm('Terminate this session?')) {
      setSessions(sessions.filter(s => s.id !== sessionId));
    }
  };

  const handleTerminateAllSessions = () => {
    if (confirm('This will log you out from all other devices. Continue?')) {
      setSessions(sessions.filter(s => s.isCurrent));
      alert('All other sessions terminated.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="flex items-center gap-2 text-gray-900">
          <Shield className="w-6 h-6 text-blue-600" />
          Security Settings
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Manage your account security and privacy settings
        </p>
      </div>

      {/* Password Section */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Key className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Password</h3>
              <p className="text-sm text-gray-600">
                Last changed: {user.lastPasswordChange || 'Never'}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPasswordChange(!showPasswordChange)}
          >
            {showPasswordChange ? 'Cancel' : 'Change Password'}
          </Button>
        </div>

        {showPasswordChange && (
          <div className="border-t pt-4 space-y-4">
            <div>
              <Label htmlFor="current-password">Current Password</Label>
              <div className="relative mt-1">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative mt-1">
                <Input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="mt-1"
              />
            </div>

            <Button onClick={handlePasswordChange} className="w-full">
              Update Password
            </Button>
          </div>
        )}
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-600">
                {twoFactorEnabled 
                  ? 'Extra security for your account' 
                  : 'Add an extra layer of security'}
              </p>
            </div>
          </div>
          <Badge variant={twoFactorEnabled ? 'default' : 'secondary'}>
            {twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </div>

        {!twoFactorEnabled && !showTwoFactorSetup && (
          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-4">
              Use your phone to verify your identity when signing in. This adds an extra layer of security to your account.
            </p>
            <Button onClick={handleEnable2FA} className="w-full">
              Enable Two-Factor Authentication
            </Button>
          </div>
        )}

        {showTwoFactorSetup && (
          <div className="border-t pt-4 space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </p>
              <div className="w-48 h-48 bg-white border-2 border-blue-200 rounded-lg mx-auto mt-4 flex items-center justify-center">
                <p className="text-xs text-gray-400">[QR Code Placeholder]</p>
              </div>
              <p className="text-xs text-center text-gray-600 mt-2">
                Manual code: ABCD-EFGH-IJKL-MNOP
              </p>
            </div>

            <div>
              <Label>Verification Code</Label>
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="mt-1 text-center text-lg tracking-widest"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleConfirm2FA} className="flex-1">
                <CheckCircle className="w-4 h-4 mr-2" />
                Verify & Enable
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowTwoFactorSetup(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {twoFactorEnabled && (
          <div className="border-t pt-4">
            <div className="flex items-center gap-2 text-sm text-green-600 mb-4">
              <CheckCircle className="w-4 h-4" />
              Two-factor authentication is active
            </div>
            <Button
              variant="outline"
              onClick={handleDisable2FA}
              className="w-full text-red-600 border-red-200 hover:bg-red-50"
            >
              Disable Two-Factor Authentication
            </Button>
          </div>
        )}
      </Card>

      {/* Active Sessions */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Active Sessions</h3>
              <p className="text-sm text-gray-600">
                Manage devices where you're logged in
              </p>
            </div>
          </div>
          {sessions.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleTerminateAllSessions}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              End All Sessions
            </Button>
          )}
        </div>

        <div className="border-t pt-4 space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`flex items-start justify-between p-3 rounded-lg border ${
                session.isCurrent ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-900">{session.deviceName}</p>
                  {session.isCurrent && (
                    <Badge variant="default" className="text-xs">
                      Current
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {session.location} • {session.ipAddress}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {session.lastActive}
                </p>
              </div>
              {!session.isCurrent && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTerminateSession(session.id)}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Security Recommendations */}
      <Card className="p-6 bg-amber-50 border-amber-200">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="text-amber-900">Security Recommendations</h3>
            <ul className="text-sm text-amber-800 mt-2 space-y-1">
              {!twoFactorEnabled && (
                <li>• Enable two-factor authentication for better security</li>
              )}
              {!user.lastPasswordChange && (
                <li>• Set a strong password for your account</li>
              )}
              <li>• Review active sessions regularly</li>
              <li>• Never share your password with anyone</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
