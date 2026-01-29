/**
 * CONSTRAINTS SERVICE
 * 
 * Handles constraint validation, conflict detection, and analysis
 */

import { Injectable, BadRequestException } from '@nestjs/common';
import { ConstraintType, Priority } from './dto';

// ============================================================================
// TYPES
// ============================================================================

export interface ConstraintValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ConflictDetectionResult {
  hasConflicts: boolean;
  conflicts: ConstraintConflict[];
}

export interface ConstraintConflict {
  id: string;
  constraintAId: string;
  constraintBId: string;
  type: 'OVERLAP' | 'DEPENDENCY_CYCLE' | 'IMPOSSIBLE' | 'INSUFFICIENT_TIME';
  severity: 'BLOCKING' | 'WARNING';
  description: string;
  resolution?: string;
}

export interface Constraint {
  id: string;
  type: ConstraintType;
  priority: Priority;
  participantId?: string;
  segmentId?: string;
  data: Record<string, unknown>;
}

export interface Segment {
  id: string;
  title: string;
  durationMinutes: number;
  setupBufferMinutes?: number;
  teardownBufferMinutes?: number;
  participants: { id: string; name: string }[];
}

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class ConstraintsService {
  
  // ============================================================================
  // CONSTRAINT VALIDATION
  // ============================================================================

  validateConstraint(constraint: Partial<Constraint>): ConstraintValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!constraint.type) {
      errors.push('Constraint type is required');
    }

    if (!constraint.priority) {
      errors.push('Constraint priority is required');
    }

    // Type-specific validation
    switch (constraint.type) {
      case ConstraintType.FIXED_START:
        if (!constraint.data?.time) {
          errors.push('Fixed start time is required');
        } else if (!this.isValidTime(constraint.data.time as string)) {
          errors.push('Invalid time format (expected HH:MM)');
        }
        break;

      case ConstraintType.DEPENDENCY:
        if (!constraint.data?.dependsOnSegmentId) {
          errors.push('Dependency target segment is required');
        }
        if (!constraint.data?.gapMinutes && constraint.data?.gapMinutes !== 0) {
          warnings.push('No gap specified, segments may overlap');
        }
        break;

      case ConstraintType.ARRIVAL_TIME:
        if (!constraint.data?.time) {
          errors.push('Arrival time is required');
        }
        if (!constraint.participantId) {
          errors.push('Participant ID is required for arrival constraint');
        }
        break;

      case ConstraintType.DEPARTURE_TIME:
        if (!constraint.data?.time) {
          errors.push('Departure time is required');
        }
        if (!constraint.participantId) {
          errors.push('Participant ID is required for departure constraint');
        }
        break;

      case ConstraintType.MAX_IDLE_TIME:
        if (!constraint.data?.maxMinutes && constraint.data?.maxMinutes !== 0) {
          errors.push('Max idle time (minutes) is required');
        }
        if ((constraint.data?.maxMinutes as number) < 0) {
          errors.push('Max idle time cannot be negative');
        }
        break;

      case ConstraintType.ENERGY_LEVEL:
        if (!constraint.data?.level) {
          errors.push('Energy level preference is required');
        }
        if (!['HIGH', 'NORMAL', 'LOW'].includes(constraint.data?.level as string)) {
          errors.push('Energy level must be HIGH, NORMAL, or LOW');
        }
        break;

      case ConstraintType.SEQUENTIAL:
        if (!Array.isArray(constraint.data?.segmentIds)) {
          errors.push('Sequential constraint requires array of segment IDs');
        } else if ((constraint.data.segmentIds as string[]).length < 2) {
          errors.push('Sequential constraint requires at least 2 segments');
        }
        break;

      case ConstraintType.PARALLEL:
        if (!Array.isArray(constraint.data?.segmentIds)) {
          errors.push('Parallel constraint requires array of segment IDs');
        }
        break;

      case ConstraintType.BUFFER:
        if (!constraint.data?.beforeMinutes && !constraint.data?.afterMinutes) {
          errors.push('Buffer constraint requires beforeMinutes or afterMinutes');
        }
        break;

      case ConstraintType.RESOURCE:
        if (!constraint.data?.resourceId) {
          errors.push('Resource ID is required');
        }
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // ============================================================================
  // CONFLICT DETECTION
  // ============================================================================

  detectConflicts(
    constraints: Constraint[],
    segments: Segment[]
  ): ConflictDetectionResult {
    const conflicts: ConstraintConflict[] = [];
    let conflictId = 1;

    // 1. Check for dependency cycles
    const dependencyConstraints = constraints.filter(c => c.type === ConstraintType.DEPENDENCY);
    const cycle = this.detectDependencyCycle(dependencyConstraints);
    if (cycle) {
      conflicts.push({
        id: `conflict-${conflictId++}`,
        constraintAId: cycle[0],
        constraintBId: cycle[1],
        type: 'DEPENDENCY_CYCLE',
        severity: 'BLOCKING',
        description: 'Dependency cycle detected - segments cannot all depend on each other',
        resolution: 'Remove one of the dependencies to break the cycle',
      });
    }

    // 2. Check for overlapping fixed times
    const fixedStartConstraints = constraints.filter(c => c.type === ConstraintType.FIXED_START);
    for (let i = 0; i < fixedStartConstraints.length; i++) {
      for (let j = i + 1; j < fixedStartConstraints.length; j++) {
        const a = fixedStartConstraints[i];
        const b = fixedStartConstraints[j];
        
        const segmentA = segments.find(s => s.id === a.segmentId);
        const segmentB = segments.find(s => s.id === b.segmentId);
        
        if (segmentA && segmentB) {
          const timeA = this.timeToMinutes(a.data.time as string);
          const timeB = this.timeToMinutes(b.data.time as string);
          const durationA = segmentA.durationMinutes + (segmentA.setupBufferMinutes || 0) + (segmentA.teardownBufferMinutes || 0);
          const durationB = segmentB.durationMinutes + (segmentB.setupBufferMinutes || 0) + (segmentB.teardownBufferMinutes || 0);

          // Check overlap
          const aEnd = timeA + durationA;
          const bEnd = timeB + durationB;
          
          const overlaps = (timeA < bEnd && aEnd > timeB);
          
          if (overlaps) {
            // Check if they share participants
            const sharedParticipants = segmentA.participants.filter(p => 
              segmentB.participants.some(bp => bp.id === p.id)
            );
            
            if (sharedParticipants.length > 0) {
              conflicts.push({
                id: `conflict-${conflictId++}`,
                constraintAId: a.id,
                constraintBId: b.id,
                type: 'OVERLAP',
                severity: 'BLOCKING',
                description: `Segments "${segmentA.title}" and "${segmentB.title}" overlap and share participants: ${sharedParticipants.map(p => p.name).join(', ')}`,
                resolution: 'Change fixed start time for one of the segments',
              });
            }
          }
        }
      }
    }

    // 3. Check arrival/departure constraints vs segment times
    const arrivalConstraints = constraints.filter(c => c.type === ConstraintType.ARRIVAL_TIME);
    const departureConstraints = constraints.filter(c => c.type === ConstraintType.DEPARTURE_TIME);
    
    for (const arrival of arrivalConstraints) {
      const departure = departureConstraints.find(d => d.participantId === arrival.participantId);
      
      if (departure) {
        const arrivalTime = this.timeToMinutes(arrival.data.time as string);
        const departureTime = this.timeToMinutes(departure.data.time as string);
        
        if (arrivalTime >= departureTime) {
          conflicts.push({
            id: `conflict-${conflictId++}`,
            constraintAId: arrival.id,
            constraintBId: departure.id,
            type: 'IMPOSSIBLE',
            severity: 'BLOCKING',
            description: `Participant must arrive at ${arrival.data.time} but leave at ${departure.data.time}`,
            resolution: 'Adjust arrival or departure time',
          });
        }

        // Check if participant has enough time for their segments
        const participantSegments = segments.filter(s => 
          s.participants.some(p => p.id === arrival.participantId)
        );
        
        const totalDuration = participantSegments.reduce((sum, s) => 
          sum + s.durationMinutes + (s.setupBufferMinutes || 0) + (s.teardownBufferMinutes || 0), 0
        );
        
        const availableTime = departureTime - arrivalTime;
        
        if (totalDuration > availableTime) {
          conflicts.push({
            id: `conflict-${conflictId++}`,
            constraintAId: arrival.id,
            constraintBId: departure.id,
            type: 'INSUFFICIENT_TIME',
            severity: 'BLOCKING',
            description: `Participant has ${Math.round(availableTime / 60)}h available but segments require ${Math.round(totalDuration / 60)}h`,
            resolution: 'Extend availability window or reduce segment count',
          });
        }
      }
    }

    return {
      hasConflicts: conflicts.length > 0,
      conflicts,
    };
  }

  // ============================================================================
  // ANALYSIS
  // ============================================================================

  analyzeConstraintCoverage(
    constraints: Constraint[],
    segments: Segment[]
  ): {
    completeness: number;
    missingArrivalDeparture: string[];
    segmentsWithoutConstraints: string[];
    suggestions: string[];
  } {
    const participantIds = new Set<string>();
    for (const segment of segments) {
      for (const participant of segment.participants) {
        participantIds.add(participant.id);
      }
    }

    // Check arrival/departure coverage
    const arrivalConstraints = new Set(
      constraints
        .filter(c => c.type === ConstraintType.ARRIVAL_TIME)
        .map(c => c.participantId)
    );
    const departureConstraints = new Set(
      constraints
        .filter(c => c.type === ConstraintType.DEPARTURE_TIME)
        .map(c => c.participantId)
    );

    const missingArrivalDeparture: string[] = [];
    for (const participantId of participantIds) {
      if (!arrivalConstraints.has(participantId) || !departureConstraints.has(participantId)) {
        missingArrivalDeparture.push(participantId);
      }
    }

    // Check segment constraint coverage
    const segmentsWithConstraints = new Set(
      constraints
        .filter(c => c.segmentId)
        .map(c => c.segmentId)
    );

    const segmentsWithoutConstraints = segments
      .filter(s => !segmentsWithConstraints.has(s.id))
      .map(s => s.id);

    // Calculate completeness
    const totalPossible = participantIds.size * 2 + segments.length;
    const totalHave = (participantIds.size - missingArrivalDeparture.length) * 2 + 
                      (segments.length - segmentsWithoutConstraints.length);
    const completeness = totalPossible > 0 ? Math.round((totalHave / totalPossible) * 100) : 100;

    // Generate suggestions
    const suggestions: string[] = [];
    
    if (missingArrivalDeparture.length > 0) {
      suggestions.push(`Collect arrival/departure times from ${missingArrivalDeparture.length} participants`);
    }
    
    if (segmentsWithoutConstraints.length > 0) {
      suggestions.push(`Consider adding time constraints to ${segmentsWithoutConstraints.length} flexible segments`);
    }

    if (constraints.filter(c => c.type === ConstraintType.DEPENDENCY).length === 0 && segments.length > 2) {
      suggestions.push('Consider adding dependency constraints to ensure logical segment order');
    }

    return {
      completeness,
      missingArrivalDeparture,
      segmentsWithoutConstraints,
      suggestions,
    };
  }

  // ============================================================================
  // CONSTRAINT PRIORITIZATION
  // ============================================================================

  prioritizeConstraints(constraints: Constraint[]): Constraint[] {
    const priorityOrder: Record<string, number> = {
      'HARD': 0,
      'SOFT': 1,
      'CRITICAL': 0,
      'HIGH': 1,
      'NORMAL': 2,
      'LOW': 3,
    };

    const typeOrder: { [key in ConstraintType]?: number } = {
      [ConstraintType.FIXED_START]: 0,
      [ConstraintType.DEPENDENCY]: 1,
      [ConstraintType.ARRIVAL_TIME]: 2,
      [ConstraintType.DEPARTURE_TIME]: 2,
      [ConstraintType.SEQUENTIAL]: 3,
      [ConstraintType.MAX_IDLE_TIME]: 4,
      [ConstraintType.BUFFER]: 5,
      [ConstraintType.ENERGY_LEVEL]: 6,
    };

    return [...constraints].sort((a, b) => {
      // First by priority
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by type importance
      const typeOrderA = typeOrder[a.type] ?? 10;
      const typeOrderB = typeOrder[b.type] ?? 10;
      return typeOrderA - typeOrderB;
    });
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private detectDependencyCycle(
    dependencies: Constraint[]
  ): [string, string] | null {
    // Build adjacency list
    const graph = new Map<string, string[]>();
    
    for (const dep of dependencies) {
      const from = dep.segmentId;
      const to = dep.data.dependsOnSegmentId as string;
      
      if (from && to) {
        const existing = graph.get(from) || [];
        existing.push(to);
        graph.set(from, existing);
      }
    }

    // DFS to detect cycle
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const hasCycle = (node: string): boolean => {
      visited.add(node);
      recursionStack.add(node);

      const neighbors = graph.get(node) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (hasCycle(neighbor)) return true;
        } else if (recursionStack.has(neighbor)) {
          return true;
        }
      }

      recursionStack.delete(node);
      return false;
    };

    for (const node of graph.keys()) {
      if (!visited.has(node)) {
        if (hasCycle(node)) {
          // Find the conflicting constraints
          const cycleNodes = Array.from(recursionStack);
          if (cycleNodes.length >= 2) {
            const depA = dependencies.find(d => d.segmentId === cycleNodes[0]);
            const depB = dependencies.find(d => d.segmentId === cycleNodes[1]);
            if (depA && depB) {
              return [depA.id, depB.id];
            }
          }
        }
      }
    }

    return null;
  }

  private isValidTime(time: string): boolean {
    const regex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return regex.test(time);
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + (minutes || 0);
  }
}
