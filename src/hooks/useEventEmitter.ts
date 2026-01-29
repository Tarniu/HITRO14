import { useCallback } from 'react';

/**
 * Event Emitter Hook
 * 
 * Sends events to HITRO Backend Event Store.
 * 
 * Usage:
 * ```tsx
 * const { emit, isLoading, error } = useEventEmitter();
 * 
 * // Emit event on action
 * await emit('project_created', { projectId: '123', name: 'My Project' });
 * ```
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

interface EventPayload {
  [key: string]: any;
}

interface EmitOptions {
  actorId?: string;
  tenantId?: string;
  correlationId?: string;
}

interface EventResponse {
  id: string;
  eventType: string;
  correlationId: string;
  createdAt: string;
  payload: EventPayload;
}

export function useEventEmitter() {
  const emit = useCallback(async (
    eventType: string,
    payload: EventPayload,
    options?: EmitOptions
  ): Promise<EventResponse | null> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/events/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventType,
          payload,
          ...options,
        }),
      });

      if (!response.ok) {
        console.error(`[EventEmitter] Failed to emit ${eventType}:`, response.status);
        return null;
      }

      const data = await response.json();
      console.log(`[EventEmitter] ✅ ${eventType} emitted:`, data.id);
      return data;
    } catch (error) {
      console.error(`[EventEmitter] Error emitting ${eventType}:`, error);
      return null;
    }
  }, []);

  // Convenience methods for common events
  const emitProjectCreated = useCallback((projectId: string, name: string, extras?: EventPayload) => 
    emit('project_created', { projectId, name, ...extras }), [emit]);

  const emitOrderSubmitted = useCallback((orderId: string, projectId: string, extras?: EventPayload) => 
    emit('order_submitted', { orderId, projectId, ...extras }), [emit]);

  const emitConsultationScheduled = useCallback((consultationId: string, talentId: string, scheduledAt: string, extras?: EventPayload) => 
    emit('consultation_scheduled', { consultationId, talentId, scheduledAt, ...extras }), [emit]);

  const emitStepCompleted = useCallback((stepId: string, runId: string, duration?: number, extras?: EventPayload) => 
    emit('step_completed', { stepId, runId, duration, ...extras }), [emit]);

  const emitVoiceNoteAdded = useCallback((voiceNoteId: string, projectId: string, duration: number, extras?: EventPayload) => 
    emit('voice_note_added', { voiceNoteId, projectId, duration, ...extras }), [emit]);

  return {
    emit,
    // Convenience methods
    emitProjectCreated,
    emitOrderSubmitted,
    emitConsultationScheduled,
    emitStepCompleted,
    emitVoiceNoteAdded,
  };
}

/**
 * Standalone emit function for use outside React components
 */
export async function emitEvent(
  eventType: string,
  payload: EventPayload,
  options?: EmitOptions
): Promise<EventResponse | null> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/events/test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventType,
        payload,
        ...options,
      }),
    });

    if (!response.ok) {
      console.error(`[emitEvent] Failed to emit ${eventType}:`, response.status);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`[emitEvent] Error:`, error);
    return null;
  }
}

// Re-export common event types for type safety
export type CommonEventType = 
  | 'project_created'
  | 'order_submitted'
  | 'consultation_scheduled'
  | 'consultation_completed'
  | 'step_started'
  | 'step_completed'
  | 'voice_note_added'
  | 'sop_approved'
  | 'blocker_detected'
  | 'blocker_resolved';
