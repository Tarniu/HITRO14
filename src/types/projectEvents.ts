import { User } from '../App';

export type ProjectEventType =
  | 'UNFORESEEN' // Nieprzewidziane wydarzenie
  | 'CLIENT_DECISION_CHANGE' // Zmiana decyzji klienta
  | 'CLIENT_DELAY' // Opóźnienie po stronie klienta
  | 'TALENT_ISSUE' // Problem z talent
  | 'SCOPE_CHANGE' // Zmiana zakresu
  | 'THIRD_PARTY_COST_INCREASE' // Wzrost kosztów third-party
  | 'FORCE_MAJEURE' // Siła wyższa
  | 'SCHEDULE_CHANGE' // Zmiana harmonogramu
  | 'LOCATION_ISSUE' // Problem z lokacją
  | 'EQUIPMENT_FAILURE' // Awaria sprzętu
  | 'WEATHER_ISSUE' // Problem z pogodą
  | 'APPROVAL_DELAY' // Opóźnienie w zatwierdzeniach
  | 'RESOURCE_UNAVAILABLE' // Niedostępność zasobów
  | 'TECHNICAL_ISSUE' // Problem techniczny
  | 'BUDGET_ADJUSTMENT' // Korekta budżetu
  | 'MILESTONE_REACHED' // Osiągnięcie milestone
  | 'PROJECT_RESUMED' // Wznowienie projektu
  | 'PROJECT_PAUSED' // Wstrzymanie projektu
  | 'OTHER'; // Inne

export type ProjectEventResponsibility =
  | 'CLIENT' // Odpowiedzialność klienta
  | 'TALENT' // Odpowiedzialność talent/wykonawcy
  | 'ADMIN' // Odpowiedzialność HITRO/admin
  | 'THIRD_PARTY' // Odpowiedzialność strony trzeciej
  | 'FORCE_MAJEURE' // Siła wyższa (nikt)
  | 'SHARED'; // Wspólna odpowiedzialność

export type ProjectEvent = {
  id: string;
  projectId: string;
  type: ProjectEventType;
  responsibility: ProjectEventResponsibility;
  title: string;
  description: string;
  createdByUserId: string;
  createdAt: string;

  // Impact on project
  impactOnTimelineDays: number; // +/- dni (0 = brak wpływu)
  relatedTaskIds?: string[]; // Powiązane taski
  relatedAdditionalFeeId?: string; // Powiązany koszt dodatkowy

  // Metadata
  metadata?: {
    previousDate?: string;
    newDate?: string;
    affectedMilestones?: string[];
    estimatedCost?: number;
    currency?: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    [key: string]: any;
  };

  // Resolution
  resolved?: boolean;
  resolvedAt?: string;
  resolvedByUserId?: string;
  resolutionNotes?: string;
};

// Configuration for event types
export type ProjectEventConfig = {
  type: ProjectEventType;
  label: { pl: string; en: string };
  icon: string;
  defaultResponsibility: ProjectEventResponsibility;
  canGenerateAdditionalFee: boolean; // Czy może generować koszty dodatkowe
  severity: 'low' | 'medium' | 'high' | 'critical';
  color: {
    bg: string;
    text: string;
    border: string;
  };
};

// All event types configuration
export const PROJECT_EVENT_CONFIGS: Record<ProjectEventType, ProjectEventConfig> = {
  UNFORESEEN: {
    type: 'UNFORESEEN',
    label: { pl: 'Nieprzewidziane wydarzenie', en: 'Unforeseen Event' },
    icon: '⚠️',
    defaultResponsibility: 'FORCE_MAJEURE',
    canGenerateAdditionalFee: true,
    severity: 'high',
    color: { bg: 'bg-orange-50', text: 'text-orange-900', border: 'border-orange-200' },
  },
  CLIENT_DECISION_CHANGE: {
    type: 'CLIENT_DECISION_CHANGE',
    label: { pl: 'Zmiana decyzji klienta', en: 'Client Decision Change' },
    icon: '🔄',
    defaultResponsibility: 'CLIENT',
    canGenerateAdditionalFee: true,
    severity: 'medium',
    color: { bg: 'bg-blue-50', text: 'text-blue-900', border: 'border-blue-200' },
  },
  CLIENT_DELAY: {
    type: 'CLIENT_DELAY',
    label: { pl: 'Opóźnienie klienta', en: 'Client Delay' },
    icon: '⏱️',
    defaultResponsibility: 'CLIENT',
    canGenerateAdditionalFee: true,
    severity: 'medium',
    color: { bg: 'bg-yellow-50', text: 'text-yellow-900', border: 'border-yellow-200' },
  },
  TALENT_ISSUE: {
    type: 'TALENT_ISSUE',
    label: { pl: 'Problem z talent', en: 'Talent Issue' },
    icon: '👤',
    defaultResponsibility: 'TALENT',
    canGenerateAdditionalFee: false,
    severity: 'high',
    color: { bg: 'bg-purple-50', text: 'text-purple-900', border: 'border-purple-200' },
  },
  SCOPE_CHANGE: {
    type: 'SCOPE_CHANGE',
    label: { pl: 'Zmiana zakresu', en: 'Scope Change' },
    icon: '📝',
    defaultResponsibility: 'CLIENT',
    canGenerateAdditionalFee: true,
    severity: 'high',
    color: { bg: 'bg-indigo-50', text: 'text-indigo-900', border: 'border-indigo-200' },
  },
  THIRD_PARTY_COST_INCREASE: {
    type: 'THIRD_PARTY_COST_INCREASE',
    label: { pl: 'Wzrost kosztów third-party', en: 'Third-Party Cost Increase' },
    icon: '💰',
    defaultResponsibility: 'THIRD_PARTY',
    canGenerateAdditionalFee: true,
    severity: 'medium',
    color: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200' },
  },
  FORCE_MAJEURE: {
    type: 'FORCE_MAJEURE',
    label: { pl: 'Siła wyższa', en: 'Force Majeure' },
    icon: '🌩️',
    defaultResponsibility: 'FORCE_MAJEURE',
    canGenerateAdditionalFee: true,
    severity: 'critical',
    color: { bg: 'bg-red-50', text: 'text-red-900', border: 'border-red-200' },
  },
  SCHEDULE_CHANGE: {
    type: 'SCHEDULE_CHANGE',
    label: { pl: 'Zmiana harmonogramu', en: 'Schedule Change' },
    icon: '📅',
    defaultResponsibility: 'SHARED',
    canGenerateAdditionalFee: false,
    severity: 'medium',
    color: { bg: 'bg-cyan-50', text: 'text-cyan-900', border: 'border-cyan-200' },
  },
  LOCATION_ISSUE: {
    type: 'LOCATION_ISSUE',
    label: { pl: 'Problem z lokacją', en: 'Location Issue' },
    icon: '📍',
    defaultResponsibility: 'CLIENT',
    canGenerateAdditionalFee: true,
    severity: 'high',
    color: { bg: 'bg-rose-50', text: 'text-rose-900', border: 'border-rose-200' },
  },
  EQUIPMENT_FAILURE: {
    type: 'EQUIPMENT_FAILURE',
    label: { pl: 'Awaria sprzętu', en: 'Equipment Failure' },
    icon: '🔧',
    defaultResponsibility: 'ADMIN',
    canGenerateAdditionalFee: false,
    severity: 'high',
    color: { bg: 'bg-gray-50', text: 'text-gray-900', border: 'border-gray-200' },
  },
  WEATHER_ISSUE: {
    type: 'WEATHER_ISSUE',
    label: { pl: 'Problem z pogodą', en: 'Weather Issue' },
    icon: '🌦️',
    defaultResponsibility: 'FORCE_MAJEURE',
    canGenerateAdditionalFee: true,
    severity: 'high',
    color: { bg: 'bg-sky-50', text: 'text-sky-900', border: 'border-sky-200' },
  },
  APPROVAL_DELAY: {
    type: 'APPROVAL_DELAY',
    label: { pl: 'Opóźnienie w zatwierdzeniach', en: 'Approval Delay' },
    icon: '✋',
    defaultResponsibility: 'CLIENT',
    canGenerateAdditionalFee: true,
    severity: 'medium',
    color: { bg: 'bg-orange-50', text: 'text-orange-900', border: 'border-orange-200' },
  },
  RESOURCE_UNAVAILABLE: {
    type: 'RESOURCE_UNAVAILABLE',
    label: { pl: 'Niedostępność zasobów', en: 'Resource Unavailable' },
    icon: '🚫',
    defaultResponsibility: 'THIRD_PARTY',
    canGenerateAdditionalFee: true,
    severity: 'high',
    color: { bg: 'bg-red-50', text: 'text-red-900', border: 'border-red-200' },
  },
  TECHNICAL_ISSUE: {
    type: 'TECHNICAL_ISSUE',
    label: { pl: 'Problem techniczny', en: 'Technical Issue' },
    icon: '💻',
    defaultResponsibility: 'ADMIN',
    canGenerateAdditionalFee: false,
    severity: 'medium',
    color: { bg: 'bg-slate-50', text: 'text-slate-900', border: 'border-slate-200' },
  },
  BUDGET_ADJUSTMENT: {
    type: 'BUDGET_ADJUSTMENT',
    label: { pl: 'Korekta budżetu', en: 'Budget Adjustment' },
    icon: '💵',
    defaultResponsibility: 'SHARED',
    canGenerateAdditionalFee: false,
    severity: 'low',
    color: { bg: 'bg-green-50', text: 'text-green-900', border: 'border-green-200' },
  },
  MILESTONE_REACHED: {
    type: 'MILESTONE_REACHED',
    label: { pl: 'Osiągnięcie milestone', en: 'Milestone Reached' },
    icon: '🎉',
    defaultResponsibility: 'ADMIN',
    canGenerateAdditionalFee: false,
    severity: 'low',
    color: { bg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-200' },
  },
  PROJECT_RESUMED: {
    type: 'PROJECT_RESUMED',
    label: { pl: 'Wznowienie projektu', en: 'Project Resumed' },
    icon: '▶️',
    defaultResponsibility: 'ADMIN',
    canGenerateAdditionalFee: false,
    severity: 'low',
    color: { bg: 'bg-teal-50', text: 'text-teal-900', border: 'border-teal-200' },
  },
  PROJECT_PAUSED: {
    type: 'PROJECT_PAUSED',
    label: { pl: 'Wstrzymanie projektu', en: 'Project Paused' },
    icon: '⏸️',
    defaultResponsibility: 'SHARED',
    canGenerateAdditionalFee: false,
    severity: 'medium',
    color: { bg: 'bg-gray-50', text: 'text-gray-900', border: 'border-gray-200' },
  },
  OTHER: {
    type: 'OTHER',
    label: { pl: 'Inne', en: 'Other' },
    icon: '📌',
    defaultResponsibility: 'SHARED',
    canGenerateAdditionalFee: false,
    severity: 'low',
    color: { bg: 'bg-neutral-50', text: 'text-neutral-900', border: 'border-neutral-200' },
  },
};

// Responsibility labels
export const RESPONSIBILITY_LABELS: Record<
  ProjectEventResponsibility,
  { pl: string; en: string; color: string }
> = {
  CLIENT: {
    pl: 'Klient',
    en: 'Client',
    color: 'bg-blue-100 text-blue-800',
  },
  TALENT: {
    pl: 'Talent',
    en: 'Talent',
    color: 'bg-purple-100 text-purple-800',
  },
  ADMIN: {
    pl: 'HITRO',
    en: 'HITRO',
    color: 'bg-indigo-100 text-indigo-800',
  },
  THIRD_PARTY: {
    pl: 'Strona trzecia',
    en: 'Third Party',
    color: 'bg-amber-100 text-amber-800',
  },
  FORCE_MAJEURE: {
    pl: 'Siła wyższa',
    en: 'Force Majeure',
    color: 'bg-red-100 text-red-800',
  },
  SHARED: {
    pl: 'Wspólna',
    en: 'Shared',
    color: 'bg-gray-100 text-gray-800',
  },
};

// Helper: Check if event is relevant for user role
export function isEventRelevantForRole(
  event: ProjectEvent,
  userRole: 'client' | 'talent' | 'admin'
): boolean {
  // Admin sees everything
  if (userRole === 'admin') return true;

  const config = PROJECT_EVENT_CONFIGS[event.type];

  // Client sees events that affect:
  // - Delivery dates
  // - Their tasks
  // - Additional costs
  if (userRole === 'client') {
    return (
      event.impactOnTimelineDays !== 0 ||
      event.relatedAdditionalFeeId !== undefined ||
      config.canGenerateAdditionalFee ||
      event.responsibility === 'CLIENT'
    );
  }

  // Talent sees events that affect:
  // - Their tasks
  // - Shooting days
  // - Expected deadlines
  if (userRole === 'talent') {
    return (
      event.impactOnTimelineDays !== 0 ||
      (event.relatedTaskIds && event.relatedTaskIds.length > 0) ||
      ['SCHEDULE_CHANGE', 'LOCATION_ISSUE', 'WEATHER_ISSUE'].includes(event.type)
    );
  }

  return false;
}

// Helper: Filter events for role
export function filterEventsForRole(
  events: ProjectEvent[],
  userRole: 'client' | 'talent' | 'admin'
): ProjectEvent[] {
  return events.filter((event) => isEventRelevantForRole(event, userRole));
}

// Helper: Get severity badge color
export function getSeverityColor(severity: 'low' | 'medium' | 'high' | 'critical'): string {
  switch (severity) {
    case 'critical':
      return 'bg-red-600 text-white';
    case 'high':
      return 'bg-orange-600 text-white';
    case 'medium':
      return 'bg-yellow-600 text-white';
    case 'low':
      return 'bg-green-600 text-white';
  }
}

// Helper: Format timeline impact
export function formatTimelineImpact(days: number, language: 'pl' | 'en' = 'pl'): string {
  if (days === 0) {
    return language === 'pl' ? 'Brak wpływu' : 'No impact';
  }

  const absValue = Math.abs(days);
  const dayLabel =
    language === 'pl'
      ? absValue === 1
        ? 'dzień'
        : absValue < 5
        ? 'dni'
        : 'dni'
      : absValue === 1
      ? 'day'
      : 'days';

  if (days > 0) {
    return language === 'pl'
      ? `+${days} ${dayLabel} (opóźnienie)`
      : `+${days} ${dayLabel} (delay)`;
  } else {
    return language === 'pl'
      ? `${days} ${dayLabel} (przyspieszenie)`
      : `${days} ${dayLabel} (acceleration)`;
  }
}

// Timeline update proposal
export type TimelineUpdateProposal = {
  eventId: string;
  eventTitle: string;
  impactDays: number;
  affectedMilestones: Array<{
    milestoneId: string;
    milestoneName: string;
    currentDate: string;
    proposedDate: string;
  }>;
  affectedTasks: Array<{
    taskId: string;
    taskName: string;
    currentEndDate: string;
    proposedEndDate: string;
  }>;
  reason: string;
};
