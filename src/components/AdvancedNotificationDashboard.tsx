import { useState } from 'react';
import { User } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import {
  Bell,
  MessageSquare,
  Smartphone,
  Zap,
  TestTube,
  Webhook,
  TrendingUp,
  Settings,
  Play,
  Pause,
  Eye,
  BarChart3,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';

// Import services
import {
  loadSoundPreferences,
  saveSoundPreferences,
  testSound,
  type NotificationSoundType,
} from '../services/notificationSoundService';
import {
  getUserEngagementInsights,
  getOptimalSendTime,
  predictOpenProbability,
} from '../services/mlNotificationTiming';
import {
  getActiveTests,
  getTestResults,
  createABTest,
  endTest,
  testTemplates,
  type ABTest,
} from '../services/abTestingService';
import {
  getWebhooks,
  testWebhook,
  createWebhook,
  deleteWebhook,
  getDeliveryHistory,
  webhookTemplates,
  type Webhook,
} from '../services/webhookService';
import {
  getMobileStats,
  cleanupInactiveTokens,
} from '../services/mobileAppPushService';
import {
  checkWhatsAppOptIn,
  requestWhatsAppOptIn,
} from '../services/whatsappService';

type AdvancedNotificationDashboardProps = {
  user: User;
  language?: 'pl' | 'en';
};

export function AdvancedNotificationDashboard({
  user,
  language = 'pl',
}: AdvancedNotificationDashboardProps) {
  const [activeTab, setActiveTab] = useState('sounds');
  const [soundPrefs, setSoundPrefs] = useState(loadSoundPreferences(user.id));
  const [mlInsights] = useState(getUserEngagementInsights(user.id));
  const [activeTests] = useState(getActiveTests());
  const [webhooks, setWebhooks] = useState(getWebhooks());
  const [mobileStats] = useState(getMobileStats());

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Zaawansowane Powiadomienia', en: 'Advanced Notifications' },
      sounds: { pl: 'Dźwięki', en: 'Sounds' },
      mlTiming: { pl: 'ML Timing', en: 'ML Timing' },
      abTesting: { pl: 'A/B Testing', en: 'A/B Testing' },
      webhooks: { pl: 'Webhooki', en: 'Webhooks' },
      mobile: { pl: 'Mobile', en: 'Mobile' },
      whatsapp: { pl: 'WhatsApp', en: 'WhatsApp' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            {t('title')}
          </h2>
          <p className="text-gray-600 mt-1">
            {language === 'pl'
              ? 'Zaawansowane funkcje systemu powiadomień'
              : 'Advanced notification system features'}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="sounds" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            {t('sounds')}
          </TabsTrigger>
          <TabsTrigger value="ml" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            {t('mlTiming')}
          </TabsTrigger>
          <TabsTrigger value="ab" className="flex items-center gap-2">
            <TestTube className="w-4 h-4" />
            {t('abTesting')}
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="flex items-center gap-2">
            <Webhook className="w-4 h-4" />
            {t('webhooks')}
          </TabsTrigger>
          <TabsTrigger value="mobile" className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            {t('mobile')}
          </TabsTrigger>
          <TabsTrigger value="whatsapp" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            {t('whatsapp')}
          </TabsTrigger>
        </TabsList>

        {/* Sounds Tab */}
        <TabsContent value="sounds" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">🔔 Notification Sounds</h3>
            <p className="text-sm text-gray-600 mb-6">
              Customize sounds for different notification types
            </p>

            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  'default',
                  'urgent',
                  'success',
                  'warning',
                  'message',
                  'bell',
                  'chime',
                  'ping',
                ] as NotificationSoundType[]
              ).map((sound) => (
                <div
                  key={sound}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-semibold capitalize">{sound}</p>
                    <p className="text-xs text-gray-500">
                      {sound === 'urgent'
                        ? 'For critical notifications'
                        : sound === 'success'
                        ? 'For completed tasks'
                        : 'General notifications'}
                    </p>
                  </div>
                  <Button
                    onClick={() => testSound(sound)}
                    size="sm"
                    variant="outline"
                    className="ml-4"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Volume Control */}
            <div className="mt-6">
              <label className="block text-sm font-semibold mb-2">Volume</label>
              <input
                type="range"
                min="0"
                max="100"
                value={soundPrefs.volume * 100}
                onChange={(e) => {
                  const newPrefs = {
                    ...soundPrefs,
                    volume: parseInt(e.target.value) / 100,
                  };
                  setSoundPrefs(newPrefs);
                  saveSoundPreferences(user.id, newPrefs);
                }}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Muted</span>
                <span>{Math.round(soundPrefs.volume * 100)}%</span>
                <span>Max</span>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* ML Timing Tab */}
        <TabsContent value="ml" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              ML-Powered Notification Timing
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Machine learning analyzes your behavior to send notifications at optimal times
            </p>

            {/* Insights */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50">
                <p className="text-sm text-gray-600">Best Hour to Send</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {mlInsights.bestHourToSend}:00
                </p>
              </Card>
              <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50">
                <p className="text-sm text-gray-600">Engagement Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {mlInsights.engagementRate}%
                </p>
              </Card>
              <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50">
                <p className="text-sm text-gray-600">Avg Response Time</p>
                <p className="text-2xl font-bold text-purple-600">
                  {mlInsights.averageResponseTime}
                </p>
              </Card>
              <Card className="p-4 bg-gradient-to-br from-orange-50 to-red-50">
                <p className="text-sm text-gray-600">Open Probability</p>
                <p className="text-2xl font-bold text-orange-600">
                  {Math.round(predictOpenProbability(user.id) * 100)}%
                </p>
              </Card>
            </div>

            {/* Recommendation */}
            <div className="p-4 bg-indigo-50 border-l-4 border-indigo-600 rounded-lg">
              <p className="text-sm font-semibold text-indigo-900 mb-1">💡 Recommendation</p>
              <p className="text-sm text-indigo-800">{mlInsights.recommendation}</p>
            </div>

            {/* Next Optimal Send Time */}
            <div className="mt-6">
              <h4 className="font-semibold mb-3">Next Optimal Send Times</h4>
              <div className="space-y-2">
                {['low', 'medium', 'high'].map((urgency: any) => {
                  const optimalTime = getOptimalSendTime(user.id, urgency);
                  return (
                    <div
                      key={urgency}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold capitalize">{urgency} Urgency</p>
                        <p className="text-xs text-gray-500">
                          {optimalTime.toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
                        </p>
                      </div>
                      <Badge
                        className={
                          urgency === 'high'
                            ? 'bg-red-100 text-red-800'
                            : urgency === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }
                      >
                        {Math.abs(
                          Math.round((optimalTime.getTime() - Date.now()) / (1000 * 60))
                        )}{' '}
                        min
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* A/B Testing Tab */}
        <TabsContent value="ab" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <TestTube className="w-5 h-5 text-purple-600" />
                A/B Testing
              </h3>
              <Button
                onClick={() => {
                  // Create new test
                  toast.success('A/B test creation coming soon');
                }}
                size="sm"
                className="bg-purple-600 text-white"
              >
                Create Test
              </Button>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Test different notification messages to optimize engagement
            </p>

            {/* Active Tests */}
            <div className="space-y-3">
              {activeTests.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <TestTube className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No active tests</p>
                  <p className="text-xs mt-1">Create a test to start optimizing</p>
                </div>
              ) : (
                activeTests.map((test) => {
                  const results = getTestResults(test.id);
                  return (
                    <Card key={test.id} className="p-4 border-2">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-bold">{test.name}</h4>
                          <p className="text-xs text-gray-500">{test.description}</p>
                        </div>
                        <Badge className={test.active ? 'bg-green-100 text-green-800' : ''}>
                          {test.active ? 'Active' : 'Ended'}
                        </Badge>
                      </div>

                      {/* Variants Performance */}
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {test.variants.map((variant) => {
                          const stats = test.variantStats[variant.id];
                          return (
                            <div
                              key={variant.id}
                              className="p-2 bg-gray-50 rounded text-center"
                            >
                              <p className="text-xs font-semibold mb-1">{variant.name}</p>
                              <p className="text-lg font-bold text-indigo-600">
                                {stats.conversionRate.toFixed(1)}%
                              </p>
                              <p className="text-xs text-gray-500">{stats.sent} sent</p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Results */}
                      {results?.winner && (
                        <div className="p-2 bg-yellow-50 rounded text-sm">
                          <p className="font-semibold">🏆 Winner: {results.winner.name}</p>
                          <p className="text-xs text-gray-600">
                            {results.confidence?.toFixed(1)}% confidence
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      {test.active && (
                        <Button
                          onClick={() => {
                            endTest(test.id, true);
                            toast.success('Test ended and winner implemented');
                          }}
                          size="sm"
                          variant="outline"
                          className="w-full mt-3"
                        >
                          End Test
                        </Button>
                      )}
                    </Card>
                  );
                })
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Webhook className="w-5 h-5 text-orange-600" />
                Webhooks
              </h3>
              <Button
                onClick={() => {
                  toast.success('Webhook creation UI coming soon');
                }}
                size="sm"
                className="bg-orange-600 text-white"
              >
                Add Webhook
              </Button>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Send real-time notifications to external systems
            </p>

            {/* Webhook List */}
            <div className="space-y-3">
              {webhooks.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Webhook className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No webhooks configured</p>
                  <p className="text-xs mt-1">Add a webhook to integrate with external tools</p>
                </div>
              ) : (
                webhooks.map((webhook) => (
                  <Card key={webhook.id} className="p-4 border-2">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold">{webhook.name}</h4>
                          <Badge className="text-xs capitalize">{webhook.provider}</Badge>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{webhook.url}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {webhook.active ? (
                          <Pause className="w-4 h-4 text-green-600" />
                        ) : (
                          <Play className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div className="text-center">
                        <p className="text-lg font-bold">{webhook.totalSent}</p>
                        <p className="text-xs text-gray-500">Sent</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-green-600">
                          {webhook.totalSuccess}
                        </p>
                        <p className="text-xs text-gray-500">Success</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-red-600">{webhook.totalFailed}</p>
                        <p className="text-xs text-gray-500">Failed</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={async () => {
                          const result = await testWebhook(webhook.id);
                          if (result.success) {
                            toast.success('Webhook test successful!');
                          } else {
                            toast.error(`Test failed: ${result.error}`);
                          }
                        }}
                        size="sm"
                        variant="outline"
                        className="flex-1"
                      >
                        <Send className="w-3 h-3 mr-1" />
                        Test
                      </Button>
                      <Button
                        onClick={() => {
                          if (confirm('Delete this webhook?')) {
                            deleteWebhook(webhook.id);
                            setWebhooks(getWebhooks());
                            toast.success('Webhook deleted');
                          }
                        }}
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                      >
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Mobile Tab */}
        <TabsContent value="mobile" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-600" />
              Mobile Push Notifications
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              React Native mobile app integration status
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Card className="p-4 bg-blue-50">
                <p className="text-sm text-gray-600">Total Devices</p>
                <p className="text-3xl font-bold text-blue-600">{mobileStats.totalTokens}</p>
              </Card>
              <Card className="p-4 bg-green-50">
                <p className="text-sm text-gray-600">Active Devices</p>
                <p className="text-3xl font-bold text-green-600">{mobileStats.activeTokens}</p>
              </Card>
              <Card className="p-4 bg-purple-50">
                <p className="text-sm text-gray-600">iOS Devices</p>
                <p className="text-3xl font-bold text-purple-600">{mobileStats.iosDevices}</p>
              </Card>
              <Card className="p-4 bg-orange-50">
                <p className="text-sm text-gray-600">Android Devices</p>
                <p className="text-3xl font-bold text-orange-600">
                  {mobileStats.androidDevices}
                </p>
              </Card>
            </div>

            {/* Actions */}
            <Button
              onClick={() => {
                const removed = cleanupInactiveTokens();
                toast.success(`Cleaned up ${removed} inactive tokens`);
              }}
              variant="outline"
              className="w-full"
            >
              Clean Up Inactive Devices
            </Button>
          </Card>
        </TabsContent>

        {/* WhatsApp Tab */}
        <TabsContent value="whatsapp" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              WhatsApp Notifications
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Send notifications via WhatsApp Business API (Twilio)
            </p>

            {/* Opt-in Status */}
            <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded-lg mb-6">
              <p className="font-semibold text-green-900 mb-2">✓ WhatsApp Available</p>
              <p className="text-sm text-green-800">
                You can receive important notifications via WhatsApp
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  ✓
                </div>
                <div>
                  <p className="font-semibold text-sm">Rich Media Support</p>
                  <p className="text-xs text-gray-600">
                    Send images, documents, and formatted messages
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  ✓
                </div>
                <div>
                  <p className="font-semibold text-sm">Higher Open Rates</p>
                  <p className="text-xs text-gray-600">
                    WhatsApp has 98% open rate vs 20% for email
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  ✓
                </div>
                <div>
                  <p className="font-semibold text-sm">Two-Way Communication</p>
                  <p className="text-xs text-gray-600">
                    Reply directly to notifications for support
                  </p>
                </div>
              </div>
            </div>

            {/* Opt-in Button */}
            <Button
              onClick={async () => {
                const success = await requestWhatsAppOptIn(user);
                if (success) {
                  toast.success('WhatsApp opt-in request sent!');
                } else {
                  toast.error('Failed to send opt-in request');
                }
              }}
              className="w-full mt-6 bg-green-600 text-white hover:bg-green-700"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Enable WhatsApp Notifications
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
