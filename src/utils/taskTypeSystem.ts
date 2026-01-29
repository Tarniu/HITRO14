import { Task, Talent, Order } from '../App';

// ============================================
// COMPETENCY GATING
// ============================================

export type CompetencyMatchResult = {
  matchScore: number; // 0-1
  isAboveThreshold: boolean;
  mismatchedSkills: {
    skillKey: string;
    required: number;
    talent: number;
    gap: number;
  }[];
  recommendedAction: 'ASSIGN' | 'SWAP' | 'MENTOR' | 'CONVERT_TO_EXPLORATION' | 'ADMIN_APPROVAL';
  suggestedTalents?: string[]; // For SWAP
  suggestedMentors?: string[]; // For MENTOR
  reason: string;
};

export function calculateCompetencyMatch(
  task: Task,
  talent: Talent,
  threshold: number = 0.75
): CompetencyMatchResult {
  if (!task.requiredSkills || task.requiredSkills.length === 0) {
    return {
      matchScore: 1.0,
      isAboveThreshold: true,
      mismatchedSkills: [],
      recommendedAction: 'ASSIGN',
      reason: 'No specific skills required',
    };
  }

  let totalWeight = 0;
  let weightedScore = 0;
  const mismatchedSkills: CompetencyMatchResult['mismatchedSkills'] = [];

  for (const req of task.requiredSkills) {
    totalWeight += req.weight;
    
    const talentLevel = talent.skillsExtended?.get(req.skillKey) || 0;
    const score = Math.min(talentLevel / req.requiredLevel, 1.0);
    weightedScore += score * req.weight;

    if (talentLevel < req.requiredLevel) {
      mismatchedSkills.push({
        skillKey: req.skillKey,
        required: req.requiredLevel,
        talent: talentLevel,
        gap: req.requiredLevel - talentLevel,
      });
    }
  }

  const matchScore = totalWeight > 0 ? weightedScore / totalWeight : 1.0;
  const isAboveThreshold = matchScore >= threshold;

  // Check for critical gaps (2+ levels)
  const hasCriticalGap = mismatchedSkills.some(m => m.gap >= 2);

  let recommendedAction: CompetencyMatchResult['recommendedAction'] = 'ASSIGN';
  let reason = 'Talent matches requirements';

  if (hasCriticalGap) {
    recommendedAction = 'SWAP';
    reason = 'Critical skill gap detected (2+ levels). Recommend swapping to more experienced talent.';
  } else if (!isAboveThreshold && matchScore >= 0.5) {
    recommendedAction = 'MENTOR';
    reason = `Match score ${(matchScore * 100).toFixed(0)}% below threshold. Recommend mentor pairing.`;
  } else if (!isAboveThreshold) {
    recommendedAction = 'CONVERT_TO_EXPLORATION';
    reason = 'Significant skill gap. Consider converting to exploration spike first.';
  } else if (matchScore < 0.85) {
    recommendedAction = 'ADMIN_APPROVAL';
    reason = 'Match score acceptable but requires PM approval for risk acceptance.';
  }

  return {
    matchScore,
    isAboveThreshold,
    mismatchedSkills,
    recommendedAction,
    reason,
  };
}

// ============================================
// RISK ESCALATION
// ============================================

export type RiskAssessment = {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  shouldEscalate: boolean;
  reasons: string[];
  suggestedActions: ('TIMEBOX' | 'SWAP' | 'MENTOR' | 'SCOPE_CUT')[];
};

export function assessTaskRisk(task: Task): RiskAssessment {
  const reasons: string[] = [];
  const suggestedActions: RiskAssessment['suggestedActions'] = [];
  let riskLevel: RiskAssessment['riskLevel'] = 'LOW';

  // Check if task is explicitly marked as at risk
  if (task.riskStatus === 'AT_RISK' || task.riskStatus === 'BLOCKED' || task.riskStatus === 'DELAYED') {
    reasons.push(`Task marked as ${task.riskStatus}`);
    riskLevel = 'HIGH';
  }

  // Check progress vs. estimated time
  if (task.startedAt && task.estimatedLikelyHours) {
    const hoursElapsed = (Date.now() - new Date(task.startedAt).getTime()) / (1000 * 60 * 60);
    const progressPercent = task.progressPercent || 0;
    const timeProgress = hoursElapsed / task.estimatedLikelyHours;

    // Risk: 70% time used but less than 80% progress
    if (timeProgress >= 0.7 && progressPercent < 80) {
      reasons.push(`70% of estimated time used but only ${progressPercent}% progress`);
      riskLevel = riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH';
      suggestedActions.push('MENTOR');
    }

    // Risk: Exceeded estimated time
    if (timeProgress >= 1.0 && progressPercent < 100) {
      reasons.push('Exceeded estimated time without completion');
      riskLevel = 'CRITICAL';
      suggestedActions.push('SWAP', 'SCOPE_CUT');
    }
  }

  // Check for exploration timebox exceeded
  if (task.taskType === 'EXPLORATION' && task.timeboxHours && task.startedAt) {
    const hoursElapsed = (Date.now() - new Date(task.startedAt).getTime()) / (1000 * 60 * 60);
    if (hoursElapsed >= task.timeboxHours && !task.explorationOutcome) {
      reasons.push('Exploration timebox exceeded without outcome');
      riskLevel = 'HIGH';
      suggestedActions.push('TIMEBOX');
    }
  }

  // Check for blocked status
  if (task.riskStatus === 'BLOCKED') {
    reasons.push(`Blocked: ${task.blockedReason || 'Unknown reason'}`);
    riskLevel = 'CRITICAL';
    
    if (task.blockedReason === 'AWAITING_CLIENT' || task.blockedReason === 'AWAITING_ASSETS') {
      suggestedActions.push('SCOPE_CUT');
    } else if (task.blockedReason === 'TOOLING' || task.blockedReason === 'BUG') {
      suggestedActions.push('MENTOR');
    }
  }

  // Check for help requested
  if (task.helpNeeded) {
    reasons.push('Talent has requested help');
    if (riskLevel === 'LOW') riskLevel = 'MEDIUM';
    suggestedActions.push('MENTOR');
  }

  // Check for low confidence
  if (task.confidenceScore !== undefined && task.confidenceScore < 50) {
    reasons.push(`Low confidence score: ${task.confidenceScore}%`);
    if (riskLevel === 'LOW') riskLevel = 'MEDIUM';
    suggestedActions.push('MENTOR');
  }

  const shouldEscalate = riskLevel === 'HIGH' || riskLevel === 'CRITICAL';

  return {
    riskLevel,
    shouldEscalate,
    reasons,
    suggestedActions: Array.from(new Set(suggestedActions)), // Deduplicate
  };
}

// ============================================
// LEARNING BUDGET
// ============================================

export function calculateLearningBudget(order: Order): {
  budgetHours: number;
  spentHours: number;
  remainingHours: number;
  percentUsed: number;
  isOverBudget: boolean;
} {
  const percent = order.learningBudgetPercent || 10;
  const totalPlannedHours = order.tasks?.reduce((sum, task) => {
    return sum + (task.estimatedLikelyHours || 0);
  }, 0) || 0;

  const budgetHours = (totalPlannedHours * percent) / 100;
  const spentHours = order.learningSpentHours || 0;
  const remainingHours = Math.max(0, budgetHours - spentHours);
  const percentUsed = budgetHours > 0 ? (spentHours / budgetHours) * 100 : 0;
  const isOverBudget = spentHours > budgetHours;

  return {
    budgetHours,
    spentHours,
    remainingHours,
    percentUsed,
    isOverBudget,
  };
}

// ============================================
// TALENT METRICS
// ============================================

export type TalentMetrics = {
  speed: {
    cycleTime: number; // Average hours from start to done
    onTimeRate: number; // Percentage of tasks completed on time
    throughputPerWeek: number;
  };
  quality: {
    reworkRate: number; // Percentage of tasks requiring rework
    averageRevisions: number;
    defectRate: number; // Critical issues / total tasks
  };
  autonomy: {
    helpRequestsCount: number;
    averageTimeToEscalate: number; // Hours before escalating issues
    riskPredictionAccuracy: number; // How often they correctly flag AT_RISK
  };
};

export function calculateTalentMetrics(
  talent: Talent,
  tasksHistory: Task[]
): TalentMetrics {
  const completedTasks = tasksHistory.filter(t => t.status === 'done');
  const totalTasks = tasksHistory.length;

  // Speed metrics
  const cycleTimes = completedTasks
    .filter(t => t.startedAt && t.completedAt)
    .map(t => {
      const start = new Date(t.startedAt!).getTime();
      const end = new Date(t.completedAt!).getTime();
      return (end - start) / (1000 * 60 * 60); // Hours
    });

  const cycleTime = cycleTimes.length > 0 
    ? cycleTimes.reduce((sum, t) => sum + t, 0) / cycleTimes.length 
    : 0;

  const onTimeTasks = completedTasks.filter(t => {
    if (!t.completedAt) return false;
    const completed = new Date(t.completedAt);
    const due = new Date(t.dueDate);
    return completed <= due;
  });

  const onTimeRate = completedTasks.length > 0 
    ? (onTimeTasks.length / completedTasks.length) * 100 
    : 0;

  // Quality metrics
  const reworkTasks = tasksHistory.filter(t => 
    t.status === 'review' && t.progressPercent === 100
  );
  const reworkRate = totalTasks > 0 ? (reworkTasks.length / totalTasks) * 100 : 0;

  // Autonomy metrics
  const helpRequests = tasksHistory.filter(t => t.helpNeeded);
  const escalations = tasksHistory.filter(t => t.riskStatus === 'AT_RISK' || t.riskStatus === 'BLOCKED');

  return {
    speed: {
      cycleTime,
      onTimeRate,
      throughputPerWeek: completedTasks.length / 4, // Assuming 4 weeks of history
    },
    quality: {
      reworkRate,
      averageRevisions: 1.2, // Mock for now
      defectRate: 0.05, // 5% mock
    },
    autonomy: {
      helpRequestsCount: helpRequests.length,
      averageTimeToEscalate: 12, // Mock: 12 hours
      riskPredictionAccuracy: 85, // Mock: 85%
    },
  };
}

// ============================================
// PERT ESTIMATION (Already exists in uncertaintyAware.ts)
// ============================================

export function calculatePERTEstimate(
  min: number,
  likely: number,
  max: number
): {
  expectedDuration: number;
  standardDeviation: number;
  p80Duration: number; // 80% confidence
} {
  const expectedDuration = (min + 4 * likely + max) / 6;
  const standardDeviation = (max - min) / 6;
  const p80Duration = expectedDuration + 0.84 * standardDeviation;

  return {
    expectedDuration,
    standardDeviation,
    p80Duration,
  };
}
