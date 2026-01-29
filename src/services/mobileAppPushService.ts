/**
 * Mobile App Push Notification Service (React Native Ready)
 * 
 * This service provides push notifications for React Native mobile apps.
 * Compatible with Expo and bare React Native projects.
 */

import { User, Order, OrderTask } from '../App';

export type MobilePlatform = 'ios' | 'android';

export type MobilePushToken = {
  userId: string;
  token: string;
  platform: MobilePlatform;
  deviceId: string;
  deviceName?: string;
  appVersion?: string;
  active: boolean;
  createdAt: string;
  lastUsed: string;
};

export type MobilePushNotification = {
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
  sound?: string;
  priority?: 'default' | 'high' | 'max';
  channelId?: string; // Android only
  categoryId?: string; // iOS only
  image?: string;
};

// Store mobile tokens
const mobileTokens = new Map<string, MobilePushToken[]>();

// Register mobile device token
export function registerMobileToken(token: MobilePushToken): void {
  let userTokens = mobileTokens.get(token.userId);
  
  if (!userTokens) {
    userTokens = [];
    mobileTokens.set(token.userId, userTokens);
  }

  // Check if token already exists
  const existingIndex = userTokens.findIndex(t => t.token === token.token);
  
  if (existingIndex >= 0) {
    // Update existing token
    userTokens[existingIndex] = {
      ...userTokens[existingIndex],
      ...token,
      lastUsed: new Date().toISOString(),
    };
  } else {
    // Add new token
    userTokens.push(token);
  }

  saveMobileTokensToStorage();
  console.log(`✅ Mobile token registered: ${token.platform} - ${token.deviceName || token.deviceId}`);
}

// Unregister mobile device token
export function unregisterMobileToken(userId: string, token: string): boolean {
  const userTokens = mobileTokens.get(userId);
  
  if (!userTokens) {
    return false;
  }

  const index = userTokens.findIndex(t => t.token === token);
  
  if (index >= 0) {
    userTokens.splice(index, 1);
    saveMobileTokensToStorage();
    console.log(`🗑️ Mobile token unregistered: ${token}`);
    return true;
  }

  return false;
}

// Get mobile tokens for user
export function getMobileTokens(userId: string): MobilePushToken[] {
  return mobileTokens.get(userId) || [];
}

// Send push notification to mobile device (FCM for Android, APNs for iOS)
export async function sendMobilePush(
  userId: string,
  notification: MobilePushNotification
): Promise<number> {
  const tokens = getMobileTokens(userId).filter(t => t.active);

  if (tokens.length === 0) {
    console.warn(`⚠️ No active mobile tokens for user: ${userId}`);
    return 0;
  }

  console.log(`📱 Sending mobile push to ${tokens.length} devices...`);

  let successCount = 0;

  for (const token of tokens) {
    try {
      if (token.platform === 'android') {
        const success = await sendFCMPush(token, notification);
        if (success) successCount++;
      } else if (token.platform === 'ios') {
        const success = await sendAPNsPush(token, notification);
        if (success) successCount++;
      }

      // Update last used
      token.lastUsed = new Date().toISOString();
    } catch (error) {
      console.error(`❌ Failed to send to ${token.platform} device:`, error);
    }
  }

  saveMobileTokensToStorage();

  console.log(`✅ Mobile push sent to ${successCount}/${tokens.length} devices`);
  return successCount;
}

// Send via Firebase Cloud Messaging (Android)
async function sendFCMPush(
  token: MobilePushToken,
  notification: MobilePushNotification
): Promise<boolean> {
  const FCM_SERVER_KEY = process.env.FCM_SERVER_KEY || 'YOUR_FCM_SERVER_KEY_HERE';

  // Mock in development
  if (process.env.NODE_ENV === 'development' || FCM_SERVER_KEY.startsWith('YOUR_')) {
    console.log('📱 [MOCK FCM]', {
      to: token.deviceName || token.deviceId,
      notification: notification.title,
    });
    return true;
  }

  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `key=${FCM_SERVER_KEY}`,
      },
      body: JSON.stringify({
        to: token.token,
        notification: {
          title: notification.title,
          body: notification.body,
          sound: notification.sound || 'default',
          android_channel_id: notification.channelId || 'default',
          image: notification.image,
        },
        data: notification.data || {},
        priority: notification.priority || 'high',
      }),
    });

    if (response.ok) {
      console.log('✅ FCM push sent successfully');
      return true;
    } else {
      const error = await response.text();
      console.error('❌ FCM error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ FCM request failed:', error);
    return false;
  }
}

// Send via Apple Push Notification Service (iOS)
async function sendAPNsPush(
  token: MobilePushToken,
  notification: MobilePushNotification
): Promise<boolean> {
  const APNS_KEY_ID = process.env.APNS_KEY_ID || 'YOUR_APNS_KEY_ID_HERE';
  const APNS_TEAM_ID = process.env.APNS_TEAM_ID || 'YOUR_APNS_TEAM_ID_HERE';

  // Mock in development
  if (process.env.NODE_ENV === 'development' || APNS_KEY_ID.startsWith('YOUR_')) {
    console.log('📱 [MOCK APNs]', {
      to: token.deviceName || token.deviceId,
      notification: notification.title,
    });
    return true;
  }

  try {
    // Note: In production, use proper APNs library (e.g., node-apn)
    // This is a simplified example
    console.log('📱 Sending APNs push notification...');

    const payload = {
      aps: {
        alert: {
          title: notification.title,
          body: notification.body,
        },
        badge: notification.badge,
        sound: notification.sound || 'default',
        category: notification.categoryId,
      },
      ...notification.data,
    };

    console.log('✅ APNs push sent successfully (mock)');
    return true;
  } catch (error) {
    console.error('❌ APNs request failed:', error);
    return false;
  }
}

// High-level API for task notifications
export async function sendMobileTaskOverduePush(
  user: User,
  task: OrderTask,
  order: Order,
  daysOverdue: number,
  language: 'pl' | 'en' = 'pl'
): Promise<number> {
  const title =
    language === 'pl'
      ? `⚠️ Zadanie po terminie (${daysOverdue}d)`
      : `⚠️ Task Overdue (${daysOverdue}d)`;

  const body =
    language === 'pl'
      ? `"${task.name}" w projekcie "${order.packageName}" wymaga natychmiastowej akcji.`
      : `"${task.name}" in project "${order.packageName}" requires immediate action.`;

  return await sendMobilePush(user.id, {
    title,
    body,
    data: {
      type: 'TASK_OVERDUE',
      taskId: task.id,
      orderId: order.id,
      daysOverdue,
      screen: 'OrderDetail',
      params: JSON.stringify({ orderId: order.id, taskId: task.id }),
    },
    badge: 1,
    sound: 'urgent.wav',
    priority: 'max',
    channelId: 'urgent_notifications',
    categoryId: 'TASK_ACTION',
  });
}

export async function sendMobileTaskApproachingPush(
  user: User,
  task: OrderTask,
  order: Order,
  daysRemaining: number,
  language: 'pl' | 'en' = 'pl'
): Promise<number> {
  const title =
    language === 'pl'
      ? `⏰ Przypomnienie o zadaniu`
      : `⏰ Task Reminder`;

  const body =
    language === 'pl'
      ? `"${task.name}" - pozostało ${daysRemaining} dni. Zaplanuj czas na jego wykonanie.`
      : `"${task.name}" - ${daysRemaining} days remaining. Plan time to complete it.`;

  return await sendMobilePush(user.id, {
    title,
    body,
    data: {
      type: 'TASK_APPROACHING',
      taskId: task.id,
      orderId: order.id,
      daysRemaining,
      screen: 'OrderDetail',
      params: JSON.stringify({ orderId: order.id, taskId: task.id }),
    },
    badge: 1,
    sound: 'default',
    priority: 'high',
    channelId: 'reminders',
    categoryId: 'TASK_REMINDER',
  });
}

// Send to all devices for user
export async function broadcastToUser(
  userId: string,
  notification: MobilePushNotification
): Promise<number> {
  return await sendMobilePush(userId, notification);
}

// Send to specific platform only
export async function sendToPlatform(
  userId: string,
  platform: MobilePlatform,
  notification: MobilePushNotification
): Promise<number> {
  const allTokens = getMobileTokens(userId);
  const platformTokens = allTokens.filter(t => t.platform === platform && t.active);

  if (platformTokens.length === 0) {
    console.warn(`⚠️ No active ${platform} tokens for user: ${userId}`);
    return 0;
  }

  // Temporarily set tokens to only platform-specific ones
  const originalTokens = mobileTokens.get(userId);
  mobileTokens.set(userId, platformTokens);

  const count = await sendMobilePush(userId, notification);

  // Restore original tokens
  if (originalTokens) {
    mobileTokens.set(userId, originalTokens);
  }

  return count;
}

// Clean up inactive tokens (older than 90 days)
export function cleanupInactiveTokens(): number {
  let removedCount = 0;
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  mobileTokens.forEach((tokens, userId) => {
    const activeTokens = tokens.filter(token => {
      const lastUsed = new Date(token.lastUsed);
      return lastUsed > ninetyDaysAgo;
    });

    if (activeTokens.length < tokens.length) {
      removedCount += tokens.length - activeTokens.length;
      mobileTokens.set(userId, activeTokens);
    }
  });

  if (removedCount > 0) {
    saveMobileTokensToStorage();
    console.log(`🧹 Cleaned up ${removedCount} inactive mobile tokens`);
  }

  return removedCount;
}

// Get statistics
export function getMobileStats(): {
  totalTokens: number;
  activeTokens: number;
  iosDevices: number;
  androidDevices: number;
  uniqueUsers: number;
} {
  let totalTokens = 0;
  let activeTokens = 0;
  let iosDevices = 0;
  let androidDevices = 0;

  mobileTokens.forEach(tokens => {
    tokens.forEach(token => {
      totalTokens++;
      if (token.active) {
        activeTokens++;
        if (token.platform === 'ios') {
          iosDevices++;
        } else if (token.platform === 'android') {
          androidDevices++;
        }
      }
    });
  });

  return {
    totalTokens,
    activeTokens,
    iosDevices,
    androidDevices,
    uniqueUsers: mobileTokens.size,
  };
}

// Save to localStorage
function saveMobileTokensToStorage(): void {
  try {
    const tokensArray = Array.from(mobileTokens.entries());
    localStorage.setItem('mobile_tokens', JSON.stringify(tokensArray));
  } catch (error) {
    console.error('Failed to save mobile tokens:', error);
  }
}

// Load from localStorage
export function loadMobileTokens(): void {
  try {
    const tokensData = localStorage.getItem('mobile_tokens');
    if (tokensData) {
      const tokensArray = JSON.parse(tokensData);
      tokensArray.forEach(([userId, tokens]: [string, MobilePushToken[]]) => {
        mobileTokens.set(userId, tokens);
      });
    }
  } catch (error) {
    console.error('Failed to load mobile tokens:', error);
  }
}

// React Native integration code (to be used in mobile app)
export const reactNativeIntegrationCode = `
// ============================================
// React Native Integration Code
// Add this to your React Native app
// ============================================

// 1. Install dependencies:
// npm install expo-notifications expo-device expo-constants

// 2. Add to App.tsx or similar:

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Register for push notifications
async function registerForPushNotifications() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }
    
    token = (await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    })).data;
  } else {
    alert('Must use physical device for Push Notifications');
  }

  // Android channel configuration
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });

    await Notifications.setNotificationChannelAsync('urgent_notifications', {
      name: 'Urgent Notifications',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF0000',
      sound: 'urgent.wav',
    });
  }

  return token;
}

// Send token to backend
async function sendTokenToBackend(userId: string, token: string) {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  const deviceId = Device.modelId || 'unknown';
  const deviceName = Device.modelName || 'Unknown Device';

  await fetch('https://api.hitro.app/mobile/register-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${yourAuthToken}\`,
    },
    body: JSON.stringify({
      userId,
      token,
      platform,
      deviceId,
      deviceName,
      appVersion: Constants.expoConfig?.version,
    }),
  });
}

// Handle notification received
Notifications.addNotificationReceivedListener(notification => {
  console.log('Notification received:', notification);
});

// Handle notification tapped
Notifications.addNotificationResponseReceivedListener(response => {
  const { data } = response.notification.request.content;
  
  // Navigate based on notification data
  if (data.screen) {
    navigation.navigate(data.screen, JSON.parse(data.params || '{}'));
  }
});

// Use in your app:
useEffect(() => {
  registerForPushNotifications().then(token => {
    if (token) {
      sendTokenToBackend(currentUser.id, token);
    }
  });
}, [currentUser]);
`;

// Initialize
loadMobileTokens();

export default {
  registerMobileToken,
  unregisterMobileToken,
  getMobileTokens,
  sendMobilePush,
  sendMobileTaskOverduePush,
  sendMobileTaskApproachingPush,
  broadcastToUser,
  sendToPlatform,
  cleanupInactiveTokens,
  getMobileStats,
  reactNativeIntegrationCode,
};
