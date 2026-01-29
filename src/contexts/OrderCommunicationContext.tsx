import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  OrderChatMessage, 
  OrderActivityEvent, 
  OrderCommunicationData,
  MessageAuthorType,
  MessageType,
  ActivityEventType,
  ActivityEventMeta,
  StaffingRequestStatus
} from '../types/orderCommunication';

type OrderCommunicationContextType = {
  // Get data for specific order
  getOrderCommunication: (orderId: string) => OrderCommunicationData;
  
  // Messages
  addMessage: (orderId: string, content: string, authorType: MessageAuthorType, authorId: string, authorName: string, type?: MessageType) => void;
  getMessages: (orderId: string) => OrderChatMessage[];
  
  // Activity events
  addActivity: (orderId: string, type: ActivityEventType, meta?: ActivityEventMeta, triggeredBy?: { userId?: string; userName: string; userType: 'CLIENT' | 'ADMIN' | 'TALENT' | 'SYSTEM' }, visibleTo?: ('CLIENT' | 'ADMIN' | 'TALENT')[]) => void;
  getActivities: (orderId: string, viewMode?: 'client' | 'admin' | 'talent') => OrderActivityEvent[];
  
  // Staffing requests
  requestStaffing: (orderId: string, clientId: string, clientName: string) => void;
  getStaffingRequestStatus: (orderId: string) => StaffingRequestStatus;
  markStaffingInProgress: (orderId: string) => void;
  markStaffingCompleted: (orderId: string) => void;
};

const OrderCommunicationContext = createContext<OrderCommunicationContextType | undefined>(undefined);

const STORAGE_KEY = 'hitro_order_communication';

export function OrderCommunicationProvider({ children }: { children: ReactNode }) {
  const [communicationData, setCommunicationData] = useState<Record<string, OrderCommunicationData>>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse order communication data:', e);
        return {};
      }
    }
    return {};
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(communicationData));
  }, [communicationData]);

  const getOrderCommunication = (orderId: string): OrderCommunicationData => {
    return communicationData[orderId] || {
      messages: [],
      activities: [],
      staffingRequestStatus: 'NOT_REQUESTED'
    };
  };

  const addMessage = (
    orderId: string, 
    content: string, 
    authorType: MessageAuthorType, 
    authorId: string, 
    authorName: string,
    type: MessageType = 'MESSAGE'
  ) => {
    const message: OrderChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      authorType,
      authorId: authorType === 'SYSTEM' ? undefined : authorId,
      authorName,
      createdAt: new Date().toISOString(),
      content,
      type,
      isRead: false
    };

    setCommunicationData(prev => {
      const orderData = prev[orderId] || {
        messages: [],
        activities: [],
        staffingRequestStatus: 'NOT_REQUESTED'
      };

      return {
        ...prev,
        [orderId]: {
          ...orderData,
          messages: [...orderData.messages, message]
        }
      };
    });
  };

  const getMessages = (orderId: string): OrderChatMessage[] => {
    return communicationData[orderId]?.messages || [];
  };

  const addActivity = (
    orderId: string,
    type: ActivityEventType,
    meta?: ActivityEventMeta,
    triggeredBy?: { userId?: string; userName: string; userType: 'CLIENT' | 'ADMIN' | 'TALENT' | 'SYSTEM' },
    visibleTo: ('CLIENT' | 'ADMIN' | 'TALENT')[] = ['CLIENT', 'ADMIN', 'TALENT']
  ) => {
    const activity: OrderActivityEvent = {
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      type,
      createdAt: new Date().toISOString(),
      meta,
      triggeredBy,
      visibleTo
    };

    setCommunicationData(prev => {
      const orderData = prev[orderId] || {
        messages: [],
        activities: [],
        staffingRequestStatus: 'NOT_REQUESTED'
      };

      return {
        ...prev,
        [orderId]: {
          ...orderData,
          activities: [...orderData.activities, activity]
        }
      };
    });
  };

  const getActivities = (orderId: string, viewMode?: 'client' | 'admin' | 'talent'): OrderActivityEvent[] => {
    const activities = communicationData[orderId]?.activities || [];

    // Merge with order.activityLog (audit entries) as a fallback so Activity tab shows system logs
    try {
      // Delay import to avoid circular deps at module load time
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { getOrder } = require('../services/unifiedProjectService');
      const order = getOrder(orderId);
      if (order && Array.isArray(order.activityLog) && order.activityLog.length > 0) {
        const mapped = order.activityLog.map(entry => {
          // Map generic audit action to a known ActivityEventType where possible
          let type: any = 'ADMIN_NOTE_ADDED';
          const action = (entry.action || '').toLowerCase();
          if (action.includes('order_created')) type = 'ORDER_CREATED';
          else if (action.includes('payment_received') || action.includes('payment')) type = 'PAYMENT_RECEIVED';
          else if (action.includes('task_completed')) type = 'TASK_COMPLETED';
          else if (action.includes('task_added')) type = 'TASK_STATUS_CHANGED';
          else if (action.includes('task_assigned')) type = 'TALENT_ASSIGNED';

          return {
            id: `legacy_${entry.id}`,
            orderId,
            type,
            createdAt: entry.timestamp,
            meta: {
              note: entry.description,
              userId: entry.userId,
              userName: entry.userName
            },
            triggeredBy: {
              userId: entry.userId,
              userName: entry.userName,
              userType: entry.userType === 'CLIENT' ? 'CLIENT' : entry.userType === 'TALENT' ? 'TALENT' : 'ADMIN'
            },
            visibleTo: ['ADMIN','CLIENT','TALENT']
          } as OrderActivityEvent;
        });

        // Join and de-dupe by id
        const all = [...activities, ...mapped];
        const uniq: Record<string, OrderActivityEvent> = {};
        all.forEach(a => { uniq[a.id] = a; });
        const merged = Object.values(uniq).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        if (!viewMode) return merged;

        const roleMap: Record<string, 'CLIENT' | 'ADMIN' | 'TALENT'> = {
          'client': 'CLIENT',
          'admin': 'ADMIN',
          'talent': 'TALENT'
        };
        const role = roleMap[viewMode];
        return merged.filter(activity => activity.visibleTo.includes(role));
      }
    } catch (e) {
      // If anything fails, fall back to communication data only
      console.warn('getActivities: failed to merge legacy activityLog', e);
    }

    if (!viewMode) {
      return activities; // Return all if no viewMode specified
    }

    // Filter based on visibility
    const roleMap: Record<string, 'CLIENT' | 'ADMIN' | 'TALENT'> = {
      'client': 'CLIENT',
      'admin': 'ADMIN',
      'talent': 'TALENT'
    };
    
    const role = roleMap[viewMode];
    return activities.filter(activity => activity.visibleTo.includes(role));
  };

  const requestStaffing = (orderId: string, clientId: string, clientName: string) => {
    // Add activity event
    addActivity(
      orderId,
      'CLIENT_REQUESTED_STAFFING',
      { userId: clientId, userName: clientName },
      { userId: clientId, userName: clientName, userType: 'CLIENT' },
      ['CLIENT', 'ADMIN'] // Only visible to client and admin
    );

    // Add system message to chat
    addMessage(
      orderId,
      `${clientName} poprosił o ręczne dobranie talentów do projektu.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    // Update staffing request status
    setCommunicationData(prev => {
      const orderData = prev[orderId] || {
        messages: [],
        activities: [],
        staffingRequestStatus: 'NOT_REQUESTED'
      };

      return {
        ...prev,
        [orderId]: {
          ...orderData,
          staffingRequestStatus: 'REQUESTED',
          staffingRequestedAt: new Date().toISOString()
        }
      };
    });
  };

  const getStaffingRequestStatus = (orderId: string): StaffingRequestStatus => {
    return communicationData[orderId]?.staffingRequestStatus || 'NOT_REQUESTED';
  };

  const markStaffingInProgress = (orderId: string) => {
    setCommunicationData(prev => {
      const orderData = prev[orderId] || {
        messages: [],
        activities: [],
        staffingRequestStatus: 'NOT_REQUESTED'
      };

      return {
        ...prev,
        [orderId]: {
          ...orderData,
          staffingRequestStatus: 'IN_PROGRESS'
        }
      };
    });

    // Add activity
    addActivity(
      orderId,
      'ADMIN_STARTED_MANUAL_STAFFING',
      {},
      { userName: 'Admin', userType: 'ADMIN' },
      ['CLIENT', 'ADMIN']
    );
  };

  const markStaffingCompleted = (orderId: string) => {
    setCommunicationData(prev => {
      const orderData = prev[orderId] || {
        messages: [],
        activities: [],
        staffingRequestStatus: 'NOT_REQUESTED'
      };

      return {
        ...prev,
        [orderId]: {
          ...orderData,
          staffingRequestStatus: 'COMPLETED'
        }
      };
    });
  };

  return (
    <OrderCommunicationContext.Provider
      value={{
        getOrderCommunication,
        addMessage,
        getMessages,
        addActivity,
        getActivities,
        requestStaffing,
        getStaffingRequestStatus,
        markStaffingInProgress,
        markStaffingCompleted
      }}
    >
      {children}
    </OrderCommunicationContext.Provider>
  );
}

export function useOrderCommunication() {
  const context = useContext(OrderCommunicationContext);
  if (!context) {
    throw new Error('useOrderCommunication must be used within OrderCommunicationProvider');
  }
  return context;
}
