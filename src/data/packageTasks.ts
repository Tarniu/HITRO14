/**
 * HITRO Package Tasks Configuration
 * 
 * This connects PACKAGES with TASK_TEMPLATES.
 * Each package has a list of tasks (from the library) with configuration.
 */

import { PackageTask } from '../types/taskLibrary';

// ============================================
// EXPLAINER VIDEO 90s - Task Configuration
// ============================================

export const explainer90sTasks: PackageTask[] = [
  {
    id: 'pkg_exp90_1',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'screenplay_brief_analysis',
    isRequired: true,
    isOptional: false,
    orderIndex: 0,
    quantity: 1,
  },
  {
    id: 'pkg_exp90_2',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'screenplay_draft_v1',
    isRequired: true,
    isOptional: false,
    orderIndex: 1,
    quantity: 1,
  },
  {
    id: 'pkg_exp90_3',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'screenplay_revision_client',
    isRequired: true,
    isOptional: false,
    orderIndex: 2,
    quantity: 2, // 2 rounds of revisions
    notes: 'Includes 2 rounds of client revisions',
  },
  {
    id: 'pkg_exp90_4',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'production_shotlist',
    isRequired: true,
    isOptional: false,
    orderIndex: 3,
    quantity: 1,
  },
  {
    id: 'pkg_exp90_5',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'shooting_day_1',
    isRequired: true,
    isOptional: false,
    orderIndex: 4,
    quantity: 1,
    customName: 'Voiceover Recording Session',
    customDurationDays: 0.5,
  },
  {
    id: 'pkg_exp90_6',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'edit_rough_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 5,
    quantity: 1,
    customName: 'Motion Graphics & Animation',
    customDurationDays: 4,
  },
  {
    id: 'pkg_exp90_7',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'sound_mixing',
    isRequired: true,
    isOptional: false,
    orderIndex: 6,
    quantity: 1,
    customName: 'Sound Design & Music',
  },
  {
    id: 'pkg_exp90_8',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'edit_revision_round',
    isRequired: true,
    isOptional: false,
    orderIndex: 7,
    quantity: 2,
    notes: '2 rounds of final revisions',
  },
  {
    id: 'pkg_exp90_9',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'delivery_export_master',
    isRequired: true,
    isOptional: false,
    orderIndex: 8,
    quantity: 1,
  },
  {
    id: 'pkg_exp90_10',
    packageId: 'saas-explainer-90s',
    taskTemplateId: 'delivery_export_web',
    isRequired: true,
    isOptional: false,
    orderIndex: 9,
    quantity: 1,
  },
];

// ============================================
// PRODUCT DEMO 2min - Task Configuration
// ============================================

export const productDemo2minTasks: PackageTask[] = [
  {
    id: 'pkg_demo_1',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'screenplay_brief_analysis',
    isRequired: true,
    isOptional: false,
    orderIndex: 0,
    quantity: 1,
  },
  {
    id: 'pkg_demo_2',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'screenplay_draft_v1',
    isRequired: true,
    isOptional: false,
    orderIndex: 1,
    quantity: 1,
    customName: 'Demo Script & Walkthrough',
  },
  {
    id: 'pkg_demo_3',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'production_shotlist',
    isRequired: true,
    isOptional: false,
    orderIndex: 2,
    quantity: 1,
    customName: 'Screen Recording Plan',
  },
  {
    id: 'pkg_demo_4',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'shooting_day_1',
    isRequired: true,
    isOptional: false,
    orderIndex: 3,
    quantity: 1,
    customName: 'Screen Recording Session',
    customDurationDays: 1,
  },
  {
    id: 'pkg_demo_5',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'edit_rough_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 4,
    quantity: 1,
  },
  {
    id: 'pkg_demo_6',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'edit_fine_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 5,
    quantity: 1,
  },
  {
    id: 'pkg_demo_7',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'sound_mixing',
    isRequired: true,
    isOptional: false,
    orderIndex: 6,
    quantity: 1,
  },
  {
    id: 'pkg_demo_8',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'edit_revision_round',
    isRequired: true,
    isOptional: false,
    orderIndex: 7,
    quantity: 1,
  },
  {
    id: 'pkg_demo_9',
    packageId: 'saas-product-demo-2min',
    taskTemplateId: 'delivery_export_web',
    isRequired: true,
    isOptional: false,
    orderIndex: 8,
    quantity: 1,
  },
];

// ============================================
// SOCIAL MEDIA BUNDLE - Task Configuration
// ============================================

export const socialBundleTasks: PackageTask[] = [
  {
    id: 'pkg_social_1',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'screenplay_brief_analysis',
    isRequired: true,
    isOptional: false,
    orderIndex: 0,
    quantity: 1,
    customName: 'Social Content Strategy',
  },
  {
    id: 'pkg_social_2',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'screenplay_draft_v1',
    isRequired: true,
    isOptional: false,
    orderIndex: 1,
    quantity: 5, // 5 scripts for 5 videos
    customName: 'Script for Video',
  },
  {
    id: 'pkg_social_3',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'shooting_day_1',
    isRequired: true,
    isOptional: false,
    orderIndex: 2,
    quantity: 1,
    customName: 'Batch Shooting Session',
    customDurationDays: 1,
  },
  {
    id: 'pkg_social_4',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'edit_rough_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 3,
    quantity: 5, // 5 edits
    customName: 'Edit Video',
  },
  {
    id: 'pkg_social_5',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'delivery_vertical_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 4,
    quantity: 5,
  },
  {
    id: 'pkg_social_6',
    packageId: 'saas-social-bundle-5x',
    taskTemplateId: 'delivery_subtitles',
    isRequired: true,
    isOptional: false,
    orderIndex: 5,
    quantity: 5,
  },
];

// ============================================
// BRAND STORY 3min - Task Configuration
// ============================================

export const brandStoryTasks: PackageTask[] = [
  {
    id: 'pkg_brand_1',
    packageId: 'brand-story-3min',
    taskTemplateId: 'screenplay_brief_analysis',
    isRequired: true,
    isOptional: false,
    orderIndex: 0,
    quantity: 1,
  },
  {
    id: 'pkg_brand_2',
    packageId: 'brand-story-3min',
    taskTemplateId: 'screenplay_draft_v1',
    isRequired: true,
    isOptional: false,
    orderIndex: 1,
    quantity: 1,
  },
  {
    id: 'pkg_brand_3',
    packageId: 'brand-story-3min',
    taskTemplateId: 'screenplay_revision_client',
    isRequired: true,
    isOptional: false,
    orderIndex: 2,
    quantity: 2,
  },
  {
    id: 'pkg_brand_4',
    packageId: 'brand-story-3min',
    taskTemplateId: 'production_shotlist',
    isRequired: true,
    isOptional: false,
    orderIndex: 3,
    quantity: 1,
  },
  {
    id: 'pkg_brand_5',
    packageId: 'brand-story-3min',
    taskTemplateId: 'production_location_scout',
    isRequired: true,
    isOptional: false,
    orderIndex: 4,
    quantity: 1,
  },
  {
    id: 'pkg_brand_6',
    packageId: 'brand-story-3min',
    taskTemplateId: 'production_casting',
    isRequired: false,
    isOptional: true,
    orderIndex: 5,
    quantity: 1,
    notes: 'Optional - if actors needed',
  },
  {
    id: 'pkg_brand_7',
    packageId: 'brand-story-3min',
    taskTemplateId: 'shooting_day_1',
    isRequired: true,
    isOptional: false,
    orderIndex: 6,
    quantity: 1,
  },
  {
    id: 'pkg_brand_8',
    packageId: 'brand-story-3min',
    taskTemplateId: 'shooting_broll',
    isRequired: true,
    isOptional: false,
    orderIndex: 7,
    quantity: 1,
  },
  {
    id: 'pkg_brand_9',
    packageId: 'brand-story-3min',
    taskTemplateId: 'edit_rough_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 8,
    quantity: 1,
  },
  {
    id: 'pkg_brand_10',
    packageId: 'brand-story-3min',
    taskTemplateId: 'edit_fine_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 9,
    quantity: 1,
  },
  {
    id: 'pkg_brand_11',
    packageId: 'brand-story-3min',
    taskTemplateId: 'color_grading_initial',
    isRequired: true,
    isOptional: false,
    orderIndex: 10,
    quantity: 1,
  },
  {
    id: 'pkg_brand_12',
    packageId: 'brand-story-3min',
    taskTemplateId: 'sound_mixing',
    isRequired: true,
    isOptional: false,
    orderIndex: 11,
    quantity: 1,
  },
  {
    id: 'pkg_brand_13',
    packageId: 'brand-story-3min',
    taskTemplateId: 'edit_revision_round',
    isRequired: true,
    isOptional: false,
    orderIndex: 12,
    quantity: 2,
  },
  {
    id: 'pkg_brand_14',
    packageId: 'brand-story-3min',
    taskTemplateId: 'delivery_export_master',
    isRequired: true,
    isOptional: false,
    orderIndex: 13,
    quantity: 1,
  },
];

// ============================================
// TESTIMONIAL SERIES - Task Configuration
// ============================================

export const testimonialSeriesTasks: PackageTask[] = [
  {
    id: 'pkg_test_1',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'screenplay_brief_analysis',
    isRequired: true,
    isOptional: false,
    orderIndex: 0,
    quantity: 1,
    customName: 'Interview Questions Prep',
  },
  {
    id: 'pkg_test_2',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'production_location_scout',
    isRequired: true,
    isOptional: false,
    orderIndex: 1,
    quantity: 1,
  },
  {
    id: 'pkg_test_3',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'shooting_day_1',
    isRequired: true,
    isOptional: false,
    orderIndex: 2,
    quantity: 1,
    customName: 'Testimonial Filming Session',
  },
  {
    id: 'pkg_test_4',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'edit_rough_cut',
    isRequired: true,
    isOptional: false,
    orderIndex: 3,
    quantity: 3, // 3 testimonials
    customName: 'Edit Testimonial',
  },
  {
    id: 'pkg_test_5',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'color_grading_initial',
    isRequired: true,
    isOptional: false,
    orderIndex: 4,
    quantity: 3,
  },
  {
    id: 'pkg_test_6',
    packageId: 'testimonial-series-3x',
    taskTemplateId: 'delivery_export_web',
    isRequired: true,
    isOptional: false,
    orderIndex: 5,
    quantity: 3,
  },
];

// ============================================
// CONSOLIDATED PACKAGE TASKS
// ============================================

export const allPackageTasks: PackageTask[] = [
  ...explainer90sTasks,
  ...productDemo2minTasks,
  ...socialBundleTasks,
  ...brandStoryTasks,
  ...testimonialSeriesTasks,
];

// Helper: Get tasks for a specific package
export function getPackageTasks(packageId: string): PackageTask[] {
  return allPackageTasks.filter(pt => pt.packageId === packageId);
}

// Helper: Get task configuration
export function getPackageTaskById(id: string): PackageTask | undefined {
  return allPackageTasks.find(pt => pt.id === id);
}
