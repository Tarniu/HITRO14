import { useState } from 'react';
import { Bell, BellOff, Mail, Smartphone, Clock, Settings, TrendingUp, CheckCircle, Zap } from 'lucide-react';
import { NudgePreferences, NudgeCenterState, Nudge } from '../../types/nudges';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { NudgeCard } from './NudgeCard';
import { MomentumWidget } from './MomentumWidget';

interface NudgeCenterProps {
  userId: string;
  preferences: NudgePreferences;
  state: NudgeCenterState;
  momentumScore?: any; // MomentumScore - will use if available
  onUpdatePreferences: (prefs: NudgePreferences) => void;
  onOneTapReply: (nudgeId: string, action: any) => void;
}

export function NudgeCenter({
  userId,
  preferences,
  state,
  momentumScore,
  onUpdatePreferences,
  onOneTapReply
}: NudgeCenterProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'settings'>('active');
  const [localPrefs, setLocalPrefs] = useState(preferences);

  const handleSavePreferences = () => {
    onUpdatePreferences(localPrefs);
  };

  const urgentNudges = state.activeNudges.filter(n => n.priority === 'CRITICAL' || n.priority === 'HIGH');
  const regularNudges = state.activeNudges.filter(n => n.priority === 'MEDIUM' || n.priority === 'LOW');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">Momentum Engine</h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage your reminders and response preferences
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`${
            localPrefs.pauseAllNudgesUntil && new Date(localPrefs.pauseAllNudgesUntil) > new Date()
              ? 'bg-orange-100 text-orange-800'
              : 'bg-green-100 text-green-800'
          }`}>
            {localPrefs.pauseAllNudgesUntil && new Date(localPrefs.pauseAllNudgesUntil) > new Date()
              ? '⏸️ Paused'
              : '✓ Active'}
          </Badge>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{state.activeNudges.length}</p>
              <p className="text-xs text-gray-600">Active Nudges</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{state.resolvedToday}</p>
              <p className="text-xs text-gray-600">Resolved Today</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-medium text-gray-900">{state.currentStreak}</p>
              <p className="text-xs text-gray-600">Current Streak</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-3 px-1 border-b-2 transition-colors ${
              activeTab === 'active'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Active Nudges ({state.activeNudges.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 px-1 border-b-2 transition-colors ${
              activeTab === 'settings'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Settings
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'active' && (
        <div className="space-y-6">
          {/* Momentum Widget */}
          {momentumScore && (
            <MomentumWidget score={momentumScore} compact={false} showKudos={true} />
          )}

          {/* Urgent Nudges */}
          {urgentNudges.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-red-600" />
                Urgent Actions ({urgentNudges.length})
              </h3>
              <div className="space-y-3">
                {urgentNudges.map((nudge) => (
                  <NudgeCard
                    key={nudge.id}
                    nudge={nudge}
                    onOneTapReply={onOneTapReply}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Regular Nudges */}
          {regularNudges.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                Regular Reminders ({regularNudges.length})
              </h3>
              <div className="space-y-3">
                {regularNudges.map((nudge) => (
                  <NudgeCard
                    key={nudge.id}
                    nudge={nudge}
                    onOneTapReply={onOneTapReply}
                    onDismiss={(id) => console.log('Dismiss:', id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {state.activeNudges.length === 0 && (
            <Card className="p-12 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                All caught up! ✨
              </h3>
              <p className="text-sm text-gray-600">
                No pending actions. Great work keeping everything on track!
              </p>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Channel Preferences */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Notification Channels
            </h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">In-app Notifications</p>
                    <p className="text-xs text-gray-600">Show reminders in the dashboard</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={localPrefs.enableInApp}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, enableInApp: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-xs text-gray-600">Max 2 per week per project</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={localPrefs.enableEmail}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, enableEmail: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Push Notifications</p>
                    <p className="text-xs text-gray-600">Max 1 per day</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={localPrefs.enablePush}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, enablePush: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-pink-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">SMS</p>
                    <p className="text-xs text-gray-600">For critical items only</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={localPrefs.enableSms}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, enableSms: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
              </label>
            </div>
          </Card>

          {/* Frequency Settings */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Frequency Limits
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Max nudges per day
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={localPrefs.maxNudgesPerDay}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, maxNudgesPerDay: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">Default: 2 (prevents spam)</p>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Max emails per week
                </label>
                <input
                  type="number"
                  min="0"
                  max="14"
                  value={localPrefs.maxEmailsPerWeek}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, maxEmailsPerWeek: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">Default: 2 per project</p>
              </div>
            </div>
          </Card>

          {/* Quiet Hours */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Quiet Hours
            </h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={localPrefs.quietHoursEnabled}
                  onChange={(e) => setLocalPrefs({ ...localPrefs, quietHoursEnabled: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">Enable quiet hours (no notifications)</span>
              </label>

              {localPrefs.quietHoursEnabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Start time</label>
                    <input
                      type="time"
                      value={localPrefs.quietHoursStart}
                      onChange={(e) => setLocalPrefs({ ...localPrefs, quietHoursStart: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">End time</label>
                    <input
                      type="time"
                      value={localPrefs.quietHoursEnd}
                      onChange={(e) => setLocalPrefs({ ...localPrefs, quietHoursEnd: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Pause All */}
          <Card className="p-6 border-orange-200 bg-orange-50">
            <h3 className="text-sm font-medium text-orange-900 mb-4 flex items-center gap-2">
              <BellOff className="w-4 h-4" />
              Vacation Mode
            </h3>
            <p className="text-sm text-orange-800 mb-4">
              Temporarily pause all nudges. Perfect for holidays or focused work time.
            </p>
            <div className="flex items-center gap-3">
              <input
                type="datetime-local"
                value={localPrefs.pauseAllNudgesUntil || ''}
                onChange={(e) => setLocalPrefs({ ...localPrefs, pauseAllNudgesUntil: e.target.value })}
                className="flex-1 px-3 py-2 border border-orange-300 rounded-lg"
              />
              <Button
                onClick={() => setLocalPrefs({ ...localPrefs, pauseAllNudgesUntil: undefined })}
                variant="outline"
                className="border-orange-300"
              >
                Clear
              </Button>
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end gap-3">
            <Button
              onClick={() => setLocalPrefs(preferences)}
              variant="outline"
            >
              Reset
            </Button>
            <Button
              onClick={handleSavePreferences}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Preferences
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
