# 🚀 Quick Integration Guide - Notification System

## ✅ Integration Checklist

### 1. Enable Notification Scheduler in App.tsx

Add this to your main App component or AppContent:

```typescript
import { useNotificationScheduler } from './hooks/useNotificationScheduler';
import { useUser } from './contexts/UserContext';

function AppContent() {
  const { currentUser, users } = useUser(); // Get all users from context
  
  // Enable automatic notification scheduler
  const { triggerNow, isActive } = useNotificationScheduler(
    () => users || [], // Callback to get all users
    {
      enabled: true,
      interval: 60 * 60 * 1000, // Check every hour
      runOnMount: true, // Run immediately on load
    }
  );

  return (
    // ... your app content
  );
}
```

### 2. Add Analytics Dashboard to Admin View

In your `AdminDashboard.tsx`:

```typescript
import { ClientDelayAnalyticsDashboard } from './components/ClientDelayAnalyticsDashboard';

function AdminDashboard({ users }) {
  return (
    <div>
      {/* ... other content ... */}
      
      {/* Analytics tab or section */}
      <ClientDelayAnalyticsDashboard
        users={users}
        viewMode="admin"
      />
    </div>
  );
}
```

### 3. Add Notification Preferences to Settings

In your user settings/profile page:

```typescript
import { NotificationPreferences } from './components/NotificationPreferences';

function SettingsPage({ user, onUpdateUser }) {
  return (
    <div>
      {/* ... other settings ... */}
      
      <NotificationPreferences
        user={user}
        onUpdate={(preferences) => {
          const updatedUser = {
            ...user,
            notificationPreferences: preferences,
          };
          onUpdateUser(updatedUser);
        }}
      />
    </div>
  );
}
```

### 4. Initialize Push Notifications (Optional)

Add to your App.tsx or initialization logic:

```typescript
import { initializeFirebase, requestNotificationPermission } from './services/pushNotificationService';

// On app mount
useEffect(() => {
  const setupPushNotifications = async () => {
    await initializeFirebase();
    const granted = await requestNotificationPermission();
    
    if (granted) {
      console.log('✅ Push notifications enabled');
    }
  };
  
  setupPushNotifications();
}, []);
```

### 5. Set Environment Variables

Create `.env` file:

```bash
# Email (choose one)
EMAIL_PROVIDER=mock  # or 'sendgrid' or 'aws-ses'
SENDGRID_API_KEY=your_key_here
FROM_EMAIL=notifications@hitro.app

# Push Notifications (optional)
FIREBASE_API_KEY=your_firebase_key
FCM_SERVER_KEY=your_fcm_key

# SMS (optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Slack (optional)
SLACK_WEBHOOK_CLIENT_DELAYS=https://hooks.slack.com/...
```

## 🧪 Testing

### Test in Mock Mode (Development)

All services automatically run in mock mode when:
- `NODE_ENV === 'development'`, OR
- API keys start with `YOUR_` (placeholder values)

In mock mode:
- Emails log to console
- Push notifications show as browser notifications
- SMS messages log to console
- Slack messages log to console

### Test Scheduler Manually

Add a test button:

```typescript
const { triggerNow } = useNotificationScheduler(/* ... */);

<button onClick={triggerNow}>
  Test Notifications Now
</button>
```

### Check Console Logs

Look for:
- `📧 [MOCK EMAIL]` - Email notifications
- `📱 [MOCK PUSH NOTIFICATION]` - Push notifications
- `📱 [MOCK SMS]` - SMS notifications
- `💬 [MOCK SLACK MESSAGE]` - Slack notifications

## 📊 What Gets Sent

### Overdue Tasks
- **When**: Daily check, sent if task is past deadline
- **Channels**: Email, Push, SMS (if 2+ days overdue), Slack
- **Frequency**: Once per 24 hours per task

### Approaching Deadlines
- **When**: X hours before deadline (default: 24h)
- **Channels**: Email, Push, SMS (if 1 day before), Slack
- **Frequency**: Once per task

### Daily Digest
- **When**: 8 AM daily
- **Channels**: Email
- **Content**: Summary of all pending tasks

### Admin Summary
- **When**: 9 AM daily
- **Channels**: Slack
- **Content**: Platform stats (active orders, overdue tasks, revenue)

## 🔧 Configuration

### Change Scheduler Interval

```typescript
useNotificationScheduler(getUsers, {
  interval: 30 * 60 * 1000, // Check every 30 minutes
});
```

### Change Reminder Timing

In user's notification preferences:
- 6 hours before deadline
- 12 hours before deadline
- 24 hours before deadline (default)
- 48 hours before deadline

### Disable for User

```typescript
user.notificationPreferences = {
  email: false,
  push: false,
  sms: false,
  slack: false,
  digestFrequency: 'NONE',
  reminderHoursBefore: 24,
};
```

## 🚨 Troubleshooting

### No notifications sending

1. Check `.env` file exists and has valid keys
2. Check `EMAIL_PROVIDER=sendgrid` (not 'mock')
3. Verify API keys don't start with `YOUR_`
4. Check console for error messages

### Push notifications not working

1. Verify `'Notification' in window` (browser support)
2. Check notification permission: `Notification.permission === 'granted'`
3. Call `requestNotificationPermission()` on user action
4. Check Firebase config is correct

### SMS not sending

1. Verify Twilio credentials in `.env`
2. Check phone number is in E.164 format (`+48123456789`)
3. Verify Twilio account has sufficient balance
4. Check console for Twilio API errors

### Scheduler not running

1. Verify `enabled: true` in useNotificationScheduler options
2. Check console for `⏰ Setting up notification scheduler` message
3. Verify `getUsersCallback` returns valid users array
4. Check for JavaScript errors in console

## 📞 Support

See `/NOTIFICATION_SYSTEM_README.md` for complete documentation.

For issues:
- Check console logs first
- Verify environment variables
- Test in mock mode
- Review error messages

---

**Ready to go! 🎉**
