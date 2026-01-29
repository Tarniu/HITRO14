/**
 * QUIET HOURS SETTINGS
 * 
 * User preferences for notification quiet hours
 * Premium, minimal UI
 */

import React, { useState } from 'react';
import { Moon, Sun, Bell, BellOff, Clock, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { QuietHoursConfig } from '../../types/notifications';
import { useI18n } from '../../contexts/I18nContext';

interface QuietHoursSettingsProps {
  config: QuietHoursConfig;
  onChange: (config: QuietHoursConfig) => void;
}

export function QuietHoursSettings({ config, onChange }: QuietHoursSettingsProps) {
  const { language } = useI18n();
  const [localConfig, setLocalConfig] = useState<QuietHoursConfig>(config);

  const handleChange = (key: keyof QuietHoursConfig, value: any) => {
    const newConfig = { ...localConfig, [key]: value };
    setLocalConfig(newConfig);
    onChange(newConfig);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg mb-1">
          {language === 'pl' ? 'Godziny ciszy' : 'Quiet Hours'}
        </h3>
        <p className="text-sm text-neutral-600">
          {language === 'pl'
            ? 'Kontroluj, kiedy otrzymujesz powiadomienia'
            : 'Control when you receive notifications'}
        </p>
      </div>

      {/* Enable/Disable */}
      <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
        <div className="flex items-center gap-3">
          {localConfig.enabled ? (
            <Moon className="size-5 text-indigo-600" />
          ) : (
            <Sun className="size-5 text-yellow-600" />
          )}
          <div>
            <Label>
              {language === 'pl' ? 'Włącz godziny ciszy' : 'Enable quiet hours'}
            </Label>
            <p className="text-xs text-neutral-500">
              {language === 'pl'
                ? 'Ograniczaj powiadomienia w określonych godzinach'
                : 'Limit notifications during specific hours'}
            </p>
          </div>
        </div>
        <Switch
          checked={localConfig.enabled}
          onCheckedChange={value => handleChange('enabled', value)}
        />
      </div>

      {localConfig.enabled && (
        <>
          {/* Weekday hours */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Clock className="size-4" />
              {language === 'pl' ? 'Dni robocze' : 'Weekdays'}
            </Label>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-neutral-600">
                  {language === 'pl' ? 'Od' : 'From'}
                </Label>
                <Input
                  type="time"
                  value={localConfig.weekdayStart}
                  onChange={e => handleChange('weekdayStart', e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-xs text-neutral-600">
                  {language === 'pl' ? 'Do' : 'To'}
                </Label>
                <Input
                  type="time"
                  value={localConfig.weekdayEnd}
                  onChange={e => handleChange('weekdayEnd', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <p className="text-xs text-neutral-500">
              {language === 'pl'
                ? 'Przykład: 20:30 – 08:00 (cisza wieczorem i w nocy)'
                : 'Example: 20:30 – 08:00 (quiet in evening and night)'}
            </p>
          </div>

          {/* Weekend mode */}
          <div className="space-y-3">
            <Label>
              {language === 'pl' ? 'Weekendy' : 'Weekends'}
            </Label>

            <Select
              value={localConfig.weekendMode}
              onValueChange={value =>
                handleChange('weekendMode', value as QuietHoursConfig['weekendMode'])
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="QUIET_ALL_DAY">
                  {language === 'pl' ? 'Cisza przez cały dzień' : 'Quiet all day'}
                </SelectItem>
                <SelectItem value="SAME_AS_WEEKDAY">
                  {language === 'pl' ? 'Jak dni robocze' : 'Same as weekdays'}
                </SelectItem>
                <SelectItem value="DISABLED">
                  {language === 'pl' ? 'Wyłączone' : 'Disabled'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Critical notifications */}
          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
            <div className="flex items-center gap-3">
              <Bell className="size-5 text-red-600" />
              <div>
                <Label>
                  {language === 'pl'
                    ? 'Zezwalaj na krytyczne powiadomienia'
                    : 'Allow critical notifications'}
                </Label>
                <p className="text-xs text-neutral-600">
                  {language === 'pl'
                    ? 'Płatności i pilne sprawy mogą przerwać ciszę'
                    : 'Payments and urgent matters can bypass quiet hours'}
                </p>
              </div>
            </div>
            <Switch
              checked={localConfig.allowP0Always}
              onCheckedChange={value => handleChange('allowP0Always', value)}
            />
          </div>

          {/* Digest mode */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="size-5 text-neutral-600" />
                <div>
                  <Label>
                    {language === 'pl' ? 'Tryb zbiórczy' : 'Digest mode'}
                  </Label>
                  <p className="text-xs text-neutral-600">
                    {language === 'pl'
                      ? 'Grupuj drobne aktualizacje w jedno podsumowanie'
                      : 'Bundle minor updates into one summary'}
                  </p>
                </div>
              </div>
              <Switch
                checked={localConfig.digestMode}
                onCheckedChange={value => handleChange('digestMode', value)}
              />
            </div>

            {localConfig.digestMode && (
              <div>
                <Label className="text-xs text-neutral-600">
                  {language === 'pl' ? 'Godzina wysyłki zbiórki' : 'Digest send time'}
                </Label>
                <Input
                  type="time"
                  value={localConfig.digestTime}
                  onChange={e => handleChange('digestTime', e.target.value)}
                  className="mt-1"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  {language === 'pl'
                    ? 'Codziennie o tej porze otrzymasz podsumowanie dnia'
                    : 'Daily summary will be sent at this time'}
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Channel preferences */}
      <div className="pt-6 border-t border-neutral-200">
        <h4 className="text-sm font-medium mb-4">
          {language === 'pl' ? 'Kanały powiadomień' : 'Notification channels'}
        </h4>

        <div className="space-y-3">
          <ChannelToggle
            channel="in-app"
            label={language === 'pl' ? 'W aplikacji' : 'In-app'}
            description={
              language === 'pl'
                ? 'Powiadomienia w interfejsie HITRO'
                : 'Notifications in HITRO interface'
            }
            enabled={true}
            onChange={() => {}}
          />

          <ChannelToggle
            channel="email"
            label="Email"
            description={
              language === 'pl'
                ? 'Powiadomienia na adres e-mail'
                : 'Notifications to email address'
            }
            enabled={true}
            onChange={() => {}}
          />

          <ChannelToggle
            channel="push"
            label={language === 'pl' ? 'Push (mobile)' : 'Push (mobile)'}
            description={
              language === 'pl'
                ? 'Powiadomienia na telefon (aplikacja mobile)'
                : 'Mobile push notifications (mobile app)'
            }
            enabled={false}
            onChange={() => {}}
          />

          <ChannelToggle
            channel="sms"
            label="SMS"
            description={
              language === 'pl'
                ? 'Tylko krytyczne (płatności, terminy < 12h)'
                : 'Critical only (payments, deadlines < 12h)'
            }
            enabled={false}
            onChange={() => {}}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CHANNEL TOGGLE
// ============================================================================

interface ChannelToggleProps {
  channel: string;
  label: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

function ChannelToggle({
  channel,
  label,
  description,
  enabled,
  onChange,
}: ChannelToggleProps) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-neutral-200">
      <div>
        <Label className="text-sm">{label}</Label>
        <p className="text-xs text-neutral-500">{description}</p>
      </div>
      <Switch checked={enabled} onCheckedChange={onChange} />
    </div>
  );
}
