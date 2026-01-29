/**
 * NOTIFICATION PREFERENCES
 * 
 * User settings for managing notification preferences
 */

import React, { useState, useEffect } from 'react';
import { Bell, Mail, MessageSquare, Smartphone, Clock, Moon } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';
import { NotificationPreferences as NotificationPrefsType, NotificationType } from '../../types/notification';

interface NotificationPreferencesProps {
  userId: string;
  userType: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
}

export function NotificationPreferences({ userId, userType }: NotificationPreferencesProps) {
  const { locale } = useI18n();
  const [preferences, setPreferences] = useState<NotificationPrefsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [userId]);

  async function loadPreferences() {
    setLoading(true);
    try {
      // In production: fetch from Supabase
      const mockPrefs: NotificationPrefsType = {
        userId,
        userType,
        emailEnabled: true,
        smsEnabled: false,
        pushEnabled: true,
        inAppEnabled: true,
        quietHoursEnabled: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
        quietHoursTimezone: 'Europe/Warsaw',
        digestMode: false,
        digestFrequency: 'DAILY',
        digestTime: '09:00',
        typePreferences: {},
        email: `user-${userId}@example.com`,
        phone: '+48123456789',
        updatedAt: new Date().toISOString(),
      };
      setPreferences(mockPrefs);
    } catch (error) {
      console.error('Failed to load preferences:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!preferences) return;
    
    setSaving(true);
    try {
      // In production: save to Supabase
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert(locale === 'pl' ? 'Zapisano ustawienia!' : 'Settings saved!');
    } catch (error) {
      console.error('Failed to save preferences:', error);
      alert(locale === 'pl' ? 'Błąd zapisu!' : 'Failed to save!');
    } finally {
      setSaving(false);
    }
  }

  function updatePreference<K extends keyof NotificationPrefsType>(
    key: K,
    value: NotificationPrefsType[K]
  ) {
    if (!preferences) return;
    setPreferences({ ...preferences, [key]: value });
  }

  if (loading || !preferences) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {locale === 'pl' ? 'Ustawienia powiadomień' : 'Notification Settings'}
        </h1>
        <p className="text-gray-600">
          {locale === 'pl'
            ? 'Zarządzaj sposobem otrzymywania powiadomień'
            : 'Manage how you receive notifications'}
        </p>
      </div>

      {/* Global Channels */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Kanały powiadomień' : 'Notification Channels'}
        </h2>

        <div className="space-y-4">
          {/* Email */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-indigo-600" />
              <div>
                <Label className="text-base font-medium text-gray-900">
                  {locale === 'pl' ? 'Email' : 'Email'}
                </Label>
                <p className="text-sm text-gray-600">{preferences.email}</p>
              </div>
            </div>
            <Switch
              checked={preferences.emailEnabled}
              onCheckedChange={(checked) => updatePreference('emailEnabled', checked)}
            />
          </div>

          {/* SMS */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-green-600" />
              <div>
                <Label className="text-base font-medium text-gray-900">
                  {locale === 'pl' ? 'SMS' : 'SMS'}
                </Label>
                <p className="text-sm text-gray-600">{preferences.phone}</p>
              </div>
            </div>
            <Switch
              checked={preferences.smsEnabled}
              onCheckedChange={(checked) => updatePreference('smsEnabled', checked)}
            />
          </div>

          {/* Push */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="h-6 w-6 text-purple-600" />
              <div>
                <Label className="text-base font-medium text-gray-900">
                  {locale === 'pl' ? 'Powiadomienia push' : 'Push Notifications'}
                </Label>
                <p className="text-sm text-gray-600">
                  {locale === 'pl' ? 'Na urządzeniach mobilnych' : 'On mobile devices'}
                </p>
              </div>
            </div>
            <Switch
              checked={preferences.pushEnabled}
              onCheckedChange={(checked) => updatePreference('pushEnabled', checked)}
            />
          </div>

          {/* In-App */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="h-6 w-6 text-orange-600" />
              <div>
                <Label className="text-base font-medium text-gray-900">
                  {locale === 'pl' ? 'W aplikacji' : 'In-App'}
                </Label>
                <p className="text-sm text-gray-600">
                  {locale === 'pl' ? 'Dzwonek w platformie' : 'Bell icon in platform'}
                </p>
              </div>
            </div>
            <Switch
              checked={preferences.inAppEnabled}
              onCheckedChange={(checked) => updatePreference('inAppEnabled', checked)}
            />
          </div>
        </div>
      </Card>

      {/* Quiet Hours */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Moon className="h-6 w-6 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            {locale === 'pl' ? 'Tryb cichy' : 'Quiet Hours'}
          </h2>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-700">
              {locale === 'pl'
                ? 'Nie wysyłaj powiadomień w określonych godzinach'
                : 'Don\'t send notifications during specific hours'}
            </p>
          </div>
          <Switch
            checked={preferences.quietHoursEnabled}
            onCheckedChange={(checked) => updatePreference('quietHoursEnabled', checked)}
          />
        </div>

        {preferences.quietHoursEnabled && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <Label className="text-sm text-gray-700 mb-2 block">
                {locale === 'pl' ? 'Początek' : 'Start'}
              </Label>
              <Select
                value={preferences.quietHoursStart}
                onValueChange={(value) => updatePreference('quietHoursStart', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <SelectItem key={i} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm text-gray-700 mb-2 block">
                {locale === 'pl' ? 'Koniec' : 'End'}
              </Label>
              <Select
                value={preferences.quietHoursEnd}
                onValueChange={(value) => updatePreference('quietHoursEnd', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <SelectItem key={i} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </Card>

      {/* Digest Mode */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="h-6 w-6 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            {locale === 'pl' ? 'Tryb podsumowania' : 'Digest Mode'}
          </h2>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-700">
              {locale === 'pl'
                ? 'Zbieraj powiadomienia i wysyłaj jako jedno podsumowanie'
                : 'Batch notifications and send as one digest'}
            </p>
          </div>
          <Switch
            checked={preferences.digestMode}
            onCheckedChange={(checked) => updatePreference('digestMode', checked)}
          />
        </div>

        {preferences.digestMode && (
          <div className="pt-4 border-t space-y-4">
            <div>
              <Label className="text-sm text-gray-700 mb-2 block">
                {locale === 'pl' ? 'Częstotliwość' : 'Frequency'}
              </Label>
              <Select
                value={preferences.digestFrequency}
                onValueChange={(value: any) => updatePreference('digestFrequency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HOURLY">
                    {locale === 'pl' ? 'Co godzinę' : 'Hourly'}
                  </SelectItem>
                  <SelectItem value="DAILY">
                    {locale === 'pl' ? 'Codziennie' : 'Daily'}
                  </SelectItem>
                  <SelectItem value="WEEKLY">
                    {locale === 'pl' ? 'Co tydzień' : 'Weekly'}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(preferences.digestFrequency === 'DAILY' || preferences.digestFrequency === 'WEEKLY') && (
              <div>
                <Label className="text-sm text-gray-700 mb-2 block">
                  {locale === 'pl' ? 'Godzina wysyłki' : 'Send Time'}
                </Label>
                <Select
                  value={preferences.digestTime}
                  onValueChange={(value) => updatePreference('digestTime', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => {
                      const hour = i.toString().padStart(2, '0');
                      return (
                        <SelectItem key={i} value={`${hour}:00`}>
                          {hour}:00
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Notification Types */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Typy powiadomień' : 'Notification Types'}
        </h2>

        <div className="space-y-3">
          {getRelevantNotificationTypes(userType).map((type) => (
            <NotificationTypeToggle
              key={type.type}
              type={type.type}
              label={locale === 'pl' ? type.labelPl : type.labelEn}
              description={locale === 'pl' ? type.descriptionPl : type.descriptionEn}
              enabled={preferences.typePreferences[type.type]?.enabled ?? true}
              onToggle={(enabled) => {
                const newPrefs = { ...preferences };
                newPrefs.typePreferences[type.type] = {
                  enabled,
                  channels: ['EMAIL', 'IN_APP'],
                };
                setPreferences(newPrefs);
              }}
            />
          ))}
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={loadPreferences}>
          {locale === 'pl' ? 'Anuluj' : 'Cancel'}
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              {locale === 'pl' ? 'Zapisywanie...' : 'Saving...'}
            </>
          ) : (
            <>{locale === 'pl' ? 'Zapisz ustawienia' : 'Save Settings'}</>
          )}
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// NOTIFICATION TYPE TOGGLE
// ============================================================================

interface NotificationTypeToggleProps {
  type: NotificationType;
  label: string;
  description: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

function NotificationTypeToggle({
  type,
  label,
  description,
  enabled,
  onToggle,
}: NotificationTypeToggleProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <Label className="text-sm font-medium text-gray-900">{label}</Label>
        <p className="text-xs text-gray-600 mt-0.5">{description}</p>
      </div>
      <Switch checked={enabled} onCheckedChange={onToggle} />
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getRelevantNotificationTypes(userType: string) {
  const common = [
    {
      type: 'ORDER_CREATED' as NotificationType,
      labelPl: 'Nowe zamówienie',
      labelEn: 'New Order',
      descriptionPl: 'Gdy zostanie utworzone nowe zamówienie',
      descriptionEn: 'When a new order is created',
    },
    {
      type: 'ORDER_COMPLETED' as NotificationType,
      labelPl: 'Zamówienie ukończone',
      labelEn: 'Order Completed',
      descriptionPl: 'Gdy zamówienie zostanie ukończone',
      descriptionEn: 'When an order is completed',
    },
    {
      type: 'PAYMENT_RECEIVED' as NotificationType,
      labelPl: 'Płatność otrzymana',
      labelEn: 'Payment Received',
      descriptionPl: 'Gdy płatność zostanie zaksięgowana',
      descriptionEn: 'When a payment is received',
    },
  ];

  if (userType === 'CLIENT') {
    return [
      ...common,
      {
        type: 'CHANGE_ORDER_CREATED' as NotificationType,
        labelPl: 'Change Order wymaga akceptacji',
        labelEn: 'Change Order needs approval',
        descriptionPl: 'Gdy PM utworzy Change Order',
        descriptionEn: 'When PM creates a Change Order',
      },
      {
        type: 'ALTERNATIVE_DATE_AVAILABLE' as NotificationType,
        labelPl: 'Dostępna lepsza data',
        labelEn: 'Better date available',
        descriptionPl: 'Gdy możesz zaoszczędzić wybierając inną datę',
        descriptionEn: 'When you can save by choosing another date',
      },
    ];
  }

  if (userType === 'TALENT') {
    return [
      ...common,
      {
        type: 'EXPENSE_APPROVED' as NotificationType,
        labelPl: 'Koszt zatwierdzony',
        labelEn: 'Expense Approved',
        descriptionPl: 'Gdy Twój koszt zostanie zatwierdzony',
        descriptionEn: 'When your expense is approved',
      },
      {
        type: 'EXPENSE_PAID' as NotificationType,
        labelPl: 'Zwrot wypłacony',
        labelEn: 'Reimbursement Paid',
        descriptionPl: 'Gdy zwrot kosztów zostanie wypłacony',
        descriptionEn: 'When reimbursement is paid',
      },
    ];
  }

  return common;
}
