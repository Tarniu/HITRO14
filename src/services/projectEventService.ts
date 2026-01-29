/**
 * Project Event Service - Centralized event management
 * 
 * Now integrated with HITRO Backend Event Store
 */

import { ProjectEvent, ProjectEventType, ProjectEventResponsibility } from '../types/projectEvents';
import { emitEvent } from '../hooks/useEventEmitter';

// In-memory store (production: Supabase)
const projectEvents = new Map<string, ProjectEvent[]>();

// Create project event
export function createProjectEvent(
  event: Omit<ProjectEvent, 'id' | 'createdAt'>
): ProjectEvent {
  const newEvent: ProjectEvent = {
    ...event,
    id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };

  // Add to project events
  const events = projectEvents.get(event.projectId) || [];
  events.unshift(newEvent);
  projectEvents.set(event.projectId, events);

  // Save to localStorage
  saveEventsToStorage();

  // 🔥 Emit to HITRO Backend Event Store (async, fire-and-forget)
  emitEvent('project_event_created', {
    projectId: event.projectId,
    eventType: event.type,
    title: event.title,
    description: event.description,
    responsibility: event.responsibility,
  }).catch(() => {}); // Silent fail - don't block UI

  console.log(`✅ Project event created: ${event.type} for project ${event.projectId}`);
  return newEvent;
}

// Get events for project
export function getProjectEvents(projectId: string): ProjectEvent[] {
  return projectEvents.get(projectId) || [];
}

// Get single event
export function getProjectEvent(eventId: string): ProjectEvent | undefined {
  for (const events of projectEvents.values()) {
    const event = events.find((e) => e.id === eventId);
    if (event) return event;
  }
  return undefined;
}

// Update event
export function updateProjectEvent(
  eventId: string,
  updates: Partial<ProjectEvent>
): ProjectEvent | null {
  for (const [projectId, events] of projectEvents.entries()) {
    const eventIndex = events.findIndex((e) => e.id === eventId);
    if (eventIndex !== -1) {
      events[eventIndex] = { ...events[eventIndex], ...updates };
      projectEvents.set(projectId, events);
      saveEventsToStorage();
      return events[eventIndex];
    }
  }
  return null;
}

// Delete event
export function deleteProjectEvent(eventId: string): boolean {
  for (const [projectId, events] of projectEvents.entries()) {
    const eventIndex = events.findIndex((e) => e.id === eventId);
    if (eventIndex !== -1) {
      events.splice(eventIndex, 1);
      projectEvents.set(projectId, events);
      saveEventsToStorage();
      return true;
    }
  }
  return false;
}

// Resolve event
export function resolveProjectEvent(
  eventId: string,
  resolvedByUserId: string,
  resolutionNotes?: string
): ProjectEvent | null {
  return updateProjectEvent(eventId, {
    resolved: true,
    resolvedAt: new Date().toISOString(),
    resolvedByUserId,
    resolutionNotes,
  });
}

// Get events by type
export function getEventsByType(
  projectId: string,
  type: ProjectEventType
): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => e.type === type);
}

// Get events by responsibility
export function getEventsByResponsibility(
  projectId: string,
  responsibility: ProjectEventResponsibility
): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => e.responsibility === responsibility);
}

// Get unresolved events
export function getUnresolvedEvents(projectId: string): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => !e.resolved);
}

// Get events with timeline impact
export function getEventsWithTimelineImpact(projectId: string): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => e.impactOnTimelineDays !== 0);
}

// Get events that can generate additional fees
export function getEventsWithFeeGeneration(projectId: string): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => !e.relatedAdditionalFeeId); // Events without fee yet
}

// Calculate total timeline impact
export function calculateTotalTimelineImpact(projectId: string): number {
  const events = getProjectEvents(projectId);
  return events.reduce((total, event) => total + (event.impactOnTimelineDays || 0), 0);
}

// Get events affecting specific task
export function getEventsAffectingTask(projectId: string, taskId: string): ProjectEvent[] {
  const events = getProjectEvents(projectId);
  return events.filter((e) => e.relatedTaskIds?.includes(taskId));
}

// Link event to additional fee
export function linkEventToAdditionalFee(
  eventId: string,
  additionalFeeId: string
): ProjectEvent | null {
  return updateProjectEvent(eventId, {
    relatedAdditionalFeeId: additionalFeeId,
  });
}

// Save to localStorage
function saveEventsToStorage(): void {
  try {
    const eventsArray = Array.from(projectEvents.entries());
    localStorage.setItem('projectEvents', JSON.stringify(eventsArray));
  } catch (error) {
    console.error('Failed to save project events:', error);
  }
}

// Load from localStorage
export function loadProjectEvents(): void {
  try {
    const stored = localStorage.getItem('projectEvents');
    if (stored) {
      const eventsArray = JSON.parse(stored);
      eventsArray.forEach(([projectId, events]: [string, ProjectEvent[]]) => {
        projectEvents.set(projectId, events);
      });
      console.log(`✅ Loaded events for ${projectEvents.size} projects`);
    }
  } catch (error) {
    console.error('Failed to load project events:', error);
  }
}

// Initialize
loadProjectEvents();

export default {
  createProjectEvent,
  getProjectEvents,
  getProjectEvent,
  updateProjectEvent,
  deleteProjectEvent,
  resolveProjectEvent,
  getEventsByType,
  getEventsByResponsibility,
  getUnresolvedEvents,
  getEventsWithTimelineImpact,
  getEventsWithFeeGeneration,
  calculateTotalTimelineImpact,
  getEventsAffectingTask,
  linkEventToAdditionalFee,
};
