import { useState, useEffect, useRef } from 'react';
import { Order, User } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  MessageSquare, 
  Send, 
  CheckCircle, 
  Clock, 
  Users, 
  AlertTriangle,
  Activity,
  Info,
  UserPlus,
  Calendar,
  DollarSign,
  FileText,
  AlertCircle,
  XCircle,
  CheckCheck,
  PlayCircle
} from 'lucide-react';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { useChat } from '../../contexts/ChatContext';
import { OrderActivityEvent, ActivityEventType } from '../../types/orderCommunication';
import { formatDateForDisplay } from '../../utils/dateUtils';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

type ChatActivityTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  currentUser?: User; // Add current user for chat
};

export function ChatActivityTab({ order, viewMode, currentUser }: ChatActivityTabProps) {
  const [activeView, setActiveView] = useState<'chat' | 'activity'>('chat');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { language } = useI18n();
  
  const {
    getMessages,
    addMessage,
    getActivities,
    requestStaffing,
    getStaffingRequestStatus
  } = useOrderCommunication();

  // Get messages from both systems and merge
  const { getOrderMessages, sendMessage, updateReadState } = useChat();
  const chatMessages = getOrderMessages(order.id);
  const legacyMessages = getMessages(order.id);
  
  // Merge messages from both systems and sort by timestamp
  const allMessages = [...chatMessages, ...legacyMessages].sort((a, b) => {
    const timeA = new Date(a.createdAt || a.timestamp).getTime();
    const timeB = new Date(b.createdAt || b.timestamp).getTime();
    return timeA - timeB;
  });
  
  const activities = getActivities(order.id, viewMode);
  const staffingStatus = getStaffingRequestStatus(order.id);

  // Mark as read when opening
  useEffect(() => {
    if (currentUser && activeView === 'chat') {
      updateReadState(order.id, currentUser.id);
    }
  }, [order.id, currentUser, activeView, updateReadState]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser) return;

    const senderRole = viewMode === 'client' ? 'CLIENT' : viewMode === 'admin' ? 'ADMIN' : 'TALENT';
    
    // Get display name
    const displayName = currentUser.firstName && currentUser.lastName 
      ? `${currentUser.firstName} ${currentUser.lastName}`
      : currentUser.name;
    
    // Send ONLY to new chat system (ChatContext) with authorName
    sendMessage(order.id, currentUser.id, senderRole, newMessage.trim(), undefined, displayName);
    
    setNewMessage('');
    
    toast.success(
      language === 'pl' ? 'Wiadomość wysłana' : 'Message sent',
      { duration: 2000 }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleRequestStaffing = () => {
    if (!currentUser) return;
    requestStaffing(order.id, currentUser.id, currentUser.name);
  };

  // Check if order needs staffing
  const needsStaffing = 
    order.status === 'needs_admin_review' || 
    order.status === 'failed' ||
    (order.autoMatchingErrors && order.autoMatchingErrors.length > 0);

  const canRequestStaffing = 
    viewMode === 'client' && 
    needsStaffing && 
    staffingStatus === 'NOT_REQUESTED';

  // Activity event icons and colors
  const getActivityIcon = (type: ActivityEventType) => {
    const iconMap: Record<ActivityEventType, any> = {
      ORDER_CREATED: CheckCircle,
      AUTO_MATCH_STARTED: Clock,
      AUTO_MATCH_SUCCESS: CheckCheck,
      AUTO_MATCH_FAILED: XCircle,
      TALENT_ASSIGNED: UserPlus,
      TALENT_MANUALLY_ASSIGNED: Users,
      TALENT_REMOVED: Users,
      TIMELINE_UPDATED: Calendar,
      CLIENT_REQUESTED_STAFFING: AlertCircle,
      ADMIN_STARTED_MANUAL_STAFFING: Users,
      TASK_STATUS_CHANGED: CheckCircle,
      TASK_STARTED: PlayCircle,
      TASK_COMPLETED: CheckCheck,
      ORDER_STATUS_CHANGED: Activity,
      DELIVERY_DATE_CHANGED: Calendar,
      BUDGET_UPDATED: DollarSign,
      CLIENT_UPLOADED_BRIEF: FileText,
      ADMIN_NOTE_ADDED: FileText,
      CALENDAR_CONFLICT_DETECTED: AlertTriangle,
      PAYMENT_RECEIVED: DollarSign,
      CONTRACT_SIGNED: FileText
    };
    return iconMap[type] || Info;
  };

  const getActivityColor = (type: ActivityEventType): string => {
    if (type.includes('FAILED') || type.includes('CONFLICT')) return 'text-red-600';
    if (type.includes('SUCCESS') || type.includes('COMPLETED')) return 'text-green-600';
    if (type.includes('REQUESTED') || type.includes('ALERT')) return 'text-orange-600';
    if (type.includes('ASSIGNED') || type.includes('UPDATED')) return 'text-blue-600';
    return 'text-gray-600';
  };

  const getActivityMessage = (activity: OrderActivityEvent): string => {
    const { type, meta } = activity;
    
    switch (type) {
      case 'ORDER_CREATED':
        return 'Zamówienie zostało utworzone';
      case 'AUTO_MATCH_STARTED':
        return 'Rozpoczęto automatyczne dopasowanie talentów...';
      case 'AUTO_MATCH_SUCCESS':
        return 'Automatyczne dopasowanie zakończone sukcesem';
      case 'AUTO_MATCH_FAILED':
        return meta?.clientMessage || 'Nie udało się automatycznie dobrać ekipy';
      case 'TALENT_ASSIGNED':
        return `Przypisano: ${meta?.talentName} (${meta?.roleName})`;
      case 'TALENT_MANUALLY_ASSIGNED':
        if (meta?.totalTalentsAssigned && meta?.taskCount) {
          return `Admin ręcznie przypisał ${meta.totalTalentsAssigned} talent${meta.totalTalentsAssigned !== 1 ? 'ów' : 'a'} do ${meta.taskCount} task${meta.taskCount !== 1 ? 'ów' : 'u'}`;
        }
        return `Ręcznie przypisano: ${meta?.talentName || 'talent'} (${meta?.roleName || 'rola'})`;
      case 'TALENT_REMOVED':
        return `Usunięto: ${meta?.talentName} (${meta?.roleName})`;
      case 'TIMELINE_UPDATED':
        return `Zmieniono termin: ${meta?.oldDate ? formatDateForDisplay(meta.oldDate, 'short') : '?'} → ${meta?.newDate ? formatDateForDisplay(meta.newDate, 'short') : '?'}`;
      case 'CLIENT_REQUESTED_STAFFING':
        return `${meta?.userName} poprosił o ręczne dobranie ekipy`;
      case 'ADMIN_STARTED_MANUAL_STAFFING':
        return 'Admin rozpoczął ręczne przypisywanie talentów';
      case 'TASK_STATUS_CHANGED':
        return `Task "${meta?.taskName}": ${meta?.oldStatus} → ${meta?.newStatus}`;
      case 'TASK_STARTED':
        return `Task "${meta?.taskName}" rozpoczęty`;
      case 'TASK_COMPLETED':
        return `Task "${meta?.taskName}" zakończony`;
      case 'ORDER_STATUS_CHANGED':
        return `Status zamówienia: ${meta?.oldStatus} → ${meta?.newStatus}`;
      case 'DELIVERY_DATE_CHANGED':
        return 'Zmieniono termin dostarczenia';
      case 'BUDGET_UPDATED':
        return 'Zaktualizowano budżet projektu';
      case 'CLIENT_UPLOADED_BRIEF':
        return 'Klient przesłał brief projektu';
      case 'ADMIN_NOTE_ADDED':
        return 'Admin dodał notatkę';
      case 'CALENDAR_CONFLICT_DETECTED':
        return 'Wykryto konflikt kalendarza';
      case 'PAYMENT_RECEIVED':
        return 'Otrzymano płatność';
      case 'CONTRACT_SIGNED':
        return 'Podpisano umowę';
      default:
        return 'Zdarzenie systemowe';
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'teraz';
    if (diffMins < 60) return `${diffMins} min temu`;
    if (diffHours < 24) return `${diffHours}h temu`;
    if (diffDays < 7) return `${diffDays} dni temu`;
    
    return date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl text-gray-900">Chat & Activity</h3>
        <p className="text-gray-600">Komunikacja i historia zmian w projekcie</p>
      </div>

      {/* Staffing Request Banner (only for Client) */}
      {canRequestStaffing && (
        <Card className="p-5 bg-orange-50 border-2 border-orange-200">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-orange-900 mb-1">Brak przypisanych talentów</h4>
              <p className="text-sm text-orange-800 mb-3">
                Na ten moment nie udało nam się automatycznie dobrać ekipy do Twojego projektu. 
                Możesz poprosić producenta o ręczne dopasowanie talentów.
              </p>
              <Button
                onClick={handleRequestStaffing}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Users className="w-4 h-4 mr-2" />
                Poproś o ręczne dobranie ekipy
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Staffing Requested Status (for Client) */}
      {viewMode === 'client' && staffingStatus !== 'NOT_REQUESTED' && (
        <Card className="p-4 bg-blue-50 border border-blue-200">
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <p className="text-sm text-blue-900">
                {staffingStatus === 'REQUESTED' && 'Twoje zgłoszenie zostało przyjęte. Producent wkrótce przystąpi do doboru ekipy.'}
                {staffingStatus === 'IN_PROGRESS' && 'Producent obecnie pracuje nad doborem ekipy do Twojego projektu.'}
                {staffingStatus === 'COMPLETED' && 'Ekipa została dobrana! Sprawdź zakładkę "Team" aby zobaczyć przypisanych talentów.'}
              </p>
            </div>
            <Badge className={
              staffingStatus === 'REQUESTED' ? 'bg-orange-100 text-orange-800' :
              staffingStatus === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
              'bg-green-100 text-green-800'
            }>
              {staffingStatus === 'REQUESTED' && 'Zgłoszono'}
              {staffingStatus === 'IN_PROGRESS' && 'W trakcie'}
              {staffingStatus === 'COMPLETED' && 'Ukończono'}
            </Badge>
          </div>
        </Card>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveView('chat')}
          className={`px-6 py-3 border-b-2 transition-colors ${
            activeView === 'chat'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
            {allMessages.length > 0 && (
              <Badge className="bg-gray-200 text-gray-700">{allMessages.length}</Badge>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveView('activity')}
          className={`px-6 py-3 border-b-2 transition-colors ${
            activeView === 'activity'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            <span>Activity</span>
            {activities.length > 0 && (
              <Badge className="bg-gray-200 text-gray-700">{activities.length}</Badge>
            )}
          </div>
        </button>
      </div>

      {/* Chat View */}
      {activeView === 'chat' && (
        <div className="space-y-4">
          {/* Messages Feed */}
          <Card className="p-6 h-[500px] overflow-y-auto">
            {allMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Brak wiadomości</p>
                  <p className="text-sm text-gray-400">Rozpocznij konwersację poniżej</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {allMessages.map((message) => {
                  // Handle both new ChatMessage and legacy OrderMessage formats
                  const messageSenderId = message.senderUserId || message.authorId;
                  const messageAuthorType = message.senderRole || message.authorType;
                  const messageContent = message.content;
                  const messageTimestamp = message.createdAt || message.timestamp;
                  const messageType = message.type;
                  const messageAuthorName = message.authorName;
                  
                  const isSystem = messageAuthorType === 'SYSTEM';
                  const isCurrentUser = currentUser && messageSenderId === currentUser.id;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isCurrentUser && !isSystem ? 'flex-row-reverse' : ''}`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isSystem ? 'bg-gray-200' :
                        messageAuthorType === 'CLIENT' ? 'bg-blue-100' :
                        messageAuthorType === 'ADMIN' ? 'bg-purple-100' :
                        'bg-green-100'
                      }`}>
                        {isSystem ? (
                          <Info className="w-4 h-4 text-gray-600" />
                        ) : (
                          <span className="text-xs">
                            {(messageAuthorName || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      {/* Message Content */}
                      <div className={`flex-1 max-w-[70%] ${isCurrentUser && !isSystem ? 'items-end' : ''}`}>
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className={`text-sm ${isSystem ? 'text-gray-600' : ''}`}>
                            {messageAuthorName || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-400">
                            {formatTimestamp(messageTimestamp)}
                          </span>
                        </div>
                        <div className={`p-3 rounded-lg ${
                          isSystem ? 'bg-gray-100 border border-gray-200' :
                          messageType === 'ALERT' ? 'bg-orange-50 border border-orange-200' :
                          isCurrentUser ? 'bg-red-600 text-white' :
                          'bg-gray-100'
                        }`}>
                          <p className={`text-sm ${isSystem ? 'text-gray-700' : isCurrentUser ? 'text-white' : 'text-gray-800'}`}>
                            {messageContent}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </Card>

          {/* Message Input */}
          <Card className="p-4">
            <div className="flex gap-3">
              <textarea
                placeholder="Wpisz wiadomość..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <Button 
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300"
              >
                <Send className="w-4 h-4 mr-2" />
                Wyślij
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Wiadomości są widoczne dla wszystkich uczestników projektu
              {viewMode === 'client' && ' (klient, admin i przypisani talenci)'}
            </p>
          </Card>
        </div>
      )}

      {/* Activity View */}
      {activeView === 'activity' && (
        <Card className="p-6">
          {activities.length === 0 ? (
            <div className="py-12 text-center">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Brak zdarzeń</p>
              <p className="text-sm text-gray-400">Historia aktywności pojawi się tutaj</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity, index) => {
                const Icon = getActivityIcon(activity.type);
                const iconColor = getActivityColor(activity.type);
                const isLast = index === activities.length - 1;
                
                return (
                  <div key={activity.id} className="flex gap-4">
                    {/* Icon & Line */}
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full bg-white border-2 flex items-center justify-center ${iconColor.replace('text-', 'border-')}`}>
                        <Icon className={`w-5 h-5 ${iconColor}`} />
                      </div>
                      {!isLast && (
                        <div className="w-0.5 h-full min-h-[40px] bg-gray-200 my-1" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-6">
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-gray-900">{getActivityMessage(activity)}</p>
                        <span className="text-xs text-gray-400 ml-4 whitespace-nowrap">
                          {formatTimestamp(activity.createdAt)}
                        </span>
                      </div>
                      {activity.triggeredBy && (
                        <p className="text-xs text-gray-500">
                          przez {activity.triggeredBy.userName}
                        </p>
                      )}
                      {activity.meta?.note && (
                        <p className="text-sm text-gray-600 mt-1 italic">
                          &quot;{activity.meta.note}&quot;
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}