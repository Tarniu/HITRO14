/**
 * SOP Brain React Hooks
 * Custom hooks for data fetching, caching, and mutations
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { sopBrainApi, runsApi, aiApi, voiceApi, learningApi, marketplaceApi } from '../lib/sop-brain-api';
import type {
  SOPRun,
  SOPTemplate,
  AISuggestion,
  ActivityEvent,
  CaptureItem,
  ApprovalRequest,
  TalentWorkQueue,
  PMDashboard,
} from '../types/sop-brain';

// ============================================
// CACHE UTILITY
// ============================================

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 30000; // 30 seconds

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  return null;
}

function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

function invalidateCache(pattern?: string) {
  if (pattern) {
    for (const key of cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    }
  } else {
    cache.clear();
  }
}

// ============================================
// GENERIC FETCH HOOK
// ============================================

interface UseQueryOptions<T> {
  enabled?: boolean;
  refetchInterval?: number;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface UseQueryResult<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptions<T> = {}
): UseQueryResult<T> {
  const { enabled = true, refetchInterval, onSuccess, onError } = options;
  
  const [data, setData] = useState<T | null>(() => getCached<T>(key));
  const [isLoading, setIsLoading] = useState(!getCached<T>(key));
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
    if (!enabled) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const result = await fetcher();
      setData(result);
      setCache(key, result);
      onSuccess?.(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [key, fetcher, enabled, onSuccess, onError]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  useEffect(() => {
    if (refetchInterval && enabled) {
      const interval = setInterval(fetch, refetchInterval);
      return () => clearInterval(interval);
    }
  }, [refetchInterval, enabled, fetch]);

  return { data, isLoading, error, refetch: fetch };
}

// ============================================
// MUTATION HOOK
// ============================================

interface UseMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
  invalidateKeys?: string[];
}

interface UseMutationResult<TData, TVariables> {
  mutate: (variables: TVariables) => Promise<TData>;
  isLoading: boolean;
  error: Error | null;
  data: TData | null;
}

function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseMutationOptions<TData, TVariables> = {}
): UseMutationResult<TData, TVariables> {
  const { onSuccess, onError, invalidateKeys } = options;
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<TData | null>(null);

  const mutate = useCallback(async (variables: TVariables): Promise<TData> => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await mutationFn(variables);
      setData(result);
      
      // Invalidate related cache
      invalidateKeys?.forEach(key => invalidateCache(key));
      
      onSuccess?.(result, variables);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      onError?.(error, variables);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, onSuccess, onError, invalidateKeys]);

  return { mutate, isLoading, error, data };
}

// ============================================
// SOP RUNS HOOKS
// ============================================

export function useRuns(params?: {
  tenantId?: string;
  projectId?: string;
  status?: string;
}) {
  const key = `runs:${JSON.stringify(params)}`;
  return useQuery(
    key,
    () => runsApi.list(params) as Promise<{ data: SOPRun[]; total: number }>,
    { refetchInterval: 30000 }
  );
}

export function useRun(runId: string | null) {
  return useQuery(
    `run:${runId}`,
    () => runsApi.getById(runId!) as Promise<SOPRun>,
    { enabled: !!runId, refetchInterval: 10000 }
  );
}

export function useRunTimeline(runId: string | null) {
  return useQuery(
    `run:${runId}:timeline`,
    () => runsApi.getTimeline(runId!) as Promise<ActivityEvent[]>,
    { enabled: !!runId }
  );
}

export function useRunBlockers(runId: string | null) {
  return useQuery(
    `run:${runId}:blockers`,
    () => runsApi.getBlockers(runId!) as Promise<any[]>,
    { enabled: !!runId }
  );
}

export function useStartRun() {
  return useMutation(
    (data: Parameters<typeof runsApi.start>[0]) => runsApi.start(data),
    { invalidateKeys: ['runs'] }
  );
}

export function useCompleteStep() {
  return useMutation(
    (data: { runId: string; stepId: string; userId: string; output?: any; notes?: string }) =>
      runsApi.completeStep(data.runId, data.stepId, {
        userId: data.userId,
        output: data.output,
        notes: data.notes,
      }),
    { invalidateKeys: ['run', 'runs'] }
  );
}

export function useReportBlocker() {
  return useMutation(
    (data: { runId: string; stepId: string; userId: string; reason: string; severity?: string }) =>
      runsApi.reportBlocker(data.runId, data.stepId, {
        userId: data.userId,
        reason: data.reason,
        severity: data.severity,
      }),
    { invalidateKeys: ['run', 'runs', 'blockers'] }
  );
}

export function useResolveBlocker() {
  return useMutation(
    (data: { runId: string; stepId: string; userId: string; resolution: string }) =>
      runsApi.resolveBlocker(data.runId, data.stepId, {
        userId: data.userId,
        resolution: data.resolution,
      }),
    { invalidateKeys: ['run', 'runs', 'blockers'] }
  );
}

// ============================================
// AI SUGGESTIONS HOOKS
// ============================================

export function useSuggestions(params?: {
  tenantId?: string;
  runId?: string;
  status?: string;
  type?: string;
}) {
  const key = `suggestions:${JSON.stringify(params)}`;
  return useQuery(
    key,
    () => aiApi.getSuggestions(params) as Promise<{ data: AISuggestion[]; total: number }>,
    { refetchInterval: 60000 }
  );
}

export function useSuggestion(id: string | null) {
  return useQuery(
    `suggestion:${id}`,
    () => aiApi.getSuggestion(id!) as Promise<AISuggestion>,
    { enabled: !!id }
  );
}

export function useApproveSuggestion() {
  return useMutation(
    (data: { id: string; userId: string; notes?: string }) =>
      aiApi.approve(data.id, { userId: data.userId, notes: data.notes }),
    { invalidateKeys: ['suggestions', 'suggestion'] }
  );
}

export function useRejectSuggestion() {
  return useMutation(
    (data: { id: string; userId: string; reason: string }) =>
      aiApi.reject(data.id, { userId: data.userId, reason: data.reason }),
    { invalidateKeys: ['suggestions', 'suggestion'] }
  );
}

// ============================================
// VOICE CAPTURE HOOKS
// ============================================

export function useCaptures(params?: {
  tenantId?: string;
  projectId?: string;
  runId?: string;
  userId?: string;
}) {
  const key = `captures:${JSON.stringify(params)}`;
  return useQuery(
    key,
    () => voiceApi.getCaptures(params) as Promise<{ data: CaptureItem[]; total: number }>
  );
}

export function useStartCapture() {
  return useMutation(
    (data: Parameters<typeof voiceApi.startCapture>[0]) => voiceApi.startCapture(data),
    { invalidateKeys: ['captures'] }
  );
}

export function useCompleteCapture() {
  return useMutation(
    (data: { captureId: string; durationSeconds: number; audioUrl: string; waveformData?: number[] }) =>
      voiceApi.completeCapture(data.captureId, {
        durationSeconds: data.durationSeconds,
        audioUrl: data.audioUrl,
        waveformData: data.waveformData,
      }),
    { invalidateKeys: ['captures'] }
  );
}

// ============================================
// LEARNING & ANALYTICS HOOKS
// ============================================

export function useDashboard(tenantId: string, periodDays = 30) {
  return useQuery(
    `dashboard:${tenantId}:${periodDays}`,
    () => learningApi.getDashboard(tenantId, periodDays),
    { refetchInterval: 60000 }
  );
}

export function useInsights(params?: {
  tenantId?: string;
  templateId?: string;
  type?: string;
  severity?: string;
}) {
  const key = `insights:${JSON.stringify(params)}`;
  return useQuery(
    key,
    () => learningApi.getInsights(params)
  );
}

export function useTemplateMetrics(templateId: string | null) {
  return useQuery(
    `metrics:${templateId}`,
    () => learningApi.getMetrics(templateId!),
    { enabled: !!templateId }
  );
}

export function useLeaderboard(tenantId: string, limit = 10) {
  return useQuery(
    `leaderboard:${tenantId}:${limit}`,
    () => learningApi.getLeaderboard(tenantId, limit)
  );
}

// ============================================
// MARKETPLACE HOOKS
// ============================================

export function useMarketplace(params?: {
  query?: string;
  category?: string;
  minRating?: number;
  sortBy?: string;
}) {
  const key = `marketplace:${JSON.stringify(params)}`;
  return useQuery(
    key,
    () => marketplaceApi.search(params)
  );
}

export function useMarketplaceTemplate(id: string | null) {
  return useQuery(
    `marketplace:${id}`,
    () => marketplaceApi.getById(id!),
    { enabled: !!id }
  );
}

export function useInstallTemplate() {
  return useMutation(
    (data: { templateId: string; tenantId: string; userId: string }) =>
      marketplaceApi.install(data.templateId, { tenantId: data.tenantId, userId: data.userId }),
    { invalidateKeys: ['templates'] }
  );
}

// ============================================
// HEALTH CHECK HOOK
// ============================================

export function useBackendHealth() {
  return useQuery(
    'health',
    () => sopBrainApi.health.check() as Promise<{ status: string; service: string }>,
    { refetchInterval: 30000 }
  );
}

// ============================================
// AGGREGATED DASHBOARD HOOKS
// ============================================

export function useTalentWorkQueue(talentId: string, tenantId: string) {
  const [workQueue, setWorkQueue] = useState<TalentWorkQueue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
    try {
      setIsLoading(true);
      const [runsRes, suggestionsRes] = await Promise.all([
        runsApi.list({ tenantId, status: 'active' }),
        aiApi.getSuggestions({ tenantId, status: 'pending' }),
      ]);

      setWorkQueue({
        activeRuns: (runsRes as any).data || [],
        pendingApprovals: [],
        suggestedNextActions: (suggestionsRes as any).data || [],
        captureQueue: [],
        recentActivity: [],
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load work queue'));
    } finally {
      setIsLoading(false);
    }
  }, [talentId, tenantId]);

  useEffect(() => {
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [fetch]);

  return { data: workQueue, isLoading, error, refetch: fetch };
}

export function usePMDashboard(tenantId: string) {
  const [dashboard, setDashboard] = useState<PMDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
    try {
      setIsLoading(true);
      const [runsRes, suggestionsRes, statsRes] = await Promise.all([
        runsApi.list({ tenantId }),
        aiApi.getSuggestions({ tenantId, status: 'pending' }),
        runsApi.getStats({ tenantId }),
      ]);

      const runs = (runsRes as any).data || [];
      const suggestions = (suggestionsRes as any).data || [];

      setDashboard({
        activeRuns: runs.filter((r: SOPRun) => r.status === 'active'),
        blockedRuns: runs.filter((r: SOPRun) => 
          r.steps?.some(s => s.status === 'blocked')
        ),
        pendingApprovals: [],
        aiSuggestions: suggestions.filter((s: AISuggestion) => s.type !== 'risk_flag'),
        riskFlags: suggestions.filter((s: AISuggestion) => s.type === 'risk_flag'),
        teamActivity: [],
        metrics: {
          runsCompleted: (statsRes as any)?.completedRuns || 0,
          avgCompletionTime: (statsRes as any)?.avgCompletionTime || 0,
          blockerRate: (statsRes as any)?.blockerRate || 0,
          onTimeRate: (statsRes as any)?.onTimeRate || 0,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load PM dashboard'));
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [fetch]);

  return { data: dashboard, isLoading, error, refetch: fetch };
}

// Export cache utilities for manual invalidation
export { invalidateCache };
