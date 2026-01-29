/**
 * Push Notification Service - Firebase Cloud Messaging Integration
 * 
 * This service handles all push notifications for the Hitro platform.
 * Replace Firebase config with real credentials in production.
 */

import { User, Order, OrderTask } from '../App';

// Firebase configuration (replace with your project config)
const firebaseConfig = {
  apiKey: typeof process !== 'undefined' && process.env?.FIREBASE_API_KEY || 'YOUR_FIREBASE_API_KEY_HERE',
  authDomain: typeof process !== 'undefined' && process.env?.FIREBASE_AUTH_DOMAIN || 'hitro-app.firebaseapp.com',
  projectId: typeof process !== 'undefined' && process.env?.FIREBASE_PROJECT_ID || 'hitro-app',
  storageBucket: typeof process !== 'undefined' && process.env?.FIREBASE_STORAGE_BUCKET || 'hitro-app.appspot.com',
  messagingSenderId: typeof process !== 'undefined' && process.env?.FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: typeof process !== 'undefined' && process.env?.FIREBASE_APP_ID || '1:123456789:web:abcdef',
  vapidKey: typeof process !== 'undefined' && process.env?.FIREBASE_VAPID_KEY || 'YOUR_VAPID_KEY_HERE',
};

// FCM Server Key for backend notifications
const FCM_SERVER_KEY = typeof process !== 'undefined' && process.env?.FCM_SERVER_KEY || 'YOUR_FCM_SERVER_KEY_HERE';

interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: Record<string, any>;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
  tag?: string;
  requireInteraction?: boolean;
}

interface SendPushParams {
  userId: string;
  deviceToken?: string;
  notification: PushNotificationPayload;
  topic?: string;
}

// Initialize Firebase (mock for now - replace with actual Firebase SDK)
let firebaseMessaging: any = null;
let isFirebaseInitialized = false;

export async function initializeFirebase(): Promise<boolean> {
  if (isFirebaseInitialized) return true;

  try {
    // In production, use actual Firebase SDK:
    // import { initializeApp } from 'firebase/app';
    // import { getMessaging, getToken, onMessage } from 'firebase/messaging';
    // const app = initializeApp(firebaseConfig);
    // firebaseMessaging = getMessaging(app);

    console.log('🔥 Firebase initialized (MOCK MODE)');
    console.log('📱 To enable real push notifications:');
    console.log('1. Install Firebase: npm install firebase');
    console.log('2. Configure firebase-messaging-sw.js in public folder');
    console.log('3. Replace firebaseConfig with your project credentials');
    console.log('4. Request notification permission from user');

    isFirebaseInitialized = true;
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Firebase:', error);
    return false;
  }
}

// Request notification permission from user
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('⚠️ This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

// Get FCM device token for the current user
export async function getFCMToken(userId: string): Promise<string | null> {
  try {
    await initializeFirebase();
    const hasPermission = await requestNotificationPermission();

    if (!hasPermission) {
      console.warn('⚠️ Notification permission not granted');
      return null;
    }

    // In production with Firebase SDK:
    // const token = await getToken(firebaseMessaging, { vapidKey: firebaseConfig.vapidKey });
    // Save token to user profile in database
    // return token;

    // Mock token for development
    const mockToken = `mock_fcm_token_${userId}_${Date.now()}`;
    console.log('📱 [MOCK] FCM Token generated:', mockToken);
    
    // In production, save this token to user profile
    return mockToken;
  } catch (error) {
    console.error('❌ Failed to get FCM token:', error);
    return null;
  }
}

// Send push notification via FCM HTTP API
async function sendPushViaFCM(params: SendPushParams): Promise<boolean> {
  const { deviceToken, notification, topic } = params;

  if (!deviceToken && !topic) {
    console.error('❌ Either deviceToken or topic is required');
    return false;
  }

  try {
    const payload: any = {
      notification: {
        title: notification.title,
        body: notification.body,
        icon: notification.icon || '/hitro-icon-192.png',
        badge: notification.badge || '/hitro-badge-72.png',
        image: notification.image,
        tag: notification.tag,
        requireInteraction: notification.requireInteraction,
      },
      data: notification.data || {},
    };

    // Add target
    if (deviceToken) {
      payload.token = deviceToken;
    } else if (topic) {
      payload.topic = topic;
    }

    // FCM HTTP v1 API endpoint
    const projectId = firebaseConfig.projectId;
    const endpoint = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FCM_SERVER_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: payload }),
    });

    if (response.ok) {
      console.log('✅ Push notification sent via FCM:', notification.title);
      return true;
    } else {
      const error = await response.text();
      console.error('❌ FCM error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to send push notification:', error);
    return false;
  }
}

// Send local browser notification (fallback for web)
function sendLocalNotification(notification: PushNotificationPayload): boolean {
  if (!('Notification' in window)) {
    console.warn('⚠️ Browser notifications not supported');
    return false;
  }

  if (Notification.permission !== 'granted') {
    console.warn('⚠️ Notification permission not granted');
    return false;
  }

  try {
    const browserNotification = new Notification(notification.title, {
      body: notification.body,
      icon: notification.icon || '/hitro-icon-192.png',
      badge: notification.badge || '/hitro-badge-72.png',
      image: notification.image,
      tag: notification.tag,
      requireInteraction: notification.requireInteraction,
      data: notification.data,
    });

    // Handle notification click
    browserNotification.onclick = (event) => {
      event.preventDefault();
      window.focus();
      
      // Navigate to task if URL is provided
      if (notification.data?.url) {
        window.location.href = notification.data.url;
      }
      
      browserNotification.close();
    };

    console.log('✅ Local browser notification sent:', notification.title);
    return true;
  } catch (error) {
    console.error('❌ Failed to send local notification:', error);
    return false;
  }
}

// Mock push notification (for development)
function sendPushViaMock(params: SendPushParams): boolean {
  const { notification } = params;
  
  console.log('📱 [MOCK PUSH NOTIFICATION]', {
    title: notification.title,
    body: notification.body,
    data: notification.data,
  });

  // Try to show local browser notification in development
  return sendLocalNotification(notification);
}

// Main push notification sending function
export async function sendPushNotification(params: SendPushParams): Promise<boolean> {
  const useMock = (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') || !FCM_SERVER_KEY.startsWith('A');

  if (useMock) {
    return sendPushViaMock(params);
  } else {
    return await sendPushViaFCM(params);
  }
}

// High-level API for client task notifications
export async function sendClientTaskOverduePush(
  user: User,
  task: OrderTask,
  order: Order,
  daysOverdue: number,
  language: 'pl' | 'en' = 'pl'
): Promise<boolean> {
  const title = language === 'pl'
    ? `⚠️ Pilne: Zadanie po terminie`
    : `⚠️ Urgent: Task Overdue`;

  const body = language === 'pl'
    ? `"${task.name}" w projekcie "${order.packageName}" jest opóźnione o ${daysOverdue} dni. Kliknij, aby otworzyć.`
    : `"${task.name}" in project "${order.packageName}" is overdue by ${daysOverdue} days. Click to open.`;

  return await sendPushNotification({
    userId: user.id,
    deviceToken: user.fcmToken, // Assume this is stored in user profile
    notification: {
      title,
      body,
      icon: '/hitro-icon-192.png',
      badge: '/hitro-badge-72.png',
      tag: `task-overdue-${task.id}`,
      requireInteraction: true,
      data: {
        type: 'TASK_OVERDUE',
        taskId: task.id,
        orderId: order.id,
        url: `/orders/${order.id}?task=${task.id}`,
      },
      actions: [
        {
          action: 'open',
          title: language === 'pl' ? 'Otwórz zadanie' : 'Open Task',
        },
        {
          action: 'dismiss',
          title: language === 'pl' ? 'Zamknij' : 'Dismiss',
        },
      ],
    },
  });
}

export async function sendClientTaskApproachingPush(
  user: User,
  task: OrderTask,
  order: Order,
  daysRemaining: number,
  language: 'pl' | 'en' = 'pl'
): Promise<boolean> {
  const title = language === 'pl'
    ? `⏰ Przypomnienie: Zbliża się termin`
    : `⏰ Reminder: Deadline Approaching`;

  const body = language === 'pl'
    ? `"${task.name}" w projekcie "${order.packageName}" wymaga akcji za ${daysRemaining} dni.`
    : `"${task.name}" in project "${order.packageName}" requires action in ${daysRemaining} days.`;

  return await sendPushNotification({
    userId: user.id,
    deviceToken: user.fcmToken,
    notification: {
      title,
      body,
      icon: '/hitro-icon-192.png',
      badge: '/hitro-badge-72.png',
      tag: `task-approaching-${task.id}`,
      requireInteraction: false,
      data: {
        type: 'TASK_APPROACHING',
        taskId: task.id,
        orderId: order.id,
        url: `/orders/${order.id}?task=${task.id}`,
      },
      actions: [
        {
          action: 'open',
          title: language === 'pl' ? 'Otwórz' : 'Open',
        },
      ],
    },
  });
}

// Send to topic (e.g., all clients, all admins)
export async function sendPushToTopic(
  topic: string,
  notification: PushNotificationPayload
): Promise<boolean> {
  return await sendPushNotification({
    userId: 'topic',
    topic,
    notification,
  });
}

// Subscribe user to topic
export async function subscribeToTopic(userId: string, topic: string): Promise<boolean> {
  try {
    // In production with Firebase SDK:
    // const token = await getFCMToken(userId);
    // await fetch(`https://iid.googleapis.com/iid/v1/${token}/rel/topics/${topic}`, {
    //   method: 'POST',
    //   headers: { 'Authorization': `key=${FCM_SERVER_KEY}` }
    // });

    console.log(`📱 [MOCK] User ${userId} subscribed to topic: ${topic}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to subscribe to topic:', error);
    return false;
  }
}

export default {
  initializeFirebase,
  requestNotificationPermission,
  getFCMToken,
  sendPushNotification,
  sendClientTaskOverduePush,
  sendClientTaskApproachingPush,
  sendPushToTopic,
  subscribeToTopic,
};