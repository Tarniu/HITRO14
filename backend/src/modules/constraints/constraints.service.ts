/**
 * CONSTRAINTS SERVICE
 * 
 * Manages participant availability constraints for auto-quote sessions.
 * Provides public portal access and aggregates availability data.
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import {
  ConstraintSession,
  ParticipantConstraint,
  AvailabilitySlot,
  ProposedDate,
  CreateConstraintSessionDto,
  SubmitConstraintsDto,
  ConstraintSessionResponse,
  ConstraintsSummaryResponse,
} from './constraints.types';

@Injectable()
export class ConstraintsService {
  private readonly logger = new Logger(ConstraintsService.name);
  
  // In-memory storage (replace with DB in production)
  private sessions = new Map<string, ConstraintSession>();
  private tokenToSession = new Map<string, string>(); // token -> sessionId
  private participantTokens = new Map<string, { sessionId: string; participantId: string }>();

  // ============================================================================
  // SESSION MANAGEMENT
  // ============================================================================

  /**
   * Create a new constraint session for a quote
   */
  async createSession(dto: CreateConstraintSessionDto): Promise<ConstraintSession> {
    const sessionId = uuid();
    const sessionToken = this.generateSecureToken();
    const expiresAt = new Date(dto.deadline);
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires 7 days after deadline
    
    const participants: ParticipantConstraint[] = dto.participants.map(p => ({
      id: uuid(),
      email: p.email,
      name: p.name,
      role: p.role,
      status: 'pending',
      availability: [],
      accessToken: this.generateSecureToken(),
    }));

    const session: ConstraintSession = {
      id: sessionId,
      quoteSessionId: dto.quoteSessionId,
      token: sessionToken,
      expiresAt: expiresAt.toISOString(),
      deadline: dto.deadline,
      projectName: dto.projectName,
      projectDescription: dto.projectDescription,
      proposedDates: dto.proposedDates,
      participants,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store session
    this.sessions.set(sessionId, session);
    this.tokenToSession.set(sessionToken, sessionId);
    
    // Store participant tokens
    for (const participant of participants) {
      this.participantTokens.set(participant.accessToken, {
        sessionId,
        participantId: participant.id,
      });
    }

    this.logger.log(`Created constraint session ${sessionId} for quote ${dto.quoteSessionId}`);
    
    return session;
  }

  /**
   * Get session by public token (for portal access)
   */
  async getSessionByToken(token: string): Promise<ConstraintSessionResponse> {
    // Check if it's a session token
    const sessionId = this.tokenToSession.get(token);
    if (sessionId) {
      const session = this.sessions.get(sessionId);
      if (!session) throw new NotFoundException('Session not found');
      
      return this.toSessionResponse(session);
    }
    
    // Check if it's a participant token
    const participantInfo = this.participantTokens.get(token);
    if (participantInfo) {
      const session = this.sessions.get(participantInfo.sessionId);
      if (!session) throw new NotFoundException('Session not found');
      
      const participant = session.participants.find(p => p.id === participantInfo.participantId);
      if (!participant) throw new NotFoundException('Participant not found');
      
      return this.toSessionResponse(session, participant);
    }
    
    throw new NotFoundException('Invalid token');
  }

  /**
   * Get session by ID (for PM access)
   */
  async getSessionById(sessionId: string): Promise<ConstraintSession> {
    const session = this.sessions.get(sessionId);
    if (!session) throw new NotFoundException(`Session ${sessionId} not found`);
    return session;
  }

  /**
   * Get session by quote session ID
   */
  async getSessionByQuoteId(quoteSessionId: string): Promise<ConstraintSession | null> {
    for (const session of this.sessions.values()) {
      if (session.quoteSessionId === quoteSessionId) {
        return session;
      }
    }
    return null;
  }

  // ============================================================================
  // CONSTRAINT SUBMISSION
  // ============================================================================

  /**
   * Submit participant availability constraints
   */
  async submitConstraints(dto: SubmitConstraintsDto): Promise<ParticipantConstraint> {
    const participantInfo = this.participantTokens.get(dto.participantToken);
    if (!participantInfo) {
      throw new NotFoundException('Invalid participant token');
    }
    
    const session = this.sessions.get(participantInfo.sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    
    // Check if session is expired
    if (new Date(session.expiresAt) < new Date()) {
      throw new BadRequestException('Session has expired');
    }
    
    // Check if past deadline
    if (new Date(session.deadline) < new Date()) {
      this.logger.warn(`Constraint submitted after deadline for session ${session.id}`);
    }
    
    const participant = session.participants.find(p => p.id === participantInfo.participantId);
    if (!participant) {
      throw new NotFoundException('Participant not found');
    }
    
    // Validate availability slots
    this.validateAvailabilitySlots(dto.availability, session.proposedDates);
    
    // Update participant
    participant.availability = dto.availability;
    participant.notes = dto.notes;
    participant.status = 'submitted';
    participant.submittedAt = new Date().toISOString();
    
    session.updatedAt = new Date().toISOString();
    
    this.logger.log(`Participant ${participant.name} submitted constraints for session ${session.id}`);
    
    return participant;
  }

  // ============================================================================
  // AGGREGATION & ANALYSIS
  // ============================================================================

  /**
   * Get aggregated constraints summary for PM
   */
  async getConstraintsSummary(sessionId: string): Promise<ConstraintsSummaryResponse> {
    const session = await this.getSessionById(sessionId);
    
    const submittedParticipants = session.participants.filter(p => p.status === 'submitted');
    const pendingParticipants = session.participants.filter(p => p.status === 'pending');
    
    // Calculate best slots (most available participants)
    const slotAvailability = new Map<string, Set<string>>();
    
    for (const participant of submittedParticipants) {
      for (const slot of participant.availability) {
        if (slot.status === 'available' || slot.status === 'preferred') {
          const key = `${slot.date}_${slot.slotId}`;
          if (!slotAvailability.has(key)) {
            slotAvailability.set(key, new Set());
          }
          slotAvailability.get(key)!.add(participant.name);
        }
      }
    }
    
    // Sort by availability count
    const bestSlots = Array.from(slotAvailability.entries())
      .map(([key, participants]) => {
        const [date, slotId] = key.split('_');
        return {
          date,
          slotId,
          availableCount: participants.size,
          participants: Array.from(participants),
        };
      })
      .sort((a, b) => b.availableCount - a.availableCount)
      .slice(0, 5); // Top 5 slots
    
    // Find conflicts (dates where key participants are unavailable)
    const conflicts: Array<{ date: string; unavailableParticipants: string[] }> = [];
    
    for (const proposedDate of session.proposedDates) {
      const unavailable: string[] = [];
      
      for (const participant of submittedParticipants) {
        const hasAvailability = participant.availability.some(
          a => a.date === proposedDate.date && 
               (a.status === 'available' || a.status === 'preferred')
        );
        
        if (!hasAvailability) {
          unavailable.push(participant.name);
        }
      }
      
      if (unavailable.length > 0) {
        conflicts.push({
          date: proposedDate.date,
          unavailableParticipants: unavailable,
        });
      }
    }
    
    return {
      sessionId,
      totalParticipants: session.participants.length,
      submittedCount: submittedParticipants.length,
      pendingCount: pendingParticipants.length,
      bestSlots,
      conflicts,
    };
  }

  /**
   * Get optimal date based on all constraints
   */
  async getOptimalDate(sessionId: string): Promise<{ date: string; slotId: string; score: number } | null> {
    const summary = await this.getConstraintsSummary(sessionId);
    
    if (summary.bestSlots.length === 0) {
      return null;
    }
    
    const best = summary.bestSlots[0];
    const score = best.availableCount / summary.totalParticipants;
    
    return {
      date: best.date,
      slotId: best.slotId,
      score,
    };
  }

  // ============================================================================
  // NOTIFICATIONS
  // ============================================================================

  /**
   * Send reminder to pending participant
   */
  async sendReminder(sessionId: string, participantId: string): Promise<{ sent: boolean; email: string }> {
    const session = await this.getSessionById(sessionId);
    const participant = session.participants.find(p => p.id === participantId);
    
    if (!participant) {
      throw new NotFoundException('Participant not found');
    }
    
    if (participant.status !== 'pending') {
      throw new BadRequestException('Participant has already submitted');
    }
    
    // TODO: Integrate with NotificationsModule
    this.logger.log(`Sending reminder to ${participant.email} for session ${sessionId}`);
    
    // Placeholder - in production, send actual email
    return {
      sent: true,
      email: participant.email,
    };
  }

  /**
   * Send reminders to all pending participants
   */
  async sendAllReminders(sessionId: string): Promise<{ sent: number; failed: number }> {
    const session = await this.getSessionById(sessionId);
    const pending = session.participants.filter(p => p.status === 'pending');
    
    let sent = 0;
    let failed = 0;
    
    for (const participant of pending) {
      try {
        await this.sendReminder(sessionId, participant.id);
        sent++;
      } catch {
        failed++;
      }
    }
    
    return { sent, failed };
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private generateSecureToken(): string {
    // In production, use crypto.randomBytes
    return `cst_${uuid().replace(/-/g, '')}`;
  }

  private validateAvailabilitySlots(slots: AvailabilitySlot[], proposedDates: ProposedDate[]): void {
    const validDates = new Set(proposedDates.map(d => d.date));
    const validSlots = new Map<string, Set<string>>();
    
    for (const date of proposedDates) {
      validSlots.set(date.date, new Set(date.timeSlots.map(s => s.id)));
    }
    
    for (const slot of slots) {
      if (!validDates.has(slot.date)) {
        throw new BadRequestException(`Invalid date: ${slot.date}`);
      }
      
      const dateSlots = validSlots.get(slot.date);
      if (!dateSlots?.has(slot.slotId)) {
        throw new BadRequestException(`Invalid slot: ${slot.slotId} for date ${slot.date}`);
      }
    }
  }

  private toSessionResponse(
    session: ConstraintSession, 
    participant?: ParticipantConstraint
  ): ConstraintSessionResponse {
    return {
      id: session.id,
      projectName: session.projectName,
      projectDescription: session.projectDescription,
      proposedDates: session.proposedDates,
      deadline: session.deadline,
      expiresAt: session.expiresAt,
      participant: participant ? {
        name: participant.name,
        email: participant.email,
        role: participant.role,
        status: participant.status,
      } : undefined,
      submissionStatus: participant?.status || 'pending',
    };
  }
}
