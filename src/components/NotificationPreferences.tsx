import { useState } from 'react';
import { User } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Bell, Mail, Smartphone, MessageSquare, Clock } from 'lucide-react';
import { toast } from 'sonner';

type NotificationPreferencesProps = {
  user: User;
  onUpdate: (preferences: any) => void;
};

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  slack: boolean;
  digestFrequency: 'NONE' | 'DAILY' | 'WEEKLY';
  reminderHoursBefore: number;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  email: true,
  push: true,
  sms: false,
  slack: false,
  digestFrequency: 'DAILY',
  reminderHoursBefore: 24,
};

export function NotificationPreferences({ user, onUpdate }: NotificationPreferencesProps) {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    user.notificationPreferences || DEFAULT_PREFERENCES
  );

  const [hasChanges, setHasChanges] = useState(false);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => {
      const newPrefs = { ...prev, [key]: !prev[key] };
      setHasChanges(true);
      return newPrefs;
    });
  };

  const handleDigestChange = (frequency: 'NONE' | 'DAILY' | 'WEEKLY') => {
    setPreferences((prev) => ({ ...prev, digestFrequency: frequency }));
    setHasChanges(true);
  };

  const handleReminderChange = (hours: number) => {
    setPreferences((prev) => ({ ...prev, reminderHoursBefore: hours }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onUpdate(preferences);
    setHasChanges(false);
    toast.success('Notification preferences saved', {
      description: 'Your notification settings have been updated.',
    });
  };

  const handleReset = () => {
    setPreferences(DEFAULT_PREFERENCES);
    setHasChanges(true);
    toast.info('Preferences reset to defaults');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold mb-2">Notification Preferences</h3>
        <p className="text-gray-600">
          Choose how you want to be notified about important task deadlines and updates.
        </p>
      </div>

      {/* Notification Channels */}
      <Card className="p-6">
        <h4 className="font-bold mb-4">Notification Channels</h4>
        <div className="space-y-4">
          {/* Email */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  preferences.email ? 'bg-indigo-100' : 'bg-gray-200'
                }`}
              >
                <Mail className={`w-5 h-5 ${preferences.email ? 'text-indigo-600' : 'text-gray-500'}`} />
              </div>
              <div>
                <p className="font-semibold">Email Notifications</p>
                <p className="text-sm text-gray-600">Receive notifications via email</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('email')}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                preferences.email ? 'bg-indigo-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  preferences.email ? 'translate-x-7' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Push */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  preferences.push ? 'bg-blue-100' : 'bg-gray-200'
                }`}
              >
                <Bell className={`w-5 h-5 ${preferences.push ? 'text-blue-600' : 'text-gray-500'}`} />
              </div>
              <div>
                <p className="font-semibold">Push Notifications</p>
                <p className="text-sm text-gray-600">Browser and mobile push notifications</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('push')}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                preferences.push ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  preferences.push ? 'translate-x-7' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* SMS */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  preferences.sms ? 'bg-green-100' : 'bg-gray-200'
                }`}
              >
                <Smartphone className={`w-5 h-5 ${preferences.sms ? 'text-green-600' : 'text-gray-500'}`} />
              </div>
              <div>
                <p className="font-semibold">SMS Notifications</p>
                <p className="text-sm text-gray-600">Text messages for urgent tasks only</p>
                {!user.phoneNumber && (
                  <Badge className="bg-yellow-100 text-yellow-800 text-xs mt-1">
                    Phone number required
                  </Badge>
                )}
              </div>
            </div>
            <button
              onClick={() => handleToggle('sms')}
              disabled={!user.phoneNumber}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                preferences.sms ? 'bg-green-600' : 'bg-gray-300'
              } ${!user.phoneNumber ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  preferences.sms ? 'translate-x-7' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Slack (Admin only) */}
          {user.role === 'ADMIN' && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    preferences.slack ? 'bg-purple-100' : 'bg-gray-200'
                  }`}
                >
                  <MessageSquare
                    className={`w-5 h-5 ${preferences.slack ? 'text-purple-600' : 'text-gray-500'}`}
                  />
                </div>
                <div>
                  <p className="font-semibold">Slack Notifications</p>
                  <p className="text-sm text-gray-600">Team coordination via Slack</p>
                  <Badge className="bg-indigo-100 text-indigo-800 text-xs mt-1">Admin only</Badge>
                </div>
              </div>
              <button
                onClick={() => handleToggle('slack')}
                className={`relative w-14 h-7 rounded-full transition-colors ${
                  preferences.slack ? 'bg-purple-600' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                    preferences.slack ? 'translate-x-7' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Digest Frequency */}
      <Card className="p-6">
        <h4 className="font-bold mb-4">Digest Frequency</h4>
        <p className="text-sm text-gray-600 mb-4">
          Receive a summary of all your pending tasks at regular intervals
        </p>
        <div className="grid grid-cols-3 gap-3">
          {(['NONE', 'DAILY', 'WEEKLY'] as const).map((freq) => (
            <button
              key={freq}
              onClick={() => handleDigestChange(freq)}
              className={`p-4 rounded-lg border-2 transition-all ${
                preferences.digestFrequency === freq
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold">{freq === 'NONE' ? 'None' : freq.charAt(0) + freq.slice(1).toLowerCase()}</p>
              <p className="text-xs text-gray-600 mt-1">
                {freq === 'NONE' ? 'No digest' : freq === 'DAILY' ? 'Every morning' : 'Weekly summary'}
              </p>
            </button>
          ))}
        </div>
      </Card>

      {/* Reminder Timing */}
      <Card className="p-6">
        <h4 className="font-bold mb-4">Reminder Timing</h4>
        <p className="text-sm text-gray-600 mb-4">
          Get reminded before task deadlines to give you time to prepare
        </p>
        <div className="grid grid-cols-4 gap-3">
          {[6, 12, 24, 48].map((hours) => (
            <button
              key={hours}
              onClick={() => handleReminderChange(hours)}
              className={`p-4 rounded-lg border-2 transition-all ${
                preferences.reminderHoursBefore === hours
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <Clock className="w-5 h-5 mx-auto mb-2" />
              <p className="font-semibold">{hours}h</p>
              <p className="text-xs text-gray-600 mt-1">
                {hours === 6 ? '6 hours' : hours === 12 ? '12 hours' : hours === 24 ? '1 day' : '2 days'}
              </p>
            </button>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button
          onClick={handleReset}
          variant="outline"
          className="border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          Reset to Defaults
        </Button>
        <div className="flex gap-3">
          {hasChanges && (
            <Badge className="bg-yellow-100 text-yellow-800">Unsaved changes</Badge>
          )}
          <Button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`${
              hasChanges
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
}
