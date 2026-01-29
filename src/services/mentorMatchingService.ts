/**
 * MENTOR MATCHING SERVICE
 * 
 * Znajduje najlepszych mentorów dla talentów potrzebujących pomocy
 */

import { MentorMatchResult, MentorTopic, Order, OrderTask } from '../types/core';

// Mock data - w prawdziwej apce to byłoby z API/DB
type TalentWithMentoring = {
  id: string;
  name: string;
  avatar?: string;
  availableForMentoring: boolean;
  mentoringRateInternal: number;
  mentoringTopics: MentorTopic[];
  skillLevels: Record<string, number>; // task type -> skill level
  reliabilityScore: number;
  mentoringRating?: number;
  mentoringSessionsCompleted?: number;
  availability?: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  }[];
};

// Find mentors for a specific task
export function findMentorsForTask(
  task: OrderTask,
  order: Order,
  allTalents: TalentWithMentoring[],
  menteeConfidenceScore: number
): MentorMatchResult[] {
  // Filter only mentors (availableForMentoring = true)
  const availableMentors = allTalents.filter(t => t.availableForMentoring);
  
  if (availableMentors.length === 0) {
    return [];
  }
  
  // Map task type to mentor topics
  const requiredTopics = mapTaskTypeToMentorTopics(task.type);
  
  // Score each mentor
  const scoredMentors = availableMentors.map(mentor => {
    const matchScore = calculateMentorMatchScore(
      mentor,
      task,
      requiredTopics,
      menteeConfidenceScore
    );
    
    const matchReasons = generateMatchReasons(
      mentor,
      task,
      requiredTopics,
      matchScore
    );
    
    return {
      mentorId: mentor.id,
      mentorName: mentor.name,
      mentorAvatar: mentor.avatar,
      matchScore,
      matchReasons,
      skillLevelInTaskType: mentor.skillLevels[task.type] || 0,
      reliabilityScore: mentor.reliabilityScore,
      mentoringRating: mentor.mentoringRating,
      mentoringSessionsCompleted: mentor.mentoringSessionsCompleted || 0,
      availableSlots: generateAvailableSlots(mentor),
      rateInternal: mentor.mentoringRateInternal,
      estimatedCost30min: Math.round((mentor.mentoringRateInternal / 60) * 30),
      estimatedCost60min: mentor.mentoringRateInternal,
      estimatedCost120min: mentor.mentoringRateInternal * 2,
      relevantTopics: mentor.mentoringTopics.filter(topic => 
        requiredTopics.includes(topic)
      )
    };
  });
  
  // Sort by match score (highest first)
  return scoredMentors
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5); // Return top 5
}

// Map task type to mentor topics
function mapTaskTypeToMentorTopics(taskType: string): MentorTopic[] {
  const mapping: Record<string, MentorTopic[]> = {
    'shooting': ['CINEMATOGRAPHY', 'LIGHTING', 'DIRECTING', 'TECHNICAL_SETUP'],
    'editing': ['EDITING', 'MOTION_GRAPHICS', 'SOUND_DESIGN'],
    'color_grading': ['COLOR_GRADING'],
    'sound_design': ['SOUND_DESIGN'],
    'motion_graphics': ['MOTION_GRAPHICS'],
    'client_approval': ['CLIENT_COMMUNICATION'],
    'production_planning': ['PRODUCTION_PLANNING'],
    'equipment_setup': ['EQUIPMENT_OPERATION', 'TECHNICAL_SETUP'],
    'creative_direction': ['CREATIVE_DIRECTION', 'DIRECTING']
  };
  
  return mapping[taskType] || ['PRODUCTION_PLANNING', 'TECHNICAL_SETUP'];
}

// Calculate match score (0-100)
function calculateMentorMatchScore(
  mentor: TalentWithMentoring,
  task: OrderTask,
  requiredTopics: MentorTopic[],
  menteeConfidenceScore: number
): number {
  let score = 0;
  
  // 1. Skill level in task type (40 points max)
  const skillLevel = mentor.skillLevels[task.type] || 0;
  score += (skillLevel / 100) * 40;
  
  // 2. Reliability score (25 points max)
  score += (mentor.reliabilityScore / 100) * 25;
  
  // 3. Mentoring experience (15 points max)
  if (mentor.mentoringRating) {
    score += (mentor.mentoringRating / 5) * 10;
  }
  if (mentor.mentoringSessionsCompleted) {
    const experienceBonus = Math.min(mentor.mentoringSessionsCompleted / 10, 1) * 5;
    score += experienceBonus;
  }
  
  // 4. Topic overlap (15 points max)
  const topicOverlap = requiredTopics.filter(topic =>
    mentor.mentoringTopics.includes(topic)
  ).length;
  const topicScore = (topicOverlap / requiredTopics.length) * 15;
  score += topicScore;
  
  // 5. Confidence gap bonus (5 points max)
  // If mentee has very low confidence, prioritize highest-skilled mentors
  if (menteeConfidenceScore < 30) {
    score += (skillLevel / 100) * 5;
  }
  
  return Math.round(score);
}

// Generate match reasons (human-readable)
function generateMatchReasons(
  mentor: TalentWithMentoring,
  task: OrderTask,
  requiredTopics: MentorTopic[],
  matchScore: number
): string[] {
  const reasons: string[] = [];
  
  const skillLevel = mentor.skillLevels[task.type] || 0;
  
  if (skillLevel >= 90) {
    reasons.push('🏆 Expert w tym typie zadań');
  } else if (skillLevel >= 75) {
    reasons.push('⭐ Wysoki poziom umiejętności');
  }
  
  if (mentor.reliabilityScore >= 90) {
    reasons.push('✅ Niezawodny - 90%+ reliability');
  }
  
  if (mentor.mentoringRating && mentor.mentoringRating >= 4.5) {
    reasons.push(`💎 Doskonała ocena mentoringu (${mentor.mentoringRating}/5)`);
  }
  
  if (mentor.mentoringSessionsCompleted && mentor.mentoringSessionsCompleted >= 10) {
    reasons.push(`🎓 Doświadczony mentor (${mentor.mentoringSessionsCompleted} sesji)`);
  }
  
  const topicOverlap = requiredTopics.filter(topic =>
    mentor.mentoringTopics.includes(topic)
  );
  
  if (topicOverlap.length === requiredTopics.length) {
    reasons.push('🎯 Specjalizuje się we wszystkich potrzebnych obszarach');
  } else if (topicOverlap.length > 0) {
    reasons.push(`📚 Zna ${topicOverlap.length}/${requiredTopics.length} potrzebnych obszarów`);
  }
  
  return reasons;
}

// Generate available slots (mock - w prawdziwej apce to byłoby z kalendarza)
function generateAvailableSlots(mentor: TalentWithMentoring) {
  const slots = [];
  const now = new Date();
  
  // Generate next 7 days
  for (let i = 1; i <= 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    
    // Skip weekends (for demo)
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    // Add morning slot
    slots.push({
      date: date.toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '11:00'
    });
    
    // Add afternoon slot
    slots.push({
      date: date.toISOString().split('T')[0],
      startTime: '14:00',
      endTime: '17:00'
    });
  }
  
  return slots.slice(0, 10); // Return first 10 slots
}

// Check if mentoring session requires client approval
export function requiresClientApproval(
  sessionCost: number,
  order: Order,
  existingSessionsCount: number
): { required: boolean; reason?: string } {
  // Threshold constants
  const MAX_COST_WITHOUT_CLIENT = 2000; // PLN
  const MAX_SESSIONS_WITHOUT_CLIENT = 2;
  
  // Check cost threshold
  if (sessionCost > MAX_COST_WITHOUT_CLIENT) {
    return {
      required: true,
      reason: `Koszt sesji (${sessionCost} zł) przekracza próg wymagający akceptacji klienta (${MAX_COST_WITHOUT_CLIENT} zł)`
    };
  }
  
  // Check sessions count
  if (existingSessionsCount >= MAX_SESSIONS_WITHOUT_CLIENT) {
    return {
      required: true,
      reason: `Projekt ma już ${existingSessionsCount} sesje mentorskie - kolejna wymaga akceptacji klienta`
    };
  }
  
  // Client tier adjustments (future enhancement)
  // const clientTier = order.clientTier;
  // if (clientTier === 'PLATINUM') {
  //   return { required: false }; // Platinum clients don't need to approve
  // }
  
  return { required: false };
}

// Format mentor topic to human-readable
export function formatMentorTopic(topic: MentorTopic): string {
  const labels: Record<MentorTopic, string> = {
    CINEMATOGRAPHY: 'Obraz i kompozycja',
    LIGHTING: 'Oświetlenie',
    EDITING: 'Montaż',
    COLOR_GRADING: 'Koloryzacja',
    SOUND_DESIGN: 'Dźwięk',
    MOTION_GRAPHICS: 'Motion graphics',
    DIRECTING: 'Reżyseria',
    PRODUCTION_PLANNING: 'Planowanie produkcji',
    CLIENT_COMMUNICATION: 'Komunikacja z klientem',
    TECHNICAL_SETUP: 'Konfiguracja techniczna',
    CREATIVE_DIRECTION: 'Kierunek kreatywny',
    EQUIPMENT_OPERATION: 'Obsługa sprzętu'
  };
  
  return labels[topic] || topic;
}
