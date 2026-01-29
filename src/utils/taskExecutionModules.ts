import { OrderTask, TaskExecutionModuleType } from '../App';

/**
 * Infers the execution module type based on task name and type
 * This determines what UI module and deliverable format the task requires
 */
export function inferTaskExecutionModuleType(task: OrderTask): TaskExecutionModuleType {
  const nameLower = task.name.toLowerCase();
  const type = task.type;

  // Screenplay / Script
  if (
    nameLower.includes('scenariusz') ||
    nameLower.includes('screenplay') ||
    nameLower.includes('script')
  ) {
    return 'SCREENPLAY';
  }

  // Shot List
  if (
    nameLower.includes('shot list') ||
    nameLower.includes('lista ujęć') ||
    nameLower.includes('lista ujec') ||
    nameLower.includes('plan zdjęć') ||
    nameLower.includes('plan zdjec')
  ) {
    return 'SHOT_LIST';
  }

  // Brief
  if (
    nameLower.includes('brief') ||
    nameLower.includes('briefing')
  ) {
    return 'BRIEF';
  }

  // Moodboard
  if (
    nameLower.includes('moodboard') ||
    nameLower.includes('referencje') ||
    nameLower.includes('references') ||
    nameLower.includes('mood board')
  ) {
    return 'MOODBOARD';
  }

  // Production Docs
  if (
    nameLower.includes('dokumenty') ||
    nameLower.includes('call sheet') ||
    nameLower.includes('harmonogram') ||
    nameLower.includes('schedule') ||
    nameLower.includes('kontrakt')
  ) {
    return 'PRODUCTION_DOCS';
  }

  // Shoot Day
  if (
    (type === 'shoot' || type === 'photo') &&
    (nameLower.includes('dzień') ||
     nameLower.includes('dzien') ||
     nameLower.includes('day') ||
     nameLower.includes('zdjęcia') ||
     nameLower.includes('zdjecia') ||
     nameLower.includes('shoot'))
  ) {
    return 'SHOOT_DAY';
  }

  // Editing
  if (
    type === 'edit' ||
    nameLower.includes('montaż') ||
    nameLower.includes('montaz') ||
    nameLower.includes('edit') ||
    nameLower.includes('cut')
  ) {
    return 'EDITING';
  }

  // Color Grading
  if (
    type === 'color' ||
    nameLower.includes('color') ||
    nameLower.includes('grading') ||
    nameLower.includes('kolor')
  ) {
    return 'COLOR_GRADING';
  }

  // Sound Design
  if (
    type === 'sound' ||
    nameLower.includes('sound') ||
    nameLower.includes('audio') ||
    nameLower.includes('dźwięk') ||
    nameLower.includes('dzwiek') ||
    nameLower.includes('mix')
  ) {
    return 'SOUND_DESIGN';
  }

  // Delivery / Export
  if (
    type === 'export' ||
    nameLower.includes('delivery') ||
    nameLower.includes('export') ||
    nameLower.includes('dostawa') ||
    nameLower.includes('finalizacja')
  ) {
    return 'DELIVERY_EXPORT';
  }

  // Client Review
  if (
    type === 'review' ||
    task.taskOwnerType === 'CLIENT' ||
    nameLower.includes('review') ||
    nameLower.includes('akceptacja') ||
    nameLower.includes('zatwierdzenie')
  ) {
    return 'CLIENT_REVIEW';
  }

  // Default to generic checklist for preproduction
  if (type === 'preproduction') {
    return 'GENERIC_CHECKLIST';
  }

  // Default to other
  return 'OTHER';
}

/**
 * Get display name for execution module type
 */
export function getExecutionModuleDisplayName(type: TaskExecutionModuleType): string {
  const names: Record<TaskExecutionModuleType, string> = {
    SCREENPLAY: 'Screenplay / Script',
    SHOT_LIST: 'Shot List',
    BRIEF: 'Creative Brief',
    MOODBOARD: 'Moodboard / References',
    PRODUCTION_DOCS: 'Production Documents',
    SHOOT_DAY: 'Shoot Day Execution',
    EDITING: 'Video Editing',
    COLOR_GRADING: 'Color Grading',
    SOUND_DESIGN: 'Sound Design',
    DELIVERY_EXPORT: 'Final Delivery',
    CLIENT_REVIEW: 'Client Review',
    GENERIC_CHECKLIST: 'Task Checklist',
    FILE_DELIVERY: 'File Delivery',
    OTHER: 'Other',
  };
  return names[type];
}

/**
 * Get icon for execution module type
 */
export function getExecutionModuleIcon(type: TaskExecutionModuleType): string {
  const icons: Record<TaskExecutionModuleType, string> = {
    SCREENPLAY: '📝',
    SHOT_LIST: '🎬',
    BRIEF: '📋',
    MOODBOARD: '🎨',
    PRODUCTION_DOCS: '📄',
    SHOOT_DAY: '🎥',
    EDITING: '✂️',
    COLOR_GRADING: '🌈',
    SOUND_DESIGN: '🔊',
    DELIVERY_EXPORT: '📦',
    CLIENT_REVIEW: '✓',
    GENERIC_CHECKLIST: '☑️',
    FILE_DELIVERY: '📁',
    OTHER: '•',
  };
  return icons[type];
}
