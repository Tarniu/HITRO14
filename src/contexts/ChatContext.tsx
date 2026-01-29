import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { ChatMessage, ChatReadState, ChatAttachment, ChatMessageType } from '../types/chat';
import { 
  saveMessage as saveMessageToSupabase, 
  loadMessages as loadMessagesFromSupabase,
  markMessagesAsRead as markMessagesAsReadInSupabase,
  subscribeToMessages
} from '../services/supabase/messageService';

type ChatContextValue = {
  messages: ChatMessage[];
  readStates: ChatReadState[];
  getOrderMessages: (orderId: string) => ChatMessage[];
  sendMessage: (orderId: string, senderUserId: string, senderRole: "CLIENT" | "TALENT" | "ADMIN", content: string, attachments?: ChatAttachment[], authorName?: string) => ChatMessage;
  sendSystemMessage: (orderId: string, content: string, relatedTaskId?: string) => ChatMessage;
  updateReadState: (orderId: string, userId: string) => void;
  getUnreadCount: (orderId: string, userId: string) => number;
  hasUnreadMessages: (orderId: string, userId: string) => boolean;
  openChatForOrder: (orderId: string) => void;
  openDirectChatWithUser: (orderId: string, userId: string) => void;
  activeChatOrderId: string | null;
  activeDirectChatUserId: string | null;
  closeChatWidget: () => void;
};

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

type ChatProviderProps = {
  children: ReactNode;
};

export function ChatProvider({ children }: ChatProviderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [readStates, setReadStates] = useState<ChatReadState[]>([]);
  const [activeChatOrderId, setActiveChatOrderId] = useState<string | null>(null);
  const [activeDirectChatUserId, setActiveDirectChatUserId] = useState<string | null>(null);

  // Get all messages for a specific order, sorted chronologically
  const getOrderMessages = useCallback((orderId: string): ChatMessage[] => {
    return messages
      .filter(msg => msg.orderId === orderId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [messages]);

  // Send a user message
  const sendMessage = useCallback((
    orderId: string,
    senderUserId: string,
    senderRole: "CLIENT" | "TALENT" | "ADMIN",
    content: string,
    attachments?: ChatAttachment[],
    authorName?: string // NEW: Optional author name
  ): ChatMessage => {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      type: "USER",
      senderUserId,
      senderRole,
      authorName: authorName || 'Unknown', // Use provided name or fallback
      content,
      createdAt: new Date().toISOString(),
      attachments: attachments || [],
    };

    setMessages(prev => [...prev, newMessage]);
    
    // Save to Supabase in background
    saveMessageToSupabase(newMessage).then(result => {
      if (result.success) {
        console.log('✅ ChatContext: Message saved to Supabase');
      } else {
        console.error('❌ ChatContext: Failed to save message:', result.error);
      }
    });
    
    return newMessage;
  }, []);

  // Send a system message
  const sendSystemMessage = useCallback((
    orderId: string,
    content: string,
    relatedTaskId?: string
  ): ChatMessage => {
    const newMessage: ChatMessage = {
      id: `msg_sys_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      type: "SYSTEM",
      senderRole: "SYSTEM",
      authorName: "System", // System messages always have "System" as author
      content,
      createdAt: new Date().toISOString(),
      relatedTaskId,
    };

    setMessages(prev => [...prev, newMessage]);
    
    // Save to Supabase in background
    saveMessageToSupabase(newMessage).then(result => {
      if (result.success) {
        console.log('✅ ChatContext: System message saved to Supabase');
      }
    });
    
    return newMessage;
  }, []);

  // Update read state for a user on an order
  const updateReadState = useCallback((orderId: string, userId: string) => {
    setReadStates(prev => {
      const existingIndex = prev.findIndex(
        rs => rs.orderId === orderId && rs.userId === userId
      );

      const newReadState: ChatReadState = {
        orderId,
        userId,
        lastReadAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newReadState;
        return updated;
      } else {
        return [...prev, newReadState];
      }
    });
    
    // Sync to Supabase
    markMessagesAsReadInSupabase(orderId, userId).then(success => {
      if (success) {
        console.log('✅ ChatContext: Read state synced to Supabase');
      }
    });
  }, []);

  // Get unread count for a user on an order
  const getUnreadCount = useCallback((orderId: string, userId: string): number => {
    const readState = readStates.find(
      rs => rs.orderId === orderId && rs.userId === userId
    );

    if (!readState) {
      // User has never read this chat - all messages are unread
      return messages.filter(msg => msg.orderId === orderId).length;
    }

    // Count messages created after last read time
    const lastReadTime = new Date(readState.lastReadAt).getTime();
    return messages.filter(
      msg => msg.orderId === orderId && new Date(msg.createdAt).getTime() > lastReadTime
    ).length;
  }, [messages, readStates]);

  // Check if there are unread messages
  const hasUnreadMessages = useCallback((orderId: string, userId: string): boolean => {
    return getUnreadCount(orderId, userId) > 0;
  }, [getUnreadCount]);

  // Open chat for a specific order
  const openChatForOrder = useCallback((orderId: string) => {
    console.log('🔔 ChatContext: openChatForOrder called with orderId:', orderId);
    setActiveChatOrderId(orderId);
    setActiveDirectChatUserId(null); // Clear direct chat
    console.log('🔔 ChatContext: activeChatOrderId set to:', orderId);
  }, []);

  // Open direct chat with a specific user in context of an order
  const openDirectChatWithUser = useCallback((orderId: string, userId: string) => {
    console.log('🔔 ChatContext: openDirectChatWithUser called', { orderId, userId });
    setActiveChatOrderId(orderId);
    setActiveDirectChatUserId(userId);
    console.log('🔔 ChatContext: Direct chat opened for user:', userId);
  }, []);

  // Close chat widget
  const closeChatWidget = useCallback(() => {
    setActiveChatOrderId(null);
    setActiveDirectChatUserId(null);
  }, []);

  // Load messages from Supabase when opening a chat
  useEffect(() => {
    if (!activeChatOrderId) return;

    console.log('[ChatContext] Loading messages for order:', activeChatOrderId);
    
    loadMessagesFromSupabase(activeChatOrderId).then(loadedMessages => {
      if (loadedMessages.length > 0) {
        setMessages(prev => {
          // Merge with existing messages, avoid duplicates
          const existingIds = new Set(prev.map(m => m.id));
          const newMessages = loadedMessages.filter(m => !existingIds.has(m.id));
          return [...prev, ...newMessages];
        });
        console.log('✅ ChatContext: Loaded', loadedMessages.length, 'messages from Supabase');
      }
    });

    // Subscribe to real-time updates
    const unsubscribe = subscribeToMessages(activeChatOrderId, (newMessage) => {
      setMessages(prev => {
        // Check if message already exists (avoid duplicates from optimistic updates)
        if (prev.some(m => m.id === newMessage.id)) {
          return prev;
        }
        return [...prev, newMessage];
      });
    });

    return () => {
      unsubscribe();
    };
  }, [activeChatOrderId]);

  return (
    <ChatContext.Provider
      value={{
        messages,
        readStates,
        getOrderMessages,
        sendMessage,
        sendSystemMessage,
        updateReadState,
        getUnreadCount,
        hasUnreadMessages,
        openChatForOrder,
        openDirectChatWithUser,
        activeChatOrderId,
        activeDirectChatUserId,
        closeChatWidget,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}