/**
 * WebSocket Hook for SOP Brain Real-time Updates
 * Provides real-time event subscriptions
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3002';
const WS_NAMESPACE = '/sop-brain';

// Event types matching backend
export enum RealtimeEventType {
  RUN_STARTED = 'run:started',
  RUN_COMPLETED = 'run:completed',
  STEP_STARTED = 'step:started',
  STEP_COMPLETED = 'step:completed',
  STEP_BLOCKED = 'step:blocked',
  BLOCKER_RESOLVED = 'blocker:resolved',
  SUGGESTION_CREATED = 'ai:suggestion:created',
  SUGGESTION_APPROVED = 'ai:suggestion:approved',
  SUGGESTION_REJECTED = 'ai:suggestion:rejected',
  VOICE_NOTE_ADDED = 'capture:voice:added',
  PHOTO_ADDED = 'capture:photo:added',
  VIDEO_ADDED = 'capture:video:added',
  APPROVAL_REQUESTED = 'approval:requested',
  APPROVAL_GRANTED = 'approval:granted',
  APPROVAL_REJECTED = 'approval:rejected',
  SYSTEM_ALERT = 'system:alert',
  METRICS_UPDATE = 'metrics:update',
}

export interface RealtimePayload<T = any> {
  type: RealtimeEventType;
  data: T;
  projectId?: string;
  runId?: string;
  userId?: string;
  timestamp: Date;
}

type EventHandler<T = any> = (payload: RealtimePayload<T>) => void;

interface UseSOPBrainSocketOptions {
  autoConnect?: boolean;
  userId?: string;
  projectIds?: string[];
  runIds?: string[];
}

interface SocketState {
  isConnected: boolean;
  clientId: string | null;
  subscribedRooms: string[];
  lastError: Error | null;
}

/**
 * Main hook for SOP Brain WebSocket connection
 */
export function useSOPBrainSocket(options: UseSOPBrainSocketOptions = {}) {
  const { autoConnect = true, userId, projectIds = [], runIds = [] } = options;
  
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef<Map<string, Set<EventHandler>>>(new Map());
  
  const [state, setState] = useState<SocketState>({
    isConnected: false,
    clientId: null,
    subscribedRooms: [],
    lastError: null,
  });

  // Initialize socket connection
  useEffect(() => {
    if (!autoConnect) return;

    const socket = io(`${WS_URL}${WS_NAMESPACE}`, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 SOP Brain WebSocket connected');
      setState(prev => ({ 
        ...prev, 
        isConnected: true, 
        clientId: socket.id || null,
        lastError: null,
      }));

      // Auto-subscribe to user room
      if (userId) {
        socket.emit('subscribe:user', { userId });
      }

      // Auto-subscribe to project rooms
      projectIds.forEach(projectId => {
        socket.emit('subscribe:project', { projectId });
      });

      // Auto-subscribe to run rooms
      runIds.forEach(runId => {
        socket.emit('subscribe:run', { runId });
      });
    });

    socket.on('disconnect', () => {
      console.log('🔌 SOP Brain WebSocket disconnected');
      setState(prev => ({ 
        ...prev, 
        isConnected: false,
        subscribedRooms: [],
      }));
    });

    socket.on('connect_error', (error) => {
      console.error('🔌 SOP Brain WebSocket error:', error);
      setState(prev => ({ ...prev, lastError: error }));
    });

    socket.on('subscribed', (data: { room?: string }) => {
      if (data.room) {
        setState(prev => ({
          ...prev,
          subscribedRooms: [...new Set([...prev.subscribedRooms, data.room!])],
        }));
      }
    });

    // Set up event forwarding to registered handlers
    Object.values(RealtimeEventType).forEach(eventType => {
      socket.on(eventType, (payload: RealtimePayload) => {
        const handlers = handlersRef.current.get(eventType);
        if (handlers) {
          handlers.forEach(handler => handler(payload));
        }
        
        // Also call wildcard handlers
        const wildcardHandlers = handlersRef.current.get('*');
        if (wildcardHandlers) {
          wildcardHandlers.forEach(handler => handler(payload));
        }
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [autoConnect, userId, projectIds.join(','), runIds.join(',')]);

  // Subscribe to specific event
  const on = useCallback(<T = any>(
    event: RealtimeEventType | '*',
    handler: EventHandler<T>
  ) => {
    if (!handlersRef.current.has(event)) {
      handlersRef.current.set(event, new Set());
    }
    handlersRef.current.get(event)!.add(handler as EventHandler);

    // Return unsubscribe function
    return () => {
      handlersRef.current.get(event)?.delete(handler as EventHandler);
    };
  }, []);

  // Unsubscribe from event
  const off = useCallback((
    event: RealtimeEventType | '*',
    handler?: EventHandler
  ) => {
    if (handler) {
      handlersRef.current.get(event)?.delete(handler);
    } else {
      handlersRef.current.delete(event);
    }
  }, []);

  // Subscribe to project updates
  const subscribeToProject = useCallback((projectId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe:project', { projectId });
    }
  }, []);

  // Subscribe to run updates
  const subscribeToRun = useCallback((runId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe:run', { runId });
    }
  }, []);

  // Subscribe to user updates
  const subscribeToUser = useCallback((userId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe:user', { userId });
    }
  }, []);

  // Disconnect
  const disconnect = useCallback(() => {
    socketRef.current?.disconnect();
  }, []);

  // Reconnect
  const reconnect = useCallback(() => {
    socketRef.current?.connect();
  }, []);

  return {
    ...state,
    on,
    off,
    subscribeToProject,
    subscribeToRun,
    subscribeToUser,
    disconnect,
    reconnect,
    socket: socketRef.current,
  };
}

/**
 * Hook to subscribe to specific run updates
 */
export function useRunUpdates(runId: string, handlers?: {
  onStepStarted?: (data: any) => void;
  onStepCompleted?: (data: any) => void;
  onStepBlocked?: (data: any) => void;
  onBlockerResolved?: (data: any) => void;
}) {
  const { on, subscribeToRun, isConnected } = useSOPBrainSocket({
    runIds: [runId],
  });

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribers: (() => void)[] = [];

    if (handlers?.onStepStarted) {
      unsubscribers.push(on(RealtimeEventType.STEP_STARTED, (payload) => {
        if (payload.runId === runId) handlers.onStepStarted!(payload.data);
      }));
    }

    if (handlers?.onStepCompleted) {
      unsubscribers.push(on(RealtimeEventType.STEP_COMPLETED, (payload) => {
        if (payload.runId === runId) handlers.onStepCompleted!(payload.data);
      }));
    }

    if (handlers?.onStepBlocked) {
      unsubscribers.push(on(RealtimeEventType.STEP_BLOCKED, (payload) => {
        if (payload.runId === runId) handlers.onStepBlocked!(payload.data);
      }));
    }

    if (handlers?.onBlockerResolved) {
      unsubscribers.push(on(RealtimeEventType.BLOCKER_RESOLVED, (payload) => {
        if (payload.runId === runId) handlers.onBlockerResolved!(payload.data);
      }));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [isConnected, runId, handlers]);

  return { isConnected, subscribeToRun };
}

/**
 * Hook to subscribe to AI suggestion updates
 */
export function useSuggestionUpdates(userId: string, handlers?: {
  onSuggestionCreated?: (data: any) => void;
  onSuggestionApproved?: (data: any) => void;
  onSuggestionRejected?: (data: any) => void;
}) {
  const { on, isConnected } = useSOPBrainSocket({
    userId,
  });

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribers: (() => void)[] = [];

    if (handlers?.onSuggestionCreated) {
      unsubscribers.push(on(RealtimeEventType.SUGGESTION_CREATED, (payload) => {
        handlers.onSuggestionCreated!(payload.data);
      }));
    }

    if (handlers?.onSuggestionApproved) {
      unsubscribers.push(on(RealtimeEventType.SUGGESTION_APPROVED, (payload) => {
        handlers.onSuggestionApproved!(payload.data);
      }));
    }

    if (handlers?.onSuggestionRejected) {
      unsubscribers.push(on(RealtimeEventType.SUGGESTION_REJECTED, (payload) => {
        handlers.onSuggestionRejected!(payload.data);
      }));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [isConnected, userId, handlers]);

  return { isConnected };
}

/**
 * Hook to subscribe to approval updates
 */
export function useApprovalUpdates(userId: string, handlers?: {
  onApprovalRequested?: (data: any) => void;
  onApprovalGranted?: (data: any) => void;
  onApprovalRejected?: (data: any) => void;
}) {
  const { on, isConnected } = useSOPBrainSocket({
    userId,
  });

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribers: (() => void)[] = [];

    if (handlers?.onApprovalRequested) {
      unsubscribers.push(on(RealtimeEventType.APPROVAL_REQUESTED, (payload) => {
        handlers.onApprovalRequested!(payload.data);
      }));
    }

    if (handlers?.onApprovalGranted) {
      unsubscribers.push(on(RealtimeEventType.APPROVAL_GRANTED, (payload) => {
        handlers.onApprovalGranted!(payload.data);
      }));
    }

    if (handlers?.onApprovalRejected) {
      unsubscribers.push(on(RealtimeEventType.APPROVAL_REJECTED, (payload) => {
        handlers.onApprovalRejected!(payload.data);
      }));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [isConnected, userId, handlers]);

  return { isConnected };
}

/**
 * Hook to get all events for activity feed (with auto-refresh)
 */
export function useRealtimeActivityFeed(projectId?: string) {
  const [events, setEvents] = useState<RealtimePayload[]>([]);
  const { on, isConnected, subscribeToProject } = useSOPBrainSocket({
    projectIds: projectId ? [projectId] : [],
  });

  useEffect(() => {
    if (!isConnected) return;

    // Subscribe to all event types
    const unsubscribe = on('*', (payload) => {
      setEvents(prev => [payload, ...prev].slice(0, 100)); // Keep last 100 events
    });

    return () => {
      unsubscribe();
    };
  }, [isConnected, on]);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  return { 
    events, 
    isConnected, 
    clearEvents,
    subscribeToProject,
  };
}

export default useSOPBrainSocket;
