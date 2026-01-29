/**
 * NOTIFICATION SERVICE - Supabase Integration
 * 
 * Handles all in-app notification operations
 * - Save/load notifications
 * - Mark as read/clicked/acted
 * - Real-time subscriptions
 * - Priority-based filtering
 * - User preferences
 */

import { supabase } from '../../lib/supabase';

// ============================================================================
// TYPES (aligned with notifications table)
// ============================================================================

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'PUSH' | 'SMS';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' | 'CRITICAL';
export type NotificationStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'CLICKED' | 'ACTED' | 'FAILED';

export type Notification = {
  id: string;
  tenant_id?: string;
  recipient_user_id: string;
  recipient_type?: 'CLIENT' | 'TALENT' | 'ADMIN';
  type: string;
  priority: NotificationPriority;
  channel: NotificationChannel;
  subject: string;
  subject_en?: string;
  message: string;
  message_en?: string;
  action_url?: string;
  action_label?: string;
  action_label_en?: string;
  related_entity_type?: string;
  related_entity_id?: string;
  related_order_id?: string;
  related_task_id?: string;
  metadata?: Record<string, any>;
  status: NotificationStatus;
  error_message?: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  clicked_at?: string;
  acted_at?: string;
  retry_count?: number;
  max_retries?: number;
  next_retry_at?: string;
  created_at: string;
  updated_at?: string;
  expires_at?: string;
  created_by?: string;
};

export type NotificationPreferences = {
  id?: string;
  user_id: string;
  in_app_enabled: boolean;
  email_enabled: boolean;
  push_enabled: boolean;
  sms_enabled: boolean;
  min_priority_in_app: NotificationPriority;
  min_priority_email: NotificationPriority;
  min_priority_push: NotificationPriority;
  min_priority_sms: NotificationPriority;
  muted_types: string[];
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  quiet_hours_timezone?: string;
  digest_enabled: boolean;
  digest_frequency: 'HOURLY' | 'DAILY' | 'WEEKLY';
  digest_time?: string;
  last_digest_sent_at?: string;
  created_at?: string;
  updated_at?: string;
};

export type SaveNotificationResult = {
  success: boolean;
  notification_id?: string;
  error?: string;
};

// ============================================================================
// SAVE NOTIFICATION
// ============================================================================

/**
 * Create a new notification in the database
 * 
 * @param notification - Notification object (without id)
 * @returns Result with notification_id or error
 */
export async function saveNotification(
  notification: Omit<Notification, 'id' | 'created_at' | 'updated_at'>
): Promise<SaveNotificationResult> {
  try {
    console.log('[NotificationService] Creating notification:', notification.type);

    // Get tenant_id from recipient user
    // @ts-ignore
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', notification.recipient_user_id)
      .single();

    if (userError) {
      console.error('[NotificationService] Failed to get tenant_id:', userError);
      return { success: false, error: userError.message };
    }

    const tenant_id = userData?.tenant_id;

    // Prepare notification data
    const notificationData = {
      tenant_id,
      recipient_user_id: notification.recipient_user_id,
      recipient_type: notification.recipient_type,
      type: notification.type,
      priority: notification.priority,
      channel: notification.channel,
      subject: notification.subject,
      subject_en: notification.subject_en,
      message: notification.message,
      message_en: notification.message_en,
      action_url: notification.action_url,
      action_label: notification.action_label,
      action_label_en: notification.action_label_en,
      related_entity_type: notification.related_entity_type,
      related_entity_id: notification.related_entity_id,
      related_order_id: notification.related_order_id,
      related_task_id: notification.related_task_id,
      metadata: notification.metadata || {},
      status: notification.status || 'PENDING',
      created_by: notification.created_by,
    };

    // Insert notification
    // @ts-ignore
    const { data, error } = await supabase
      .from('notifications')
      .insert(notificationData as any)
      .select()
      .single();

    if (error) {
      console.error('[NotificationService] Insert failed:', error);
      return { success: false, error: error.message };
    }

    console.log('[NotificationService] ✅ Notification created:', data.id);
    return { success: true, notification_id: data.id };

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return { success: false, error: error.message };
  }
}

// ============================================================================
// LOAD NOTIFICATIONS
// ============================================================================

/**
 * Load all notifications for a user
 * 
 * @param userId - User ID
 * @param options - Filter options
 * @returns Array of Notification objects
 */
export async function loadNotifications(
  userId: string,
  options?: {
    unreadOnly?: boolean;
    priority?: NotificationPriority;
    limit?: number;
    offset?: number;
  }
): Promise<Notification[]> {
  try {
    console.log('[NotificationService] Loading notifications for user:', userId);

    // Start query
    // @ts-ignore
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('recipient_user_id', userId)
      .order('created_at', { ascending: false });

    // Apply filters
    if (options?.unreadOnly) {
      // @ts-ignore
      query = query.is('read_at', null);
    }

    if (options?.priority) {
      // @ts-ignore
      query = query.eq('priority', options.priority);
    }

    if (options?.limit) {
      // @ts-ignore
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      // @ts-ignore
      query = query.range(options.offset, options.offset + (options.limit || 50) - 1);
    }

    // @ts-ignore
    const { data, error } = await query;

    if (error) {
      console.error('[NotificationService] Load failed:', error);
      return [];
    }

    if (!data || data.length === 0) {
      console.log('[NotificationService] No notifications found');
      return [];
    }

    console.log('[NotificationService] ✅ Loaded', data.length, 'notifications');
    return data as Notification[];

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return [];
  }
}

// ============================================================================
// MARK AS READ
// ============================================================================

/**
 * Mark a notification as read
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID (for RLS check)
 * @returns Success status
 */
export async function markAsRead(notificationId: string, userId: string): Promise<boolean> {
  try {
    console.log('[NotificationService] Marking as read:', notificationId);

    // Call stored function
    // @ts-ignore
    const { data, error } = await supabase
      .rpc('mark_notification_read', {
        p_notification_id: notificationId,
        p_user_id: userId,
      });

    if (error) {
      console.error('[NotificationService] Mark read failed:', error);
      return false;
    }

    console.log('[NotificationService] ✅ Marked as read:', data);
    return data === true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return false;
  }
}

/**
 * Mark all notifications as read for a user
 * 
 * @param userId - User ID
 * @returns Count of notifications marked as read
 */
export async function markAllAsRead(userId: string): Promise<number> {
  try {
    console.log('[NotificationService] Marking all as read for user:', userId);

    // Call stored function
    // @ts-ignore
    const { data, error } = await supabase
      .rpc('mark_all_notifications_read', {
        p_user_id: userId,
      });

    if (error) {
      console.error('[NotificationService] Mark all read failed:', error);
      return 0;
    }

    console.log('[NotificationService] ✅ Marked', data, 'notifications as read');
    return data || 0;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return 0;
  }
}

// ============================================================================
// MARK AS CLICKED/ACTED
// ============================================================================

/**
 * Mark notification as clicked (user clicked CTA)
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID
 * @returns Success status
 */
export async function markAsClicked(notificationId: string, userId: string): Promise<boolean> {
  try {
    console.log('[NotificationService] Marking as clicked:', notificationId);

    // @ts-ignore
    const { error } = await supabase
      .from('notifications')
      .update({
        clicked_at: new Date().toISOString(),
        status: 'CLICKED',
        updated_at: new Date().toISOString(),
      } as any)
      .eq('id', notificationId)
      // @ts-ignore
      .eq('recipient_user_id', userId);

    if (error) {
      console.error('[NotificationService] Mark clicked failed:', error);
      return false;
    }

    console.log('[NotificationService] ✅ Marked as clicked');
    return true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return false;
  }
}

/**
 * Mark notification as acted (user completed the action)
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID
 * @returns Success status
 */
export async function markAsActed(notificationId: string, userId: string): Promise<boolean> {
  try {
    console.log('[NotificationService] Marking as acted:', notificationId);

    // @ts-ignore
    const { error } = await supabase
      .from('notifications')
      .update({
        acted_at: new Date().toISOString(),
        status: 'ACTED',
        updated_at: new Date().toISOString(),
      } as any)
      .eq('id', notificationId)
      // @ts-ignore
      .eq('recipient_user_id', userId);

    if (error) {
      console.error('[NotificationService] Mark acted failed:', error);
      return false;
    }

    console.log('[NotificationService] ✅ Marked as acted');
    return true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return false;
  }
}

// ============================================================================
// DELETE NOTIFICATION
// ============================================================================

/**
 * Delete a notification (only if already read)
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID (for RLS check)
 * @returns Success status
 */
export async function deleteNotification(notificationId: string, userId: string): Promise<boolean> {
  try {
    console.log('[NotificationService] Deleting notification:', notificationId);

    // @ts-ignore
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId)
      // @ts-ignore
      .eq('recipient_user_id', userId)
      // @ts-ignore
      .not('read_at', 'is', null); // RLS also enforces this

    if (error) {
      console.error('[NotificationService] Delete failed:', error);
      return false;
    }

    console.log('[NotificationService] ✅ Notification deleted');
    return true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return false;
  }
}

// ============================================================================
// GET UNREAD COUNT
// ============================================================================

/**
 * Get unread notification count for a user
 * 
 * @param userId - User ID
 * @returns Unread count
 */
export async function getUnreadCount(userId: string): Promise<number> {
  try {
    console.log('[NotificationService] Getting unread count for user:', userId);

    // Call stored function
    // @ts-ignore
    const { data, error } = await supabase
      .rpc('get_unread_notification_count', {
        p_user_id: userId,
      });

    if (error) {
      console.error('[NotificationService] Get unread count failed:', error);
      return 0;
    }

    console.log('[NotificationService] ✅ Unread count:', data);
    return data || 0;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return 0;
  }
}

// ============================================================================
// REAL-TIME SUBSCRIPTIONS
// ============================================================================

/**
 * Subscribe to new notifications for a user
 * 
 * @param userId - User ID
 * @param callback - Function to call when new notification arrives
 * @returns Unsubscribe function
 */
export function subscribeToNotifications(
  userId: string,
  callback: (notification: Notification) => void
): () => void {
  console.log('[NotificationService] Subscribing to notifications for user:', userId);

  // @ts-ignore
  const subscription = supabase
    // @ts-ignore
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `recipient_user_id=eq.${userId}`,
      },
      (payload: any) => {
        console.log('[NotificationService] 🔔 New notification received:', payload.new);
        callback(payload.new as Notification);
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    console.log('[NotificationService] Unsubscribing from notifications');
    subscription.unsubscribe();
  };
}

// ============================================================================
// USER PREFERENCES
// ============================================================================

/**
 * Load user notification preferences
 * 
 * @param userId - User ID
 * @returns Notification preferences or defaults
 */
export async function loadPreferences(userId: string): Promise<NotificationPreferences> {
  try {
    console.log('[NotificationService] Loading preferences for user:', userId);

    // @ts-ignore
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('[NotificationService] Load preferences failed:', error);
      return getDefaultPreferences(userId);
    }

    if (!data) {
      console.log('[NotificationService] No preferences found, returning defaults');
      return getDefaultPreferences(userId);
    }

    console.log('[NotificationService] ✅ Preferences loaded');
    return data as NotificationPreferences;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return getDefaultPreferences(userId);
  }
}

/**
 * Save user notification preferences
 * 
 * @param preferences - Notification preferences
 * @returns Success status
 */
export async function savePreferences(preferences: NotificationPreferences): Promise<boolean> {
  try {
    console.log('[NotificationService] Saving preferences for user:', preferences.user_id);

    // Upsert preferences
    // @ts-ignore
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({
        user_id: preferences.user_id,
        in_app_enabled: preferences.in_app_enabled,
        email_enabled: preferences.email_enabled,
        push_enabled: preferences.push_enabled,
        sms_enabled: preferences.sms_enabled,
        min_priority_in_app: preferences.min_priority_in_app,
        min_priority_email: preferences.min_priority_email,
        min_priority_push: preferences.min_priority_push,
        min_priority_sms: preferences.min_priority_sms,
        muted_types: preferences.muted_types,
        quiet_hours_start: preferences.quiet_hours_start,
        quiet_hours_end: preferences.quiet_hours_end,
        quiet_hours_timezone: preferences.quiet_hours_timezone,
        digest_enabled: preferences.digest_enabled,
        digest_frequency: preferences.digest_frequency,
        digest_time: preferences.digest_time,
        updated_at: new Date().toISOString(),
      } as any);

    if (error) {
      console.error('[NotificationService] Save preferences failed:', error);
      return false;
    }

    console.log('[NotificationService] ✅ Preferences saved');
    return true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return false;
  }
}

/**
 * Get default notification preferences
 */
function getDefaultPreferences(userId: string): NotificationPreferences {
  return {
    user_id: userId,
    in_app_enabled: true,
    email_enabled: true,
    push_enabled: false,
    sms_enabled: false,
    min_priority_in_app: 'LOW',
    min_priority_email: 'NORMAL',
    min_priority_push: 'HIGH',
    min_priority_sms: 'CRITICAL',
    muted_types: [],
    quiet_hours_timezone: 'UTC',
    digest_enabled: false,
    digest_frequency: 'DAILY',
    digest_time: '09:00:00',
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if notification should be sent based on preferences
 */
export async function shouldSendNotification(
  userId: string,
  channel: NotificationChannel,
  priority: NotificationPriority,
  type: string
): Promise<boolean> {
  try {
    // Call stored function
    // @ts-ignore
    const { data, error } = await supabase
      .rpc('should_send_notification', {
        p_user_id: userId,
        p_channel: channel,
        p_priority: priority,
        p_type: type,
      });

    if (error) {
      console.error('[NotificationService] should_send_notification failed:', error);
      return true; // Default to sending if check fails
    }

    return data === true;

  } catch (error: any) {
    console.error('[NotificationService] Exception:', error);
    return true;
  }
}

/**
 * Get priority color for UI
 */
export function getPriorityColor(priority: NotificationPriority): string {
  switch (priority) {
    case 'CRITICAL':
      return 'text-red-600';
    case 'URGENT':
      return 'text-orange-600';
    case 'HIGH':
      return 'text-yellow-600';
    case 'NORMAL':
      return 'text-blue-600';
    case 'LOW':
      return 'text-gray-600';
    default:
      return 'text-gray-600';
  }
}

/**
 * Get priority badge color
 */
export function getPriorityBadgeColor(priority: NotificationPriority): string {
  switch (priority) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-800';
    case 'URGENT':
      return 'bg-orange-100 text-orange-800';
    case 'HIGH':
      return 'bg-yellow-100 text-yellow-800';
    case 'NORMAL':
      return 'bg-blue-100 text-blue-800';
    case 'LOW':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * Format notification time (relative)
 */
export function formatNotificationTime(createdAt: string): string {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMs = now.getTime() - created.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Teraz';
  if (diffMins < 60) return `${diffMins} min temu`;
  if (diffHours < 24) return `${diffHours}h temu`;
  if (diffDays === 1) return 'Wczoraj';
  if (diffDays < 7) return `${diffDays} dni temu`;
  
  return created.toLocaleDateString('pl-PL', { 
    day: 'numeric', 
    month: 'short' 
  });
}
