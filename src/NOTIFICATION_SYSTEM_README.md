# 🔔 HITRO Notification System - Complete Documentation

## Overview

Complete multi-channel notification system for HITRO platform with:
- ✅ Email notifications (SendGrid/AWS SES)
- ✅ Push notifications (Firebase Cloud Messaging)
- ✅ SMS notifications (Twilio)
- ✅ Slack webhooks (Team coordination)
- ✅ Auto-reminders (24h before deadline)
- ✅ Analytics dashboard (Delay tracking & insights)

---

## 📁 File Structure

```
/services/
  ├── emailService.ts              # Email notifications (SendGrid/AWS SES)
  ├── pushNotificationService.ts   # Push notifications (Firebase FCM)
  ├── smsService.ts                # SMS notifications (Twilio)
  ├── slackService.ts              # Slack webhook integrations
  └── notificationScheduler.ts     # Auto-scheduler & reminders

/components/
  ├── ClientTasksDashboard.tsx          # Client task list with priorities
  ├── ClientMicroTimeline.tsx           # Client milestone timeline
  ├── ClientDelayAnalyticsDashboard.tsx # Analytics & delay insights
  └── NotificationPreferences.tsx       # User notification settings

/hooks/
  └── useNotificationScheduler.ts  # React hook for scheduler

/utils/
  └── clientTasksUtils.ts          # Task delay calculations & helpers
```

---

## 🚀 Quick Start

### 1. Setup Environment Variables

Create a `.env` file with the following:

```bash
# Email Service (SendGrid)
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
FROM_EMAIL=notifications@hitro.app
FROM_NAME=HITRO Platform
REPLY_TO_EMAIL=support@hitro.app

# OR Email Service (AWS SES)
EMAIL_PROVIDER=aws-ses
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key

# Push Notifications (Firebase)
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=hitro-app.firebaseapp.com
FIREBASE_PROJECT_ID=hitro-app
FIREBASE_STORAGE_BUCKET=hitro-app.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abcdef
FIREBASE_VAPID_KEY=your_vapid_key
FCM_SERVER_KEY=your_fcm_server_key

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_MESSAGING_SERVICE_SID=optional_messaging_service_sid

# Slack Webhooks
SLACK_WEBHOOK_CLIENT_DELAYS=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_WEBHOOK_ADMIN_ALERTS=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_WEBHOOK_GENERAL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_WEBHOOK_PRODUCTION=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

### 2. Install Dependencies

```bash
# For production Firebase integration
npm install firebase

# For charts (already included in recharts)
# npm install recharts
```

### 3. Enable Notification Scheduler in App

In your main `App.tsx` or context:

```typescript
import { useNotificationScheduler } from './hooks/useNotificationScheduler';
import { useUser } from './contexts/UserContext';

function App() {
  const { users } = useUser(); // Get all users from your context
  
  // Enable automatic notification scheduler
  const { triggerNow, isActive } = useNotificationScheduler(
    () => users, // Callback to get current users
    {
      enabled: true,
      interval: 60 * 60 * 1000, // Check every hour
      runOnMount: true, // Run immediately on app load
    }
  );

  // Manual trigger button (optional, for testing)
  return (
    <div>
      {isActive && <p>✅ Notification scheduler active</p>}
      <button onClick={triggerNow}>Trigger Notifications Now</button>
    </div>
  );
}
```

### 4. Add Components to Dashboard

#### Client Dashboard (for clients)

```typescript
import { ClientTasksDashboard } from './components/ClientTasksDashboard';
import { ClientDelayAnalyticsDashboard } from './components/ClientDelayAnalyticsDashboard';

function ClientDashboard({ user }) {
  return (
    <>
      {/* Client tasks overview */}
      <ClientTasksDashboard 
        orders={user.orders}
        user={user}
        onGoToTask={(orderId, taskId) => {
          // Navigate to task
        }}
      />

      {/* Client performance analytics */}
      <ClientDelayAnalyticsDashboard
        users={[user]}
        viewMode="client"
        currentUser={user}
      />
    </>
  );
}
```

#### Admin Dashboard (for admins)

```typescript
import { ClientDelayAnalyticsDashboard } from './components/ClientDelayAnalyticsDashboard';

function AdminDashboard({ users }) {
  return (
    <ClientDelayAnalyticsDashboard
      users={users}
      viewMode="admin"
    />
  );
}
```

#### Order Detail View (Schedule Tab)

Already integrated! ClientMicroTimeline automatically shows for clients in ScheduleTab.

---

## 📧 Email Service Usage

### Send Task Overdue Email

```typescript
import { sendClientTaskOverdueEmail } from './services/emailService';

await sendClientTaskOverdueEmail(user, task, order, daysOverdue, 'pl');
```

### Send Approaching Deadline Email

```typescript
import { sendClientTaskApproachingEmail } from './services/emailService';

await sendClientTaskApproachingEmail(user, task, order, daysRemaining, 'pl');
```

### Custom Email

```typescript
import { sendEmail } from './services/emailService';

await sendEmail({
  to: 'client@example.com',
  toName: 'John Doe',
  subject: 'Custom Subject',
  htmlBody: '<h1>HTML content</h1>',
  textBody: 'Plain text content',
});
```

---

## 📱 Push Notification Usage

### Initialize Firebase (once on app load)

```typescript
import { initializeFirebase, requestNotificationPermission } from './services/pushNotificationService';

await initializeFirebase();
await requestNotificationPermission();
```

### Send Task Push Notification

```typescript
import { sendClientTaskOverduePush } from './services/pushNotificationService';

await sendClientTaskOverduePush(user, task, order, daysOverdue, 'pl');
```

### Subscribe User to Topic

```typescript
import { subscribeToTopic } from './services/pushNotificationService';

await subscribeToTopic(user.id, 'all-clients');
```

---

## 📲 SMS Service Usage

### Send Task SMS

```typescript
import { sendClientTaskOverdueSMS } from './services/smsService';

await sendClientTaskOverdueSMS(user, task, order, daysOverdue, 'pl');
```

### Send Custom SMS

```typescript
import { sendSMS } from './services/smsService';

await sendSMS({
  to: '+48123456789', // E.164 format required
  message: 'Your custom message',
});
```

### Format Phone Number

```typescript
import { formatPhoneNumberE164 } from './services/smsService';

const formatted = formatPhoneNumberE164('123456789', '+48');
// Result: +48123456789
```

---

## 💬 Slack Integration Usage

### Send Client Delay Alert

```typescript
import { notifySlackClientTaskOverdue } from './services/slackService';

await notifySlackClientTaskOverdue(user, task, order, daysOverdue);
```

### Send New Order Notification

```typescript
import { notifySlackNewOrder } from './services/slackService';

await notifySlackNewOrder(order, user);
```

### Send Escalation Alert

```typescript
import { notifySlackEscalation } from './services/slackService';

await notifySlackEscalation(
  order,
  'CLIENT_DELAY',
  'CRITICAL',
  'Client has not responded to 5 reminders'
);
```

### Send Daily Summary

```typescript
import { sendSlackDailySummary } from './services/slackService';

await sendSlackDailySummary({
  activeOrders: 42,
  overdueClientTasks: 7,
  approachingDeadlines: 12,
  revenue: 125000,
  currency: 'PLN',
});
```

---

## ⏰ Auto-Scheduler Usage

### Manual Trigger (for testing)

```typescript
import { runScheduledNotifications } from './services/notificationScheduler';

const results = await runScheduledNotifications(users, 'pl');

console.log(`Processed ${results.overdueProcessed} overdue tasks`);
console.log(`Sent ${results.totalNotifications} notifications`);
```

### Setup Automatic Scheduler

```typescript
import { setupNotificationScheduler } from './services/notificationScheduler';

// Setup and get cleanup function
const cleanup = setupNotificationScheduler(() => users, 'pl');

// Later, when unmounting or stopping:
cleanup();
```

---

## 🎨 Notification Preferences UI

Add to user settings:

```typescript
import { NotificationPreferences } from './components/NotificationPreferences';

function SettingsPage({ user, onUpdateUser }) {
  return (
    <NotificationPreferences
      user={user}
      onUpdate={(preferences) => {
        onUpdateUser({ ...user, notificationPreferences: preferences });
      }}
    />
  );
}
```

---

## 🔧 Configuration

### Mock Mode (Development)

By default, all services run in **mock mode** during development:
- Emails are logged to console instead of sent
- Push notifications show as browser notifications
- SMS messages are logged to console
- Slack messages are logged to console

Mock mode is enabled when:
- `NODE_ENV === 'development'`, OR
- API keys start with `YOUR_` (placeholder values)

### Production Mode

Set real API keys in `.env` file to enable production mode.

---

## 📊 Analytics Dashboard

### Key Metrics Tracked

1. **Overdue Tasks** - Tasks past deadline
2. **Approaching Deadlines** - Tasks due within 7 days
3. **Completion Rate** - % of tasks completed on time
4. **Delay Costs** - Financial impact of delays (PLN)
5. **Task Type Distribution** - Which tasks are delayed most
6. **Client Performance** - Top clients with most delays

### Admin View Features

- Track all clients' delay metrics
- Identify repeat offenders
- View historical trends (30-day charts)
- Recommendations to reduce delays

### Client View Features

- Personal performance stats
- On-time vs delayed tasks
- Completion rate percentage
- Actionable recommendations

---

## 🧪 Testing

### Test Email Service

```typescript
import { sendEmail } from './services/emailService';

// Send test email
await sendEmail({
  to: 'your-email@example.com',
  toName: 'Test User',
  subject: 'Test Email',
  htmlBody: '<h1>Test</h1>',
  textBody: 'Test',
});

// Check console for [MOCK EMAIL] log
```

### Test Push Notifications

```typescript
import { sendPushNotification } from './services/pushNotificationService';

await sendPushNotification({
  userId: 'test-user-1',
  notification: {
    title: 'Test Push',
    body: 'This is a test push notification',
  },
});

// Should show browser notification if permission granted
```

### Test Scheduler

```typescript
import { useNotificationScheduler } from './hooks/useNotificationScheduler';

const { triggerNow } = useNotificationScheduler(() => users, {
  enabled: true,
  runOnMount: false,
});

// Click button to trigger
<button onClick={triggerNow}>Test Scheduler</button>
```

---

## 🛠️ Troubleshooting

### Emails Not Sending

1. Check `.env` has correct SendGrid API key
2. Verify `FROM_EMAIL` is verified in SendGrid
3. Check console for error messages
4. Ensure `EMAIL_PROVIDER=sendgrid` (not 'mock')

### Push Notifications Not Working

1. Check browser supports notifications (`'Notification' in window`)
2. Request permission: `await requestNotificationPermission()`
3. Verify Firebase config is correct
4. Check FCM_SERVER_KEY is set
5. Test with local browser notification first

### SMS Not Sending

1. Verify Twilio credentials in `.env`
2. Check phone number is in E.164 format (`+48123456789`)
3. Verify Twilio account has sufficient balance
4. Check console for Twilio API errors

### Slack Webhooks Not Working

1. Create incoming webhook in Slack workspace
2. Copy webhook URL to `.env`
3. Test webhook with curl:
   ```bash
   curl -X POST -H 'Content-type: application/json' \
     --data '{"text":"Test"}' \
     YOUR_WEBHOOK_URL
   ```

---

## 📝 Best Practices

1. **Always use E.164 format** for phone numbers (`+48123456789`)
2. **Test in mock mode first** before enabling production
3. **Monitor rate limits** (SendGrid: 100 emails/day free, Twilio: 1 SMS/sec)
4. **Use topics for push** instead of individual tokens for better scalability
5. **Enable SMS only for critical** notifications (they cost money!)
6. **Set up Slack webhooks per team** (dev, production, alerts, etc.)
7. **Run scheduler every hour** (not more frequently to avoid spam)
8. **Respect user preferences** - always check `notificationPreferences`

---

## 🎯 Future Enhancements

- [ ] WhatsApp notifications (Twilio API)
- [ ] In-app notification center (bell icon with dropdown)
- [ ] Custom notification sounds
- [ ] Notification history/archive
- [ ] A/B testing for notification timing
- [ ] Machine learning for optimal reminder timing
- [ ] Multi-language email templates
- [ ] Rich push notifications with action buttons
- [ ] Notification throttling (max X per day)
- [ ] Digest emails with unsubscribe link

---

## 📞 Support

For issues or questions:
- Email: dev@hitro.app
- Slack: #dev-notifications
- Docs: https://docs.hitro.app/notifications

---

**Built with ❤️ for HITRO Platform**
