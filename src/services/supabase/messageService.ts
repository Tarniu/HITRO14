/**
 * MESSAGE SERVICE - Supabase Integration
 * 
 * Handles all order message operations (chat system)
 * - Save/load messages
 * - Mark messages as read
 * - Real-time subscriptions
 * - Attachment handling
 */

import { supabase } from '../../lib/supabase';
import { ChatMessage } from '../../types/chat';

// ============================================================================
// TYPES
// ============================================================================

export type SaveMessageResult = {
  success: boolean;
  message_id?: string;
  error?: string;
};

export type MessageWithMetadata = ChatMessage & {
  tenant_id?: string;
  updated_at?: string;
};

// ============================================================================
// SAVE MESSAGE
// ============================================================================

/**
 * Save a chat message to Supabase
 * 
 * @param message - ChatMessage object
 * @returns Result with message_id or error
 */
export async function saveMessage(message: ChatMessage): Promise<SaveMessageResult> {
  try {
    console.log('[MessageService] Saving message:', message.id);

    // Get tenant_id from current user
    // @ts-ignore
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', message.senderUserId || 'system')
      .single();

    if (userError && message.senderUserId) {
      console.error('[MessageService] Failed to get tenant_id:', userError);
      return { success: false, error: userError.message };
    }

    const tenant_id = userData?.tenant_id;

    // Prepare message data for Supabase
    const messageData = {
      id: message.id,
      tenant_id: tenant_id || null,
      order_id: message.orderId,
      sender_user_id: message.senderUserId || null,
      sender_role: message.senderRole,
      sender_name_snapshot: message.authorName,
      type: message.type,
      content: message.content,
      related_task_id: message.relatedTaskId || null,
      attachments: message.attachments || [],
      created_at: message.createdAt,
    };

    // Insert message
    // @ts-ignore
    const { data, error } = await supabase
      .from('order_messages')
      .insert(messageData as any)
      .select()
      .single();

    if (error) {
      console.error('[MessageService] Insert failed:', error);
      return { success: false, error: error.message };
    }

    console.log('[MessageService] ✅ Message saved:', data.id);
    return { success: true, message_id: data.id };

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return { success: false, error: error.message };
  }
}

// ============================================================================
// LOAD MESSAGES
// ============================================================================

/**
 * Load all messages for an order
 * 
 * @param orderId - Order ID
 * @returns Array of ChatMessage objects
 */
export async function loadMessages(orderId: string): Promise<ChatMessage[]> {
  try {
    console.log('[MessageService] Loading messages for order:', orderId);

    // @ts-ignore
    const { data, error } = await supabase
      .from('order_messages')
      .select('*')
      .eq('order_id', orderId)
      // @ts-ignore
      .is('deleted_at', null) // Exclude soft-deleted messages
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[MessageService] Load failed:', error);
      return [];
    }

    if (!data || data.length === 0) {
      console.log('[MessageService] No messages found');
      return [];
    }

    // Transform Supabase data to ChatMessage format
    const messages: ChatMessage[] = data.map((msg: any) => ({
      id: msg.id,
      orderId: msg.order_id,
      type: msg.type as "USER" | "SYSTEM",
      senderUserId: msg.sender_user_id,
      senderRole: msg.sender_role as "CLIENT" | "TALENT" | "ADMIN" | "SYSTEM",
      authorName: msg.sender_name_snapshot || 'Unknown',
      content: msg.content,
      createdAt: msg.created_at,
      attachments: msg.attachments || [],
      relatedTaskId: msg.related_task_id,
    }));

    console.log('[MessageService] ✅ Loaded', messages.length, 'messages');
    return messages;

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return [];
  }
}

// ============================================================================
// MARK MESSAGES AS READ
// ============================================================================

/**
 * Mark all messages in an order as read for a user
 * 
 * @param orderId - Order ID
 * @param userId - User ID
 * @returns Success status
 */
export async function markMessagesAsRead(orderId: string, userId: string): Promise<boolean> {
  try {
    console.log('[MessageService] Marking messages as read:', { orderId, userId });

    // Call stored function
    // @ts-ignore
    const { error } = await supabase
      .rpc('mark_messages_read', {
        p_order_id: orderId,
        p_user_id: userId,
      });

    if (error) {
      console.error('[MessageService] Mark read failed:', error);
      return false;
    }

    console.log('[MessageService] ✅ Messages marked as read');
    return true;

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return false;
  }
}

// ============================================================================
// GET UNREAD COUNT
// ============================================================================

/**
 * Get unread message count for a user on an order
 * 
 * @param orderId - Order ID
 * @param userId - User ID
 * @returns Unread count
 */
export async function getUnreadMessageCount(orderId: string, userId: string): Promise<number> {
  try {
    console.log('[MessageService] Getting unread count:', { orderId, userId });

    // Call stored function
    // @ts-ignore
    const { data, error } = await supabase
      .rpc('get_unread_message_count', {
        p_order_id: orderId,
        p_user_id: userId,
      });

    if (error) {
      console.error('[MessageService] Get unread count failed:', error);
      return 0;
    }

    console.log('[MessageService] ✅ Unread count:', data);
    return data || 0;

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return 0;
  }
}

// ============================================================================
// SOFT DELETE MESSAGE
// ============================================================================

/**
 * Soft delete a message (mark as deleted)
 * Only works within 15 minutes of sending (enforced by RLS)
 * 
 * @param messageId - Message ID
 * @param userId - User ID (for RLS check)
 * @returns Success status
 */
export async function deleteMessage(messageId: string, userId: string): Promise<SaveMessageResult> {
  try {
    console.log('[MessageService] Soft deleting message:', messageId);

    // @ts-ignore
    const { error } = await supabase
      .from('order_messages')
      .update({ deleted_at: new Date().toISOString() } as any)
      .eq('id', messageId)
      // @ts-ignore
      .eq('sender_user_id', userId); // RLS will also check this

    if (error) {
      console.error('[MessageService] Delete failed:', error);
      return { success: false, error: error.message };
    }

    console.log('[MessageService] ✅ Message deleted');
    return { success: true };

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return { success: false, error: error.message };
  }
}

// ============================================================================
// REAL-TIME SUBSCRIPTIONS
// ============================================================================

/**
 * Subscribe to new messages for an order
 * 
 * @param orderId - Order ID
 * @param callback - Function to call when new message arrives
 * @returns Unsubscribe function
 */
export function subscribeToMessages(
  orderId: string,
  callback: (message: ChatMessage) => void
): () => void {
  console.log('[MessageService] Subscribing to messages for order:', orderId);

  // @ts-ignore
  const subscription = supabase
    // @ts-ignore
    .channel(`order_messages:${orderId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'order_messages',
        filter: `order_id=eq.${orderId}`,
      },
      (payload: any) => {
        console.log('[MessageService] 📩 New message received:', payload.new);

        // Transform to ChatMessage
        const message: ChatMessage = {
          id: payload.new.id,
          orderId: payload.new.order_id,
          type: payload.new.type,
          senderUserId: payload.new.sender_user_id,
          senderRole: payload.new.sender_role,
          authorName: payload.new.sender_name_snapshot || 'Unknown',
          content: payload.new.content,
          createdAt: payload.new.created_at,
          attachments: payload.new.attachments || [],
          relatedTaskId: payload.new.related_task_id,
        };

        callback(message);
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    console.log('[MessageService] Unsubscribing from messages');
    subscription.unsubscribe();
  };
}

// ============================================================================
// LOAD READ STATE
// ============================================================================

/**
 * Load read state for a user on an order
 * 
 * @param orderId - Order ID
 * @param userId - User ID
 * @returns Last read timestamp or null
 */
export async function loadReadState(orderId: string, userId: string): Promise<string | null> {
  try {
    console.log('[MessageService] Loading read state:', { orderId, userId });

    // @ts-ignore
    const { data, error } = await supabase
      .from('message_read_states')
      .select('last_read_at')
      .eq('order_id', orderId)
      .eq('user_id', userId)
      // @ts-ignore
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('[MessageService] Load read state failed:', error);
      return null;
    }

    return data?.last_read_at || null;

  } catch (error: any) {
    console.error('[MessageService] Exception:', error);
    return null;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if message has attachments
 */
export function hasAttachments(message: ChatMessage): boolean {
  return !!(message.attachments && message.attachments.length > 0);
}

/**
 * Get attachment count
 */
export function getAttachmentCount(message: ChatMessage): number {
  return message.attachments?.length || 0;
}

/**
 * Validate message content
 */
export function validateMessage(content: string): { valid: boolean; error?: string } {
  if (!content || content.trim().length === 0) {
    return { valid: false, error: 'Message content cannot be empty' };
  }

  if (content.length > 5000) {
    return { valid: false, error: 'Message too long (max 5000 characters)' };
  }

  return { valid: true };
}
