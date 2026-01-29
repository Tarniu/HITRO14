# 🚀 Advanced Notification Features - Complete Guide

## Overview

This document covers all advanced notification features added to the HITRO platform:

1. ✅ **WhatsApp Integration** (Twilio API)
2. ✅ **In-app Notification Bell** (Dropdown + History)
3. ✅ **Custom Notification Sounds** (Web Audio API)
4. ✅ **ML-Powered Optimal Timing** (Engagement-based)
5. ✅ **A/B Testing System** (Message optimization)
6. ✅ **Webhook Integrations** (Zapier, Make, n8n, Custom)
7. ✅ **Mobile App Push** (React Native ready)

---

## 📁 New Files

```
/services/
  ├── whatsappService.ts              # WhatsApp Business API
  ├── notificationSoundService.ts     # Custom sounds
  ├── mlNotificationTiming.ts         # ML timing optimization
  ├── abTestingService.ts             # A/B test management
  ├── webhookService.ts               # Webhook integrations
  └── mobileAppPushService.ts         # React Native push

/components/
  ├── NotificationBell.tsx            # In-app bell widget
  └── AdvancedNotificationDashboard.tsx  # Admin UI for all features

/hooks/
  └── useInAppNotifications.ts        # React hook for notifications
```

---

## 1️⃣ WhatsApp Integration

### Setup

```bash
# Environment variables
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886  # Twilio sandbox or business number
```

### Usage

```typescript
import { sendClientTaskOverdueWhatsApp } from './services/whatsappService';

// Send task overdue WhatsApp
await sendClientTaskOverdueWhatsApp(user, task, order, daysOverdue, 'pl');

// Send with media
import { sendWhatsAppWithMedia } from './services/whatsappService';

await sendWhatsAppWithMedia(
  user,
  'Check out this screenshot from your project!',
  'https://example.com/image.jpg'
);

// Request opt-in
import { requestWhatsAppOptIn } from './services/whatsappService';

await requestWhatsAppOptIn(user);
```

### Features

- ✅ Rich text formatting (bold, italic)
- ✅ Media support (images, videos, documents)
- ✅ Opt-in management (GDPR compliant)
- ✅ Two-way messaging
- ✅ Approved templates (for high volume)
- ✅ 98% open rate vs 20% email

### Notes

- Phone numbers must be in E.164 format (`+48123456789`)
- WhatsApp prefix: `whatsapp:+48123456789`
- Requires user opt-in before sending
- For approved templates, submit to Meta via Twilio

---

## 2️⃣ In-App Notification Bell

### Integration

```typescript
import { NotificationBell, useInAppNotifications } from './components/NotificationBell';

function MyDashboard({ user }) {
  const {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
    unreadCount,
  } = useInAppNotifications(user.id);

  return (
    <div>
      <NotificationBell
        user={user}
        notifications={notifications}
        onNotificationClick={(notif) => {
          // Navigate to notification target
          window.location.href = notif.actionUrl || '/';
        }}
        onNotificationRead={markAsRead}
        onNotificationDelete={deleteNotification}
        onMarkAllRead={markAllAsRead}
        onDeleteAll={deleteAll}
      />
    </div>
  );
}
```

### Add Notification

```typescript
addNotification({
  type: 'TASK_OVERDUE',
  title: '⚠️ Task Overdue',
  message: 'Your task "Review Script" is 3 days overdue.',
  actionUrl: `/orders/123?task=456`,
  actionLabel: 'View Task',
  metadata: {
    orderId: '123',
    taskId: '456',
    priority: 'critical',
  },
});
```

### Features

- ✅ Real-time dropdown
- ✅ Unread badge counter
- ✅ Filter by all/unread
- ✅ Sound on new notification
- ✅ Browser notification fallback
- ✅ Persistent storage (localStorage)
- ✅ Animated UI (Framer Motion)
- ✅ Click to navigate
- ✅ Delete individual/all

---

## 3️⃣ Custom Notification Sounds

### Setup

```typescript
import { 
  loadSoundPreferences, 
  saveSoundPreferences,
  playNotificationSound 
} from './services/notificationSoundService';

// Load user preferences
const prefs = loadSoundPreferences(userId);

// Update preferences
saveSoundPreferences(userId, {
  enabled: true,
  volume: 0.7,
  soundType: 'default',
  taskOverdue: 'urgent',
  taskApproaching: 'warning',
  taskCompleted: 'success',
  messageReceived: 'message',
});

// Play sound
playNotificationSound('urgent');
```

### Available Sounds

| Sound Type | Description | Use Case |
|------------|-------------|----------|
| `default` | Single tone | General notifications |
| `urgent` | Alarm beeping | Critical tasks overdue |
| `success` | Ascending chime | Task completed |
| `warning` | Two-tone | Deadline approaching |
| `message` | Soft ping | New message |
| `bell` | Resonant tone | Bell-like sound |
| `chime` | Pleasant melody | Success events |
| `ping` | Short blip | Quick alerts |
| `none` | Silent | No sound |

### Custom Audio Files

```typescript
import { playCustomSound } from './services/notificationSoundService';

// Play custom audio file
playCustomSound('https://example.com/custom-sound.mp3');
```

### Volume Control

```typescript
// Set volume (0-1)
prefs.volume = 0.5; // 50%
saveSoundPreferences(userId, prefs);
```

---

## 4️⃣ ML-Powered Optimal Timing

### How It Works

The ML service tracks user engagement:
- When notifications are opened
- When notifications are clicked
- When notifications are dismissed
- When app is opened
- Response time patterns

### Usage

```typescript
import { 
  getOptimalSendTime,
  predictOpenProbability,
  getUserEngagementInsights,
  logEngagementEvent 
} from './services/mlNotificationTiming';

// Get optimal time to send
const optimalTime = getOptimalSendTime(userId, 'medium');
console.log('Send at:', optimalTime); // Date object

// Predict open probability
const probability = predictOpenProbability(userId);
console.log('Open probability:', probability); // 0-1

// Get insights
const insights = getUserEngagementInsights(userId);
console.log(insights);
// {
//   bestHourToSend: 9,
//   bestDayToSend: 1, // Monday
//   engagementRate: 75,
//   averageResponseTime: '2h 15m',
//   recommendation: '🎉 Great engagement! ...'
// }
```

### Log Engagement Events

```typescript
// Log notification opened
logEngagementEvent({
  userId: 'user_123',
  timestamp: new Date().toISOString(),
  eventType: 'NOTIFICATION_OPENED',
  notificationId: 'notif_456',
  hourOfDay: new Date().getHours(),
  dayOfWeek: new Date().getDay(),
  responseTimeMinutes: 15,
});
```

### Urgency Levels

- **`critical`**: Send immediately
- **`high`**: Send within 1 hour
- **`medium`**: Schedule for optimal time (default)
- **`low`**: Schedule for next optimal window

### Training Data

The system needs ~5 notifications to start learning patterns. Optimal results after 30+ notifications.

---

## 5️⃣ A/B Testing System

### Create Test

```typescript
import { createABTest, testTemplates } from './services/abTestingService';

const test = createABTest({
  name: 'Task Overdue Message Test',
  description: 'Testing different urgency levels',
  notificationType: 'TASK_OVERDUE',
  variants: [
    testTemplates.taskOverdue.control,
    testTemplates.taskOverdue.urgent,
    testTemplates.taskOverdue.friendly,
    testTemplates.taskOverdue.quantified,
  ],
  startDate: new Date().toISOString(),
  active: true,
  targetUserRole: 'client',
  targetLanguage: 'pl',
});
```

### Get Variant for User

```typescript
import { getVariantForUser } from './services/abTestingService';

const variant = getVariantForUser(testId, userId, user);

if (variant) {
  // Use variant's title and message
  sendNotification({
    title: variant.title,
    message: variant.message,
    cta: variant.cta,
  });
  
  // Log that it was sent
  logNotificationSent(testId, variant.id);
}
```

### Track Engagement

```typescript
import { 
  logNotificationOpened,
  logNotificationClicked,
  logNotificationDismissed 
} from './services/abTestingService';

// When user opens notification
logNotificationOpened(testId, variantId);

// When user clicks CTA
logNotificationClicked(testId, variantId);

// When user dismisses
logNotificationDismissed(testId, variantId);
```

### Get Results

```typescript
import { getTestResults, endTest } from './services/abTestingService';

const results = getTestResults(testId);

console.log(results);
// {
//   test: ABTest,
//   winner: ABTestVariant,
//   confidence: 92.5,
//   insights: [
//     '🏆 Winner: "Urgent (Strong)" with 18.5% conversion rate',
//     '✅ High confidence (92.5%) - safe to implement winner',
//     '📊 Emojis improve engagement by ~20%+'
//   ]
// }

// End test and implement winner
if (results.confidence > 90) {
  endTest(testId, true); // true = implement winner
}
```

### Pre-defined Templates

```typescript
import { testTemplates } from './services/abTestingService';

// Task overdue variants
testTemplates.taskOverdue.control
testTemplates.taskOverdue.urgent
testTemplates.taskOverdue.friendly
testTemplates.taskOverdue.quantified

// Task approaching variants
testTemplates.taskApproaching.control
testTemplates.taskApproaching.motivating
testTemplates.taskApproaching.timeSpecific
```

---

## 6️⃣ Webhook Integrations

### Setup

```typescript
import { createWebhook, webhookTemplates } from './services/webhookService';

// Zapier webhook
const zapierWebhook = createWebhook({
  ...webhookTemplates.zapier('https://hooks.zapier.com/hooks/catch/123/abc'),
  createdBy: 'admin_user_123',
});

// Make (Integromat) webhook
const makeWebhook = createWebhook({
  ...webhookTemplates.make('https://hook.eu1.make.com/xyz'),
  createdBy: 'admin_user_123',
});

// n8n webhook with auth
const n8nWebhook = createWebhook({
  ...webhookTemplates.n8n('https://n8n.example.com/webhook/abc', 'bearer_token_here'),
  createdBy: 'admin_user_123',
});

// Custom endpoint with API key
const customWebhook = createWebhook({
  ...webhookTemplates.custom('https://api.example.com/hitro-webhook', 'api_key_123'),
  createdBy: 'admin_user_123',
});
```

### Trigger Webhooks

```typescript
import { triggerWebhook } from './services/webhookService';

// Trigger on task overdue
await triggerWebhook('TASK_OVERDUE', {
  user,
  order,
  task,
  metadata: {
    daysOverdue: 3,
    priority: 'critical',
  },
});

// Trigger on order created
await triggerWebhook('ORDER_CREATED', {
  user,
  order,
});

// Trigger on payment received
await triggerWebhook('PAYMENT_RECEIVED', {
  user,
  order,
  metadata: {
    amount: 5000,
    currency: 'PLN',
  },
});
```

### Event Types

- `TASK_OVERDUE` - Task past deadline
- `TASK_APPROACHING` - Deadline approaching
- `TASK_COMPLETED` - Task completed
- `ORDER_CREATED` - New order created
- `ORDER_STATUS_CHANGED` - Order status updated
- `PAYMENT_RECEIVED` - Payment processed
- `CLIENT_DELAY_LOGGED` - Client delay recorded
- `ESCALATION_CREATED` - New escalation
- `CUSTOM` - Custom events

### Webhook Payload

```json
{
  "event": "TASK_OVERDUE",
  "timestamp": "2025-12-12T14:30:00.000Z",
  "data": {
    "user": {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com",
      "type": "client"
    },
    "order": {
      "id": "order_456",
      "packageName": "Standard Video Package",
      "status": "in-progress",
      "totalPrice": 5000,
      "currency": "PLN"
    },
    "task": {
      "id": "task_789",
      "name": "Review Script",
      "type": "client_action",
      "status": "DELAYED",
      "priority": "critical",
      "delayDays": 3
    },
    "metadata": {
      "daysOverdue": 3,
      "priority": "critical"
    }
  }
}
```

### Authentication Methods

- **None**: Public webhooks
- **Bearer Token**: `Authorization: Bearer <token>`
- **API Key**: `X-API-Key: <key>`
- **Basic Auth**: `Authorization: Basic <base64(user:pass)>`

### Signature Verification

Every webhook includes `X-Webhook-Signature` header (HMAC-SHA256):

```typescript
// Verify signature (on receiving end)
const signature = request.headers['x-webhook-signature'];
const payload = request.body;
const secret = 'webhook_id';

const expectedSignature = crypto
  .createHmac('sha256', secret)
  .update(JSON.stringify(payload))
  .digest('hex');

if (signature !== expectedSignature) {
  throw new Error('Invalid signature');
}
```

### Test Webhook

```typescript
import { testWebhook } from './services/webhookService';

const result = await testWebhook(webhookId);

if (result.success) {
  console.log('✅ Webhook working!');
} else {
  console.error('❌ Error:', result.error);
}
```

---

## 7️⃣ Mobile App Push (React Native)

### Setup (Backend)

```bash
# Environment variables
FCM_SERVER_KEY=your_firebase_server_key
APNS_KEY_ID=your_apple_key_id
APNS_TEAM_ID=your_apple_team_id
```

### Setup (Mobile App)

```bash
# Install dependencies
npm install expo-notifications expo-device expo-constants
```

```typescript
// Add to your React Native app
import * as Notifications from 'expo-notifications';

// Request permission
const { status } = await Notifications.requestPermissionsAsync();

// Get token
const token = await Notifications.getExpoPushTokenAsync();

// Register with backend
await fetch('https://api.hitro.app/mobile/register-token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: currentUser.id,
    token: token.data,
    platform: Platform.OS, // 'ios' or 'android'
    deviceId: Device.modelId,
    deviceName: Device.modelName,
  }),
});

// Handle notification clicked
Notifications.addNotificationResponseReceivedListener(response => {
  const { screen, params } = response.notification.request.content.data;
  navigation.navigate(screen, JSON.parse(params));
});
```

### Send from Backend

```typescript
import { sendMobileTaskOverduePush } from './services/mobileAppPushService';

// Send task overdue push
await sendMobileTaskOverduePush(user, task, order, daysOverdue, 'pl');

// Send custom push
import { sendMobilePush } from './services/mobileAppPushService';

await sendMobilePush(userId, {
  title: 'New Message',
  body: 'You have a new message from your producer',
  data: {
    screen: 'Chat',
    params: JSON.stringify({ orderId: '123' }),
  },
  badge: 1,
  sound: 'default',
  priority: 'high',
});
```

### Cleanup

```typescript
import { cleanupInactiveTokens } from './services/mobileAppPushService';

// Run periodically (e.g., daily cron job)
const removedCount = cleanupInactiveTokens();
console.log(`Removed ${removedCount} inactive tokens`);
```

---

## 🎛️ Advanced Notification Dashboard

### Integration

```typescript
import { AdvancedNotificationDashboard } from './components/AdvancedNotificationDashboard';

function AdminSettings({ user }) {
  return (
    <div>
      <AdvancedNotificationDashboard user={user} language="pl" />
    </div>
  );
}
```

### Features

- **Sounds Tab**: Test all sounds, adjust volume
- **ML Timing Tab**: View engagement insights, optimal times
- **A/B Testing Tab**: Manage tests, view results
- **Webhooks Tab**: Configure integrations, test endpoints
- **Mobile Tab**: View device stats, cleanup
- **WhatsApp Tab**: Enable WhatsApp, view features

---

## 📊 Complete Integration Example

```typescript
// 1. Setup notification scheduler
import { useNotificationScheduler } from './hooks/useNotificationScheduler';

const { triggerNow } = useNotificationScheduler(() => users, {
  enabled: true,
  interval: 60 * 60 * 1000, // 1 hour
});

// 2. When task becomes overdue
async function onTaskOverdue(user: User, task: OrderTask, order: Order, daysOverdue: number) {
  const language = user.profile?.preferredLanguage || 'pl';
  const prefs = user.notificationPreferences || DEFAULT_PREFS;
  
  // A/B test variant
  const test = getTestForNotificationType('TASK_OVERDUE', user);
  const variant = test ? getVariantForUser(test.id, user.id, user) : null;
  
  // ML optimal timing
  const optimalTime = getOptimalSendTime(user.id, 'high');
  const sendNow = optimalTime.getTime() - Date.now() < 60 * 60 * 1000; // Within 1 hour
  
  if (sendNow) {
    // Send immediately
    
    // Email
    if (prefs.email) {
      await sendClientTaskOverdueEmail(user, task, order, daysOverdue, language);
    }
    
    // Push
    if (prefs.push) {
      await sendClientTaskOverduePush(user, task, order, daysOverdue, language);
    }
    
    // SMS (if critical)
    if (prefs.sms && daysOverdue >= 2) {
      await sendClientTaskOverdueSMS(user, task, order, daysOverdue, language);
    }
    
    // WhatsApp
    const whatsappOptIn = await checkWhatsAppOptIn(user.phoneNumber);
    if (whatsappOptIn) {
      await sendClientTaskOverdueWhatsApp(user, task, order, daysOverdue, language);
    }
    
    // Mobile app
    await sendMobileTaskOverduePush(user, task, order, daysOverdue, language);
    
    // In-app notification
    addNotification({
      type: 'TASK_OVERDUE',
      title: variant?.title || '⚠️ Task Overdue',
      message: variant?.message || `${task.name} is ${daysOverdue} days overdue`,
      actionUrl: `/orders/${order.id}?task=${task.id}`,
      actionLabel: variant?.cta || 'View Task',
      metadata: { orderId: order.id, taskId: task.id, priority: 'critical' },
    });
    
    // Play sound
    const soundType = getSoundForNotificationType('TASK_OVERDUE');
    playNotificationSound(soundType);
    
    // Trigger webhooks
    await triggerWebhook('TASK_OVERDUE', { user, order, task, metadata: { daysOverdue } });
    
    // Log A/B test engagement
    if (variant) {
      logNotificationSent(test.id, variant.id);
    }
    
    // Log ML engagement
    logEngagementEvent({
      userId: user.id,
      timestamp: new Date().toISOString(),
      eventType: 'NOTIFICATION_OPENED',
      hourOfDay: new Date().getHours(),
      dayOfWeek: new Date().getDay(),
    });
  } else {
    // Schedule for optimal time
    console.log(`Scheduling notification for ${optimalTime}`);
    // Schedule in database or queue
  }
}
```

---

## 🧪 Testing

### Mock Mode

All services run in mock mode during development:

```bash
NODE_ENV=development
```

This logs to console instead of sending real notifications.

### Test Each Service

```typescript
// WhatsApp
await sendWhatsApp({ to: 'whatsapp:+48123456789', message: 'Test' });

// Sounds
testSound('urgent');

// ML Timing
const time = getOptimalSendTime('user_123', 'medium');

// A/B Testing
const variant = getVariantForUser('test_1', 'user_123', user);

// Webhooks
await testWebhook('webhook_123');

// Mobile
await sendMobilePush('user_123', { title: 'Test', body: 'Test message' });
```

---

## 📈 Analytics & Monitoring

### Webhook Analytics

```typescript
import { getDeliveryHistory } from './services/webhookService';

const history = getDeliveryHistory('webhook_123', 50);
// Returns last 50 deliveries with status, response, errors
```

### A/B Test Results

```typescript
const results = getTestResults('test_123');
console.log(results.insights);
// Array of insights with recommendations
```

### ML Engagement Profile

```typescript
const profile = getUserProfile('user_123');
console.log(profile.hourlyEngagement); // Best hours to send
console.log(profile.dailyEngagement); // Best days to send
```

### Mobile Stats

```typescript
const stats = getMobileStats();
console.log(stats); // Total tokens, iOS/Android split, etc.
```

---

## 🎯 Best Practices

1. **Always request opt-in** for WhatsApp/SMS before sending
2. **Respect user preferences** - check `notificationPreferences`
3. **Use ML timing** for non-urgent notifications
4. **Run A/B tests** for at least 100 sends before deciding winner
5. **Monitor webhook failures** and set up retries
6. **Clean up mobile tokens** regularly (90 days)
7. **Test webhooks** before activating in production
8. **Use sound sparingly** - don't annoy users
9. **Track engagement** to improve ML model
10. **Secure webhook endpoints** with signature verification

---

## 🚨 Troubleshooting

### WhatsApp not sending
- Check phone number format: `whatsapp:+48123456789`
- Verify Twilio credentials
- Confirm user opted in

### Sounds not playing
- Check browser support for Web Audio API
- Verify volume > 0
- Test with `testSound()` function

### ML timing always immediate
- Not enough engagement data (need 5+ notifications)
- Check `getUserProfile()` to verify data

### A/B test no winner
- Need more data (min 30 sends per variant)
- Check confidence level (`< 80%` means keep testing)

### Webhooks failing
- Test endpoint with `testWebhook()`
- Check authentication settings
- Verify endpoint accepts POST requests
- Review delivery history for error messages

### Mobile push not received
- Check FCM/APNs credentials
- Verify token is registered
- Test notification permissions on device

---

**All systems operational! 🚀**
