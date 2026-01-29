/**
 * HITRO Task Templates Library
 * 
 * Global library of all reusable task types.
 * These are the "LEGO blocks" that we use to build packages and orders.
 */

import { TaskTemplate } from '../types/taskLibrary';

// ============================================
// SCREENPLAY TASKS
// ============================================

export const screenplayTasks: TaskTemplate[] = [
  {
    id: 'screenplay_brief_analysis',
    name: 'Brief Analysis & Concept',
    description: 'Initial brief analysis and creative concept development',
    category: 'screenplay',
    defaultTabType: 'screenplay',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'copywriter',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['creative', 'planning'],
    estimatedHours: 4,
    notesInternal: 'Analyze client brief, develop initial concept direction',
  },
  {
    id: 'screenplay_draft_v1',
    name: 'Screenplay - Draft v1',
    description: 'First complete screenplay draft',
    category: 'screenplay',
    defaultTabType: 'screenplay',
    defaultDurationDays: 3,
    defaultAssigneeRole: 'copywriter',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['creative', 'critical'],
    estimatedHours: 8,
    typicalDependencies: ['screenplay_brief_analysis'],
  },
  {
    id: 'screenplay_revision_client',
    name: 'Screenplay - Client Revisions',
    description: 'Revisions based on client feedback',
    category: 'revision',
    defaultTabType: 'screenplay',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'copywriter',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['revision'],
    estimatedHours: 4,
    typicalDependencies: ['screenplay_draft_v1'],
  },
  {
    id: 'screenplay_final_polish',
    name: 'Screenplay - Final Polish',
    description: 'Final screenplay refinement and polish',
    category: 'screenplay',
    defaultTabType: 'screenplay',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'copywriter',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['finalization'],
    estimatedHours: 2,
  },
];

// ============================================
// PRODUCTION / PRE-PRODUCTION TASKS
// ============================================

export const productionTasks: TaskTemplate[] = [
  {
    id: 'production_shotlist',
    name: 'Shot List Creation',
    description: 'Detailed shot list and shooting plan',
    category: 'production',
    defaultTabType: 'shotlist',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'director',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['planning', 'technical'],
    estimatedHours: 4,
  },
  {
    id: 'production_location_scout',
    name: 'Location Scouting',
    description: 'Finding and securing shooting locations',
    category: 'production',
    defaultTabType: 'locations',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'producer',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['logistics'],
    estimatedHours: 8,
  },
  {
    id: 'production_casting',
    name: 'Casting & Talent Selection',
    description: 'Actor casting and talent selection',
    category: 'acting',
    defaultTabType: 'actors',
    defaultDurationDays: 3,
    defaultAssigneeRole: 'casting_director',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['creative', 'casting'],
    estimatedHours: 12,
  },
  {
    id: 'production_gear_prep',
    name: 'Equipment Preparation',
    description: 'Preparing and checking all camera gear and equipment',
    category: 'production',
    defaultTabType: 'gear',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'camera_operator',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['technical', 'logistics'],
    estimatedHours: 4,
  },
  {
    id: 'production_design_planning',
    name: 'Production Design Planning',
    description: 'Visual style, colors, props planning',
    category: 'production',
    defaultTabType: 'production_design',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'production_designer',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['creative', 'visual'],
    estimatedHours: 8,
  },
];

// ============================================
// SHOOTING TASKS
// ============================================

export const shootingTasks: TaskTemplate[] = [
  {
    id: 'shooting_day_1',
    name: 'Shooting Day 1',
    description: 'First day of principal photography',
    category: 'shooting',
    defaultTabType: 'overview',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'director',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['production', 'critical'],
    estimatedHours: 10,
  },
  {
    id: 'shooting_day_2',
    name: 'Shooting Day 2',
    description: 'Second day of principal photography',
    category: 'shooting',
    defaultTabType: 'overview',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'director',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['production', 'critical'],
    estimatedHours: 10,
  },
  {
    id: 'shooting_broll',
    name: 'B-Roll & Supplementary Footage',
    description: 'Additional B-roll and supplementary shots',
    category: 'shooting',
    defaultTabType: 'overview',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'camera_operator',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['production'],
    estimatedHours: 6,
  },
];

// ============================================
// EDITING TASKS
// ============================================

export const editingTasks: TaskTemplate[] = [
  {
    id: 'edit_assembly_cut',
    name: 'Assembly Cut',
    description: 'First rough assembly of footage',
    category: 'editing',
    defaultTabType: 'editing',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'editor',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['post-production', 'editing'],
    estimatedHours: 12,
  },
  {
    id: 'edit_rough_cut',
    name: 'Rough Cut',
    description: 'Refined rough cut with basic pacing',
    category: 'editing',
    defaultTabType: 'editing',
    defaultDurationDays: 3,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['post-production', 'editing', 'critical'],
    estimatedHours: 16,
    typicalDependencies: ['edit_assembly_cut'],
  },
  {
    id: 'edit_fine_cut',
    name: 'Fine Cut',
    description: 'Polished edit with timing and transitions',
    category: 'editing',
    defaultTabType: 'editing',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['post-production', 'editing', 'critical'],
    estimatedHours: 12,
    typicalDependencies: ['edit_rough_cut'],
  },
  {
    id: 'edit_revision_round',
    name: 'Edit Revision Round',
    description: 'Client-requested editing changes',
    category: 'revision',
    defaultTabType: 'editing',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['revision', 'editing'],
    estimatedHours: 8,
  },
];

// ============================================
// COLOR GRADING TASKS
// ============================================

export const colorTasks: TaskTemplate[] = [
  {
    id: 'color_grading_initial',
    name: 'Color Grading - Initial Pass',
    description: 'First color grading pass',
    category: 'color',
    defaultTabType: 'editing',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'colorist',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['post-production', 'color'],
    estimatedHours: 10,
  },
  {
    id: 'color_grading_revisions',
    name: 'Color Grading - Revisions',
    description: 'Color grading adjustments based on feedback',
    category: 'revision',
    defaultTabType: 'editing',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'colorist',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['revision', 'color'],
    estimatedHours: 4,
  },
];

// ============================================
// SOUND TASKS
// ============================================

export const soundTasks: TaskTemplate[] = [
  {
    id: 'sound_design',
    name: 'Sound Design',
    description: 'Sound effects and foley design',
    category: 'sound',
    defaultTabType: 'sound',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'sound_designer',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['post-production', 'sound'],
    estimatedHours: 10,
  },
  {
    id: 'sound_music_composition',
    name: 'Music Composition',
    description: 'Original music composition',
    category: 'sound',
    defaultTabType: 'sound',
    defaultDurationDays: 3,
    defaultAssigneeRole: 'composer',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['creative', 'sound'],
    estimatedHours: 16,
  },
  {
    id: 'sound_mixing',
    name: 'Sound Mixing',
    description: 'Final audio mix and balancing',
    category: 'sound',
    defaultTabType: 'sound',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'sound_mixer',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['post-production', 'sound', 'finalization'],
    estimatedHours: 10,
    typicalDependencies: ['sound_design'],
  },
];

// ============================================
// DELIVERY TASKS
// ============================================

export const deliveryTasks: TaskTemplate[] = [
  {
    id: 'delivery_export_master',
    name: 'Master Export (4K)',
    description: 'Export master file in 4K resolution',
    category: 'delivery',
    defaultTabType: 'delivery',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['delivery', 'technical'],
    estimatedHours: 2,
  },
  {
    id: 'delivery_export_web',
    name: 'Web-Optimized Export (1080p)',
    description: 'Export optimized for web playback',
    category: 'delivery',
    defaultTabType: 'delivery',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['delivery', 'technical'],
    estimatedHours: 1,
  },
  {
    id: 'delivery_vertical_cut',
    name: 'Vertical Cut (9:16)',
    description: 'Vertical format for social media',
    category: 'delivery',
    defaultTabType: 'delivery',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['delivery', 'social'],
    estimatedHours: 3,
  },
  {
    id: 'delivery_subtitles',
    name: 'Subtitles & Closed Captions',
    description: 'Creating subtitles and CC files',
    category: 'delivery',
    defaultTabType: 'delivery',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'editor',
    isClientVisible: true,
    requiresClientApproval: false,
    tags: ['delivery', 'accessibility'],
    estimatedHours: 4,
  },
];

// ============================================
// REVIEW & APPROVAL TASKS
// ============================================

export const reviewTasks: TaskTemplate[] = [
  {
    id: 'review_internal_qa',
    name: 'Internal QA Review',
    description: 'Internal quality assurance check',
    category: 'review',
    defaultTabType: 'overview',
    defaultDurationDays: 1,
    defaultAssigneeRole: 'producer',
    isClientVisible: false,
    requiresClientApproval: false,
    tags: ['qa', 'internal'],
    estimatedHours: 2,
  },
  {
    id: 'review_client_final',
    name: 'Client Final Approval',
    description: 'Final client review and approval',
    category: 'review',
    defaultTabType: 'overview',
    defaultDurationDays: 2,
    defaultAssigneeRole: 'producer',
    isClientVisible: true,
    requiresClientApproval: true,
    tags: ['critical', 'approval'],
    estimatedHours: 1,
  },
];

// ============================================
// CONSOLIDATED LIBRARY
// ============================================

export const allTaskTemplates: TaskTemplate[] = [
  ...screenplayTasks,
  ...productionTasks,
  ...shootingTasks,
  ...editingTasks,
  ...colorTasks,
  ...soundTasks,
  ...deliveryTasks,
  ...reviewTasks,
];

// Export by category for easy filtering
export const taskTemplatesByCategory = {
  screenplay: screenplayTasks,
  production: productionTasks,
  shooting: shootingTasks,
  editing: editingTasks,
  color: colorTasks,
  sound: soundTasks,
  delivery: deliveryTasks,
  review: reviewTasks,
};

// Helper: Get template by ID
export function getTaskTemplateById(id: string): TaskTemplate | undefined {
  return allTaskTemplates.find(t => t.id === id);
}

// Helper: Get templates by category
export function getTaskTemplatesByCategory(category: string): TaskTemplate[] {
  return allTaskTemplates.filter(t => t.category === category);
}

// Helper: Get templates by tab type
export function getTaskTemplatesByTab(tabType: string): TaskTemplate[] {
  return allTaskTemplates.filter(t => t.defaultTabType === tabType);
}
