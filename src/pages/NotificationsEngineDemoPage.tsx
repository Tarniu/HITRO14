/**
 * NOTIFICATIONS ENGINE DEMO PAGE
 * 
 * Interactive demo of Smart Notifications Engine
 * Accessible via /?demo=notifications-engine
 */

import React, { useState } from 'react';
import { Bell, Play, Settings, Book, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { NotificationToast, ToastQueue } from '../components/notifications/NotificationToast';
import { NotificationCenterEnhanced } from '../components/notifications/NotificationCenterEnhanced';
import { QuietHoursSettings } from '../components/notifications/QuietHoursSettings';
import { NotificationPreviewModal } from '../components/notifications/NotificationPreviewModal';
import {
  Notification,
  NotificationType,
  QuietHoursConfig,
  NOTIFICATION_CONFIGS,
} from '../types/notifications';
import {
  SmartNotificationsEngine,
  DEFAULT_QUIET_HOURS,
  DEFAULT_ANTI_SPAM,
} from '../services/smartNotificationsEngine';
import { useI18n } from '../contexts/I18nContext';

export function NotificationsEngineDemoPage() {
  const { language } = useI18n();
  const [engine] = useState(() => new SmartNotificationsEngine());
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [quietHoursConfig, setQuietHoursConfig] = useState<QuietHoursConfig>(DEFAULT_QUIET_HOURS);
  const [previewNotification, setPreviewNotification] = useState<Notification | null>(null);
  const [activeTab, setActiveTab] = useState<string>('demo');

  // Simulate notifications
  const simulateNotification = (type: NotificationType) => {
    const sequence = engine.scheduleNotification(
      type,
      'demo-user-123',
      'demo-project-456',
      language,
      {
        orderNumber: 'ORD-2024-001',
        projectName: 'Brand Campaign Q1',
        taskName: 'Final Approval',
        cost: 1200,
        currency: 'PLN',
        missingAssets: 'logo.svg, brand-guidelines.pdf',
        recipientEmail: 'client@example.com',
      }
    );

    setNotifications(prev => [...prev, ...sequence]);
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, readAt: new Date().toISOString() } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, readAt: new Date().toISOString() })));
  };

  const handleAction = (notification: Notification) => {
    console.log('Action clicked:', notification);
    engine.markAsActed(notification.id);
    setNotifications(prev =>
      prev.map(n => (n.id === notification.id ? { ...n, state: 'ACTED' } : n))
    );
    alert(`Action: ${notification.actionLabel}\nURL: ${notification.actionUrl}`);
  };

  const handleSnooze = (notificationId: string, minutes: number) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === notificationId
          ? {
              ...n,
              state: 'SNOOZED',
              snoozedUntil: new Date(Date.now() + minutes * 60 * 1000).toISOString(),
              snoozeCount: n.snoozeCount + 1,
            }
          : n
      )
    );
  };

  const handleDismiss = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const pendingToasts = notifications.filter(n => n.state === 'PENDING' && !n.readAt).slice(0, 3);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a href="/" className="text-neutral-600 hover:text-neutral-900">
                <ArrowLeft className="size-5" />
              </a>
              <div className="flex items-center gap-3">
                <Bell className="size-6 text-neutral-900" />
                <div>
                  <h1 className="text-xl">Smart Notifications Engine</h1>
                  <p className="text-sm text-neutral-600">
                    Nudge → Escalate → Rescue • Anti-spam • Quiet Hours
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline">v1.0.0</Badge>
              <Button onClick={clearAllNotifications} variant="ghost" size="sm">
                Clear All
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Queue (floating) */}
      <ToastQueue
        notifications={pendingToasts}
        onAction={handleAction}
        onDismiss={handleDismiss}
        onSnooze={handleSnooze}
      />

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="demo">
              <Play className="size-4 mr-2" />
              {language === 'pl' ? 'Demo' : 'Demo'}
            </TabsTrigger>
            <TabsTrigger value="inbox">
              <Bell className="size-4 mr-2" />
              {language === 'pl' ? 'Skrzynka' : 'Inbox'}
              {notifications.filter(n => !n.readAt).length > 0 && (
                <Badge className="ml-2 bg-red-600">
                  {notifications.filter(n => !n.readAt).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="size-4 mr-2" />
              {language === 'pl' ? 'Ustawienia' : 'Settings'}
            </TabsTrigger>
            <TabsTrigger value="docs">
              <Book className="size-4 mr-2" />
              {language === 'pl' ? 'Dokumentacja' : 'Docs'}
            </TabsTrigger>
          </TabsList>

          {/* Demo Tab */}
          <TabsContent value="demo">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Simulation Controls */}
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                  <h3 className="text-lg mb-4">
                    {language === 'pl' ? 'Symuluj powiadomienia' : 'Simulate Notifications'}
                  </h3>

                  <div className="space-y-2">
                    <NotificationButton
                      type="PAYMENT_REQUIRED"
                      onClick={() => simulateNotification('PAYMENT_REQUIRED')}
                      language={language}
                    />
                    <NotificationButton
                      type="RUSH_DETECTED"
                      onClick={() => simulateNotification('RUSH_DETECTED')}
                      language={language}
                    />
                    <NotificationButton
                      type="BRIEF_REQUIRED"
                      onClick={() => simulateNotification('BRIEF_REQUIRED')}
                      language={language}
                    />
                    <NotificationButton
                      type="TASK_APPROVAL_REQUIRED"
                      onClick={() => simulateNotification('TASK_APPROVAL_REQUIRED')}
                      language={language}
                    />
                    <NotificationButton
                      type="ADDITIONAL_COST_PROPOSED"
                      onClick={() => simulateNotification('ADDITIONAL_COST_PROPOSED')}
                      language={language}
                    />
                    <NotificationButton
                      type="CONSULTATION_NO_SHOW"
                      onClick={() => simulateNotification('CONSULTATION_NO_SHOW')}
                      language={language}
                    />
                    <NotificationButton
                      type="ASSET_MISSING_BLOCKER"
                      onClick={() => simulateNotification('ASSET_MISSING_BLOCKER')}
                      language={language}
                    />
                    <NotificationButton
                      type="CREW_PROPOSED"
                      onClick={() => simulateNotification('CREW_PROPOSED')}
                      language={language}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                  <h3 className="text-lg mb-4">
                    {language === 'pl' ? 'Statystyki' : 'Statistics'}
                  </h3>

                  <div className="space-y-3">
                    <StatRow
                      label={language === 'pl' ? 'Wszystkie' : 'Total'}
                      value={notifications.length}
                    />
                    <StatRow
                      label={language === 'pl' ? 'Nieprzeczytane' : 'Unread'}
                      value={notifications.filter(n => !n.readAt).length}
                      highlight
                    />
                    <StatRow
                      label="P0 Critical"
                      value={notifications.filter(n => n.priority === 'P0').length}
                      color="red"
                    />
                    <StatRow
                      label="P1 Important"
                      value={notifications.filter(n => n.priority === 'P1').length}
                      color="yellow"
                    />
                    <StatRow
                      label="P2 Info"
                      value={notifications.filter(n => n.priority === 'P2').length}
                      color="blue"
                    />
                    <StatRow
                      label={language === 'pl' ? 'Wykonane' : 'Acted'}
                      value={notifications.filter(n => n.state === 'ACTED').length}
                      color="green"
                    />
                    <StatRow
                      label={language === 'pl' ? 'Wstrzymane' : 'Snoozed'}
                      value={notifications.filter(n => n.state === 'SNOOZED').length}
                    />
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                  <h3 className="text-lg mb-4">
                    {language === 'pl' ? 'Ostatnie powiadomienia' : 'Recent Notifications'}
                  </h3>

                  {notifications.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                      <Bell className="size-12 text-neutral-300 mx-auto mb-4" />
                      <p>
                        {language === 'pl'
                          ? 'Brak powiadomień. Kliknij przycisk po lewej, aby symulować.'
                          : 'No notifications. Click a button on the left to simulate.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {notifications.slice(-5).reverse().map(notification => (
                        <div
                          key={notification.id}
                          className="border border-neutral-200 rounded-lg overflow-hidden"
                        >
                          <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={notification.priority === 'P0' ? 'destructive' : 'secondary'}
                              >
                                {notification.priority}
                              </Badge>
                              <span className="text-sm font-medium">{notification.type}</span>
                              {notification.escalationLevel && (
                                <Badge variant="outline">{notification.escalationLevel}</Badge>
                              )}
                            </div>

                            <Button
                              onClick={() => setPreviewNotification(notification)}
                              variant="ghost"
                              size="sm"
                            >
                              Preview
                            </Button>
                          </div>

                          <div className="p-4">
                            <NotificationToast
                              notification={notification}
                              size="normal"
                              onAction={() => handleAction(notification)}
                              onDismiss={() => handleDismiss(notification.id)}
                              onSnooze={minutes => handleSnooze(notification.id, minutes)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Inbox Tab */}
          <TabsContent value="inbox">
            <NotificationCenterEnhanced
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onAction={handleAction}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
              <QuietHoursSettings
                config={quietHoursConfig}
                onChange={config => {
                  setQuietHoursConfig(config);
                  engine.updateQuietHours(config);
                }}
              />
            </div>
          </TabsContent>

          {/* Docs Tab */}
          <TabsContent value="docs">
            <DocsSection language={language} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Preview Modal */}
      {previewNotification && (
        <NotificationPreviewModal
          notification={previewNotification}
          isOpen={!!previewNotification}
          onClose={() => setPreviewNotification(null)}
        />
      )}
    </div>
  );
}

// ============================================================================
// NOTIFICATION BUTTON
// ============================================================================

interface NotificationButtonProps {
  type: NotificationType;
  onClick: () => void;
  language: 'pl' | 'en';
}

function NotificationButton({ type, onClick, language }: NotificationButtonProps) {
  const config = NOTIFICATION_CONFIGS[type];

  return (
    <Button
      onClick={onClick}
      variant="outline"
      className="w-full justify-start text-left"
      size="sm"
    >
      <span className="mr-2">{config.icon}</span>
      <span className="truncate">{config.label[language]}</span>
      <Badge variant="secondary" className="ml-auto">
        {config.defaultPriority}
      </Badge>
    </Button>
  );
}

// ============================================================================
// STAT ROW
// ============================================================================

interface StatRowProps {
  label: string;
  value: number;
  highlight?: boolean;
  color?: 'red' | 'yellow' | 'blue' | 'green';
}

function StatRow({ label, value, highlight, color }: StatRowProps) {
  const colorClasses = {
    red: 'text-red-600',
    yellow: 'text-yellow-600',
    blue: 'text-blue-600',
    green: 'text-green-600',
  };

  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-neutral-600">{label}</span>
      <span
        className={`font-medium ${
          highlight ? 'text-red-600' : color ? colorClasses[color] : 'text-neutral-900'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ============================================================================
// DOCS SECTION
// ============================================================================

function DocsSection({ language }: { language: 'pl' | 'en' }) {
  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
      <h2 className="text-2xl mb-6">
        {language === 'pl' ? 'Dokumentacja' : 'Documentation'}
      </h2>

      <div className="prose prose-neutral max-w-none space-y-6">
        <section>
          <h3>System Overview</h3>
          <p>
            Smart Notifications Engine to zaawansowany system notyfikacji z sekwencją Nudge →
            Escalate → Rescue, anti-spam rules i quiet hours.
          </p>
        </section>

        <section>
          <h3>Priorytety</h3>
          <ul>
            <li>
              <strong>P0 Critical:</strong> Płatności, legal, rush deadlines (może ominąć quiet hours)
            </li>
            <li>
              <strong>P1 Important:</strong> Approvals, brief missing, assets missing
            </li>
            <li>
              <strong>P2 Info:</strong> Updates, progress, FYI (bundle into digest)
            </li>
          </ul>
        </section>

        <section>
          <h3>Escalation Timers</h3>
          <ul>
            <li>
              <strong>P0:</strong> Nudge: natychmiast → Escalate: 2h → Rescue: 8h (+ SMS jeśli
              deadline &lt; 12h)
            </li>
            <li>
              <strong>P1:</strong> Nudge: natychmiast → Escalate: 24h → Rescue: 48h
            </li>
            <li>
              <strong>P2:</strong> Digest mode (1x dziennie o 17:30)
            </li>
          </ul>
        </section>

        <section>
          <h3>Anti-Spam Rules</h3>
          <ul>
            <li>Max 3 notyfikacje/dzień/użytkownik/projekt (nie licząc P0)</li>
            <li>Cooldown 2h na powtórzenie tego samego eventu (P1/P2)</li>
            <li>Bundling: jeśli 3 P2 w 30 min → 1 zbiorcza</li>
            <li>Stop escalation natychmiast po akcji lub snooze</li>
          </ul>
        </section>

        <section>
          <h3>Quiet Hours</h3>
          <ul>
            <li>Domyślnie: 20:30–08:00 w dni robocze</li>
            <li>Weekend: cały dzień dla P2</li>
            <li>P0 może zawsze przejść (jeśli allowP0Always=true)</li>
            <li>P1: dozwolone tylko 09:00–18:00</li>
          </ul>
        </section>

        <section>
          <h3>Deep Links</h3>
          <p>Każde powiadomienie ma automatyczny deep link do właściwej akcji:</p>
          <ul>
            <li>PAYMENT_REQUIRED → /project/:id/payments?payNow=true</li>
            <li>RUSH_DETECTED → /wizard/step/9?resolve=rush</li>
            <li>BRIEF_REQUIRED → /project/:id/brief?focus=missing</li>
            <li>TASK_APPROVAL_REQUIRED → /project/:id/review?taskId=...</li>
          </ul>
        </section>

        <section>
          <h3>Files</h3>
          <ul>
            <li>/services/smartNotificationsEngine.ts - główny engine</li>
            <li>/types/notifications.ts - typy i konfiguracja</li>
            <li>/components/notifications/* - UI komponenty</li>
            <li>/docs/notifications-engine.md - szczegółowa dokumentacja</li>
            <li>/docs/copy-notifications-pl-en.md - copywriting PL/EN</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
