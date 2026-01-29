import { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Minimize2, Maximize2, ChevronDown, Info } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';
import { useUser } from '../contexts/UserContext';
import { useOrders } from '../contexts/OrderContext';
import { useOrderCommunication } from '../contexts/OrderCommunicationContext';
import { useI18n } from '../contexts/I18nContext';
import { toast } from 'sonner';
import { Order, User } from '../App';

type ConversationItem = {
  orderId: string;
  orderTitle: string;
  unreadCount: number;
  lastMessageAt: string;
};

type ChatView = 'conversations' | 'chat';

export function FloatingChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentView, setCurrentView] = useState<ChatView>('conversations');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { currentUser, allUsers } = useUser();
  const { orders } = useOrders();
  const { getOrderMessages, sendMessage, updateReadState, getUnreadCount, hasUnreadMessages, activeChatOrderId, activeDirectChatUserId, closeChatWidget } = useChat();
  const { getActivities } = useOrderCommunication();
  const { language } = useI18n();

  // Listen to activeChatOrderId from context - open chat when requested
  useEffect(() => {
    console.log('🔔 FloatingChatWidget: activeChatOrderId changed:', activeChatOrderId);
    if (activeChatOrderId) {
      console.log('🔔 FloatingChatWidget: Opening chat for order:', activeChatOrderId);
      setSelectedOrderId(activeChatOrderId);
      setCurrentView('chat');
      setIsOpen(true);
      setIsMinimized(false);
      console.log('🔔 FloatingChatWidget: Chat opened, isOpen=true, isMinimized=false');
    }
  }, [activeChatOrderId]);

  // Get all conversations (orders) the user has access to
  const getConversations = (): ConversationItem[] => {
    if (!currentUser) return [];

    let accessibleOrders: Order[] = [];

    if (currentUser.type === 'admin') {
      // Admin sees all orders
      accessibleOrders = orders;
    } else if (currentUser.type === 'client') {
      // Client sees their own orders
      accessibleOrders = orders.filter(order => order.clientId === currentUser.id);
    } else if (currentUser.type === 'talent') {
      // Talent sees orders where they are assigned
      accessibleOrders = orders.filter(order =>
        order.tasks?.some(task =>
          task.assignments.some(assignment => assignment.talentId === currentUser.id)
        )
      );
    }

    return accessibleOrders
      .map(order => {
        const messages = getOrderMessages(order.id);
        const lastMessage = messages[messages.length - 1];
        
        return {
          orderId: order.id,
          orderTitle: `Order #${order.id} - ${order.packageName}`,
          unreadCount: getUnreadCount(order.id, currentUser.id),
          lastMessageAt: lastMessage?.createdAt || order.createdAt,
        };
      })
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  };

  const conversations = getConversations();
  const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  // Current order and messages - USE ONLY NEW CHAT SYSTEM (ChatContext)
  const selectedOrder = selectedOrderId ? orders.find(o => o.id === selectedOrderId) : null;
  
  // Get messages from ChatContext
  let chatMessages = selectedOrderId ? getOrderMessages(selectedOrderId) : [];
  
  // Filter messages for direct chat with specific user
  if (activeDirectChatUserId) {
    console.log('🔔 FloatingChatWidget: Filtering messages for direct chat with user:', activeDirectChatUserId);
    chatMessages = chatMessages.filter(msg => {
      // Show messages from the target user or from current user to target user
      return (
        (msg.senderUserId === activeDirectChatUserId) || 
        (msg.senderUserId === currentUser?.id)
      );
    });
    console.log('🔔 FloatingChatWidget: Filtered to', chatMessages.length, 'direct messages');
  }
  
  // Get activity events from OrderCommunicationContext
  const viewMode = currentUser?.type === 'client' ? 'client' 
    : currentUser?.type === 'talent' ? 'talent' 
    : 'admin';
  const activities = selectedOrderId ? getActivities(selectedOrderId, viewMode) : [];
  
  // Combine messages and activities into unified feed
  type FeedItem = 
    | { type: 'message'; data: typeof chatMessages[0]; timestamp: string }
    | { type: 'activity'; data: typeof activities[0]; timestamp: string };
  
  const feedItems: FeedItem[] = [
    ...chatMessages.map(msg => ({ 
      type: 'message' as const, 
      data: msg, 
      timestamp: msg.createdAt 
    })),
    ...activities.map(act => ({ 
      type: 'activity' as const, 
      data: act, 
      timestamp: act.createdAt 
    }))
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [feedItems]);

  // Mark as read when opening a conversation
  useEffect(() => {
    if (selectedOrderId && currentUser && currentView === 'chat') {
      updateReadState(selectedOrderId, currentUser.id);
    }
  }, [selectedOrderId, currentUser, currentView, updateReadState]);

  const handleOpenConversation = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentView('chat');
  };

  const handleBackToConversations = () => {
    setCurrentView('conversations');
    setSelectedOrderId(null);
    setMessageInput('');
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !currentUser || !selectedOrderId) return;

    const senderRole = currentUser.type === 'client' ? 'CLIENT' 
      : currentUser.type === 'talent' ? 'TALENT' 
      : 'ADMIN';

    // Get display name
    const displayName = currentUser.firstName && currentUser.lastName 
      ? `${currentUser.firstName} ${currentUser.lastName}`
      : currentUser.name;

    // Send ONLY to new chat system (ChatContext) with authorName
    sendMessage(selectedOrderId, currentUser.id, senderRole, messageInput.trim(), undefined, displayName);
    
    setMessageInput('');
    
    toast.success(
      language === 'pl' ? 'Wiadomość wysłana' : 'Message sent'
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getUserForMessage = (senderUserId?: string): User | null => {
    if (!senderUserId) return null;
    return allUsers.find(u => u.id === senderUserId) || null;
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return language === 'pl' ? 'teraz' : 'now';
    if (diffMins < 60) return `${diffMins}min`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays === 1) return language === 'pl' ? 'wczoraj' : 'yesterday';
    if (diffDays < 7) return `${diffDays}d`;
    
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getActivityMessage = (activity: typeof activities[0]): string => {
    const { type, meta } = activity;
    
    // Short messages for floating widget (more concise than full tab)
    switch (type) {
      case 'ORDER_CREATED':
        return language === 'pl' ? 'Zamówienie utworzone' : 'Order created';
      case 'AUTO_MATCH_STARTED':
        return language === 'pl' ? 'Szukanie talentów...' : 'Finding talents...';
      case 'AUTO_MATCH_SUCCESS':
        return language === 'pl' ? 'Talenty dopasowane ✓' : 'Talents matched ✓';
      case 'AUTO_MATCH_FAILED':
        return language === 'pl' ? 'Brak dostępnych talentów' : 'No talents available';
      case 'TALENT_ASSIGNED':
        return language === 'pl' 
          ? `Przypisano: ${meta?.talentName || 'talent'}` 
          : `Assigned: ${meta?.talentName || 'talent'}`;
      case 'TALENT_MANUALLY_ASSIGNED':
        if (meta?.totalTalentsAssigned) {
          return language === 'pl'
            ? `${meta.totalTalentsAssigned} talent${meta.totalTalentsAssigned !== 1 ? 'ów' : ''} przypisano`
            : `${meta.totalTalentsAssigned} talent${meta.totalTalentsAssigned !== 1 ? 's' : ''} assigned`;
        }
        return language === 'pl' ? 'Talent przypisany' : 'Talent assigned';
      case 'TALENT_REMOVED':
        return language === 'pl' 
          ? `Usunięto: ${meta?.talentName || 'talent'}`
          : `Removed: ${meta?.talentName || 'talent'}`;
      case 'TIMELINE_UPDATED':
        return language === 'pl' ? 'Termin zmieniony' : 'Timeline updated';
      case 'CLIENT_REQUESTED_STAFFING':
        return language === 'pl' ? 'Zgłoszono potrzebę ręcznego dobrania ekipy' : 'Manual staffing requested';
      case 'ADMIN_STARTED_MANUAL_STAFFING':
        return language === 'pl' ? 'Admin dobiera ekipę' : 'Admin selecting team';
      case 'TASK_STATUS_CHANGED':
        return language === 'pl' 
          ? `Task: ${meta?.oldStatus} → ${meta?.newStatus}`
          : `Task: ${meta?.oldStatus} → ${meta?.newStatus}`;
      case 'TASK_STARTED':
        return language === 'pl' ? `Task rozpoczęty: ${meta?.taskName}` : `Task started: ${meta?.taskName}`;
      case 'TASK_COMPLETED':
        return language === 'pl' ? `Task zakończony: ${meta?.taskName}` : `Task completed: ${meta?.taskName}`;
      case 'ORDER_STATUS_CHANGED':
        return language === 'pl' 
          ? `Status: ${meta?.oldStatus} → ${meta?.newStatus}`
          : `Status: ${meta?.oldStatus} → ${meta?.newStatus}`;
      case 'DELIVERY_DATE_CHANGED':
        return language === 'pl' ? 'Zmieniono termin dostawy' : 'Delivery date changed';
      case 'BUDGET_UPDATED':
        return language === 'pl' ? 'Zaktualizowano budżet' : 'Budget updated';
      case 'CLIENT_UPLOADED_BRIEF':
        return language === 'pl' ? 'Klient przesłał brief' : 'Client uploaded brief';
      case 'ADMIN_NOTE_ADDED':
        return language === 'pl' ? 'Admin dodał notatkę' : 'Admin added note';
      case 'CALENDAR_CONFLICT_DETECTED':
        return language === 'pl' ? '⚠️ Konflikt kalendarza' : '⚠️ Calendar conflict';
      case 'PAYMENT_RECEIVED':
        return language === 'pl' ? '💰 Płatność otrzymana' : '💰 Payment received';
      case 'CONTRACT_SIGNED':
        return language === 'pl' ? '✍️ Umowa podpisana' : '✍️ Contract signed';
      default:
        return language === 'pl' ? 'Zdarzenie systemowe' : 'System event';
    }
  };

  // Floating button (when closed)
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110"
      >
        <MessageSquare className="w-6 h-6" />
        {totalUnread > 0 && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
            {totalUnread > 9 ? '9+' : totalUnread}
          </div>
        )}
      </button>
    );
  }

  // Floating panel (when open)
  return (
    <div 
      className={`fixed bottom-6 right-6 z-50 bg-white rounded-lg shadow-2xl border border-gray-200 transition-all ${
        isMinimized ? 'w-80 h-14' : 'w-96 h-[600px]'
      }`}
    >
      {/* Header */}
      <div className="bg-red-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <span className="font-medium">
            {currentView === 'conversations' 
              ? (language === 'pl' ? 'Czaty' : 'Chats')
              : activeDirectChatUserId
                ? `Chat z ${allUsers.find(u => u.id === activeDirectChatUserId)?.name || 'PM'}`
                : selectedOrder?.packageName || 'Chat'}
          </span>
          {totalUnread > 0 && currentView === 'conversations' && (
            <div className="bg-white text-red-600 text-xs px-2 py-0.5 rounded-full">
              {totalUnread}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-red-700 rounded transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-red-700 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content (hidden when minimized) */}
      {!isMinimized && (
        <>
          {/* Conversations List */}
          {currentView === 'conversations' && (
            <div className="h-[calc(100%-56px)] overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-gray-600">
                    {language === 'pl' ? 'Brak aktywnych czatów' : 'No active chats'}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {language === 'pl' 
                      ? 'Czaty pojawią się gdy będziesz miał projekty'
                      : 'Chats will appear when you have projects'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {conversations.map(conv => {
                    const order = orders.find(o => o.id === conv.orderId);
                    const lastMessage = getOrderMessages(conv.orderId).slice(-1)[0];
                    
                    return (
                      <button
                        key={conv.orderId}
                        onClick={() => handleOpenConversation(conv.orderId)}
                        className="w-full p-4 hover:bg-gray-50 transition-colors text-left"
                      >
                        <div className="flex items-start justify-between mb-1">
                          <span className="text-sm text-gray-900 line-clamp-1">
                            {conv.orderTitle}
                          </span>
                          {conv.unreadCount > 0 && (
                            <div className="ml-2 flex-shrink-0 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                              {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                            </div>
                          )}
                        </div>
                        {lastMessage && (
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-gray-600 line-clamp-1 flex-1">
                              {lastMessage.content}
                            </p>
                            <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                              {formatTimestamp(lastMessage.createdAt)}
                            </span>
                          </div>
                        )}
                        {order && (
                          <p className="text-xs text-gray-400 mt-1">
                            {order.clientName}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Chat View */}
          {currentView === 'chat' && selectedOrder && (
            <div className="h-[calc(100%-56px)] flex flex-col">
              {/* Back button */}
              <div className="px-4 py-2 border-b border-gray-200 flex items-center gap-2">
                <button
                  onClick={handleBackToConversations}
                  className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
                >
                  <ChevronDown className="w-4 h-4 rotate-90" />
                  {language === 'pl' ? 'Powrót' : 'Back'}
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {feedItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <MessageSquare className="w-10 h-10 text-gray-300 mb-2" />
                    <p className="text-sm text-gray-500">
                      {language === 'pl' 
                        ? 'Brak wiadomości. Rozpocznij konwersację!'
                        : 'No messages. Start the conversation!'}
                    </p>
                  </div>
                ) : (
                  feedItems.map(item => {
                    if (item.type === 'message') {
                      // Handle both new ChatMessage and legacy OrderMessage formats
                      const messageSenderId = item.data.senderUserId || item.data.authorId;
                      const messageAuthorType = item.data.senderRole || item.data.authorType;
                      const messageContent = item.data.content;
                      const messageTimestamp = item.data.createdAt || item.data.timestamp;
                      const messageType = item.data.type;
                      
                      const user = getUserForMessage(messageSenderId);
                      const isSystem = messageType === 'SYSTEM';
                      const isOwnMessage = currentUser?.id === messageSenderId;
                      const displayName = user 
                        ? (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.name)
                        : (item.data.authorName || 'Unknown');

                      if (isSystem) {
                        return (
                          <div key={item.data.id} className="flex justify-center">
                            <div className="max-w-[80%] bg-gray-100 rounded-lg px-3 py-2">
                              <p className="text-xs text-gray-600 text-center">
                                {messageContent}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div 
                          key={item.data.id}
                          className={`flex gap-2 ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          {/* Avatar */}
                          {!isOwnMessage && (
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              messageAuthorType === 'CLIENT' ? 'bg-blue-100' :
                              messageAuthorType === 'ADMIN' ? 'bg-purple-100' :
                              'bg-green-100'
                            }`}>
                              <span className="text-xs">
                                {(displayName || '?').charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}

                          {/* Message bubble */}
                          <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-[70%]`}>
                            {!isOwnMessage && (
                              <span className="text-xs text-gray-600 mb-1">{displayName}</span>
                            )}
                            <div 
                              className={`rounded-lg px-3 py-2 ${
                                isOwnMessage 
                                  ? 'bg-red-600 text-white' 
                                  : 'bg-gray-100 text-gray-900'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {messageContent}
                              </p>
                            </div>
                            <span className="text-xs text-gray-400 mt-1">
                              {formatTimestamp(messageTimestamp)}
                            </span>
                          </div>
                        </div>
                      );
                    } else if (item.type === 'activity') {
                      return (
                        <div key={item.data.id} className="flex justify-center">
                          <div className="max-w-[80%] bg-gray-100 rounded-lg px-3 py-2">
                            <p className="text-xs text-gray-600 text-center">
                              {getActivityMessage(item.data)}
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-gray-200">
                <div className="flex gap-2">
                  <textarea
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={language === 'pl' ? 'Napisz wiadomość...' : 'Type a message...'}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none text-sm"
                    rows={2}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim()}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}