/**
 * SESSION PLANNING API HOOKS
 * 
 * React hooks for session planning API integration
 */

import { useState, useCallback } from 'react';

const API_BASE = '/api/plans';

// ============================================================================
// TYPES
// ============================================================================

export interface SessionPlan {
  id: string;
  projectId: string;
  orderId?: string;
  title: string;
  date: string;
  locationId?: string;
  locationName?: string;
  segments: Segment[];
  constraints: Constraint[];
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  currentDraftId?: string;
}

export interface Segment {
  id: string;
  type: string;
  title: string;
  description?: string;
  participants: Participant[];
  resources: Resource[];
  durationMinutes: number;
  setupBufferMinutes: number;
  teardownBufferMinutes: number;
  earliestStart?: string;
  latestEnd?: string;
  fixedStart?: string;
  priority: string;
  isFlexible: boolean;
  orderIndex: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  status: string;
}

export interface Participant {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  isRequired: boolean;
  status: string;
  constraintsSubmittedAt?: string;
  portalToken?: string;
}

export interface Resource {
  id: string;
  type: string;
  name: string;
  resourceId?: string;
  isRequired: boolean;
  quantity: number;
}

export interface Constraint {
  id: string;
  type: string;
  priority: string;
  segmentId?: string;
  participantId?: string;
  data: Record<string, unknown>;
  reason?: string;
}

export interface ScheduleDraft {
  id: string;
  label: string;
  description: string;
  blocks: ScheduleBlock[];
  dayStartTime: string;
  dayEndTime: string;
  totalDurationMinutes: number;
  score: number;
  isRecommended: boolean;
  hardConstraintsSatisfied: boolean;
  softConstraintsViolated: { description: string; severity: string }[];
  warnings: { type: string; message: string; severity: string }[];
  costImpact?: CostImpact;
  recommendations: string[];
}

export interface ScheduleBlock {
  id: string;
  segmentId: string;
  segmentTitle: string;
  segmentType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  participantIds: string[];
  placementReason: string;
}

export interface CostImpact {
  hasImpact: boolean;
  drivers: CostDriver[];
  totalAdditionalCost: number;
  currency: string;
  requiresClientApproval: boolean;
}

export interface CostDriver {
  type: string;
  severity: string;
  description: string;
  explanation: string;
  estimatedCost: number;
  canAvoid: boolean;
  avoidSuggestion?: string;
}

export interface ScheduleOptionsResponse {
  sessionPlanId: string;
  options: ScheduleDraft[];
  recommendedOptionId: string;
  hasConflicts: boolean;
  conflictDescription?: string;
  missingConstraints: MissingConstraint[];
  computedAt: string;
}

export interface MissingConstraint {
  participantId: string;
  participantName: string;
  missingType: string;
  question: string;
  isBlocking: boolean;
}

// ============================================================================
// API CLIENT
// ============================================================================

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  return data.data;
}

// ============================================================================
// HOOKS
// ============================================================================

/**
 * Hook for session plan CRUD operations
 */
export function useSessionPlan() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPlan = useCallback(async (data: {
    projectId: string;
    orderId?: string;
    title: string;
    date: string;
    locationId?: string;
    locationName?: string;
    notes?: string;
  }): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>('', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create plan');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getPlan = useCallback(async (id: string): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch plan');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const listPlans = useCallback(async (filters?: {
    projectId?: string;
    status?: string;
  }): Promise<SessionPlan[]> => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.projectId) params.set('projectId', filters.projectId);
      if (filters?.status) params.set('status', filters.status);
      
      return await apiCall<SessionPlan[]>(`?${params}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to list plans');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePlan = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiCall(`/${id}`, { method: 'DELETE' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete plan');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createPlan, getPlan, listPlans, deletePlan, loading, error };
}

/**
 * Hook for segment operations
 */
export function useSegments(planId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSegment = useCallback(async (data: {
    type: string;
    title: string;
    description?: string;
    durationMinutes: number;
    setupBufferMinutes?: number;
    teardownBufferMinutes?: number;
    priority?: string;
    isFlexible?: boolean;
    fixedStart?: string;
    earliestStart?: string;
    latestEnd?: string;
    participants?: { name: string; email?: string; role: string; isRequired: boolean }[];
    resources?: { type: string; name: string; isRequired: boolean; quantity: number }[];
  }): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/segments`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add segment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const updateSegment = useCallback(async (
    segmentId: string,
    data: Partial<{
      title: string;
      description: string;
      durationMinutes: number;
      setupBufferMinutes: number;
      teardownBufferMinutes: number;
      priority: string;
      isFlexible: boolean;
      fixedStart: string;
      earliestStart: string;
      latestEnd: string;
    }>
  ): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/segments/${segmentId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update segment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const removeSegment = useCallback(async (segmentId: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiCall(`/${planId}/segments/${segmentId}`, { method: 'DELETE' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove segment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const reorderSegments = useCallback(async (segmentIds: string[]): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/segments/reorder`, {
        method: 'POST',
        body: JSON.stringify({ segmentIds }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder segments');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  return { addSegment, updateSegment, removeSegment, reorderSegments, loading, error };
}

/**
 * Hook for participant operations
 */
export function useParticipants(planId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inviteParticipant = useCallback(async (
    segmentId: string,
    data: {
      name: string;
      email?: string;
      phone?: string;
      role: string;
      isRequired: boolean;
      sendInviteNow?: boolean;
    }
  ): Promise<{ plan: SessionPlan; portalUrl: string }> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<{ plan: SessionPlan; portalUrl: string }>(
        `/${planId}/segments/${segmentId}/participants`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to invite participant');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const removeParticipant = useCallback(async (
    segmentId: string,
    participantId: string
  ): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiCall(`/${planId}/segments/${segmentId}/participants/${participantId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove participant');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  return { inviteParticipant, removeParticipant, loading, error };
}

/**
 * Hook for scheduling operations
 */
export function useScheduler(planId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<ScheduleDraft[]>([]);

  const computeSchedule = useCallback(async (): Promise<ScheduleOptionsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiCall<ScheduleOptionsResponse>(
        `/${planId}/schedule/compute`,
        { method: 'POST' }
      );
      setOptions(result.options);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compute schedule');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const selectOption = useCallback(async (draftId: string): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/schedule/select`, {
        method: 'POST',
        body: JSON.stringify({ draftId }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select schedule');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const confirmPlan = useCallback(async (confirmedBy: string): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/confirm`, {
        method: 'POST',
        body: JSON.stringify({ confirmedBy }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm plan');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  return { computeSchedule, selectOption, confirmPlan, options, loading, error };
}

/**
 * Hook for constraint operations
 */
export function useConstraints(planId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addConstraint = useCallback(async (data: {
    type: string;
    priority: string;
    segmentId?: string;
    participantId?: string;
    data?: Record<string, unknown>;
    reason?: string;
  }): Promise<SessionPlan> => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<SessionPlan>(`/${planId}/constraints`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add constraint');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const removeConstraint = useCallback(async (constraintId: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiCall(`/${planId}/constraints/${constraintId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove constraint');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  const analyzeConstraints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<{
        hasConflicts: boolean;
        conflicts: { id: string; description: string; resolution?: string }[];
        coverage: { completeness: number; suggestions: string[] };
      }>(`/${planId}/constraints/analyze`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze constraints');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [planId]);

  return { addConstraint, removeConstraint, analyzeConstraints, loading, error };
}

/**
 * Hook for participant portal (public, no auth)
 */
export function useParticipantPortal(token: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPortalData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      return await apiCall<{
        sessionPlanId: string;
        sessionTitle: string;
        sessionDate: string;
        locationName?: string;
        participant: { id: string; name: string; role: string };
        segments: { id: string; title: string; type: string; durationMinutes: number }[];
        existingConstraints: { type: string; timeValue?: string; durationMinutes?: number }[];
      }>(`/portal/${token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portal');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [token]);

  const submitConstraints = useCallback(async (data: {
    arrivalTime?: string;
    departureTime?: string;
    maxIdleMinutes?: number;
    notes?: string;
  }): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiCall(`/portal/${token}/constraints`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit constraints');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { getPortalData, submitConstraints, loading, error };
}
