/**
 * NOTIFICATION PREVIEW MODAL
 * 
 * For admins/PMs to preview how notifications look across channels
 * Email + Push + In-app preview
 */

import React, { useState } from 'react';
import { X, Mail, Smartphone, Bell, User, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Notification, NotificationChannel, NOTIFICATION_CONFIGS } from '../../types/notifications';
import { useI18n } from '../../contexts/I18nContext';
import { NotificationToast } from './NotificationToast';

interface NotificationPreviewModalProps {
  notification: Notification;
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationPreviewModal({
  notification,
  isOpen,
  onClose,
}: NotificationPreviewModalProps) {
  const { language } = useI18n();
  const [activeChannel, setActiveChannel] = useState<NotificationChannel>('IN_APP');

  const config = NOTIFICATION_CONFIGS[notification.type];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Bell className="size-5" />
            {language === 'pl' ? 'Podgląd powiadomienia' : 'Notification Preview'}
          </DialogTitle>
        </DialogHeader>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-neutral-50 rounded-lg">
          <div className="flex items-center gap-2 text-sm">
            <User className="size-4 text-neutral-600" />
            <span className="text-neutral-600">
              {language === 'pl' ? 'Typ:' : 'Type:'}
            </span>
            <span className="font-medium">{config.label[language]}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Badge variant={notification.priority === 'P0' ? 'destructive' : 'secondary'}>
              {notification.priority}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Calendar className="size-4 text-neutral-600" />
            <span className="text-neutral-600">
              {language === 'pl' ? 'Utworzone:' : 'Created:'}
            </span>
            <span className="font-medium">
              {new Date(notification.createdAt).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-neutral-600">
              {language === 'pl' ? 'Kanały:' : 'Channels:'}
            </span>
            <div className="flex gap-1">
              {notification.channels.map(channel => (
                <Badge key={channel} variant="outline" className="text-xs">
                  {channel}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Channel Tabs */}
        <Tabs value={activeChannel} onValueChange={value => setActiveChannel(value as NotificationChannel)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="IN_APP" disabled={!notification.channels.includes('IN_APP')}>
              <Bell className="size-4 mr-2" />
              In-App
            </TabsTrigger>
            <TabsTrigger value="EMAIL" disabled={!notification.channels.includes('EMAIL')}>
              <Mail className="size-4 mr-2" />
              Email
            </TabsTrigger>
            <TabsTrigger value="PUSH" disabled={!notification.channels.includes('PUSH')}>
              <Smartphone className="size-4 mr-2" />
              Push
            </TabsTrigger>
            <TabsTrigger value="SMS" disabled={!notification.channels.includes('SMS')}>
              <Smartphone className="size-4 mr-2" />
              SMS
            </TabsTrigger>
          </TabsList>

          {/* In-App Preview */}
          <TabsContent value="IN_APP" className="mt-6">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-neutral-600">
                {language === 'pl' ? 'Toast (wiadomość wyskakująca)' : 'Toast Notification'}
              </h4>
              
              <div className="bg-neutral-100 p-8 rounded-lg">
                <NotificationToast notification={notification} size="normal" />
              </div>

              <h4 className="text-sm font-medium text-neutral-600 mt-6">
                {language === 'pl' ? 'Kompaktowy widok' : 'Compact View'}
              </h4>
              
              <div className="bg-neutral-100 p-8 rounded-lg">
                <NotificationToast notification={notification} size="compact" />
              </div>
            </div>
          </TabsContent>

          {/* Email Preview */}
          <TabsContent value="EMAIL" className="mt-6">
            <EmailPreview notification={notification} language={language} />
          </TabsContent>

          {/* Push Preview */}
          <TabsContent value="PUSH" className="mt-6">
            <PushPreview notification={notification} language={language} />
          </TabsContent>

          {/* SMS Preview */}
          <TabsContent value="SMS" className="mt-6">
            <SMSPreview notification={notification} language={language} />
          </TabsContent>
        </Tabs>

        {/* Personalization info */}
        {notification.metadata && Object.keys(notification.metadata).length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              {language === 'pl' ? 'Dane personalizacji' : 'Personalization Data'}
            </h4>
            <div className="text-xs text-blue-800 font-mono space-y-1">
              {Object.entries(notification.metadata).map(([key, value]) => (
                <div key={key}>
                  <span className="text-blue-600">{key}:</span> {JSON.stringify(value)}
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// EMAIL PREVIEW
// ============================================================================

function EmailPreview({ notification, language }: { notification: Notification; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-neutral-600">
        {language === 'pl' ? 'Podgląd emaila' : 'Email Preview'}
      </h4>

      {/* Email mockup */}
      <div className="border border-neutral-300 rounded-lg bg-white shadow-sm">
        {/* Email header */}
        <div className="border-b border-neutral-200 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-2">
            <strong>From:</strong> HITRO &lt;hello@hitro.eu&gt;
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-2">
            <strong>To:</strong> {notification.metadata?.recipientEmail || 'client@example.com'}
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <strong>Subject:</strong> {notification.title}
          </div>
        </div>

        {/* Email body */}
        <div className="p-6 space-y-4">
          {/* Logo */}
          <div className="text-2xl font-bold text-neutral-900">HITRO</div>

          {/* Content */}
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">{notification.title}</h2>
            
            <p className="text-neutral-700">{notification.message}</p>

            {notification.whyItMatters && (
              <div className="bg-neutral-50 border-l-4 border-neutral-900 p-4 my-4">
                <p className="text-sm font-medium text-neutral-600 mb-1">
                  {language === 'pl' ? 'Dlaczego to ważne:' : 'Why it matters:'}
                </p>
                <p className="text-sm text-neutral-700">{notification.whyItMatters}</p>
              </div>
            )}

            {notification.actionLabel && (
              <div className="pt-4">
                <a
                  href={notification.actionUrl}
                  className="inline-block px-6 py-3 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
                  style={{ textDecoration: 'none' }}
                >
                  {notification.actionLabel}
                </a>
                {notification.estimatedDuration && (
                  <p className="text-xs text-neutral-500 mt-2">
                    {notification.estimatedDuration}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="pt-6 border-t border-neutral-200 text-xs text-neutral-500">
            <p>
              {language === 'pl'
                ? 'Ten email został wysłany, ponieważ jesteś częścią projektu w HITRO.'
                : 'This email was sent because you are part of a project in HITRO.'}
            </p>
            <p className="mt-2">
              <a href="#" className="text-neutral-700 underline">
                {language === 'pl' ? 'Zarządzaj powiadomieniami' : 'Manage notifications'}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PUSH PREVIEW
// ============================================================================

function PushPreview({ notification, language }: { notification: Notification; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-neutral-600">
        {language === 'pl' ? 'Podgląd push (mobile)' : 'Push Notification Preview'}
      </h4>

      {/* Phone mockup */}
      <div className="max-w-sm mx-auto">
        <div className="bg-neutral-900 rounded-3xl p-4 shadow-2xl">
          {/* Status bar */}
          <div className="flex items-center justify-between text-white text-xs mb-4">
            <span>9:41</span>
            <div className="flex gap-1">
              <div className="w-4 h-3 border border-white rounded-sm"></div>
              <div className="w-4 h-3 border border-white rounded-sm"></div>
              <div className="w-4 h-3 border border-white rounded-sm"></div>
            </div>
          </div>

          {/* Notification */}
          <div className="bg-white rounded-2xl p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="size-8 rounded-lg bg-neutral-900 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">H</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">HITRO</span>
                  <span className="text-xs text-neutral-500">now</span>
                </div>

                <h4 className="font-medium text-sm mb-1">{notification.title}</h4>
                <p className="text-xs text-neutral-600 line-clamp-2">{notification.message}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SMS PREVIEW
// ============================================================================

function SMSPreview({ notification, language }: { notification: Notification; language: 'pl' | 'en' }) {
  const smsText = `HITRO: ${notification.title}. ${notification.message} ${notification.actionUrl || ''}`;
  const charCount = smsText.length;
  const smsCount = Math.ceil(charCount / 160);

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-neutral-600">
        {language === 'pl' ? 'Podgląd SMS' : 'SMS Preview'}
      </h4>

      {/* SMS mockup */}
      <div className="max-w-sm mx-auto">
        <div className="bg-neutral-100 rounded-3xl p-6">
          <div className="bg-blue-600 text-white rounded-2xl rounded-br-sm p-4 shadow">
            <p className="text-sm">{smsText}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="text-center text-xs text-neutral-500">
        {charCount} characters • {smsCount} SMS
      </div>

      {/* Warning if too long */}
      {charCount > 160 && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800">
          ⚠️{' '}
          {language === 'pl'
            ? 'SMS przekracza 160 znaków. Rozważ skrócenie wiadomości.'
            : 'SMS exceeds 160 characters. Consider shortening the message.'}
        </div>
      )}
    </div>
  );
}
