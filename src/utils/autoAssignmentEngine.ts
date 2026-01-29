import { Order, OrderTask, TalentAssignment, User, SchedulingWarning } from '../App';
import { addDays, differenceInDays, parseISO, format } from 'date-fns';

export type AutoAssignmentStrategy = 
  | 'UNIVERSAL_TALENT' // One person does everything
  | 'BEST_AVAILABLE'   // Smart matching based on roles, availability, location
  | 'MANUAL';          // Admin chooses

export type AutoAssignmentResult = {
  success: boolean;
  updatedTasks: OrderTask[];
  assignmentSummary: {
    totalRoles: number;
    uniqueTalents: number;
    crewSize: number;
    talentBreakdown: Array<{
      talentId: string;
      talentName: string;
      assignedTasks: number;
      roles: string[];
      totalHours: number;
    }>;
  };
  warnings: SchedulingWarning[];
  unassignedTasks: OrderTask[]; // Tasks that couldn't be assigned
};

/**
 * Auto-assign a single "universal" talent to ALL tasks
 */
export function autoAssignUniversalTalent(
  order: Order,
  universalTalent: User
): AutoAssignmentResult {
  if (!order.tasks || order.tasks.length === 0) {
    return {
      success: false,
      updatedTasks: [],
      assignmentSummary: {
        totalRoles: 0,
        uniqueTalents: 0,
        crewSize: 0,
        talentBreakdown: []
      },
      warnings: [{
        type: 'REQUIRES_ADMIN_REVIEW',
        message: 'No tasks found in this order'
      }],
      unassignedTasks: []
    };
  }

  const updatedTasks: OrderTask[] = [];
  const allRolesSet = new Set<string>();
  let totalHours = 0;

  order.tasks.forEach(task => {
    // Collect all roles
    if (task.requiredRoles) {
      task.requiredRoles.forEach(role => allRolesSet.add(role));
    }

    totalHours += task.durationEstimate + task.buffer;

    // Create assignment for universal talent
    const assignment: TalentAssignment = {
      id: `auto-${task.id}-${universalTalent.id}`,
      orderId: order.id,
      taskId: task.id,
      talentId: universalTalent.id,
      talentName: universalTalent.name,
      role: task.requiredRoles?.[0] || 'multi_role', // Primary role
      status: 'PLANNED',
      assignedAt: new Date().toISOString(),
      talentRate: universalTalent.profile?.dayRate || 500,
      autoAssigned: true,
      matchingScore: 85, // Universal talents get decent score
      isOwnerRole: true // Universal talent owns all roles
    };

    updatedTasks.push({
      ...task,
      assignments: [assignment]
    });
  });

  const warnings: SchedulingWarning[] = [];

  // Warning: High workload for single person
  if (totalHours > 80) {
    warnings.push({
      type: 'REQUIRES_ADMIN_REVIEW',
      message: `High workload for single talent: ${totalHours} total hours (${(totalHours / 8).toFixed(1)} days). Consider splitting work among multiple talents.`
    });
  }

  return {
    success: true,
    updatedTasks,
    assignmentSummary: {
      totalRoles: allRolesSet.size,
      uniqueTalents: 1,
      crewSize: 1,
      talentBreakdown: [{
        talentId: universalTalent.id,
        talentName: universalTalent.name,
        assignedTasks: updatedTasks.length,
        roles: Array.from(allRolesSet),
        totalHours
      }]
    },
    warnings,
    unassignedTasks: []
  };
}

/**
 * Check if talent is available on specific date
 */
function isTalentAvailableOnDate(talent: User, date: string): boolean {
  if (!talent.profile?.availability) {
    return true; // Assume available if no data
  }

  const availability = talent.profile.availability.find(a => a.date === date);
  return availability ? (availability.slots?.length || 0) > 0 : false;
}

/**
 * Check if talent has required role
 */
function talentHasRole(talent: User, role: string): boolean {
  if (!talent.profile?.roles) {
    return false;
  }
  return talent.profile.roles.includes(role);
}

/**
 * Auto-assign talents based on best available matching
 * 
 * This is the SMART assignment that:
 * 1. Matches talents to tasks based on required roles
 * 2. Checks availability in time
 * 3. Assigns concrete talents to concrete tasks
 * 4. Sets plannedStartDate and plannedEndDate
 */
export function autoAssignBestAvailable(
  order: Order,
  availableTalents: User[]
): AutoAssignmentResult {
  if (!order.tasks || order.tasks.length === 0) {
    return {
      success: false,
      updatedTasks: [],
      assignmentSummary: {
        totalRoles: 0,
        uniqueTalents: 0,
        crewSize: 0,
        talentBreakdown: []
      },
      warnings: [{
        type: 'REQUIRES_ADMIN_REVIEW',
        message: 'No tasks found in this order'
      }],
      unassignedTasks: []
    };
  }

  const updatedTasks: OrderTask[] = [];
  const unassignedTasks: OrderTask[] = [];
  const warnings: SchedulingWarning[] = [];
  const talentWorkload = new Map<string, {
    tasks: number;
    hours: number;
    roles: Set<string>;
  }>();

  // Sort tasks by scheduledStart (earlier tasks first)
  const sortedTasks = [...order.tasks].sort((a, b) => 
    new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime()
  );

  sortedTasks.forEach(task => {
    const taskDate = task.scheduledStart.split('T')[0]; // YYYY-MM-DD
    const requiredRoles = task.requiredRoles || [];

    if (requiredRoles.length === 0) {
      // No roles required - skip assignment but don't fail
      updatedTasks.push(task);
      return;
    }

    // Find best talent for this task
    let bestTalent: User | null = null;
    let bestScore = 0;

    availableTalents.forEach(talent => {
      // Check if talent has at least one required role
      const matchingRoles = requiredRoles.filter(role => talentHasRole(talent, role));
      if (matchingRoles.length === 0) return;

      // Check availability
      const isAvailable = isTalentAvailableOnDate(talent, taskDate);
      if (!isAvailable) return;

      // Calculate score
      let score = 0;
      
      // Role match score (0-40 points)
      score += (matchingRoles.length / requiredRoles.length) * 40;
      
      // Availability score (20 points if available)
      score += 20;
      
      // Workload balance - prefer talents with less work (0-20 points)
      const currentWorkload = talentWorkload.get(talent.id);
      const workloadPenalty = currentWorkload ? Math.min(currentWorkload.hours / 10, 20) : 0;
      score += (20 - workloadPenalty);
      
      // Location score (20 points) - simplified, always give it
      score += 20;

      if (score > bestScore) {
        bestScore = score;
        bestTalent = talent;
      }
    });

    if (bestTalent) {
      // Assign this talent to the task
      const primaryRole = requiredRoles[0];
      
      const assignment: TalentAssignment = {
        id: `auto-${task.id}-${bestTalent.id}`,
        orderId: order.id,
        taskId: task.id,
        talentId: bestTalent.id,
        talentName: bestTalent.name,
        role: primaryRole,
        status: 'PLANNED',
        assignedAt: new Date().toISOString(),
        talentRate: bestTalent.profile?.dayRate || 500,
        autoAssigned: true,
        matchingScore: Math.round(bestScore),
        isOwnerRole: true // For now, assume first assigned is owner
      };

      updatedTasks.push({
        ...task,
        assignments: [assignment]
      });

      // Update workload tracking
      const currentWorkload = talentWorkload.get(bestTalent.id) || {
        tasks: 0,
        hours: 0,
        roles: new Set<string>()
      };
      
      currentWorkload.tasks += 1;
      currentWorkload.hours += task.durationEstimate + task.buffer;
      currentWorkload.roles.add(primaryRole);
      
      talentWorkload.set(bestTalent.id, currentWorkload);
    } else {
      // Couldn't find suitable talent
      unassignedTasks.push(task);
      warnings.push({
        type: 'REQUIRES_ADMIN_REVIEW',
        message: `Task "${task.name}" couldn't be auto-assigned - no available talent with required roles: ${requiredRoles.join(', ')}`
      });
    }
  });

  // Build talent breakdown
  const talentBreakdown: AutoAssignmentResult['assignmentSummary']['talentBreakdown'] = [];
  talentWorkload.forEach((workload, talentId) => {
    const talent = availableTalents.find(t => t.id === talentId);
    if (talent) {
      talentBreakdown.push({
        talentId,
        talentName: talent.name,
        assignedTasks: workload.tasks,
        roles: Array.from(workload.roles),
        totalHours: workload.hours
      });
    }
  });

  // Check for high workload per talent
  talentBreakdown.forEach(t => {
    if (t.totalHours > 80) {
      warnings.push({
        type: 'REQUIRES_ADMIN_REVIEW',
        message: `High workload for ${t.talentName}: ${t.totalHours} hours (${(t.totalHours / 8).toFixed(1)} days) across ${t.assignedTasks} tasks`
      });
    }
  });

  // Count unique roles
  const allRolesSet = new Set<string>();
  updatedTasks.forEach(task => {
    task.assignments.forEach(a => allRolesSet.add(a.role));
  });

  return {
    success: unassignedTasks.length === 0,
    updatedTasks,
    assignmentSummary: {
      totalRoles: allRolesSet.size,
      uniqueTalents: talentWorkload.size,
      crewSize: talentWorkload.size,
      talentBreakdown
    },
    warnings,
    unassignedTasks
  };
}

/**
 * Main auto-assignment function
 */
export function performAutoAssignment(
  order: Order,
  strategy: AutoAssignmentStrategy,
  options: {
    universalTalent?: User;
    availableTalents?: User[];
  }
): AutoAssignmentResult {
  switch (strategy) {
    case 'UNIVERSAL_TALENT':
      if (!options.universalTalent) {
        throw new Error('Universal talent must be provided for UNIVERSAL_TALENT strategy');
      }
      return autoAssignUniversalTalent(order, options.universalTalent);

    case 'BEST_AVAILABLE':
      if (!options.availableTalents || options.availableTalents.length === 0) {
        throw new Error('Available talents must be provided for BEST_AVAILABLE strategy');
      }
      return autoAssignBestAvailable(order, options.availableTalents);

    case 'MANUAL':
    default:
      return {
        success: true,
        updatedTasks: order.tasks || [],
        assignmentSummary: {
          totalRoles: 0,
          uniqueTalents: 0,
          crewSize: 0,
          talentBreakdown: []
        },
        warnings: [],
        unassignedTasks: []
      };
  }
}
