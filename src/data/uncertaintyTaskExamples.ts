import { OrderTask } from '../App';

/**
 * Sample tasks with uncertainty-aware scheduling fields
 * Use these as templates when creating new orders
 */

// Example 1: Pre-production call (high confidence, simple)
export const examplePreproCall: Partial<OrderTask> = {
  estimatedMinHours: 0.5,
  estimatedLikelyHours: 1,
  estimatedMaxHours: 1.5,
  confidenceScore: 85,
  complexityTags: ['client-dependent'],
  skillRequirementLevel: 2,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_prep_done',
      name: 'Preparation complete',
      targetPercent: 100,
    },
  ],
};

// Example 2: Shoot day (medium confidence, location dependent)
export const exampleShootDay: Partial<OrderTask> = {
  estimatedMinHours: 5,
  estimatedLikelyHours: 6,
  estimatedMaxHours: 8,
  confidenceScore: 70,
  complexityTags: ['location-dependent', 'weather-dependent'],
  skillRequirementLevel: 3,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_setup',
      name: 'Equipment setup',
      targetPercent: 20,
    },
    {
      id: 'cp_shooting',
      name: 'Main shooting complete',
      targetPercent: 80,
    },
    {
      id: 'cp_packdown',
      name: 'Pack down complete',
      targetPercent: 100,
    },
  ],
};

// Example 3: Editing v1 (medium-low confidence, creative work)
export const exampleEditV1: Partial<OrderTask> = {
  estimatedMinHours: 8,
  estimatedLikelyHours: 12,
  estimatedMaxHours: 20,
  confidenceScore: 65,
  complexityTags: ['high-creative', 'client-dependent'],
  skillRequirementLevel: 4,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_roughcut',
      name: 'Rough Cut',
      targetPercent: 30,
    },
    {
      id: 'cp_finecut',
      name: 'Fine Cut',
      targetPercent: 70,
    },
    {
      id: 'cp_export',
      name: 'Export Ready',
      targetPercent: 90,
    },
  ],
};

// Example 4: Color grading (medium confidence, technical)
export const exampleColorGrading: Partial<OrderTask> = {
  estimatedMinHours: 4,
  estimatedLikelyHours: 6,
  estimatedMaxHours: 10,
  confidenceScore: 75,
  complexityTags: ['technical-challenge'],
  skillRequirementLevel: 4,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_primary',
      name: 'Primary Color',
      targetPercent: 40,
    },
    {
      id: 'cp_secondary',
      name: 'Secondary/LUTs',
      targetPercent: 80,
    },
    {
      id: 'cp_finalize',
      name: 'Final Review',
      targetPercent: 95,
    },
  ],
};

// Example 5: Sound design (low confidence, depends on assets)
export const exampleSoundDesign: Partial<OrderTask> = {
  estimatedMinHours: 3,
  estimatedLikelyHours: 5,
  estimatedMaxHours: 12,
  confidenceScore: 55,
  complexityTags: ['client-dependent', 'asset-dependent'],
  skillRequirementLevel: 3,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_cleanup',
      name: 'Audio Cleanup',
      targetPercent: 30,
    },
    {
      id: 'cp_mix',
      name: 'Sound Mix',
      targetPercent: 70,
    },
    {
      id: 'cp_master',
      name: 'Master Export',
      targetPercent: 95,
    },
  ],
};

// Example 6: Motion graphics (low confidence, complex)
export const exampleMotionGraphics: Partial<OrderTask> = {
  estimatedMinHours: 6,
  estimatedLikelyHours: 10,
  estimatedMaxHours: 18,
  confidenceScore: 50,
  complexityTags: ['high-creative', 'technical-challenge', 'client-dependent'],
  skillRequirementLevel: 5,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_design',
      name: 'Design/Storyboard',
      targetPercent: 25,
    },
    {
      id: 'cp_animation',
      name: 'Animation',
      targetPercent: 60,
    },
    {
      id: 'cp_render',
      name: 'Render & Polish',
      targetPercent: 90,
    },
  ],
};

// Example 7: Client review task (depends entirely on client)
export const exampleClientReview: Partial<OrderTask> = {
  estimatedMinHours: 0.5,
  estimatedLikelyHours: 2,
  estimatedMaxHours: 48, // Can take days!
  confidenceScore: 30, // Very low - depends on client availability
  complexityTags: ['client-dependent'],
  skillRequirementLevel: 1,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
};

// Example 8: Export/delivery (high confidence, mechanical)
export const exampleExport: Partial<OrderTask> = {
  estimatedMinHours: 1,
  estimatedLikelyHours: 1.5,
  estimatedMaxHours: 3,
  confidenceScore: 90,
  complexityTags: [],
  skillRequirementLevel: 2,
  progressPercent: 0,
  riskStatus: 'ON_TRACK',
  checkpoints: [
    {
      id: 'cp_export',
      name: 'Files exported',
      targetPercent: 60,
    },
    {
      id: 'cp_qc',
      name: 'Quality check',
      targetPercent: 85,
    },
    {
      id: 'cp_upload',
      name: 'Upload complete',
      targetPercent: 100,
    },
  ],
};

/**
 * Helper function to add uncertainty fields to existing task
 */
export function addUncertaintyToTask(
  task: OrderTask,
  templateKey: 
    | 'preproCall'
    | 'shootDay'
    | 'editV1'
    | 'colorGrading'
    | 'soundDesign'
    | 'motionGraphics'
    | 'clientReview'
    | 'export'
): OrderTask {
  const templates = {
    preproCall: examplePreproCall,
    shootDay: exampleShootDay,
    editV1: exampleEditV1,
    colorGrading: exampleColorGrading,
    soundDesign: exampleSoundDesign,
    motionGraphics: exampleMotionGraphics,
    clientReview: exampleClientReview,
    export: exampleExport,
  };

  const template = templates[templateKey];

  return {
    ...task,
    ...template,
    // Preserve existing task data
    id: task.id,
    orderId: task.orderId,
    name: task.name,
    type: task.type,
    status: task.status,
  };
}

/**
 * Create uncertainty estimate based on task type
 */
export function estimateTaskUncertainty(taskType: string): {
  estimatedMinHours: number;
  estimatedLikelyHours: number;
  estimatedMaxHours: number;
  confidenceScore: number;
} {
  // Default estimates by task type
  const estimates: Record<string, any> = {
    preproduction: {
      estimatedMinHours: 0.5,
      estimatedLikelyHours: 1,
      estimatedMaxHours: 2,
      confidenceScore: 80,
    },
    shoot: {
      estimatedMinHours: 4,
      estimatedLikelyHours: 6,
      estimatedMaxHours: 8,
      confidenceScore: 70,
    },
    photo: {
      estimatedMinHours: 3,
      estimatedLikelyHours: 4,
      estimatedMaxHours: 6,
      confidenceScore: 75,
    },
    edit: {
      estimatedMinHours: 8,
      estimatedLikelyHours: 12,
      estimatedMaxHours: 20,
      confidenceScore: 60,
    },
    color: {
      estimatedMinHours: 4,
      estimatedLikelyHours: 6,
      estimatedMaxHours: 10,
      confidenceScore: 70,
    },
    sound: {
      estimatedMinHours: 3,
      estimatedLikelyHours: 5,
      estimatedMaxHours: 10,
      confidenceScore: 55,
    },
    motion: {
      estimatedMinHours: 6,
      estimatedLikelyHours: 10,
      estimatedMaxHours: 18,
      confidenceScore: 50,
    },
    review: {
      estimatedMinHours: 0.5,
      estimatedLikelyHours: 2,
      estimatedMaxHours: 48,
      confidenceScore: 30,
    },
    export: {
      estimatedMinHours: 1,
      estimatedLikelyHours: 1.5,
      estimatedMaxHours: 3,
      confidenceScore: 85,
    },
    client_action: {
      estimatedMinHours: 1,
      estimatedLikelyHours: 4,
      estimatedMaxHours: 72,
      confidenceScore: 25,
    },
  };

  return estimates[taskType] || {
    estimatedMinHours: 2,
    estimatedLikelyHours: 4,
    estimatedMaxHours: 8,
    confidenceScore: 50,
  };
}
