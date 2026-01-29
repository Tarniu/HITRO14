/**
 * DAY PLAN SERVICE (Frontend)
 * 
 * API client for Day Plan Generator
 */

import {
  DayPlan,
  DayPlanOptionsResponse,
  GenerateDayPlanInput,
  DayPlanOption,
} from './dayplan.types';

// ============================================================================
// API BASE
// ============================================================================

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// DAY PLAN API
// ============================================================================

export const dayPlanApi = {
  /**
   * Generate A/B/C day plan options
   */
  async generateOptions(input: GenerateDayPlanInput): Promise<DayPlanOptionsResponse> {
    return apiRequest<DayPlanOptionsResponse>('/dayplan/generate', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  /**
   * Select a variant from generated options
   */
  async selectOption(sessionId: string, variant: 'A' | 'B' | 'C'): Promise<DayPlan> {
    return apiRequest<DayPlan>(`/dayplan/session/${sessionId}/select`, {
      method: 'POST',
      body: JSON.stringify({ variant }),
    });
  },

  /**
   * Answer smart questions
   */
  async answerQuestions(
    sessionId: string,
    answers: Record<string, string>,
  ): Promise<DayPlanOptionsResponse> {
    return apiRequest<DayPlanOptionsResponse>(`/dayplan/session/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, answers }),
    });
  },

  /**
   * Get a specific day plan
   */
  async getDayPlan(id: string): Promise<DayPlan> {
    return apiRequest<DayPlan>(`/dayplan/${id}`);
  },

  /**
   * PM approves a day plan
   */
  async approve(id: string, approvedBy: string): Promise<DayPlan> {
    return apiRequest<DayPlan>(`/dayplan/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ approvedBy }),
    });
  },

  /**
   * Export to PDF
   */
  async exportPdf(id: string): Promise<{ url: string }> {
    return apiRequest<{ url: string }>(`/dayplan/${id}/export/pdf`);
  },

  /**
   * Export to calendar
   */
  async exportCalendar(id: string): Promise<{ url: string; icalData: string }> {
    return apiRequest<{ url: string; icalData: string }>(`/dayplan/${id}/export/calendar`);
  },
};

// ============================================================================
// MOCK DATA (for development without backend)
// ============================================================================

export function getMockDayPlanOptions(): DayPlanOptionsResponse {
  const basePlan: Omit<DayPlan, 'variant' | 'variantLabel' | 'variantDescription'> = {
    id: 'dp-mock-1',
    projectId: 'proj-1',
    date: new Date().toISOString().split('T')[0],
    timezone: 'Europe/Warsaw',
    callTime: '08:00',
    wrapTime: '16:30',
    locationName: 'Studio Hitro',
    locationType: 'studio',
    sceneBlocks: [],
    timeline: [
      {
        id: 'tl-1',
        dayPlanId: 'dp-mock-1',
        orderIndex: 0,
        type: 'CALL_TIME',
        label: 'Call Time & Briefing',
        startTime: '08:00',
        endTime: '08:30',
        duration: 30,
        status: 'scheduled',
      },
      {
        id: 'tl-2',
        dayPlanId: 'dp-mock-1',
        orderIndex: 1,
        type: 'SETUP',
        label: 'Setup: Podcast główny',
        startTime: '08:30',
        endTime: '09:15',
        duration: 45,
        status: 'scheduled',
      },
      {
        id: 'tl-3',
        dayPlanId: 'dp-mock-1',
        orderIndex: 2,
        type: 'RECORD',
        label: 'Podcast',
        startTime: '09:15',
        endTime: '10:15',
        duration: 60,
        status: 'scheduled',
      },
      {
        id: 'tl-4',
        dayPlanId: 'dp-mock-1',
        orderIndex: 3,
        type: 'PRZESTAWKA',
        label: 'Przestawka: Zmiana na wywiad',
        startTime: '10:15',
        endTime: '10:40',
        duration: 25,
        status: 'scheduled',
      },
      {
        id: 'tl-5',
        dayPlanId: 'dp-mock-1',
        orderIndex: 4,
        type: 'RECORD',
        label: 'Wywiad',
        startTime: '10:40',
        endTime: '11:15',
        duration: 35,
        status: 'scheduled',
      },
      {
        id: 'tl-6',
        dayPlanId: 'dp-mock-1',
        orderIndex: 5,
        type: 'LUNCH',
        label: 'Lunch',
        startTime: '12:00',
        endTime: '12:45',
        duration: 45,
        status: 'scheduled',
      },
      {
        id: 'tl-7',
        dayPlanId: 'dp-mock-1',
        orderIndex: 6,
        type: 'BUFFER',
        label: 'Buffer',
        startTime: '15:30',
        endTime: '16:00',
        duration: 30,
        status: 'scheduled',
      },
      {
        id: 'tl-8',
        dayPlanId: 'dp-mock-1',
        orderIndex: 7,
        type: 'WRAP',
        label: 'Wrap',
        startTime: '16:30',
        endTime: '16:30',
        duration: 0,
        status: 'scheduled',
      },
    ],
    complexityProfile: {
      sceneCount: 2,
      setupCount: 3,
      przestawkaCount: 2,
      cameraCount: 2,
      talentCount: 3,
      crewCount: 4,
      clientCount: 1,
      extrasCount: 0,
      totalPeopleOnSet: 8,
      coordinationOverhead: 1.0,
      gearComplexity: 1.2,
      coverageScore: 0.75,
      overtimeRisk: 'low',
      bufferAdequacy: 'adequate',
    },
    crewModel: {
      recommended: [
        { role: 'DIRECTOR', count: 1, isRequired: true },
        { role: 'CAMERA_OP', count: 2, isRequired: true },
        { role: 'SOUND_OP', count: 1, isRequired: true },
        { role: 'PRODUCTION_ASSISTANT', count: 1, isRequired: true },
      ],
      minimum: [
        { role: 'CAMERA_OP', count: 1, isRequired: true },
        { role: 'PRODUCTION_ASSISTANT', count: 1, isRequired: true },
      ],
      premium: [
        { role: 'DIRECTOR', count: 1, isRequired: true },
        { role: 'CAMERA_OP', count: 3, isRequired: true },
        { role: 'GAFFER', count: 1, isRequired: true },
        { role: 'SOUND_OP', count: 1, isRequired: true },
        { role: 'MAKEUP', count: 1, isRequired: false },
        { role: 'PRODUCTION_ASSISTANT', count: 2, isRequired: true },
      ],
      totalCrewCount: 5,
      totalCost: 4700,
    },
    gearModel: {
      cameras: [{ type: 'camera', name: 'Mirrorless Camera', quantity: 2, isRequired: true, dailyRate: 400 }],
      lighting: [
        { type: 'key_light', name: 'Key Light', quantity: 2, isRequired: true, dailyRate: 100 },
        { type: 'fill_light', name: 'Fill Light', quantity: 1, isRequired: false, dailyRate: 80 },
      ],
      audio: [
        { type: 'lav', name: 'Lavalier Mic', quantity: 4, isRequired: true, dailyRate: 50 },
        { type: 'recorder', name: 'Audio Recorder', quantity: 1, isRequired: true, dailyRate: 100 },
      ],
      grip: [
        { type: 'tripod', name: 'Tripod', quantity: 2, isRequired: true, dailyRate: 30 },
        { type: 'c_stand', name: 'C-Stand', quantity: 2, isRequired: false, dailyRate: 20 },
      ],
      special: [],
      totalItems: 14,
      totalCost: 1580,
    },
    totalDuration: { min: 420, likely: 510, max: 600 },
    confidence: 0.82,
    costDrivers: [
      {
        id: 'cd-1',
        type: 'EXTRA_CAMERA',
        label: '+1 dodatkowa kamera',
        description: 'Dodatkowa kamera zwiększa coverage',
        impact: 'medium',
        amount: 400,
        isAvoidable: true,
      },
    ],
    estimatedCost: {
      min: 5500,
      likely: 6500,
      max: 8000,
      currency: 'PLN',
      breakdown: [
        { category: 'crew', label: 'Ekipa', amount: 4700, isVariable: false },
        { category: 'gear', label: 'Sprzęt', amount: 1580, isVariable: false },
        { category: 'other', label: 'Dodatkowe', amount: 400, isVariable: true },
      ],
    },
    assumptions: [
      {
        id: 'as-1',
        category: 'location',
        description: 'Zdjęcia w studio (kontrolowane warunki)',
        impact: 'low',
        canOverride: false,
      },
      {
        id: 'as-2',
        category: 'participants',
        description: 'Założono ~8 osób na planie',
        impact: 'medium',
        canOverride: true,
      },
    ],
    risks: [
      {
        id: 'r-1',
        type: 'DELAY',
        description: 'Dużo przestawek może powodować kumulację opóźnień',
        probability: 'low',
        impact: 'medium',
        mitigation: 'Rozważ dodatkową kamerę dla lepszego coverage',
      },
    ],
    status: 'generated',
    createdBy: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const optionA: DayPlanOption = {
    variant: 'A',
    label: 'Budget',
    labelPl: 'Ekonomiczny',
    description: 'Optimized for cost. Fewer cameras, more setups.',
    descriptionPl: 'Zoptymalizowany pod kątem kosztu. Mniej kamer, więcej setupów.',
    dayPlan: {
      ...basePlan,
      variant: 'A',
      variantLabel: 'Budget',
      variantDescription: 'Optimized for cost',
      complexityProfile: { ...basePlan.complexityProfile, setupCount: 5, przestawkaCount: 4, cameraCount: 1 },
      estimatedCost: { ...basePlan.estimatedCost!, min: 4500, likely: 5200, max: 6500 },
    },
    isRecommended: false,
    highlights: ['Najniższy koszt', 'Mniej sprzętu'],
    tradeoffs: ['4 przestawki', 'Mniejsze pokrycie kamer', '5 setupów'],
  };

  const optionB: DayPlanOption = {
    variant: 'B',
    label: 'Recommended',
    labelPl: 'Rekomendowany',
    description: 'Best value. Professional quality, balanced coverage.',
    descriptionPl: 'Najlepsza wartość. Profesjonalna jakość, zbalansowane pokrycie.',
    dayPlan: {
      ...basePlan,
      variant: 'B',
      variantLabel: 'Recommended',
      variantDescription: 'Best value',
    },
    isRecommended: true,
    highlights: ['Zbalansowany stosunek ceny do jakości', '2 kamery = lepsze coverage', 'Rekomendowany'],
    tradeoffs: ['Wyższy koszt niż A', '2 przestawki'],
  };

  const optionC: DayPlanOption = {
    variant: 'C',
    label: 'Premium',
    labelPl: 'Premium',
    description: 'Maximum coverage. More cameras, fewer setups, premium crew.',
    descriptionPl: 'Maksymalne pokrycie. Więcej kamer, mniej setupów, premium ekipa.',
    dayPlan: {
      ...basePlan,
      variant: 'C',
      variantLabel: 'Premium',
      variantDescription: 'Maximum coverage',
      complexityProfile: { ...basePlan.complexityProfile, setupCount: 2, przestawkaCount: 1, cameraCount: 3 },
      estimatedCost: { ...basePlan.estimatedCost!, min: 8000, likely: 9500, max: 12000 },
    },
    isRecommended: false,
    highlights: ['Najlepsze pokrycie kamer', 'Tylko 1 przestawka', 'Najszybsza realizacja', 'Premium ekipa'],
    tradeoffs: ['Najwyższy koszt', 'Większa ekipa'],
  };

  return {
    sessionId: 'session-mock-1',
    options: [optionA, optionB, optionC],
    smartQuestions: [
      {
        id: 'coverage_preference',
        question: 'Prefer faster shoot or higher coverage?',
        questionPl: 'Preferujesz szybsze zdjęcia czy lepsze pokrycie kamer?',
        type: 'single_choice',
        options: [
          { value: 'budget', label: 'Faster / Lower cost', labelPl: 'Szybciej / Taniej', priceImpact: 'cheaper' },
          { value: 'balanced', label: 'Balanced', labelPl: 'Zrównoważone', priceImpact: 'neutral' },
          { value: 'premium', label: 'Maximum coverage', labelPl: 'Maksymalne pokrycie', priceImpact: 'premium' },
        ],
        impactScore: 85,
        affectsFields: ['cameraCount', 'setupCount'],
        defaultValue: 'balanced',
      },
    ],
    comparisonMatrix: {
      variants: [
        {
          variant: 'A',
          totalDuration: 480,
          setupCount: 5,
          przestawkaCount: 4,
          cameraCount: 1,
          crewCount: 3,
          estimatedCost: 5200,
          coverageScore: 0.5,
          overtimeRisk: 'medium',
        },
        {
          variant: 'B',
          totalDuration: 510,
          setupCount: 3,
          przestawkaCount: 2,
          cameraCount: 2,
          crewCount: 5,
          estimatedCost: 6500,
          coverageScore: 0.75,
          overtimeRisk: 'low',
        },
        {
          variant: 'C',
          totalDuration: 420,
          setupCount: 2,
          przestawkaCount: 1,
          cameraCount: 3,
          crewCount: 7,
          estimatedCost: 9500,
          coverageScore: 0.95,
          overtimeRisk: 'low',
        },
      ],
    },
  };
}
