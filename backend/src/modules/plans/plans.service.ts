/**
 * PLANS SERVICE
 * 
 * Core service for session plan management
 */

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { 
  CreateSessionPlanDto, 
  AddSegmentDto, 
  UpdateSegmentDto,
  AddConstraintDto,
} from './dto';

// ============================================================================
// TYPES (in-memory storage for MVP)
// ============================================================================

export interface SessionPlan {
  id: string;
  projectId: string;
  orderId?: string;
  title: string;
  date: string;
  locationId?: string;
  locationName?: string;
  segments: Segment[];
  constraints: Constraint[];
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  currentDraftId?: string;
}

export interface Segment {
  id: string;
  sessionPlanId: string;
  type: string;
  title: string;
  description?: string;
  participants: Participant[];
  resources: Resource[];
  durationMinutes: number;
  setupBufferMinutes: number;
  teardownBufferMinutes: number;
  earliestStart?: string;
  latestEnd?: string;
  fixedStart?: string;
  priority: string;
  isFlexible: boolean;
  orderIndex: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  segmentId: string;
  userId?: string;
  talentId?: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  isRequired: boolean;
  constraints: ParticipantConstraint[];
  constraintsSubmittedAt?: string;
  portalToken?: string;
  portalSentAt?: string;
  status: string;
}

export interface ParticipantConstraint {
  id: string;
  participantId: string;
  type: string;
  priority: string;
  timeValue?: string;
  durationMinutes?: number;
  windowStart?: string;
  windowEnd?: string;
  preference?: string;
  reason?: string;
  submittedAt: string;
  submittedVia: string;
}

export interface Resource {
  id: string;
  segmentId: string;
  type: string;
  name: string;
  resourceId?: string;
  isRequired: boolean;
  quantity: number;
  notes?: string;
}

export interface Constraint {
  id: string;
  sessionPlanId: string;
  type: string;
  priority: string;
  createdBy: string;
  createdAt: string;
  reason?: string;
  // Type-specific fields stored as JSON
  data: Record<string, unknown>;
}

export interface SessionPlanEvent {
  id: string;
  sessionPlanId: string;
  type: string;
  description: string;
  details?: Record<string, unknown>;
  actorId: string;
  actorName: string;
  actorType: string;
  occurredAt: string;
}

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class PlansService {
  // In-memory storage (replace with database in production)
  private sessionPlans: Map<string, SessionPlan> = new Map();
  private events: Map<string, SessionPlanEvent[]> = new Map();

  // ============================================================================
  // SESSION PLAN CRUD
  // ============================================================================

  async create(dto: CreateSessionPlanDto, userId = 'system'): Promise<SessionPlan> {
    const id = uuidv4();
    const now = new Date().toISOString();

    const plan: SessionPlan = {
      id,
      projectId: dto.projectId,
      orderId: dto.orderId,
      title: dto.title,
      date: dto.date,
      locationId: dto.locationId,
      locationName: dto.locationName,
      segments: [],
      constraints: [],
      status: 'DRAFT',
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
      notes: dto.notes,
    };

    this.sessionPlans.set(id, plan);
    
    await this.emitEvent(id, {
      type: 'SESSION_PLAN_CREATED',
      description: `Session plan "${dto.title}" created`,
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });

    return plan;
  }

  async findById(id: string): Promise<SessionPlan> {
    const plan = this.sessionPlans.get(id);
    if (!plan) {
      throw new NotFoundException(`Session plan ${id} not found`);
    }
    return plan;
  }

  async findByProject(projectId: string): Promise<SessionPlan[]> {
    return Array.from(this.sessionPlans.values())
      .filter(p => p.projectId === projectId);
  }

  async findByOrder(orderId: string): Promise<SessionPlan[]> {
    return Array.from(this.sessionPlans.values())
      .filter(p => p.orderId === orderId);
  }

  async update(id: string, updates: Partial<SessionPlan>, userId: string): Promise<SessionPlan> {
    const plan = await this.findById(id);
    
    Object.assign(plan, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });

    this.sessionPlans.set(id, plan);
    return plan;
  }

  async delete(id: string): Promise<void> {
    const plan = await this.findById(id);
    this.sessionPlans.delete(id);
    this.events.delete(id);
  }

  // ============================================================================
  // SEGMENTS
  // ============================================================================

  async addSegment(planId: string, dto: AddSegmentDto, userId = 'system'): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    const segmentId = uuidv4();
    const now = new Date().toISOString();

    const segment: Segment = {
      id: segmentId,
      sessionPlanId: planId,
      type: dto.type,
      title: dto.title,
      description: dto.description,
      participants: (dto.participants || []).map(p => ({
        id: uuidv4(),
        segmentId,
        userId: p.userId,
        talentId: p.talentId,
        name: p.name,
        email: p.email,
        phone: p.phone,
        role: p.role,
        isRequired: p.isRequired,
        constraints: [],
        status: 'PENDING',
      })),
      resources: (dto.resources || []).map(r => ({
        id: uuidv4(),
        segmentId,
        type: r.type,
        name: r.name,
        resourceId: r.resourceId,
        isRequired: r.isRequired,
        quantity: r.quantity,
        notes: r.notes,
      })),
      durationMinutes: dto.durationMinutes,
      setupBufferMinutes: dto.setupBufferMinutes || 0,
      teardownBufferMinutes: dto.teardownBufferMinutes || 0,
      earliestStart: dto.earliestStart,
      latestEnd: dto.latestEnd,
      fixedStart: dto.fixedStart,
      priority: dto.priority || 'NORMAL',
      isFlexible: dto.isFlexible ?? true,
      orderIndex: plan.segments.length,
      status: 'PLANNED',
      createdAt: now,
      updatedAt: now,
    };

    plan.segments.push(segment);
    plan.updatedAt = now;
    
    // Update status if needed
    if (plan.status === 'DRAFT' && plan.segments.length > 0) {
      plan.status = 'AWAITING_CONSTRAINTS';
    }

    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'SEGMENT_ADDED',
      description: `Segment "${dto.title}" added`,
      details: { segmentId, segmentType: dto.type },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });

    return plan;
  }

  async updateSegment(
    planId: string, 
    segmentId: string, 
    dto: UpdateSegmentDto, 
    userId = 'system'
  ): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    const segmentIndex = plan.segments.findIndex(s => s.id === segmentId);
    
    if (segmentIndex === -1) {
      throw new NotFoundException(`Segment ${segmentId} not found`);
    }

    const segment = plan.segments[segmentIndex];
    Object.assign(segment, {
      ...dto,
      updatedAt: new Date().toISOString(),
    });

    plan.segments[segmentIndex] = segment;
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'SEGMENT_UPDATED',
      description: `Segment "${segment.title}" updated`,
      details: { segmentId, changes: dto },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });

    return plan;
  }

  async removeSegment(planId: string, segmentId: string, userId = 'system'): Promise<void> {
    const plan = await this.findById(planId);
    const segmentIndex = plan.segments.findIndex(s => s.id === segmentId);
    
    if (segmentIndex === -1) {
      throw new NotFoundException(`Segment ${segmentId} not found`);
    }

    const segment = plan.segments[segmentIndex];
    plan.segments.splice(segmentIndex, 1);
    
    // Re-index remaining segments
    plan.segments.forEach((s, idx) => {
      s.orderIndex = idx;
    });
    
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'SEGMENT_REMOVED',
      description: `Segment "${segment.title}" removed`,
      details: { segmentId },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });
  }

  async reorderSegments(planId: string, segmentIds: string[], userId = 'system'): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    
    // Validate all segment IDs exist
    const existingIds = new Set(plan.segments.map(s => s.id));
    for (const id of segmentIds) {
      if (!existingIds.has(id)) {
        throw new BadRequestException(`Segment ${id} not found`);
      }
    }

    // Reorder
    const reordered: Segment[] = [];
    segmentIds.forEach((id, idx) => {
      const segment = plan.segments.find(s => s.id === id)!;
      segment.orderIndex = idx;
      reordered.push(segment);
    });

    plan.segments = reordered;
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    return plan;
  }

  // ============================================================================
  // PARTICIPANTS
  // ============================================================================

  async inviteParticipant(
    planId: string, 
    segmentId: string, 
    dto: { name: string; email?: string; phone?: string; role: string; isRequired: boolean; sendInviteNow?: boolean },
    userId = 'system'
  ): Promise<{ plan: SessionPlan; portalUrl: string }> {
    const plan = await this.findById(planId);
    const segment = plan.segments.find(s => s.id === segmentId);
    
    if (!segment) {
      throw new NotFoundException(`Segment ${segmentId} not found`);
    }

    const participantId = uuidv4();
    const portalToken = uuidv4().replace(/-/g, ''); // Clean token for URL
    const now = new Date().toISOString();

    const participant: Participant = {
      id: participantId,
      segmentId: segmentId,
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      role: dto.role,
      isRequired: dto.isRequired,
      constraints: [],
      portalToken,
      status: 'PENDING',
    };

    segment.participants.push(participant);
    plan.updatedAt = now;
    this.sessionPlans.set(planId, plan);

    if (dto.sendInviteNow) {
      participant.portalSentAt = now;
      participant.status = 'INVITED';
      // TODO: Send email with portal link
    }

    const portalUrl = `/portal/${portalToken}`;

    await this.emitEvent(planId, {
      type: 'PARTICIPANT_INVITED',
      description: `${dto.name} invited to "${segment.title}"`,
      details: { participantId, segmentId: segmentId, email: dto.email },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });

    return { plan, portalUrl };
  }

  async getParticipantByToken(token: string): Promise<{ plan: SessionPlan; participant: Participant; segment: Segment } | null> {
    for (const plan of this.sessionPlans.values()) {
      for (const segment of plan.segments) {
        const participant = segment.participants.find(p => p.portalToken === token);
        if (participant) {
          return { plan, participant, segment };
        }
      }
    }
    return null;
  }

  async submitParticipantConstraints(
    token: string,
    dto: { arrivalTime?: string; departureTime?: string; maxIdleMinutes?: number; notes?: string }
  ): Promise<{ participantName: string; constraintsCount: number }> {
    const result = await this.getParticipantByToken(token);
    if (!result) {
      throw new NotFoundException('Invalid or expired portal link');
    }

    const { plan, participant, segment } = result;
    const now = new Date().toISOString();
    
    const constraints: ParticipantConstraint[] = [];
    
    if (dto.arrivalTime) {
      constraints.push({
        id: uuidv4(),
        participantId: participant.id,
        type: 'ARRIVAL_TIME',
        priority: 'HIGH',
        timeValue: dto.arrivalTime,
        submittedAt: now,
        submittedVia: 'PORTAL',
      });
    }
    
    if (dto.departureTime) {
      constraints.push({
        id: uuidv4(),
        participantId: participant.id,
        type: 'DEPARTURE_TIME',
        priority: 'HIGH',
        timeValue: dto.departureTime,
        submittedAt: now,
        submittedVia: 'PORTAL',
      });
    }
    
    if (dto.maxIdleMinutes !== undefined) {
      constraints.push({
        id: uuidv4(),
        participantId: participant.id,
        type: 'MAX_IDLE_TIME',
        priority: 'NORMAL',
        durationMinutes: dto.maxIdleMinutes,
        submittedAt: now,
        submittedVia: 'PORTAL',
      });
    }

    participant.constraints = constraints;
    participant.constraintsSubmittedAt = now;
    participant.status = 'CONFIRMED';

    plan.updatedAt = now;
    this.sessionPlans.set(plan.id, plan);

    await this.emitEvent(plan.id, {
      type: 'PARTICIPANT_CONSTRAINTS_SUBMITTED',
      description: `${participant.name} submitted ${constraints.length} constraints`,
      details: { participantId: participant.id, constraintCount: constraints.length },
      actorId: participant.id,
      actorName: participant.name,
      actorType: 'PARTICIPANT',
    });

    return { participantName: participant.name, constraintsCount: constraints.length };
  }

  // ============================================================================
  // CONSTRAINTS
  // ============================================================================

  async addConstraint(planId: string, dto: AddConstraintDto, userId = 'system'): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    const constraintId = uuidv4();
    const now = new Date().toISOString();

    // Extract type-specific data
    const { type, priority, reason, ...data } = dto;

    const constraint: Constraint = {
      id: constraintId,
      sessionPlanId: planId,
      type,
      priority,
      createdBy: userId,
      createdAt: now,
      reason,
      data,
    };

    plan.constraints.push(constraint);
    plan.updatedAt = now;
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'CONSTRAINT_ADDED',
      description: `Constraint ${type} added`,
      details: { constraintId, constraintType: type },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });

    return plan;
  }

  async removeConstraint(planId: string, constraintId: string, userId = 'system'): Promise<void> {
    const plan = await this.findById(planId);
    const constraintIndex = plan.constraints.findIndex(c => c.id === constraintId);
    
    if (constraintIndex === -1) {
      throw new NotFoundException(`Constraint ${constraintId} not found`);
    }

    const constraint = plan.constraints[constraintIndex];
    plan.constraints.splice(constraintIndex, 1);
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'CONSTRAINT_REMOVED',
      description: `Constraint ${constraint.type} removed`,
      details: { constraintId },
      actorId: userId,
      actorName: 'System',
      actorType: 'PM',
    });
  }

  // ============================================================================
  // STATUS MANAGEMENT
  // ============================================================================

  async confirmPlan(planId: string, confirmedBy: string): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    
    if (plan.status === 'CONFLICT') {
      throw new BadRequestException('Cannot confirm plan with unresolved conflicts');
    }

    plan.status = 'CONFIRMED';
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'SESSION_PLAN_CONFIRMED',
      description: 'Session plan confirmed and locked',
      details: { confirmedBy },
      actorId: confirmedBy,
      actorName: confirmedBy,
      actorType: 'PM',
    });

    return plan;
  }

  // ============================================================================
  // EVENTS
  // ============================================================================

  private async emitEvent(
    planId: string,
    event: Omit<SessionPlanEvent, 'id' | 'sessionPlanId' | 'occurredAt'>
  ): Promise<void> {
    const fullEvent: SessionPlanEvent = {
      id: uuidv4(),
      sessionPlanId: planId,
      ...event,
      occurredAt: new Date().toISOString(),
    };

    const planEvents = this.events.get(planId) || [];
    planEvents.push(fullEvent);
    this.events.set(planId, planEvents);

    // TODO: Emit to real-time subscribers (WebSocket)
    console.log(`[SessionPlan Event] ${event.type}: ${event.description}`);
  }

  async getEvents(planId: string): Promise<SessionPlanEvent[]> {
    return this.events.get(planId) || [];
  }

  // ============================================================================
  // PORTAL DATA
  // ============================================================================

  async getParticipantPortalData(token: string): Promise<{
    sessionPlanId: string;
    sessionTitle: string;
    sessionDate: string;
    locationName?: string;
    participant: {
      id: string;
      name: string;
      role: string;
    };
    segments: {
      id: string;
      title: string;
      type: string;
      durationMinutes: number;
      otherParticipants: string[];
    }[];
    existingConstraints: ParticipantConstraint[];
    questions: {
      type: string;
      question: string;
      isRequired: boolean;
    }[];
  } | null> {
    const result = await this.getParticipantByToken(token);
    if (!result) return null;

    const { plan, participant, segment } = result;

    // Find all segments this participant is in
    const participantSegments = plan.segments.filter(s =>
      s.participants.some(p => p.id === participant.id)
    );

    return {
      sessionPlanId: plan.id,
      sessionTitle: plan.title,
      sessionDate: plan.date,
      locationName: plan.locationName,
      participant: {
        id: participant.id,
        name: participant.name,
        role: participant.role,
      },
      segments: participantSegments.map(s => ({
        id: s.id,
        title: s.title,
        type: s.type,
        durationMinutes: s.durationMinutes,
        otherParticipants: s.participants
          .filter(p => p.id !== participant.id)
          .map(p => p.name),
      })),
      existingConstraints: participant.constraints,
      questions: [
        {
          type: 'ARRIVAL_TIME',
          question: 'O której godzinie możesz być na miejscu?',
          isRequired: true,
        },
        {
          type: 'DEPARTURE_TIME',
          question: 'O której musisz wyjść?',
          isRequired: false,
        },
        {
          type: 'MAX_IDLE_TIME',
          question: 'Ile maksymalnie możesz czekać między nagraniami?',
          isRequired: false,
        },
      ],
    };
  }

  // ============================================================================
  // ADDITIONAL METHODS FOR CONTROLLER
  // ============================================================================

  async findAll(filters: { projectId?: string; status?: string; clientId?: string }): Promise<SessionPlan[]> {
    let plans = Array.from(this.sessionPlans.values());
    
    if (filters.projectId) {
      plans = plans.filter(p => p.projectId === filters.projectId);
    }
    if (filters.status) {
      plans = plans.filter(p => p.status === filters.status);
    }
    // clientId filtering would require project lookup
    
    return plans;
  }

  async removeParticipant(planId: string, segmentId: string, participantId: string): Promise<void> {
    const plan = await this.findById(planId);
    const segment = plan.segments.find(s => s.id === segmentId);
    
    if (!segment) {
      throw new NotFoundException(`Segment ${segmentId} not found`);
    }

    const participantIndex = segment.participants.findIndex(p => p.id === participantId);
    if (participantIndex === -1) {
      throw new NotFoundException(`Participant ${participantId} not found`);
    }

    segment.participants.splice(participantIndex, 1);
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);
  }

  async selectScheduleDraft(planId: string, draftId: string): Promise<SessionPlan> {
    const plan = await this.findById(planId);
    plan.currentDraftId = draftId;
    plan.status = 'SCHEDULED';
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);
    return plan;
  }

  async unlockPlan(planId: string, reason: string, requestedBy: string): Promise<{ plan: SessionPlan; changeOrderId?: string }> {
    const plan = await this.findById(planId);
    
    if (plan.status !== 'CONFIRMED') {
      throw new BadRequestException('Plan is not confirmed, no need to unlock');
    }

    plan.status = 'MODIFICATION_REQUESTED';
    plan.updatedAt = new Date().toISOString();
    this.sessionPlans.set(planId, plan);

    await this.emitEvent(planId, {
      type: 'SESSION_PLAN_UNLOCK_REQUESTED',
      description: `Unlock requested: ${reason}`,
      details: { reason, requestedBy },
      actorId: requestedBy,
      actorName: requestedBy,
      actorType: 'PM',
    });

    // TODO: Create actual change order
    return { plan, changeOrderId: uuidv4() };
  }

  async getHistory(planId: string): Promise<SessionPlanEvent[]> {
    return this.getEvents(planId);
  }
}
