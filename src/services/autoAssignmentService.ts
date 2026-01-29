/**
 * Auto-Assignment Service
 * Automatically assigns best available talents to project tasks
 * and books their calendar time
 */

import { mockTalents as realTalents } from '../data/mockTalents';

export type TalentSkill = 
  | 'camera_operator'
  | 'director'
  | 'editor'
  | 'colorist'
  | 'sound_engineer'
  | 'gaffer'
  | 'grip'
  | 'production_assistant'
  | 'drone_operator'
  | 'photographer'
  | 'makeup_artist'
  | 'stylist';

export type TalentAvailability = {
  talentId: string;
  availableSlots: {
    date: string; // ISO date
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    duration: number; // minutes
  }[];
};

export type TaskBooking = {
  taskId: string;
  taskName: string;
  talentId: string;
  talentName: string;
  talentAvatar?: string;
  talentRole: string;
  talentSkills: TalentSkill[];
  scheduledDate: string; // ISO date
  scheduledStartTime: string; // HH:mm
  scheduledEndTime: string; // HH:mm
  duration: number; // minutes
  estimatedCost: number;
  status: 'pending' | 'confirmed' | 'tentative';
  bookedAt: string; // ISO timestamp when booking was created
};

export type AutoAssignmentResult = {
  success: boolean;
  bookings: TaskBooking[];
  totalCost: number;
  earliestStartDate: string;
  latestEndDate: string;
  unbookedTasks: string[]; // Task IDs that couldn't be booked
  message: string;
};

// Map package types to required skills
const packageSkillMap: Record<string, TalentSkill[]> = {
  'social-media-pack': ['camera_operator', 'editor'],
  'brand-video': ['director', 'camera_operator', 'editor', 'colorist'],
  'corporate-interview': ['camera_operator', 'sound_engineer', 'editor'],
  'event-coverage': ['camera_operator', 'drone_operator', 'editor'],
  'product-showcase': ['camera_operator', 'gaffer', 'editor', 'colorist'],
  'testimonial-series': ['camera_operator', 'sound_engineer', 'editor'],
};

/**
 * Auto-assign talents to project tasks based on:
 * - Package type
 * - Timeline requirements
 * - Location preference
 * - Talent availability, rating, and cost
 */
export async function autoAssignTalents(params: {
  packageId: string;
  preferredStartDate?: string; // ISO date
  duration?: number; // days
  location?: string;
  budget?: number;
}): Promise<AutoAssignmentResult> {
  console.log('🤖 Auto-Assignment: Starting talent assignment', params);

  const { packageId, preferredStartDate, duration = 7, location, budget } = params;

  // Get required skills for this package
  const requiredSkills = packageSkillMap[packageId] || ['camera_operator', 'editor'];
  
  console.log('📋 Required skills:', requiredSkills);

  // Find best talents for each skill
  const bookings: TaskBooking[] = [];
  const unbookedTasks: string[] = [];
  let totalCost = 0;

  // Start date - use preferred or default to 7 days from now
  const startDate = preferredStartDate 
    ? new Date(preferredStartDate) 
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  // Generate tasks based on skills
  const tasks = requiredSkills.map((skill, index) => ({
    id: `task-${index + 1}`,
    name: getTaskNameForSkill(skill),
    requiredSkill: skill,
    estimatedDuration: getEstimatedDurationForSkill(skill), // minutes
  }));

  console.log('📝 Generated tasks:', tasks);

  // For each task, find and book the best available talent
  for (const task of tasks) {
    const talent = findBestTalent(task.requiredSkill, {
      startDate: startDate.toISOString().split('T')[0],
      duration: task.estimatedDuration,
      location,
      budget: budget ? budget / tasks.length : undefined
    });

    if (talent) {
      const booking: TaskBooking = {
        taskId: task.id,
        taskName: task.name,
        talentId: talent.id,
        talentName: talent.name,
        talentAvatar: talent.avatar,
        talentRole: talent.role,
        talentSkills: talent.skills,
        scheduledDate: talent.bookedSlot.date,
        scheduledStartTime: talent.bookedSlot.startTime,
        scheduledEndTime: talent.bookedSlot.endTime,
        duration: task.estimatedDuration,
        estimatedCost: calculateCost(talent.hourlyRate, task.estimatedDuration),
        status: 'tentative' as const,
        bookedAt: new Date().toISOString()
      };

      bookings.push(booking);
      totalCost += booking.estimatedCost;

      console.log(`✅ Booked ${talent.name} for ${task.name}`);
    } else {
      unbookedTasks.push(task.id);
      console.log(`❌ Could not find talent for ${task.name}`);
    }
  }

  // Calculate timeline
  const dates = bookings.map(b => new Date(b.scheduledDate));
  const earliestStartDate = dates.length > 0 
    ? new Date(Math.min(...dates.map(d => d.getTime()))).toISOString().split('T')[0]
    : startDate.toISOString().split('T')[0];
  const latestEndDate = dates.length > 0
    ? new Date(Math.max(...dates.map(d => d.getTime()))).toISOString().split('T')[0]
    : new Date(startDate.getTime() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const message = bookings.length === tasks.length
    ? `Successfully booked ${bookings.length} talents for your project`
    : `Booked ${bookings.length}/${tasks.length} talents. ${unbookedTasks.length} tasks need manual assignment`;

  console.log('🎉 Auto-Assignment complete:', {
    bookings: bookings.length,
    totalCost,
    earliestStartDate,
    latestEndDate
  });

  return {
    success: bookings.length > 0,
    bookings,
    totalCost,
    earliestStartDate,
    latestEndDate,
    unbookedTasks,
    message
  };
}

/**
 * Find best available talent for a skill
 */
function findBestTalent(
  skill: TalentSkill,
  preferences: {
    startDate: string;
    duration: number; // minutes
    location?: string;
    budget?: number;
  }
) {
  // Map TalentSkill to real talent skill names
  const skillMap: Record<TalentSkill, string[]> = {
    camera_operator: ['Camera Operator / DoP', 'Camera Operator', 'DoP'],
    director: ['Director'],
    editor: ['Editor', 'Video Editor'],
    colorist: ['Colorist', 'Color Grading'],
    sound_engineer: ['Sound Engineer', 'Sound Designer'],
    gaffer: ['Gaffer', 'Lighting'],
    grip: ['Grip'],
    production_assistant: ['Production Assistant', 'PA'],
    drone_operator: ['Drone Operator', 'Drone Pilot'],
    photographer: ['Photographer'],
    makeup_artist: ['Makeup Artist', 'Hair & Makeup'],
    stylist: ['Stylist', 'Wardrobe']
  };

  const skillVariants = skillMap[skill] || [skill];
  
  // Filter talents by skill - check if any skill variant matches
  let candidates = realTalents.filter(t => 
    skillVariants.some(variant => 
      t.skills.some(s => s.toLowerCase().includes(variant.toLowerCase()))
    )
  );

  console.log(`🔍 Found ${candidates.length} candidates for skill "${skill}":`, candidates.map(c => c.name));

  // Prefer talents in same location
  if (preferences.location) {
    const localTalents = candidates.filter(t => 
      t.location?.address?.toLowerCase().includes(preferences.location?.toLowerCase() || '')
    );
    if (localTalents.length > 0) {
      candidates = localTalents;
      console.log(`📍 Filtered to ${candidates.length} local talents in ${preferences.location}`);
    }
  }

  // Filter by budget if specified
  if (preferences.budget) {
    candidates = candidates.filter(t => {
      const estimatedCost = calculateCost(t.rate || 0, preferences.duration);
      return estimatedCost <= preferences.budget!;
    });
    console.log(`💰 Filtered to ${candidates.length} talents within budget`);
  }

  // Find talent with available slot
  for (const talent of candidates.sort((a, b) => (b.rating || 0) - (a.rating || 0))) {
    // Find available slot that can fit the duration
    const slot = talent.availability?.find(dayAvail => {
      const slotDate = new Date(dayAvail.date);
      const preferredDate = new Date(preferences.startDate);
      
      // Check if slot is on or after preferred date
      if (slotDate < preferredDate) return false;
      
      // Check if it's a working day (not day off)
      if (dayAvail.isDayOff) return false;
      
      // Check if there are any time blocks
      if (!dayAvail.blocks || dayAvail.blocks.length === 0) return false;
      
      // Calculate total available hours for the day
      const totalHours = dayAvail.totalHours || dayAvail.blocks.reduce((sum, block) => {
        const [startHour, startMin] = block.start.split(':').map(Number);
        const [endHour, endMin] = block.end.split(':').map(Number);
        const hours = (endHour * 60 + endMin - startHour * 60 - startMin) / 60;
        return sum + hours;
      }, 0);
      
      // Check if day has enough duration (convert minutes to hours)
      return totalHours >= (preferences.duration / 60);
    });

    if (slot) {
      // Use first block for booking
      const firstBlock = slot.blocks![0];
      console.log(`✅ Found available talent: ${talent.name} on ${slot.date}`);
      return {
        id: talent.id,
        name: talent.name,
        avatar: talent.avatar,
        role: talent.role,
        skills: skillVariants as TalentSkill[],
        rating: talent.rating || 0,
        hourlyRate: talent.rate || 0,
        location: talent.location?.address || '',
        bookedSlot: {
          date: slot.date,
          startTime: firstBlock.start,
          endTime: firstBlock.end,
          duration: (slot.totalHours || 8) * 60 // Convert hours to minutes
        }
      };
    }
  }

  console.log(`❌ No available talent found for skill "${skill}"`);
  return null;
}

/**
 * Calculate cost based on hourly rate and duration
 */
function calculateCost(hourlyRate: number, durationMinutes: number): number {
  const hours = durationMinutes / 60;
  return Math.round(hourlyRate * hours);
}

/**
 * Get task name for skill
 */
function getTaskNameForSkill(skill: TalentSkill): string {
  const names: Record<TalentSkill, string> = {
    camera_operator: 'Camera & Filming',
    director: 'Creative Direction',
    editor: 'Video Editing',
    colorist: 'Color Grading',
    sound_engineer: 'Sound Recording & Mixing',
    gaffer: 'Lighting Setup',
    grip: 'Grip & Rigging',
    production_assistant: 'Production Assistance',
    drone_operator: 'Drone Footage',
    photographer: 'Photography',
    makeup_artist: 'Makeup & Hair',
    stylist: 'Styling'
  };
  return names[skill];
}

/**
 * Get estimated duration for skill (in minutes)
 */
function getEstimatedDurationForSkill(skill: TalentSkill): number {
  const durations: Record<TalentSkill, number> = {
    camera_operator: 480, // 8 hours
    director: 480, // 8 hours
    editor: 720, // 12 hours (post-production)
    colorist: 360, // 6 hours
    sound_engineer: 480, // 8 hours
    gaffer: 480, // 8 hours
    grip: 480, // 8 hours
    production_assistant: 480, // 8 hours
    drone_operator: 240, // 4 hours
    photographer: 360, // 6 hours
    makeup_artist: 180, // 3 hours
    stylist: 180 // 3 hours
  };
  return durations[skill];
}

/**
 * Clear all bookings (when order is cancelled)
 */
export async function clearBookings(bookingIds: string[]): Promise<void> {
  console.log('🗑️ Clearing bookings:', bookingIds);
  // In real implementation, this would update database
  // For now, just log
}

/**
 * Confirm bookings (when order is finalized)
 */
export async function confirmBookings(bookingIds: string[]): Promise<void> {
  console.log('✅ Confirming bookings:', bookingIds);
  // In real implementation, this would:
  // 1. Update booking status to 'confirmed'
  // 2. Send notifications to talents
  // 3. Block calendar slots
  // 4. Create contract drafts
}