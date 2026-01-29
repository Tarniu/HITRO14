/**
 * HITRO Film Production Packages - CENTRALIZED SOURCE
 * 
 * This is the single source of truth for all packages.
 * Used in: Filmshop, PackageManager, OrderWizard, AdminDashboard
 * 
 * B2B/SaaS Focused Packages (8 packages in 3 categories)
 */

export type Package = any; // lightweight local type to avoid JSX import in tests


export const packages: Package[] = [
  // ========================================
  // CORE: EXPLAINER VIDEOS (3 packages)
  // ========================================
  
  {
    id: 'saas-explainer-90s',
    name: 'Explainer Video 90s',
    type: 'video',
    description: 'Explain your SaaS product in 90 seconds. Perfect for homepage hero.',
    duration: 1.5, // days
    price: 8500,
    deliverables: [
      '90-second explainer video',
      'Script writing included',
      'Professional voiceover',
      'Motion graphics & animations',
      'Background music',
      'Formats: 16:9 + 1:1',
      '2 rounds of revisions'
    ],
    styles: ['Explainer', 'SaaS', 'Product Demo'],
    vibes: ['Clear', 'Engaging', 'Professional'],
    defaultLocationIds: ['l1', 'l7'], // Studios for green screen/voiceover
    defaultTasks: [
      { id: 'exp90-script', name: 'Script writing', roleNeeded: 'director', durationEstimateHours: 6, type: 'preproduction', baseInternalCost: 400, priority: 'critical' },
      { id: 'exp90-storyboard', name: 'Storyboarding', roleNeeded: 'director', durationEstimateHours: 4, type: 'preproduction', baseInternalCost: 300, priority: 'high' },
      { id: 'exp90-voiceover', name: 'Voiceover recording', roleNeeded: 'sound_engineer', durationEstimateHours: 2, type: 'shoot', baseInternalCost: 500, priority: 'high' },
      { id: 'exp90-motion', name: 'Motion graphics', roleNeeded: 'motion_designer', durationEstimateHours: 16, type: 'motion', baseInternalCost: 1600, priority: 'critical' },
      { id: 'exp90-edit', name: 'Edit & sync', roleNeeded: 'editor', durationEstimateHours: 8, type: 'edit', baseInternalCost: 600, priority: 'high' },
      { id: 'exp90-sound', name: 'Sound design & music', roleNeeded: 'sound_engineer', durationEstimateHours: 4, type: 'sound', baseInternalCost: 300, priority: 'medium' },
      { id: 'exp90-delivery', name: 'Multi-format export', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', baseInternalCost: 150, priority: 'medium' },
    ]
  },
  
  {
    id: 'saas-product-demo-2min',
    name: 'Product Demo 2min',
    type: 'video',
    description: 'Show your product in action. Screen recording + professional editing.',
    duration: 1, // days
    price: 4500,
    deliverables: [
      '2-minute product demo',
      'Screen recording + voice',
      'Text overlays & callouts',
      'Background music',
      'Fast turnaround (3-5 days)',
      '1 round of revisions'
    ],
    styles: ['Product Demo', 'Tutorial', 'Walkthrough'],
    vibes: ['Clear', 'Fast', 'Educational'],
    defaultLocationIds: [],
    defaultTasks: [
      { id: 'demo-planning', name: 'Demo flow planning', roleNeeded: 'director', durationEstimateHours: 3, type: 'preproduction', baseInternalCost: 200, priority: 'high' },
      { id: 'demo-record', name: 'Screen recording', roleNeeded: 'editor', durationEstimateHours: 4, type: 'shoot', baseInternalCost: 300, priority: 'critical' },
      { id: 'demo-edit', name: 'Edit with callouts', roleNeeded: 'editor', durationEstimateHours: 8, type: 'edit', baseInternalCost: 600, priority: 'critical' },
      { id: 'demo-voice', name: 'Voiceover recording', roleNeeded: 'sound_engineer', durationEstimateHours: 2, type: 'sound', baseInternalCost: 300, priority: 'high' },
      { id: 'demo-delivery', name: 'Export & delivery', roleNeeded: 'editor', durationEstimateHours: 1, type: 'delivery', baseInternalCost: 100, priority: 'medium' },
    ]
  },
  
  {
    id: 'saas-feature-announcement',
    name: 'Feature Announcement 45s',
    type: 'video',
    description: 'Launch new features with a bang. Perfect for product updates.',
    duration: 0.5, // days
    price: 3500,
    deliverables: [
      '45-second feature announcement',
      'Screen recording + motion',
      'Upbeat music',
      'Social media formats',
      'Super fast turnaround (2-3 days)'
    ],
    styles: ['Feature Launch', 'Product Update', 'Social Media'],
    vibes: ['Exciting', 'Fast', 'Modern'],
    defaultLocationIds: [],
    defaultTasks: [
      { id: 'feature-concept', name: 'Concept & script', roleNeeded: 'director', durationEstimateHours: 2, type: 'preproduction', baseInternalCost: 150, priority: 'high' },
      { id: 'feature-record', name: 'Screen recording', roleNeeded: 'editor', durationEstimateHours: 2, type: 'shoot', baseInternalCost: 150, priority: 'high' },
      { id: 'feature-edit', name: 'Edit & motion', roleNeeded: 'motion_designer', durationEstimateHours: 6, type: 'motion', baseInternalCost: 600, priority: 'critical' },
      { id: 'feature-sound', name: 'Music & sfx', roleNeeded: 'sound_engineer', durationEstimateHours: 1, type: 'sound', baseInternalCost: 100, priority: 'low' },
      { id: 'feature-delivery', name: 'Social exports', roleNeeded: 'editor', durationEstimateHours: 1, type: 'delivery', baseInternalCost: 100, priority: 'medium' },
    ]
  },
  
  // ========================================
  // GROWTH: DEMO & SOCIAL (3 packages)
  // ========================================
  
  {
    id: 'saas-customer-testimonial',
    name: 'Customer Testimonial',
    type: 'video',
    description: 'Real customers, real results. Build trust with authentic stories.',
    duration: 2, // days
    price: 6500,
    deliverables: [
      '60-90 second testimonial',
      'Professional interview setup',
      'B-roll footage',
      'Subtitles included',
      'Formats: 16:9 + 1:1 + 9:16',
      '2 rounds of revisions'
    ],
    styles: ['Testimonial', 'Case Study', 'Interview'],
    vibes: ['Authentic', 'Trust', 'Professional'],
    defaultLocationIds: ['l1', 'l3', 'l4'], // Studio or on-location
    defaultTasks: [
      { id: 'test-prep', name: 'Interview prep & questions', roleNeeded: 'director', durationEstimateHours: 4, type: 'preproduction', baseInternalCost: 250, priority: 'high' },
      { id: 'test-shoot', name: 'Interview shoot', roleNeeded: 'camera_operator', additionalRoles: ['sound_engineer'], durationEstimateHours: 4, type: 'shoot', baseInternalCost: 800, priority: 'critical' },
      { id: 'test-broll', name: 'B-roll footage', roleNeeded: 'camera_operator', durationEstimateHours: 2, type: 'shoot', baseInternalCost: 300, priority: 'medium' },
      { id: 'test-edit', name: 'Edit testimonial', roleNeeded: 'editor', durationEstimateHours: 10, type: 'edit', baseInternalCost: 750, priority: 'critical' },
      { id: 'test-subtitles', name: 'Add subtitles', roleNeeded: 'editor', durationEstimateHours: 2, type: 'edit', baseInternalCost: 150, priority: 'high' },
      { id: 'test-delivery', name: 'Multi-format export', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', baseInternalCost: 150, priority: 'medium' },
    ]
  },
  
  {
    id: 'social-media-starter',
    name: 'Social Media Starter Pack',
    type: 'video',
    description: '5 short videos for social media. Get a month of content in one shoot.',
    duration: 1.5, // days
    price: 4500,
    deliverables: [
      '5 x 15-30 second videos',
      'Vertical format (9:16)',
      'Trending music',
      'Optimized for Instagram/TikTok',
      'Fast delivery (5-7 days)'
    ],
    styles: ['Social Media', 'Reels', 'TikTok', 'Shorts'],
    vibes: ['Trendy', 'Fast', 'Engaging'],
    defaultLocationIds: ['l1', 'l2', 'l6'],
    defaultTasks: [
      { id: 'social-concept', name: 'Content concepts (5 videos)', roleNeeded: 'director', durationEstimateHours: 3, type: 'preproduction', baseInternalCost: 200, priority: 'high' },
      { id: 'social-shoot', name: 'Shoot session', roleNeeded: 'camera_operator', durationEstimateHours: 4, type: 'shoot', baseInternalCost: 500, priority: 'critical' },
      { id: 'social-edit', name: 'Edit 5 videos', roleNeeded: 'editor', durationEstimateHours: 10, type: 'edit', baseInternalCost: 750, priority: 'critical' },
      { id: 'social-sound', name: 'Music & trending sounds', roleNeeded: 'sound_engineer', durationEstimateHours: 2, type: 'sound', baseInternalCost: 150, priority: 'medium' },
      { id: 'social-delivery', name: 'Export all formats', roleNeeded: 'editor', durationEstimateHours: 1, type: 'delivery', baseInternalCost: 100, priority: 'medium' },
    ]
  },
  
  {
    id: 'content-sprint',
    name: 'Content Sprint (10 videos)',
    type: 'video',
    description: '10 videos in one week. Scale your content production.',
    duration: 5, // days
    price: 8500,
    deliverables: [
      '10 x 15-60 second videos',
      'Mixed formats (feed + stories)',
      'Batch shooting day',
      'Quick turnaround',
      'Content calendar included'
    ],
    styles: ['Social Media', 'Content Marketing', 'Batch Production'],
    vibes: ['Efficient', 'Scale', 'Modern'],
    defaultLocationIds: ['l1', 'l2', 'l6'],
    defaultTasks: [
      { id: 'sprint-plan', name: 'Content planning (10 videos)', roleNeeded: 'director', durationEstimateHours: 6, type: 'preproduction', baseInternalCost: 400, priority: 'critical' },
      { id: 'sprint-shoot', name: 'Batch shooting day', roleNeeded: 'camera_operator', durationEstimateHours: 8, type: 'shoot', baseInternalCost: 1000, priority: 'critical' },
      { id: 'sprint-edit', name: 'Edit 10 videos', roleNeeded: 'editor', durationEstimateHours: 20, type: 'edit', baseInternalCost: 1500, priority: 'critical' },
      { id: 'sprint-sound', name: 'Music & sound', roleNeeded: 'sound_engineer', durationEstimateHours: 4, type: 'sound', baseInternalCost: 300, priority: 'medium' },
      { id: 'sprint-delivery', name: 'Batch export', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', baseInternalCost: 150, priority: 'medium' },
    ]
  },
  
  // ========================================
  // ENTERPRISE: CAMPAIGNS & EVENTS (2 packages)
  // ========================================
  
  {
    id: 'brand-campaign',
    name: 'Brand Campaign Video',
    type: 'video',
    description: 'Full production brand video. Tell your company story.',
    duration: 10, // days
    price: 18000,
    deliverables: [
      '2-3 minute brand video',
      'Full pre-production',
      'Professional crew & gear',
      'Multiple shooting days',
      'Color grading',
      'Sound design',
      'Multiple formats',
      '3 rounds of revisions'
    ],
    styles: ['Brand Video', 'Corporate', 'Cinematic', 'Storytelling'],
    vibes: ['Premium', 'Emotional', 'Professional'],
    defaultLocationIds: ['l1', 'l3', 'l4', 'l5'],
    defaultTasks: [
      { id: 'brand-concept', name: 'Concept development', roleNeeded: 'director', durationEstimateHours: 12, type: 'preproduction', baseInternalCost: 1000, priority: 'critical' },
      { id: 'brand-script', name: 'Script writing', roleNeeded: 'director', durationEstimateHours: 8, type: 'preproduction', baseInternalCost: 600, priority: 'critical' },
      { id: 'brand-storyboard', name: 'Storyboarding', roleNeeded: 'director', durationEstimateHours: 6, type: 'preproduction', baseInternalCost: 450, priority: 'high' },
      { id: 'brand-shoot1', name: 'Shoot day 1', roleNeeded: 'director', additionalRoles: ['camera_operator', 'sound_engineer', 'gaffer'], durationEstimateHours: 10, type: 'shoot', baseInternalCost: 2500, priority: 'critical' },
      { id: 'brand-shoot2', name: 'Shoot day 2', roleNeeded: 'director', additionalRoles: ['camera_operator', 'sound_engineer', 'gaffer'], durationEstimateHours: 10, type: 'shoot', baseInternalCost: 2500, priority: 'critical' },
      { id: 'brand-edit', name: 'Edit & assembly', roleNeeded: 'editor', durationEstimateHours: 24, type: 'edit', baseInternalCost: 1800, priority: 'critical' },
      { id: 'brand-color', name: 'Color grading', roleNeeded: 'colorist', durationEstimateHours: 8, type: 'color', baseInternalCost: 800, priority: 'high' },
      { id: 'brand-sound', name: 'Sound design & mix', roleNeeded: 'sound_engineer', durationEstimateHours: 8, type: 'sound', baseInternalCost: 600, priority: 'high' },
      { id: 'brand-delivery', name: 'Multi-format delivery', roleNeeded: 'editor', durationEstimateHours: 3, type: 'delivery', baseInternalCost: 200, priority: 'medium' },
    ]
  },
  
  {
    id: 'event-webinar-recap',
    name: 'Event/Webinar Recap',
    type: 'video',
    description: 'Turn your webinar or event into snackable highlights.',
    duration: 1, // days
    price: 3500,
    deliverables: [
      '2-3 minute highlight reel',
      'Key takeaways & quotes',
      'Text overlays',
      'Background music',
      'Formats: 16:9 + 1:1',
      'Fast turnaround (5-7 days)'
    ],
    styles: ['Webinar Recap', 'Event Highlights', 'Educational'],
    vibes: ['Fast', 'Educational', 'Snackable'],
    defaultLocationIds: [],
    defaultTasks: [
      { id: 'webinar-source', name: 'Receive webinar recording', roleNeeded: 'editor', durationEstimateHours: 1, type: 'preproduction', baseInternalCost: 50, priority: 'high' },
      { id: 'webinar-review', name: 'Review & select highlights', roleNeeded: 'editor', durationEstimateHours: 3, type: 'preproduction', baseInternalCost: 225, priority: 'high' },
      { id: 'webinar-edit', name: 'Edit highlight reel', roleNeeded: 'editor', durationEstimateHours: 8, type: 'edit', baseInternalCost: 600, priority: 'critical' },
      { id: 'webinar-text', name: 'Add text overlays', roleNeeded: 'motion_designer', durationEstimateHours: 3, type: 'motion', baseInternalCost: 300, priority: 'medium' },
      { id: 'webinar-sound', name: 'Background music', roleNeeded: 'sound_engineer', durationEstimateHours: 1, type: 'sound', baseInternalCost: 75, priority: 'low' },
      { id: 'webinar-delivery', name: 'Multi-format export', roleNeeded: 'editor', durationEstimateHours: 1, type: 'delivery', baseInternalCost: 75, priority: 'medium' },
    ]
  },
];

// Package categories for filtering
export type PackageCategory = 'all' | 'core' | 'growth' | 'enterprise';

export const packageCategories = [
  { id: 'all' as PackageCategory, label: { pl: 'Wszystko', en: 'All Packages' } },
  { id: 'core' as PackageCategory, label: { pl: 'Core (Explainer)', en: 'Core (Explainer)' } },
  { id: 'growth' as PackageCategory, label: { pl: 'Growth (Demos)', en: 'Growth (Demos)' } },
  { id: 'enterprise' as PackageCategory, label: { pl: 'Enterprise', en: 'Enterprise' } },
];

// Helper to get category from package ID
export function getPackageCategory(packageId: string): PackageCategory {
  if (packageId.includes('explainer') || packageId.includes('demo') || packageId.includes('feature')) {
    return 'core';
  }
  if (packageId.includes('social') || packageId.includes('testimonial') || packageId.includes('sprint')) {
    return 'growth';
  }
  if (packageId.includes('brand') || packageId.includes('event') || packageId.includes('webinar')) {
    return 'enterprise';
  }
  return 'all';
}

// Export single package finder
export function findPackageById(id: string): Package | undefined {
  return packages.find(p => p.id === id);
}
