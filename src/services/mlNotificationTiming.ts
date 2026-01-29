/**
 * ML-Powered Notification Timing Service
 * 
 * Uses machine learning to optimize notification delivery time
 * based on user engagement patterns and behavior.
 */

import { User } from '../App';

// User engagement event
export type EngagementEvent = {
  userId: string;
  timestamp: string;
  eventType: 'NOTIFICATION_OPENED' | 'NOTIFICATION_CLICKED' | 'NOTIFICATION_DISMISSED' | 'APP_OPENED' | 'TASK_COMPLETED';
  notificationId?: string;
  hourOfDay: number; // 0-23
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  responseTimeMinutes?: number; // Time to respond to notification
};

// User engagement profile
export type UserEngagementProfile = {
  userId: string;
  totalNotifications: number;
  openedNotifications: number;
  clickedNotifications: number;
  dismissedNotifications: number;
  averageResponseTimeMinutes: number;
  
  // Hourly engagement (0-23)
  hourlyEngagement: Record<number, number>; // hour -> engagement score (0-1)
  
  // Daily engagement (0-6)
  dailyEngagement: Record<number, number>; // day -> engagement score (0-1)
  
  // Best times to send
  optimalHours: number[]; // Top 3 hours
  optimalDays: number[]; // Top 3 days
  
  lastUpdated: string;
};

// Store engagement events in memory (in production, use database)
const engagementEvents: EngagementEvent[] = [];
const userProfiles = new Map<string, UserEngagementProfile>();

// Log engagement event
export function logEngagementEvent(event: EngagementEvent): void {
  engagementEvents.push(event);
  
  // Update user profile
  updateUserProfile(event.userId);
  
  // Persist to localStorage
  saveEngagementData();
}

// Update user engagement profile
function updateUserProfile(userId: string): void {
  const userEvents = engagementEvents.filter(e => e.userId === userId);
  
  if (userEvents.length === 0) {
    return;
  }

  // Calculate statistics
  const notificationEvents = userEvents.filter(e => 
    e.eventType === 'NOTIFICATION_OPENED' || 
    e.eventType === 'NOTIFICATION_CLICKED' || 
    e.eventType === 'NOTIFICATION_DISMISSED'
  );

  const totalNotifications = new Set(notificationEvents.map(e => e.notificationId)).size;
  const openedNotifications = userEvents.filter(e => e.eventType === 'NOTIFICATION_OPENED').length;
  const clickedNotifications = userEvents.filter(e => e.eventType === 'NOTIFICATION_CLICKED').length;
  const dismissedNotifications = userEvents.filter(e => e.eventType === 'NOTIFICATION_DISMISSED').length;

  // Calculate average response time
  const responseTimes = userEvents
    .filter(e => e.responseTimeMinutes !== undefined)
    .map(e => e.responseTimeMinutes!);
  const averageResponseTimeMinutes = responseTimes.length > 0
    ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
    : 0;

  // Calculate hourly engagement
  const hourlyEngagement: Record<number, number> = {};
  for (let hour = 0; hour < 24; hour++) {
    const hourEvents = userEvents.filter(e => e.hourOfDay === hour);
    const engagementScore = calculateEngagementScore(hourEvents);
    hourlyEngagement[hour] = engagementScore;
  }

  // Calculate daily engagement
  const dailyEngagement: Record<number, number> = {};
  for (let day = 0; day < 7; day++) {
    const dayEvents = userEvents.filter(e => e.dayOfWeek === day);
    const engagementScore = calculateEngagementScore(dayEvents);
    dailyEngagement[day] = engagementScore;
  }

  // Find optimal hours (top 3)
  const optimalHours = Object.entries(hourlyEngagement)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([hour]) => parseInt(hour));

  // Find optimal days (top 3)
  const optimalDays = Object.entries(dailyEngagement)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([day]) => parseInt(day));

  const profile: UserEngagementProfile = {
    userId,
    totalNotifications,
    openedNotifications,
    clickedNotifications,
    dismissedNotifications,
    averageResponseTimeMinutes,
    hourlyEngagement,
    dailyEngagement,
    optimalHours,
    optimalDays,
    lastUpdated: new Date().toISOString(),
  };

  userProfiles.set(userId, profile);
}

// Calculate engagement score for events (0-1)
function calculateEngagementScore(events: EngagementEvent[]): number {
  if (events.length === 0) {
    return 0;
  }

  const openedWeight = 1;
  const clickedWeight = 2;
  const dismissedWeight = -0.5;

  let score = 0;
  events.forEach(event => {
    switch (event.eventType) {
      case 'NOTIFICATION_OPENED':
        score += openedWeight;
        break;
      case 'NOTIFICATION_CLICKED':
        score += clickedWeight;
        break;
      case 'NOTIFICATION_DISMISSED':
        score += dismissedWeight;
        break;
    }
  });

  // Normalize to 0-1
  const maxScore = events.length * clickedWeight;
  return Math.max(0, Math.min(1, score / maxScore));
}

// Get optimal time to send notification
export function getOptimalSendTime(userId: string, urgency: 'low' | 'medium' | 'high' | 'critical' = 'medium'): Date {
  const profile = userProfiles.get(userId);
  
  // If critical, send immediately
  if (urgency === 'critical') {
    return new Date();
  }

  // If no profile data, use default heuristics
  if (!profile || profile.totalNotifications < 5) {
    return getDefaultOptimalTime(urgency);
  }

  const now = new Date();
  const currentHour = now.getHours();
  const currentDay = now.getDay();

  // If high urgency, check if current time is good, otherwise send within 1 hour
  if (urgency === 'high') {
    const currentScore = profile.hourlyEngagement[currentHour] || 0;
    if (currentScore > 0.5) {
      return now; // Send now
    } else {
      // Find next good hour within 1 hour
      const nextHour = (currentHour + 1) % 24;
      const nextScore = profile.hourlyEngagement[nextHour] || 0;
      if (nextScore > 0.5) {
        const nextSendTime = new Date(now);
        nextSendTime.setHours(nextHour, 0, 0, 0);
        return nextSendTime;
      }
      return now; // If no good time soon, send now
    }
  }

  // For medium/low urgency, schedule for optimal time
  const optimalHour = profile.optimalHours[0] || 9; // Default to 9 AM
  const sendTime = new Date(now);

  // If optimal hour is later today, schedule for today
  if (optimalHour > currentHour) {
    sendTime.setHours(optimalHour, 0, 0, 0);
  } else {
    // Schedule for tomorrow at optimal hour
    sendTime.setDate(sendTime.getDate() + 1);
    sendTime.setHours(optimalHour, 0, 0, 0);
  }

  return sendTime;
}

// Get default optimal time (heuristics)
function getDefaultOptimalTime(urgency: 'low' | 'medium' | 'high' | 'critical'): Date {
  const now = new Date();
  const hour = now.getHours();

  if (urgency === 'high') {
    return now; // Send immediately
  }

  // Default optimal hours: 9 AM, 12 PM, 6 PM
  const optimalHours = [9, 12, 18];
  
  // Find next optimal hour
  const nextOptimalHour = optimalHours.find(h => h > hour);
  
  if (nextOptimalHour) {
    const sendTime = new Date(now);
    sendTime.setHours(nextOptimalHour, 0, 0, 0);
    return sendTime;
  } else {
    // If no optimal hour today, schedule for 9 AM tomorrow
    const sendTime = new Date(now);
    sendTime.setDate(sendTime.getDate() + 1);
    sendTime.setHours(9, 0, 0, 0);
    return sendTime;
  }
}

// Get user engagement profile
export function getUserProfile(userId: string): UserEngagementProfile | undefined {
  return userProfiles.get(userId);
}

// Predict notification open probability
export function predictOpenProbability(userId: string, sendTime?: Date): number {
  const profile = userProfiles.get(userId);
  
  if (!profile || profile.totalNotifications < 5) {
    return 0.5; // Default 50% probability
  }

  const time = sendTime || new Date();
  const hour = time.getHours();
  const day = time.getDay();

  const hourScore = profile.hourlyEngagement[hour] || 0;
  const dayScore = profile.dailyEngagement[day] || 0;

  // Weighted average (hour more important than day)
  const probability = (hourScore * 0.7 + dayScore * 0.3);

  return probability;
}

// Get insights for user
export function getUserEngagementInsights(userId: string): {
  bestHourToSend: number;
  bestDayToSend: number;
  engagementRate: number;
  averageResponseTime: string;
  recommendation: string;
} {
  const profile = userProfiles.get(userId);

  if (!profile || profile.totalNotifications < 5) {
    return {
      bestHourToSend: 9,
      bestDayToSend: 1, // Monday
      engagementRate: 0,
      averageResponseTime: 'N/A',
      recommendation: 'Not enough data yet. Keep sending notifications to learn patterns.',
    };
  }

  const engagementRate = profile.totalNotifications > 0
    ? ((profile.openedNotifications + profile.clickedNotifications) / profile.totalNotifications) * 100
    : 0;

  const avgResponseHours = Math.floor(profile.averageResponseTimeMinutes / 60);
  const avgResponseMinutes = Math.floor(profile.averageResponseTimeMinutes % 60);
  const averageResponseTime = avgResponseHours > 0
    ? `${avgResponseHours}h ${avgResponseMinutes}m`
    : `${avgResponseMinutes}m`;

  let recommendation = '';
  if (engagementRate > 70) {
    recommendation = '🎉 Great engagement! Your current notification timing works well.';
  } else if (engagementRate > 40) {
    recommendation = '👍 Good engagement. Consider adjusting timing for even better results.';
  } else {
    recommendation = '⚠️ Low engagement. Try sending notifications at different times.';
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const bestDay = profile.optimalDays[0] || 1;

  return {
    bestHourToSend: profile.optimalHours[0] || 9,
    bestDayToSend: bestDay,
    engagementRate: Math.round(engagementRate),
    averageResponseTime,
    recommendation,
  };
}

// Save engagement data to localStorage
function saveEngagementData(): void {
  try {
    localStorage.setItem('engagement_events', JSON.stringify(engagementEvents.slice(-1000))); // Keep last 1000 events
    
    const profilesArray = Array.from(userProfiles.entries());
    localStorage.setItem('user_profiles', JSON.stringify(profilesArray));
  } catch (error) {
    console.error('Failed to save engagement data:', error);
  }
}

// Load engagement data from localStorage
export function loadEngagementData(): void {
  try {
    const eventsData = localStorage.getItem('engagement_events');
    if (eventsData) {
      const events = JSON.parse(eventsData);
      engagementEvents.push(...events);
    }

    const profilesData = localStorage.getItem('user_profiles');
    if (profilesData) {
      const profilesArray = JSON.parse(profilesData);
      profilesArray.forEach(([userId, profile]: [string, UserEngagementProfile]) => {
        userProfiles.set(userId, profile);
      });
    }
  } catch (error) {
    console.error('Failed to load engagement data:', error);
  }
}

// Batch predict optimal times for multiple users
export function batchPredictOptimalTimes(
  userIds: string[],
  urgency: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): Map<string, Date> {
  const results = new Map<string, Date>();
  
  userIds.forEach(userId => {
    const optimalTime = getOptimalSendTime(userId, urgency);
    results.set(userId, optimalTime);
  });

  return results;
}

// Export profile for analysis
export function exportProfileData(userId: string): string {
  const profile = userProfiles.get(userId);
  if (!profile) {
    return JSON.stringify({ error: 'No profile data' });
  }

  return JSON.stringify(profile, null, 2);
}

// Initialize service
loadEngagementData();

export default {
  logEngagementEvent,
  getOptimalSendTime,
  getUserProfile,
  predictOpenProbability,
  getUserEngagementInsights,
  batchPredictOptimalTimes,
  exportProfileData,
};
