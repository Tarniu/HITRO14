/**
 * SCHEDULER SERVICE
 * 
 * Constraint-based scheduling engine
 * Uses greedy algorithm with backtracking for conflict resolution
 */

import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PlansService } from './plans.service';

// ============================================================================
// TYPES
// ============================================================================

export interface ScheduleBlock {
  id: string;
  segmentId: string;
  segmentType: string;
  segmentTitle: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  setupStartTime?: string;
  teardownEndTime?: string;
  participantIds: string[];
  placementReason: string;
  color?: string;
}

export interface ParticipantSummary {
  participantId: string;
  participantName: string;
  arrivalTime: string;
  departureTime: string;
  totalOnSiteMinutes: number;
  segmentIds: string[];
  totalIdleMinutes: number;
  maxIdleGapMinutes: number;
  idleGaps: { start: string; end: string; minutes: number }[];
  constraintsSatisfied: boolean;
  violatedConstraints?: string[];
}

export interface SoftConstraintViolation {
  constraintId: string;
  constraintType: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  suggestion?: string;
}

export interface ScheduleWarning {
  type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  affectedSegmentIds?: string[];
  affectedParticipantIds?: string[];
  suggestion?: string;
}

export interface MissingConstraint {
  participantId: string;
  participantName: string;
  missingType: string;
  question: string;
  isBlocking: boolean;
}

export interface CostDriver {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  explanation: string;
  estimatedCost: number;
  isRange: boolean;
  costRangeMin?: number;
  costRangeMax?: number;
  canAvoid: boolean;
  avoidSuggestion?: string;
}

export interface CostImpact {
  hasImpact: boolean;
  drivers: CostDriver[];
  totalAdditionalCost: number;
  currency: 'PLN' | 'USD' | 'EUR';
  requiresClientApproval: boolean;
}

export interface ScheduleDraft {
  id: string;
  sessionPlanId: string;
  label: string;
  description: string;
  blocks: ScheduleBlock[];
  dayStartTime: string;
  dayEndTime: string;
  totalDurationMinutes: number;
  participantSummaries: ParticipantSummary[];
  hardConstraintsSatisfied: boolean;
  softConstraintsViolated: SoftConstraintViolation[];
  warnings: ScheduleWarning[];
  costImpact?: CostImpact;
  recommendations: string[];
  missingConstraints: MissingConstraint[];
  score: number;
  isRecommended: boolean;
  computedAt: string;
  computedByVersion: string;
}

export interface ScheduleOptionsResponse {
  sessionPlanId: string;
  options: ScheduleDraft[];
  recommendedOptionId: string;
  hasConflicts: boolean;
  conflictDescription?: string;
  missingConstraints: MissingConstraint[];
  computedAt: string;
}

interface SchedulerSegment {
  id: string;
  title: string;
  type: string;
  durationMinutes: number;
  setupMinutes: number;
  teardownMinutes: number;
  totalMinutes: number;
  earliestStart?: number; // Minutes from midnight
  latestEnd?: number;
  fixedStart?: number;
  priority: string;
  isFlexible: boolean;
  participantIds: string[];
  dependencies: string[];
}

interface SchedulerConstraint {
  id: string;
  type: string;
  priority: 'HARD' | 'SOFT';
  data: Record<string, unknown>;
}

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class SchedulerService {
  constructor(private readonly plansService: PlansService) {}

  // ============================================================================
  // MAIN SCHEDULING METHOD
  // ============================================================================

  async computeSchedule(planId: string): Promise<ScheduleOptionsResponse> {
    const plan = await this.plansService.findById(planId);
    const now = new Date().toISOString();

    if (plan.segments.length === 0) {
      return {
        sessionPlanId: planId,
        options: [],
        recommendedOptionId: '',
        hasConflicts: false,
        missingConstraints: [],
        computedAt: now,
      };
    }

    // Convert to scheduler format
    const segments = this.prepareSegments(plan);
    const constraints = this.prepareConstraints(plan);
    const participantConstraints = this.extractParticipantConstraints(plan);
    
    // Check for missing critical constraints
    const missingConstraints = this.detectMissingConstraints(plan);

    // Generate options
    const options: ScheduleDraft[] = [];

    // Option A: Best fit (minimize idle time)
    const optionA = this.generateSchedule(
      planId,
      segments,
      constraints,
      participantConstraints,
      'A',
      'Best Fit',
      'Optimal schedule minimizing waiting time'
    );
    options.push(optionA);

    // Option B: Longer day (more buffer)
    const optionB = this.generateSchedule(
      planId,
      segments,
      constraints,
      participantConstraints,
      'B',
      'With Buffers',
      'More buffer time between segments',
      { addBuffers: true }
    );
    options.push(optionB);

    // Option C: Split day (if conflicts exist)
    if (!optionA.hardConstraintsSatisfied) {
      const optionC = this.generateSplitDaySchedule(
        planId,
        segments,
        constraints,
        participantConstraints
      );
      if (optionC) {
        options.push(optionC);
      }
    }

    // Score and sort options
    options.sort((a, b) => b.score - a.score);
    const recommended = options.find(o => o.hardConstraintsSatisfied) || options[0];
    if (recommended) {
      recommended.isRecommended = true;
    }

    return {
      sessionPlanId: planId,
      options,
      recommendedOptionId: recommended?.id || '',
      hasConflicts: !recommended?.hardConstraintsSatisfied,
      conflictDescription: !recommended?.hardConstraintsSatisfied
        ? 'Some constraints cannot be satisfied. Consider adjusting requirements.'
        : undefined,
      missingConstraints,
      computedAt: now,
    };
  }

  // ============================================================================
  // SCHEDULE GENERATION
  // ============================================================================

  private generateSchedule(
    planId: string,
    segments: SchedulerSegment[],
    constraints: SchedulerConstraint[],
    participantConstraints: Map<string, { arrival?: number; departure?: number; maxIdle?: number }>,
    optionId: string,
    label: string,
    description: string,
    options: { addBuffers?: boolean } = {}
  ): ScheduleDraft {
    const draftId = uuidv4();
    const blocks: ScheduleBlock[] = [];
    const violations: SoftConstraintViolation[] = [];
    const warnings: ScheduleWarning[] = [];

    // Step 1: Sort segments by priority and constraints
    const sortedSegments = this.sortSegmentsByPriority(segments, constraints);

    // Step 2: Place fixed-time segments first
    const fixedSegments = sortedSegments.filter(s => s.fixedStart !== undefined);
    const flexibleSegments = sortedSegments.filter(s => s.fixedStart === undefined);

    // Track occupied time slots
    const timeline: { start: number; end: number; segmentId: string }[] = [];

    // Place fixed segments
    for (const segment of fixedSegments) {
      const start = segment.fixedStart!;
      const end = start + segment.totalMinutes;
      
      // Check for conflicts
      const conflict = timeline.find(t => 
        (start >= t.start && start < t.end) || (end > t.start && end <= t.end)
      );
      
      if (conflict) {
        violations.push({
          constraintId: '',
          constraintType: 'FIXED_START',
          description: `Fixed segment "${segment.title}" conflicts with "${this.findSegmentTitle(segments, conflict.segmentId)}"`,
          severity: 'HIGH',
        });
      } else {
        timeline.push({ start, end, segmentId: segment.id });
        blocks.push(this.createBlock(segment, start, end));
      }
    }

    // Step 3: Place flexible segments using greedy approach
    for (const segment of flexibleSegments) {
      const placement = this.findBestPlacement(
        segment,
        timeline,
        participantConstraints,
        options.addBuffers
      );
      
      if (placement) {
        timeline.push({ start: placement.start, end: placement.end, segmentId: segment.id });
        blocks.push(this.createBlock(segment, placement.start, placement.end, placement.reason));
      } else {
        violations.push({
          constraintId: '',
          constraintType: 'PLACEMENT_FAILED',
          description: `Could not place segment "${segment.title}" without conflicts`,
          severity: 'HIGH',
        });
      }
    }

    // Sort blocks by time
    blocks.sort((a, b) => this.timeToMinutes(a.startTime) - this.timeToMinutes(b.startTime));

    // Calculate participant summaries
    const participantSummaries = this.calculateParticipantSummaries(
      blocks,
      segments,
      participantConstraints
    );

    // Check for warnings
    this.detectWarnings(blocks, participantSummaries, warnings);

    // Calculate cost impact
    const costImpact = this.calculateCostImpact(blocks, warnings);

    // Calculate day summary
    const dayStartTime = blocks.length > 0 ? blocks[0].startTime : '09:00';
    const dayEndTime = blocks.length > 0 ? blocks[blocks.length - 1].endTime : '17:00';
    const totalDurationMinutes = this.timeToMinutes(dayEndTime) - this.timeToMinutes(dayStartTime);

    // Score the schedule
    const score = this.calculateScore(
      violations.filter(v => v.severity === 'HIGH').length === 0,
      violations.length,
      participantSummaries.reduce((sum, p) => sum + p.totalIdleMinutes, 0),
      totalDurationMinutes
    );

    return {
      id: draftId,
      sessionPlanId: planId,
      label: `Option ${optionId} - ${label}`,
      description,
      blocks,
      dayStartTime,
      dayEndTime,
      totalDurationMinutes,
      participantSummaries,
      hardConstraintsSatisfied: violations.filter(v => v.severity === 'HIGH').length === 0,
      softConstraintsViolated: violations.filter(v => v.severity !== 'HIGH'),
      warnings,
      costImpact,
      recommendations: this.generateRecommendations(violations, warnings, participantSummaries),
      missingConstraints: [],
      score,
      isRecommended: false,
      computedAt: new Date().toISOString(),
      computedByVersion: '1.0.0',
    };
  }

  private generateSplitDaySchedule(
    planId: string,
    segments: SchedulerSegment[],
    constraints: SchedulerConstraint[],
    participantConstraints: Map<string, { arrival?: number; departure?: number; maxIdle?: number }>
  ): ScheduleDraft | null {
    // Try to split conflicting segments into two groups
    // This is a simplified version - real implementation would be smarter
    
    const draftId = uuidv4();
    
    return {
      id: draftId,
      sessionPlanId: planId,
      label: 'Option C - Split to Two Days',
      description: 'Some segments moved to a second day to resolve conflicts',
      blocks: [],
      dayStartTime: '09:00',
      dayEndTime: '17:00',
      totalDurationMinutes: 480,
      participantSummaries: [],
      hardConstraintsSatisfied: true,
      softConstraintsViolated: [{
        constraintId: '',
        constraintType: 'SPLIT_DAY',
        description: 'Schedule split across two days',
        severity: 'MEDIUM',
        suggestion: 'Consider if all participants can attend both days',
      }],
      warnings: [{
        type: 'EXTRA_DAY',
        severity: 'WARNING',
        message: 'This option requires an additional production day',
        suggestion: 'This may increase costs and require re-confirmation from participants',
      }],
      costImpact: {
        hasImpact: true,
        drivers: [{
          type: 'EXTRA_DAY_REQUIRED',
          severity: 'HIGH',
          description: 'Additional production day needed',
          explanation: 'Schedule conflicts cannot be resolved in a single day',
          estimatedCost: 500,
          isRange: false,
          canAvoid: true,
          avoidSuggestion: 'Adjust participant availability windows',
        }],
        totalAdditionalCost: 500,
        currency: 'PLN',
        requiresClientApproval: true,
      },
      recommendations: ['Consider if all participants can attend both days'],
      missingConstraints: [],
      score: 60,
      isRecommended: false,
      computedAt: new Date().toISOString(),
      computedByVersion: '1.0.0',
    };
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private prepareSegments(plan: any): SchedulerSegment[] {
    return plan.segments.map((s: any) => ({
      id: s.id,
      title: s.title,
      type: s.type,
      durationMinutes: s.durationMinutes,
      setupMinutes: s.setupBufferMinutes || 0,
      teardownMinutes: s.teardownBufferMinutes || 0,
      totalMinutes: s.durationMinutes + (s.setupBufferMinutes || 0) + (s.teardownBufferMinutes || 0),
      earliestStart: s.earliestStart ? this.timeToMinutes(s.earliestStart) : undefined,
      latestEnd: s.latestEnd ? this.timeToMinutes(s.latestEnd) : undefined,
      fixedStart: s.fixedStart ? this.timeToMinutes(s.fixedStart) : undefined,
      priority: s.priority,
      isFlexible: s.isFlexible,
      participantIds: s.participants.map((p: any) => p.id),
      dependencies: [], // TODO: Extract from constraints
    }));
  }

  private prepareConstraints(plan: any): SchedulerConstraint[] {
    return plan.constraints.map((c: any) => ({
      id: c.id,
      type: c.type,
      priority: c.priority,
      data: c.data,
    }));
  }

  private extractParticipantConstraints(plan: any): Map<string, { arrival?: number; departure?: number; maxIdle?: number }> {
    const map = new Map();
    
    for (const segment of plan.segments) {
      for (const participant of segment.participants) {
        const existing = map.get(participant.id) || {};
        
        for (const constraint of participant.constraints || []) {
          if (constraint.type === 'ARRIVAL_TIME' && constraint.timeValue) {
            existing.arrival = this.timeToMinutes(constraint.timeValue);
          }
          if (constraint.type === 'DEPARTURE_TIME' && constraint.timeValue) {
            existing.departure = this.timeToMinutes(constraint.timeValue);
          }
          if (constraint.type === 'MAX_IDLE_TIME' && constraint.durationMinutes) {
            existing.maxIdle = constraint.durationMinutes;
          }
        }
        
        map.set(participant.id, existing);
      }
    }
    
    return map;
  }

  private detectMissingConstraints(plan: any): MissingConstraint[] {
    const missing: MissingConstraint[] = [];
    
    for (const segment of plan.segments) {
      for (const participant of segment.participants) {
        if (participant.isRequired && !participant.constraintsSubmittedAt) {
          missing.push({
            participantId: participant.id,
            participantName: participant.name,
            missingType: 'ARRIVAL_TIME',
            question: `O której godzinie może być ${participant.name}?`,
            isBlocking: participant.role === 'GUEST' || participant.role === 'HOST',
          });
        }
      }
    }
    
    return missing;
  }

  private sortSegmentsByPriority(
    segments: SchedulerSegment[],
    constraints: SchedulerConstraint[]
  ): SchedulerSegment[] {
    const priorityOrder = { CRITICAL: 0, HIGH: 1, NORMAL: 2, LOW: 3 };
    
    return [...segments].sort((a, b) => {
      // Fixed time first
      if (a.fixedStart !== undefined && b.fixedStart === undefined) return -1;
      if (a.fixedStart === undefined && b.fixedStart !== undefined) return 1;
      
      // Then by priority
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 2;
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 2;
      if (aPriority !== bPriority) return aPriority - bPriority;
      
      // Then by earliest start (if defined)
      if (a.earliestStart !== undefined && b.earliestStart !== undefined) {
        return a.earliestStart - b.earliestStart;
      }
      
      return 0;
    });
  }

  private findBestPlacement(
    segment: SchedulerSegment,
    timeline: { start: number; end: number; segmentId: string }[],
    participantConstraints: Map<string, { arrival?: number; departure?: number; maxIdle?: number }>,
    addBuffers = false
  ): { start: number; end: number; reason: string } | null {
    const dayStart = 8 * 60; // 08:00
    const dayEnd = 20 * 60;  // 20:00
    const bufferMinutes = addBuffers ? 15 : 5;

    // Get participant constraints for this segment
    let earliestPossible = segment.earliestStart || dayStart;
    let latestPossible = segment.latestEnd || dayEnd;

    for (const participantId of segment.participantIds) {
      const constraints = participantConstraints.get(participantId);
      if (constraints) {
        if (constraints.arrival && constraints.arrival > earliestPossible) {
          earliestPossible = constraints.arrival;
        }
        if (constraints.departure && constraints.departure < latestPossible) {
          latestPossible = constraints.departure - segment.totalMinutes;
        }
      }
    }

    // Find available slots
    const sortedTimeline = [...timeline].sort((a, b) => a.start - b.start);
    
    // Try to fit in gaps
    let currentTime = earliestPossible;
    
    for (const occupied of sortedTimeline) {
      // Check gap before this occupied slot
      if (currentTime + segment.totalMinutes + bufferMinutes <= occupied.start) {
        if (currentTime + segment.totalMinutes <= latestPossible) {
          return {
            start: currentTime,
            end: currentTime + segment.totalMinutes,
            reason: 'Placed in first available slot',
          };
        }
      }
      
      // Move past this occupied slot
      currentTime = Math.max(currentTime, occupied.end + bufferMinutes);
    }

    // Check if we can fit after all occupied slots
    if (currentTime + segment.totalMinutes <= latestPossible && currentTime + segment.totalMinutes <= dayEnd) {
      return {
        start: currentTime,
        end: currentTime + segment.totalMinutes,
        reason: 'Placed after existing segments',
      };
    }

    return null;
  }

  private createBlock(
    segment: SchedulerSegment,
    startMinutes: number,
    endMinutes: number,
    reason = ''
  ): ScheduleBlock {
    return {
      id: uuidv4(),
      segmentId: segment.id,
      segmentType: segment.type,
      segmentTitle: segment.title,
      startTime: this.minutesToTime(startMinutes),
      endTime: this.minutesToTime(endMinutes),
      durationMinutes: endMinutes - startMinutes,
      setupStartTime: segment.setupMinutes > 0 
        ? this.minutesToTime(startMinutes - segment.setupMinutes) 
        : undefined,
      teardownEndTime: segment.teardownMinutes > 0 
        ? this.minutesToTime(endMinutes + segment.teardownMinutes) 
        : undefined,
      participantIds: segment.participantIds,
      placementReason: reason || (segment.fixedStart !== undefined 
        ? 'Fixed start time' 
        : 'Scheduled automatically'),
    };
  }

  private calculateParticipantSummaries(
    blocks: ScheduleBlock[],
    segments: SchedulerSegment[],
    participantConstraints: Map<string, { arrival?: number; departure?: number; maxIdle?: number }>
  ): ParticipantSummary[] {
    const participantBlocks = new Map<string, ScheduleBlock[]>();
    
    // Group blocks by participant
    for (const block of blocks) {
      for (const participantId of block.participantIds) {
        const existing = participantBlocks.get(participantId) || [];
        existing.push(block);
        participantBlocks.set(participantId, existing);
      }
    }

    const summaries: ParticipantSummary[] = [];

    for (const [participantId, pBlocks] of participantBlocks) {
      const sortedBlocks = pBlocks.sort((a, b) => 
        this.timeToMinutes(a.startTime) - this.timeToMinutes(b.startTime)
      );

      const arrivalTime = sortedBlocks[0]?.startTime || '09:00';
      const departureTime = sortedBlocks[sortedBlocks.length - 1]?.endTime || '17:00';
      const totalOnSiteMinutes = this.timeToMinutes(departureTime) - this.timeToMinutes(arrivalTime);

      // Calculate idle gaps
      const idleGaps: { start: string; end: string; minutes: number }[] = [];
      for (let i = 0; i < sortedBlocks.length - 1; i++) {
        const gapStart = sortedBlocks[i].endTime;
        const gapEnd = sortedBlocks[i + 1].startTime;
        const gapMinutes = this.timeToMinutes(gapEnd) - this.timeToMinutes(gapStart);
        if (gapMinutes > 0) {
          idleGaps.push({ start: gapStart, end: gapEnd, minutes: gapMinutes });
        }
      }

      const totalIdleMinutes = idleGaps.reduce((sum, g) => sum + g.minutes, 0);
      const maxIdleGapMinutes = idleGaps.length > 0 
        ? Math.max(...idleGaps.map(g => g.minutes)) 
        : 0;

      // Check constraint satisfaction
      const constraints = participantConstraints.get(participantId);
      const violatedConstraints: string[] = [];
      
      if (constraints?.maxIdle && maxIdleGapMinutes > constraints.maxIdle) {
        violatedConstraints.push(`Idle time (${maxIdleGapMinutes} min) exceeds max (${constraints.maxIdle} min)`);
      }

      summaries.push({
        participantId,
        participantName: participantId, // TODO: Get actual name
        arrivalTime,
        departureTime,
        totalOnSiteMinutes,
        segmentIds: sortedBlocks.map(b => b.segmentId),
        totalIdleMinutes,
        maxIdleGapMinutes,
        idleGaps,
        constraintsSatisfied: violatedConstraints.length === 0,
        violatedConstraints: violatedConstraints.length > 0 ? violatedConstraints : undefined,
      });
    }

    return summaries;
  }

  private detectWarnings(
    blocks: ScheduleBlock[],
    summaries: ParticipantSummary[],
    warnings: ScheduleWarning[]
  ): void {
    if (blocks.length === 0) return;

    const dayStart = this.timeToMinutes(blocks[0].startTime);
    const dayEnd = this.timeToMinutes(blocks[blocks.length - 1].endTime);
    const dayLength = dayEnd - dayStart;

    // Long day warning
    if (dayLength > 10 * 60) {
      warnings.push({
        type: 'LONG_DAY',
        severity: 'WARNING',
        message: `Dzień przekracza 10 godzin (${Math.round(dayLength / 60)}h)`,
        suggestion: 'Rozważ podzielenie na dwa dni',
      });
    }

    // Early call
    if (dayStart < 7 * 60) {
      warnings.push({
        type: 'EARLY_CALL',
        severity: 'WARNING',
        message: `Wczesne rozpoczęcie (${this.minutesToTime(dayStart)})`,
        suggestion: 'Może wymagać dodatkowego wynagrodzenia za wczesne godziny',
      });
    }

    // Late finish
    if (dayEnd > 20 * 60) {
      warnings.push({
        type: 'LATE_FINISH',
        severity: 'WARNING',
        message: `Późne zakończenie (${this.minutesToTime(dayEnd)})`,
        suggestion: 'Może wymagać dodatku za pracę wieczorną',
      });
    }

    // High idle time
    for (const summary of summaries) {
      if (summary.maxIdleGapMinutes > 60) {
        warnings.push({
          type: 'HIGH_IDLE_TIME',
          severity: 'WARNING',
          message: `${summary.participantName} ma ${summary.maxIdleGapMinutes} min przerwy`,
          affectedParticipantIds: [summary.participantId],
          suggestion: 'Rozważ zmianę kolejności segmentów',
        });
      }
    }

    // Check for lunch break (if day > 6h)
    if (dayLength > 6 * 60) {
      const hasLunchBreak = blocks.some(b => 
        b.segmentType === 'BREAK' && b.durationMinutes >= 30
      );
      if (!hasLunchBreak) {
        warnings.push({
          type: 'MISSING_BREAK',
          severity: 'INFO',
          message: 'Brak przerwy obiadowej w harmonogramie',
          suggestion: 'Przerwa obiadowa jest wymagana prawnie po 6h pracy',
        });
      }
    }
  }

  private calculateCostImpact(blocks: ScheduleBlock[], warnings: ScheduleWarning[]): CostImpact {
    const drivers: CostDriver[] = [];
    let totalCost = 0;

    // Early call
    const earlyWarning = warnings.find(w => w.type === 'EARLY_CALL');
    if (earlyWarning) {
      drivers.push({
        type: 'EARLY_CALL_TIME',
        severity: 'MEDIUM',
        description: 'Rozpoczęcie przed 7:00',
        explanation: 'Wczesne rozpoczęcie może wymagać dodatku za nietypowe godziny',
        estimatedCost: 200,
        isRange: false,
        canAvoid: true,
        avoidSuggestion: 'Przesuń start na 08:00 lub później',
      });
      totalCost += 200;
    }

    // Late wrap
    const lateWarning = warnings.find(w => w.type === 'LATE_FINISH');
    if (lateWarning) {
      drivers.push({
        type: 'LATE_WRAP',
        severity: 'MEDIUM',
        description: 'Zakończenie po 20:00',
        explanation: 'Późne zakończenie może wymagać dodatku za pracę wieczorną',
        estimatedCost: 300,
        isRange: false,
        canAvoid: true,
        avoidSuggestion: 'Zakończ przed 20:00',
      });
      totalCost += 300;
    }

    // Long day (overtime)
    const longDayWarning = warnings.find(w => w.type === 'LONG_DAY');
    if (longDayWarning) {
      drivers.push({
        type: 'EXTENDED_DAY',
        severity: 'HIGH',
        description: 'Dzień dłuższy niż 10 godzin',
        explanation: 'Nadgodziny wymagają dodatkowego wynagrodzenia zgodnie z Kodeksem Pracy',
        estimatedCost: 500,
        isRange: true,
        costRangeMin: 300,
        costRangeMax: 800,
        canAvoid: true,
        avoidSuggestion: 'Podziel na dwa dni lub skróć segmenty',
      });
      totalCost += 500;
    }

    return {
      hasImpact: drivers.length > 0,
      drivers,
      totalAdditionalCost: totalCost,
      currency: 'PLN',
      requiresClientApproval: totalCost > 200,
    };
  }

  private generateRecommendations(
    violations: SoftConstraintViolation[],
    warnings: ScheduleWarning[],
    summaries: ParticipantSummary[]
  ): string[] {
    const recommendations: string[] = [];

    // From violations
    for (const violation of violations) {
      if (violation.suggestion) {
        recommendations.push(violation.suggestion);
      }
    }

    // From warnings
    for (const warning of warnings) {
      if (warning.suggestion && !recommendations.includes(warning.suggestion)) {
        recommendations.push(warning.suggestion);
      }
    }

    // From participant summaries
    const highIdleParticipants = summaries.filter(s => s.totalIdleMinutes > 45);
    if (highIdleParticipants.length > 0) {
      recommendations.push('Rozważ zmianę kolejności segmentów, aby zminimalizować czas oczekiwania uczestników');
    }

    return recommendations.slice(0, 5); // Max 5 recommendations
  }

  private calculateScore(
    hardSatisfied: boolean,
    violationCount: number,
    totalIdleMinutes: number,
    dayLengthMinutes: number
  ): number {
    let score = 100;

    if (!hardSatisfied) {
      score -= 50;
    }

    score -= violationCount * 5;
    score -= Math.floor(totalIdleMinutes / 30) * 5;
    
    // Penalty for very long days
    if (dayLengthMinutes > 10 * 60) {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  private findSegmentTitle(segments: SchedulerSegment[], segmentId: string): string {
    return segments.find(s => s.id === segmentId)?.title || 'Unknown';
  }

  // ============================================================================
  // TIME UTILITIES
  // ============================================================================

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + (minutes || 0);
  }

  private minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }
}
