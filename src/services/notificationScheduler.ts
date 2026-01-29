/**
 * Notification Scheduler - Auto-reminders and Scheduled Notifications
 * 
 * This service handles:
 * - Auto-reminders 24h before deadline
 * - Daily digest emails
 * - Periodic checks for overdue tasks
 * - Escalation triggers
 */

import { User, Order, OrderTask } from '../App';
import { getOverdueClientTasks, getApproachingClientTasks } from '../utils/clientTasksUtils';
import { sendClientTaskOverdueEmail, sendClientTaskApproachingEmail } from './emailService';
import { sendClientTaskOverduePush, sendClientTaskApproachingPush } from './pushNotificationService';
import { sendClientTaskOverdueSMS, sendClientTaskApproachingSMS } from './smsService';
import {
  notifySlackClientTaskOverdue,
  notifySlackClientTaskApproaching,
  sendSlackDailySummary,
} from './slackService';

// Notification preferences per user
export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  slack: boolean; // For admin notifications
  digestFrequency: 'NONE' | 'DAILY' | 'WEEKLY';
  reminderHoursBefore: number; // Default: 24 hours
}

// Default preferences
const DEFAULT_PREFERENCES: NotificationPreferences = {
  email: true,
  push: true,
  sms: false, // SMS disabled by default (can be expensive)
  slack: false, // Only for admins
  digestFrequency: 'DAILY',
  reminderHoursBefore: 24,
};

// Track sent notifications to avoid duplicates
const sentNotifications = new Map<string, number>(); // key: `${taskId}-${type}`, value: timestamp

// Check if notification was already sent recently (within 24h)
function wasRecentlySent(taskId: string, type: string): boolean {
  const key = `${taskId}-${type}`;
  const lastSent = sentNotifications.get(key);
  
  if (!lastSent) return false;
  
  const hoursSinceLastSent = (Date.now() - lastSent) / (1000 * 60 * 60);
  return hoursSinceLastSent < 24;
}

// Mark notification as sent
function markAsSent(taskId: string, type: string): void {
  const key = `${taskId}-${type}`;
  sentNotifications.set(key, Date.now());
}

// Process overdue tasks and send notifications
export async function processOverdueTasks(
  users: User[],
  language: 'pl' | 'en' = 'pl'
): Promise<{ processed: number; notificationsSent: number }> {
  let processed = 0;
  let notificationsSent = 0;

  for (const user of users) {
    const preferences = user.notificationPreferences || DEFAULT_PREFERENCES;
    const overdueTasks = getOverdueClientTasks(user.orders || []);

    for (const { order, task, daysOverdue } of overdueTasks) {
      processed++;

      // Skip if notification was sent recently
      if (wasRecentlySent(task.id, 'OVERDUE')) {
        console.log(`⏭️ Skipping overdue notification for task ${task.id} (already sent recently)`);
        continue;
      }

      console.log(`📧 Sending overdue notifications for task: ${task.name} (${daysOverdue} days overdue)`);

      // Send email notification
      if (preferences.email) {
        const emailSent = await sendClientTaskOverdueEmail(user, task, order, daysOverdue, language);
        if (emailSent) notificationsSent++;
      }

      // Send push notification
      if (preferences.push) {
        const pushSent = await sendClientTaskOverduePush(user, task, order, daysOverdue, language);
        if (pushSent) notificationsSent++;
      }

      // Send SMS notification (only if enabled and critical)
      if (preferences.sms && daysOverdue >= 2) {
        const smsSent = await sendClientTaskOverdueSMS(user, task, order, daysOverdue, language);
        if (smsSent) notificationsSent++;
      }

      // Send Slack notification (for admins/team coordination)
      if (daysOverdue >= 1) {
        const slackSent = await notifySlackClientTaskOverdue(user, task, order, daysOverdue);
        if (slackSent) notificationsSent++;
      }

      // Mark as sent
      markAsSent(task.id, 'OVERDUE');

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return { processed, notificationsSent };
}

// Process approaching deadlines and send reminders
export async function processApproachingDeadlines(
  users: User[],
  language: 'pl' | 'en' = 'pl'
): Promise<{ processed: number; notificationsSent: number }> {
  let processed = 0;
  let notificationsSent = 0;

  for (const user of users) {
    const preferences = user.notificationPreferences || DEFAULT_PREFERENCES;
    const reminderThreshold = preferences.reminderHoursBefore / 24; // Convert to days
    
    const approachingTasks = getApproachingClientTasks(user.orders || [], reminderThreshold);

    for (const { order, task, daysRemaining } of approachingTasks) {
      processed++;

      // Skip if notification was sent recently
      if (wasRecentlySent(task.id, 'APPROACHING')) {
        console.log(`⏭️ Skipping approaching notification for task ${task.id} (already sent recently)`);
        continue;
      }

      console.log(`📧 Sending approaching deadline notifications for task: ${task.name} (${daysRemaining} days remaining)`);

      // Send email notification
      if (preferences.email) {
        const emailSent = await sendClientTaskApproachingEmail(user, task, order, daysRemaining, language);
        if (emailSent) notificationsSent++;
      }

      // Send push notification
      if (preferences.push) {
        const pushSent = await sendClientTaskApproachingPush(user, task, order, daysRemaining, language);
        if (pushSent) notificationsSent++;
      }

      // Send SMS notification (only if enabled and very close)
      if (preferences.sms && daysRemaining <= 1) {
        const smsSent = await sendClientTaskApproachingSMS(user, task, order, daysRemaining, language);
        if (smsSent) notificationsSent++;
      }

      // Send Slack notification (for team awareness)
      if (daysRemaining <= 1) {
        const slackSent = await notifySlackClientTaskApproaching(user, task, order, daysRemaining);
        if (slackSent) notificationsSent++;
      }

      // Mark as sent
      markAsSent(task.id, 'APPROACHING');

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return { processed, notificationsSent };
}

// Send daily digest (summary of all tasks for the day)
export async function sendDailyDigest(
  users: User[],
  language: 'pl' | 'en' = 'pl'
): Promise<number> {
  let digestsSent = 0;

  for (const user of users) {
    const preferences = user.notificationPreferences || DEFAULT_PREFERENCES;

    if (preferences.digestFrequency !== 'DAILY') {
      continue;
    }

    const overdueTasks = getOverdueClientTasks(user.orders || []);
    const approachingTasks = getApproachingClientTasks(user.orders || [], 7); // Next 7 days

    // Only send digest if there are tasks
    if (overdueTasks.length === 0 && approachingTasks.length === 0) {
      continue;
    }

    console.log(`📊 Sending daily digest to ${user.name}`);

    // TODO: Create digest email template
    // For now, we'll skip implementation
    
    digestsSent++;
  }

  return digestsSent;
}

// Send admin daily summary to Slack
export async function sendAdminDailySummary(users: User[]): Promise<boolean> {
  const allOrders = users.flatMap(u => u.orders || []);
  const activeOrders = allOrders.filter(o =>
    ['pending', 'confirmed', 'in-progress', 'auto_matched', 'accepted'].includes(o.status)
  );

  const allOverdueTasks = users.flatMap(u => getOverdueClientTasks(u.orders || []));
  const allApproachingTasks = users.flatMap(u => getApproachingClientTasks(u.orders || [], 2));

  const todayRevenue = allOrders
    .filter(o => {
      const createdToday = new Date(o.createdAt || '').toDateString() === new Date().toDateString();
      return createdToday && o.status !== 'cancelled';
    })
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const stats = {
    activeOrders: activeOrders.length,
    overdueClientTasks: allOverdueTasks.length,
    approachingDeadlines: allApproachingTasks.length,
    revenue: todayRevenue,
    currency: 'PLN', // Default currency
  };

  return await sendSlackDailySummary(stats);
}

// Main scheduler - run this periodically (e.g., every hour)
export async function runScheduledNotifications(
  users: User[],
  language: 'pl' | 'en' = 'pl'
): Promise<{
  overdueProcessed: number;
  approachingProcessed: number;
  totalNotifications: number;
}> {
  console.log('\n🔔 Running scheduled notifications...');
  console.log(`📅 Time: ${new Date().toISOString()}`);

  // Process overdue tasks
  const overdueResults = await processOverdueTasks(users, language);
  console.log(`✅ Overdue tasks: ${overdueResults.processed} processed, ${overdueResults.notificationsSent} notifications sent`);

  // Process approaching deadlines
  const approachingResults = await processApproachingDeadlines(users, language);
  console.log(`✅ Approaching deadlines: ${approachingResults.processed} processed, ${approachingResults.notificationsSent} notifications sent`);

  // Send admin daily summary (only once per day at specific time)
  const hour = new Date().getHours();
  if (hour === 9) { // 9 AM
    await sendAdminDailySummary(users);
    console.log('✅ Admin daily summary sent to Slack');
  }

  const totalNotifications = overdueResults.notificationsSent + approachingResults.notificationsSent;

  console.log(`🎯 Total notifications sent: ${totalNotifications}\n`);

  return {
    overdueProcessed: overdueResults.processed,
    approachingProcessed: approachingResults.processed,
    totalNotifications,
  };
}

// Setup automatic scheduler (runs every hour)
export function setupNotificationScheduler(
  getUsersCallback: () => User[],
  language: 'pl' | 'en' = 'pl'
): () => void {
  console.log('⏰ Setting up notification scheduler (runs every hour)');

  // Run immediately on setup
  runScheduledNotifications(getUsersCallback(), language);

  // Then run every hour
  const intervalId = setInterval(() => {
    const users = getUsersCallback();
    runScheduledNotifications(users, language);
  }, 60 * 60 * 1000); // 1 hour

  // Return cleanup function
  return () => {
    clearInterval(intervalId);
    console.log('⏰ Notification scheduler stopped');
  };
}

// Setup daily digest scheduler (runs once per day at 8 AM)
export function setupDailyDigestScheduler(
  getUsersCallback: () => User[],
  language: 'pl' | 'en' = 'pl'
): () => void {
  console.log('📊 Setting up daily digest scheduler (runs at 8 AM)');

  const checkAndSend = () => {
    const hour = new Date().getHours();
    if (hour === 8) { // 8 AM
      const users = getUsersCallback();
      sendDailyDigest(users, language);
    }
  };

  // Check every hour
  const intervalId = setInterval(checkAndSend, 60 * 60 * 1000);

  return () => {
    clearInterval(intervalId);
    console.log('📊 Daily digest scheduler stopped');
  };
}

export default {
  processOverdueTasks,
  processApproachingDeadlines,
  sendDailyDigest,
  sendAdminDailySummary,
  runScheduledNotifications,
  setupNotificationScheduler,
  setupDailyDigestScheduler,
};
