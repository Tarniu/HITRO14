/**
 * SOP Brain API Client
 * Connects frontend to HITRO Backend (port 3002)
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3002/api/v1';

// ============================================
// HTTP Client
// ============================================

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options;
  
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };
  
  if (body) {
    config.body = JSON.stringify(body);
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// ============================================
// EVENT STORE API
// ============================================

export const eventsApi = {
  // Append event
  append: (event: {
    tenantId: string;
    aggregateType: string;
    aggregateId: string;
    eventType: string;
    payload: Record<string, any>;
    userId?: string;
  }) => apiRequest('/events', { method: 'POST', body: event }),

  // Query events
  query: (params: {
    tenantId?: string;
    aggregateType?: string;
    aggregateId?: string;
    eventType?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
    ).toString();
    return apiRequest(`/events?${queryString}`);
  },

  // Get event by ID
  getById: (id: string) => apiRequest(`/events/${id}`),

  // Get stats
  getStats: () => apiRequest('/events/stats/summary'),
};

// ============================================
// PROCESS ENGINE API
// ============================================

export const templatesApi = {
  // Create template
  create: (template: {
    tenantId: string;
    name: string;
    description?: string;
    category?: string;
    estimatedDurationMinutes?: number;
    steps: any[];
  }) => apiRequest('/templates', { method: 'POST', body: template }),

  // List templates
  list: (params?: { tenantId?: string; category?: string; isPublished?: boolean }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/templates${queryString ? `?${queryString}` : ''}`);
  },

  // Get template
  getById: (id: string) => apiRequest(`/templates/${id}`),

  // Update template
  update: (id: string, updates: Partial<{
    name: string;
    description: string;
    category: string;
    estimatedDurationMinutes: number;
    steps: any[];
  }>) => apiRequest(`/templates/${id}`, { method: 'PATCH', body: updates }),

  // Publish template
  publish: (id: string) => apiRequest(`/templates/${id}/publish`, { method: 'POST' }),

  // Get versions
  getVersions: (id: string) => apiRequest(`/templates/${id}/versions`),
};

export const runsApi = {
  // Start a run
  start: (data: {
    templateId: string;
    projectId: string;
    tenantId: string;
    userId: string;
    assignedTo?: string[];
    variables?: Record<string, any>;
  }) => apiRequest('/runs', { method: 'POST', body: data }),

  // List runs
  list: (params?: {
    tenantId?: string;
    projectId?: string;
    templateId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/runs${queryString ? `?${queryString}` : ''}`);
  },

  // Get run
  getById: (id: string) => apiRequest(`/runs/${id}`),

  // Update run status
  updateStatus: (id: string, status: string, userId: string) =>
    apiRequest(`/runs/${id}/status`, { method: 'PATCH', body: { status, userId } }),

  // Start step
  startStep: (runId: string, stepId: string, userId: string) =>
    apiRequest(`/runs/${runId}/steps/${stepId}/start`, { method: 'POST', body: { userId } }),

  // Complete step
  completeStep: (runId: string, stepId: string, data: {
    userId: string;
    output?: Record<string, any>;
    notes?: string;
  }) => apiRequest(`/runs/${runId}/steps/${stepId}/complete`, { method: 'POST', body: data }),

  // Skip step
  skipStep: (runId: string, stepId: string, userId: string, reason: string) =>
    apiRequest(`/runs/${runId}/steps/${stepId}/skip`, { method: 'POST', body: { userId, reason } }),

  // Report blocker
  reportBlocker: (runId: string, stepId: string, data: {
    userId: string;
    reason: string;
    severity?: string;
  }) => apiRequest(`/runs/${runId}/steps/${stepId}/blocker`, { method: 'POST', body: data }),

  // Resolve blocker
  resolveBlocker: (runId: string, stepId: string, data: {
    userId: string;
    resolution: string;
  }) => apiRequest(`/runs/${runId}/steps/${stepId}/blocker/resolve`, { method: 'POST', body: data }),

  // Get blockers
  getBlockers: (runId: string) => apiRequest(`/runs/${runId}/blockers`),

  // Get timeline
  getTimeline: (runId: string) => apiRequest(`/runs/${runId}/timeline`),

  // Get stats
  getStats: (params?: { tenantId?: string; projectId?: string }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/runs/stats/overview${queryString ? `?${queryString}` : ''}`);
  },
};

// ============================================
// VOICE INGESTION API
// ============================================

export const voiceApi = {
  // Start capture
  startCapture: (data: {
    tenantId: string;
    projectId: string;
    runId?: string;
    stepId?: string;
    userId: string;
    deviceInfo?: Record<string, any>;
  }) => apiRequest('/voice/capture', { method: 'POST', body: data }),

  // Complete capture
  completeCapture: (captureId: string, data: {
    durationSeconds: number;
    audioUrl: string;
    waveformData?: number[];
  }) => apiRequest(`/voice/capture/${captureId}/complete`, { method: 'POST', body: data }),

  // Get captures
  getCaptures: (params?: {
    tenantId?: string;
    projectId?: string;
    runId?: string;
    userId?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/voice/captures${queryString ? `?${queryString}` : ''}`);
  },

  // Get capture by ID
  getCapture: (id: string) => apiRequest(`/voice/capture/${id}`),

  // Submit transcript
  submitTranscript: (captureId: string, data: {
    text: string;
    confidence?: number;
    provider?: string;
    segments?: any[];
  }) => apiRequest(`/voice/capture/${captureId}/transcript`, { method: 'POST', body: data }),

  // Get stats
  getStats: (params?: { tenantId?: string }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/voice/stats/overview${queryString ? `?${queryString}` : ''}`);
  },
};

// ============================================
// AI SUGGESTIONS API
// ============================================

export const aiApi = {
  // Generate suggestions
  generate: (data: {
    tenantId: string;
    runId: string;
    context?: Record<string, any>;
  }) => apiRequest('/ai/suggestions/generate', { method: 'POST', body: data }),

  // Get suggestions
  getSuggestions: (params?: {
    tenantId?: string;
    runId?: string;
    templateId?: string;
    type?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/ai/suggestions${queryString ? `?${queryString}` : ''}`);
  },

  // Get suggestion by ID
  getSuggestion: (id: string) => apiRequest(`/ai/suggestions/${id}`),

  // Approve suggestion
  approve: (id: string, data: { userId: string; notes?: string }) =>
    apiRequest(`/ai/suggestions/${id}/approve`, { method: 'POST', body: data }),

  // Reject suggestion
  reject: (id: string, data: { userId: string; reason: string }) =>
    apiRequest(`/ai/suggestions/${id}/reject`, { method: 'POST', body: data }),

  // Get stats
  getStats: (params?: { tenantId?: string }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/ai/stats/overview${queryString ? `?${queryString}` : ''}`);
  },
};

// ============================================
// LEARNING & MARKETPLACE API
// ============================================

export const learningApi = {
  // Calculate metrics
  calculateMetrics: (data: {
    templateId: string;
    tenantId: string;
    periodDays?: number;
  }) => apiRequest('/learning/metrics/calculate', { method: 'POST', body: data }),

  // Get metrics
  getMetrics: (templateId: string) => apiRequest(`/learning/metrics/${templateId}`),

  // Get step metrics
  getStepMetrics: (templateId: string, periodDays?: number) => {
    const queryString = periodDays ? `?periodDays=${periodDays}` : '';
    return apiRequest(`/learning/metrics/${templateId}/steps${queryString}`);
  },

  // Get insights
  getInsights: (params?: {
    tenantId?: string;
    templateId?: string;
    type?: string;
    severity?: string;
    acknowledged?: boolean;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/learning/insights${queryString ? `?${queryString}` : ''}`);
  },

  // Acknowledge insight
  acknowledgeInsight: (id: string, data: {
    userId: string;
    action: 'acknowledged' | 'applied' | 'dismissed';
    notes?: string;
  }) => apiRequest(`/learning/insights/${id}/acknowledge`, { method: 'POST', body: data }),

  // Get leaderboard
  getLeaderboard: (tenantId: string, limit?: number) => {
    const queryString = `tenantId=${tenantId}${limit ? `&limit=${limit}` : ''}`;
    return apiRequest(`/learning/leaderboard?${queryString}`);
  },

  // Dashboard
  getDashboard: (tenantId: string, periodDays?: number) => {
    const queryString = `tenantId=${tenantId}${periodDays ? `&periodDays=${periodDays}` : ''}`;
    return apiRequest(`/learning/dashboard?${queryString}`);
  },

  // Period comparison
  getComparison: (tenantId: string, periodDays?: number) => {
    const queryString = `tenantId=${tenantId}${periodDays ? `&periodDays=${periodDays}` : ''}`;
    return apiRequest(`/learning/dashboard/comparison?${queryString}`);
  },
};

export const marketplaceApi = {
  // Publish template
  publish: (data: {
    templateId: string;
    publisherId: string;
    publisherName: string;
    category: string;
    tags?: string[];
    pricing?: { type: string; amount?: number };
    previewSteps?: any[];
  }) => apiRequest('/learning/marketplace/publish', { method: 'POST', body: data }),

  // Search marketplace
  search: (params?: {
    query?: string;
    category?: string;
    minRating?: number;
    sortBy?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryString = params
      ? new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v != null) as [string, string][]
        ).toString()
      : '';
    return apiRequest(`/learning/marketplace${queryString ? `?${queryString}` : ''}`);
  },

  // Get template
  getById: (id: string) => apiRequest(`/learning/marketplace/${id}`),

  // Install template
  install: (id: string, data: { tenantId: string; userId: string }) =>
    apiRequest(`/learning/marketplace/${id}/install`, { method: 'POST', body: data }),

  // Add review
  addReview: (id: string, data: {
    userId: string;
    userName: string;
    rating: number;
    comment?: string;
  }) => apiRequest(`/learning/marketplace/${id}/review`, { method: 'POST', body: data }),

  // Get reviews
  getReviews: (id: string) => apiRequest(`/learning/marketplace/${id}/reviews`),

  // Get stats
  getStats: () => apiRequest('/learning/marketplace/stats/overview'),
};

// ============================================
// HEALTH CHECK
// ============================================

export const healthApi = {
  check: () => apiRequest('/health'),
};

// ============================================
// UNIFIED EXPORT
// ============================================

export const sopBrainApi = {
  events: eventsApi,
  templates: templatesApi,
  runs: runsApi,
  voice: voiceApi,
  ai: aiApi,
  learning: learningApi,
  marketplace: marketplaceApi,
  health: healthApi,
};

export default sopBrainApi;
