import { useState } from 'react';
import { User, Order, OrderTask } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { NotificationCenter } from './NotificationCenter';
import { CriticalNotificationsWidget } from './CriticalNotificationsWidget';
import { ProjectNotificationTimeline } from './ProjectNotificationTimeline';
import {
  notifyTaskAssigned,
  notifyTaskDueSoon,
  notifyTaskOverdue,
  notifyScheduleChange,
  notifyAdditionalCostProposal,
  notifyLocationNotConfirmed,
  notifyUrgentActionNeeded,
} from '../services/notificationService';
import { Bell, Plus, Sparkles } from 'lucide-react';

type NotificationDemoProps = {
  user: User;
  orders: Order[];
  language?: 'pl' | 'en';
};

export function NotificationDemo({ user, orders, language = 'pl' }: NotificationDemoProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey((prev) => prev + 1);

  // Demo: Create sample notifications
  const createDemoNotifications = () => {
    if (orders.length === 0) {
      alert('Najpierw stwórz projekt!');
      return;
    }

    const demoOrder = orders[0];
    const demoTask: OrderTask = {
      id: 'task_demo',
      name: 'Review Script',
      type: 'client_action',
      description: 'Please review and approve the video script',
      status: 'DELAYED',
      priority: 'critical',
      assignee: user.id,
      expectedEndDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      delayDays: 2,
    };

    // 1. Task overdue (CRITICAL)
    notifyTaskOverdue(demoTask, demoOrder, user, 2);

    // 2. Task due soon (IMPORTANT)
    const upcomingTask: OrderTask = {
      ...demoTask,
      id: 'task_upcoming',
      name: 'Confirm Shooting Location',
      status: 'PENDING',
      expectedEndDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      delayDays: 0,
    };
    notifyTaskDueSoon(upcomingTask, demoOrder, user, 1);

    // 3. Location not confirmed (CRITICAL)
    notifyLocationNotConfirmed(
      demoOrder,
      user,
      new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days from now
    );

    // 4. Additional cost proposal (IMPORTANT)
    notifyAdditionalCostProposal(demoOrder, user, 2000, 'PLN', 'Dodatkowy dzień zdjęciowy');

    // 5. Schedule change (IMPORTANT)
    notifyScheduleChange(
      demoOrder,
      user,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      'Konflikty w harmonogramie talent'
    );

    // 6. Task assigned (IMPORTANT)
    notifyTaskAssigned(demoTask, demoOrder, user, user);

    // 7. Urgent action (CRITICAL)
    notifyUrgentActionNeeded(
      demoOrder,
      user,
      language === 'pl'
        ? 'Klient nie zareagował na ostatnie 3 wiadomości. Skontaktuj się telefonicznie!'
        : 'Client has not responded to last 3 messages. Contact by phone!'
    );

    refresh();
    alert(
      language === 'pl'
        ? '✅ Utworzono 7 przykładowych powiadomień!'
        : '✅ Created 7 demo notifications!'
    );
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'System Powiadomień - Demo', en: 'Notification System - Demo' },
      description: {
        pl: 'Kompletny system powiadomień z priorytetami i personalizacją',
        en: 'Complete notification system with priorities and personalization',
      },
      createDemo: { pl: 'Stwórz demo powiadomienia', en: 'Create demo notifications' },
      dashboard: { pl: 'Dashboard', en: 'Dashboard' },
      timeline: { pl: 'Timeline projektu', en: 'Project Timeline' },
      center: { pl: 'Centrum powiadomień', en: 'Notification Center' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="space-y-6" key={refreshKey}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            {t('title')}
          </h2>
          <p className="text-gray-600 mt-1">{t('description')}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Bell in Header */}
          <NotificationCenter user={user} orders={orders} language={language} />

          {/* Create Demo Button */}
          <Button onClick={createDemoNotifications} className="bg-indigo-600">
            <Plus className="w-4 h-4 mr-2" />
            {t('createDemo')}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="dashboard">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard">
            <Sparkles className="w-4 h-4 mr-2" />
            {t('dashboard')}
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Bell className="w-4 h-4 mr-2" />
            {t('timeline')}
          </TabsTrigger>
          <TabsTrigger value="center">
            <Bell className="w-4 h-4 mr-2" />
            {t('center')}
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab - "Najważniejsze teraz" */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <CriticalNotificationsWidget
              user={user}
              language={language}
              maxItems={5}
              onViewAll={() => {
                // Switch to notification center
                document.querySelector('[value="center"]')?.dispatchEvent(new Event('click'));
              }}
            />

            {/* Info Card */}
            <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50">
              <h3 className="font-bold mb-2">💡 Jak to działa?</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>
                  • <strong>CRITICAL</strong> (czerwone) - pilne akcje blokujące produkcję
                </li>
                <li>
                  • <strong>IMPORTANT</strong> (żółte) - ważne wydarzenia wymagające uwagi
                </li>
                <li>
                  • <strong>INFO</strong> (niebieskie) - informacje i statusy
                </li>
                <li className="pt-2">
                  • Każda rola (CLIENT/TALENT/ADMIN) widzi tylko swoje powiadomienia
                </li>
                <li>
                  • Widget pokazuje 5 najważniejszych nieprzeczytanych powiadomień
                </li>
              </ul>
            </Card>

            {/* Role-Based Visibility Info */}
            <Card className="p-6">
              <h3 className="font-bold mb-3">👁️ Widoczność per rola:</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-semibold text-sm text-blue-900 mb-2">CLIENT</p>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>✓ Zadania klienta</li>
                    <li>✓ Zmiany timeline</li>
                    <li>✓ Propozycje kosztów</li>
                    <li>✓ Wydarzenia projektu</li>
                  </ul>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="font-semibold text-sm text-purple-900 mb-2">TALENT</p>
                  <ul className="text-xs text-purple-800 space-y-1">
                    <li>✓ Przypisane taski</li>
                    <li>✓ Zmiany planów</li>
                    <li>✓ Krytyczne komentarze</li>
                    <li>✓ Terminy</li>
                  </ul>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="font-semibold text-sm text-orange-900 mb-2">ADMIN</p>
                  <ul className="text-xs text-orange-800 space-y-1">
                    <li>✓ Wszystkie powiadomienia</li>
                    <li>✓ Opóźnienia</li>
                    <li>✓ Konflikty</li>
                    <li>✓ Eskalacje</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-6">
          {orders.length === 0 ? (
            <Card className="p-12 text-center text-gray-400">
              <p>Brak projektów. Stwórz projekt, aby zobaczyć timeline powiadomień.</p>
            </Card>
          ) : (
            orders.slice(0, 2).map((order) => (
              <ProjectNotificationTimeline
                key={order.id}
                order={order}
                user={user}
                language={language}
              />
            ))
          )}
        </TabsContent>

        {/* Center Tab - Full notification center (embedded) */}
        <TabsContent value="center" className="space-y-6">
          <Card className="p-6">
            <p className="text-sm text-gray-600 mb-4">
              Kliknij ikonę dzwonka w prawym górnym rogu, aby otworzyć centrum powiadomień. 👆
            </p>
            <p className="text-xs text-gray-500">
              Możesz filtrować po priorytecie, projekcie i statusie (przeczytane/nieprzeczytane).
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
