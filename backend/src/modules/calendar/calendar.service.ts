/**
 * CALENDAR SERVICE
 * 
 * Real-time availability checking, holds, and booking management.
 * Integrates with Google Calendar for crew/studio schedules.
 */

import { 
  Injectable, 
  Logger, 
  NotFoundException, 
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { v4 as uuid } from 'uuid';
import {
  Resource,
  ResourceType,
  Booking,
  BookingStatus,
  Hold,
  HoldStatus,
  TimeSlot,
  Conflict,
  WorkingHours,
  CheckAvailabilityDto,
  GetSuggestionsDto,
  CreateHoldDto,
  ConvertHoldDto,
  CreateBookingDto,
  CreateResourceDto,
  AvailabilityResponse,
  SuggestionsResponse,
  HoldResponse,
  BookingResponse,
} from './calendar.types';

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);
  
  // In-memory storage (replace with DB in production)
  private resources = new Map<string, Resource>();
  private bookings = new Map<string, Booking>();
  private holds = new Map<string, Hold>();

  constructor(private readonly configService: ConfigService) {
    // Initialize default resources
    this.initializeDefaultResources();
  }

  // ============================================================================
  // RESOURCE MANAGEMENT
  // ============================================================================

  private initializeDefaultResources(): void {
    const defaultResources: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>[] = [
      { type: 'studio', name: 'Studio A', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'studio', name: 'Studio B', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'crew', name: 'Anna Kowalska', email: 'anna@hitro.studio', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'crew', name: 'Jan Nowak', email: 'jan@hitro.studio', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'crew', name: 'Piotr Wiśniewski', email: 'piotr@hitro.studio', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'equipment', name: 'Camera Kit A', timezone: 'Europe/Warsaw', isActive: true },
      { type: 'equipment', name: 'Lighting Kit Pro', timezone: 'Europe/Warsaw', isActive: true },
    ];

    for (const resource of defaultResources) {
      const id = uuid();
      this.resources.set(id, {
        ...resource,
        id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    
    this.logger.log(`Initialized ${this.resources.size} default resources`);
  }

  /**
   * Create a new resource
   */
  async createResource(dto: CreateResourceDto): Promise<Resource> {
    const id = uuid();
    const resource: Resource = {
      id,
      type: dto.type,
      name: dto.name,
      email: dto.email,
      calendarId: dto.calendarId,
      timezone: dto.timezone || 'Europe/Warsaw',
      workingHours: dto.workingHours,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.resources.set(id, resource);
    this.logger.log(`Created resource ${resource.name} (${resource.type})`);
    
    return resource;
  }

  /**
   * Get all resources
   */
  async getResources(type?: ResourceType): Promise<Resource[]> {
    const resources = Array.from(this.resources.values())
      .filter(r => r.isActive);
    
    if (type) {
      return resources.filter(r => r.type === type);
    }
    
    return resources;
  }

  /**
   * Get resource by ID
   */
  async getResource(id: string): Promise<Resource> {
    const resource = this.resources.get(id);
    if (!resource) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    return resource;
  }

  // ============================================================================
  // AVAILABILITY CHECKING
  // ============================================================================

  /**
   * Check availability for resources on a specific date/time
   */
  async checkAvailability(dto: CheckAvailabilityDto): Promise<AvailabilityResponse> {
    const { date, startTime, duration, resourceIds } = dto;
    
    const results: AvailabilityResponse = {
      date,
      isFullyAvailable: true,
      resources: [],
      conflicts: [],
      canProceed: true,
    };

    for (const resourceId of resourceIds) {
      const resource = this.resources.get(resourceId);
      if (!resource) {
        this.logger.warn(`Resource ${resourceId} not found`);
        continue;
      }

      const conflicts = await this.getConflictsForResource(
        resourceId, 
        date, 
        startTime, 
        duration
      );

      const isAvailable = conflicts.length === 0;
      
      results.resources.push({
        id: resourceId,
        name: resource.name,
        type: resource.type,
        isAvailable,
        conflicts: isAvailable ? undefined : conflicts,
      });

      if (!isAvailable) {
        results.isFullyAvailable = false;
        results.conflicts.push(...conflicts);
        
        // Check if any conflict is hard (blocks proceeding)
        if (conflicts.some(c => c.severity === 'hard')) {
          results.canProceed = false;
        }
      }
    }

    return results;
  }

  private async getConflictsForResource(
    resourceId: string,
    date: string,
    startTime: string | undefined,
    duration: number,
  ): Promise<Conflict[]> {
    const resource = this.resources.get(resourceId);
    if (!resource) return [];

    const conflicts: Conflict[] = [];
    
    // Check existing bookings
    for (const booking of this.bookings.values()) {
      if (booking.resourceId !== resourceId) continue;
      if (booking.status === 'available') continue;
      
      const bookingDate = booking.startTime.split('T')[0];
      if (bookingDate !== date) continue;
      
      // Check time overlap if startTime provided
      if (startTime) {
        const requestedStart = new Date(`${date}T${startTime}`);
        const requestedEnd = new Date(requestedStart.getTime() + duration * 60000);
        const bookingStart = new Date(booking.startTime);
        const bookingEnd = new Date(booking.endTime);
        
        // Check for overlap
        if (requestedStart < bookingEnd && requestedEnd > bookingStart) {
          conflicts.push({
            resourceId,
            resourceName: resource.name,
            resourceType: resource.type,
            existingBooking: {
              id: booking.id,
              title: booking.title,
              startTime: booking.startTime,
              endTime: booking.endTime,
            },
            severity: booking.status === 'confirmed' ? 'hard' : 'soft',
          });
        }
      } else {
        // No specific time, any booking on date is a conflict
        conflicts.push({
          resourceId,
          resourceName: resource.name,
          resourceType: resource.type,
          existingBooking: {
            id: booking.id,
            title: booking.title,
            startTime: booking.startTime,
            endTime: booking.endTime,
          },
          severity: booking.status === 'confirmed' ? 'hard' : 'soft',
        });
      }
    }

    // Check active holds
    for (const hold of this.holds.values()) {
      if (!hold.resourceIds.includes(resourceId)) continue;
      if (hold.status !== 'active') continue;
      
      const holdDate = hold.startTime.split('T')[0];
      if (holdDate !== date) continue;
      
      // Holds are always soft conflicts
      conflicts.push({
        resourceId,
        resourceName: resource.name,
        resourceType: resource.type,
        existingBooking: {
          id: hold.id,
          title: `Hold: ${hold.quoteId}`,
          startTime: hold.startTime,
          endTime: hold.endTime,
        },
        severity: 'soft',
      });
    }

    return conflicts;
  }

  // ============================================================================
  // SUGGESTIONS
  // ============================================================================

  /**
   * Get available time slot suggestions
   */
  async getSuggestions(dto: GetSuggestionsDto): Promise<SuggestionsResponse> {
    const { resourceIds, duration, dateRange, preferredTimes, maxSuggestions = 10 } = dto;
    
    const suggestions: TimeSlot[] = [];
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    
    // Generate time slots for each day
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const date = d.toISOString().split('T')[0];
      const daySlots = await this.generateDaySlots(date, duration, resourceIds);
      suggestions.push(...daySlots);
    }

    // Score and sort slots
    const scoredSlots = this.scoreSlots(suggestions, preferredTimes);
    const topSlots = scoredSlots
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, maxSuggestions);

    // Resource availability summary
    const resourceSummary = await Promise.all(
      resourceIds.map(async (id) => {
        const resource = this.resources.get(id);
        const availableCount = topSlots.filter(s => s.isAvailable).length;
        return {
          id,
          name: resource?.name || 'Unknown',
          availableSlotsCount: availableCount,
        };
      })
    );

    return {
      suggestions: topSlots,
      totalOptions: suggestions.filter(s => s.isAvailable).length,
      bestSlot: topSlots.find(s => s.isAvailable),
      resourceSummary,
    };
  }

  private async generateDaySlots(
    date: string, 
    duration: number, 
    resourceIds: string[]
  ): Promise<TimeSlot[]> {
    const slots: TimeSlot[] = [];
    const workingHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    
    for (const startTime of workingHours) {
      const [hours, minutes] = startTime.split(':').map(Number);
      const endTime = new Date(2000, 0, 1, hours, minutes + duration);
      const endTimeStr = `${String(endTime.getHours()).padStart(2, '0')}:${String(endTime.getMinutes()).padStart(2, '0')}`;
      
      // Check availability for all resources
      const availability = await this.checkAvailability({
        date,
        startTime,
        duration,
        resourceIds,
      });
      
      slots.push({
        date,
        startTime,
        endTime: endTimeStr,
        duration,
        isAvailable: availability.isFullyAvailable,
        conflictingResources: availability.conflicts.map(c => c.resourceName),
      });
    }
    
    return slots;
  }

  private scoreSlots(slots: TimeSlot[], preferredTimes?: string[]): TimeSlot[] {
    return slots.map(slot => {
      let score = slot.isAvailable ? 0.5 : 0;
      
      // Boost score for preferred times
      if (preferredTimes?.includes(slot.startTime)) {
        score += 0.3;
      }
      
      // Boost mid-day slots
      const hour = parseInt(slot.startTime.split(':')[0], 10);
      if (hour >= 9 && hour <= 15) {
        score += 0.2;
      }
      
      return { ...slot, score };
    });
  }

  // ============================================================================
  // HOLDS
  // ============================================================================

  /**
   * Create a temporary hold on resources
   */
  async createHold(dto: CreateHoldDto): Promise<HoldResponse> {
    const holdId = uuid();
    const holdDuration = dto.holdDuration || 30; // 30 minutes default
    const expiresAt = new Date(Date.now() + holdDuration * 60000);
    
    // Check for existing active holds
    for (const resourceId of dto.resourceIds) {
      const existingHold = this.findActiveHoldForResource(resourceId, dto.startTime, dto.endTime);
      if (existingHold) {
        throw new ConflictException(`Resource ${resourceId} already has an active hold`);
      }
    }

    const hold: Hold = {
      id: holdId,
      resourceIds: dto.resourceIds,
      startTime: dto.startTime,
      endTime: dto.endTime,
      duration: this.calculateDuration(dto.startTime, dto.endTime),
      quoteId: dto.quoteId,
      sessionId: dto.sessionId,
      status: 'active',
      expiresAt: expiresAt.toISOString(),
      createdBy: 'system', // Would come from auth context
      createdAt: new Date().toISOString(),
    };

    this.holds.set(holdId, hold);
    this.logger.log(`Created hold ${holdId} for ${dto.resourceIds.length} resources, expires in ${holdDuration}m`);

    return {
      hold,
      expiresIn: holdDuration * 60,
      countdown: `${holdDuration}:00`,
    };
  }

  private findActiveHoldForResource(
    resourceId: string, 
    startTime: string, 
    endTime: string
  ): Hold | undefined {
    for (const hold of this.holds.values()) {
      if (hold.status !== 'active') continue;
      if (!hold.resourceIds.includes(resourceId)) continue;
      
      // Check for time overlap
      const holdStart = new Date(hold.startTime);
      const holdEnd = new Date(hold.endTime);
      const reqStart = new Date(startTime);
      const reqEnd = new Date(endTime);
      
      if (reqStart < holdEnd && reqEnd > holdStart) {
        return hold;
      }
    }
    return undefined;
  }

  /**
   * Convert a hold to a confirmed booking
   */
  async convertHold(dto: ConvertHoldDto): Promise<BookingResponse> {
    const hold = this.holds.get(dto.holdId);
    if (!hold) {
      throw new NotFoundException(`Hold ${dto.holdId} not found`);
    }
    
    if (hold.status !== 'active') {
      throw new BadRequestException(`Hold ${dto.holdId} is not active (status: ${hold.status})`);
    }
    
    // Check if hold expired
    if (new Date(hold.expiresAt) < new Date()) {
      hold.status = 'expired';
      throw new BadRequestException('Hold has expired');
    }

    // Create bookings for each resource
    const bookings: Booking[] = [];
    
    for (const resourceId of hold.resourceIds) {
      const resource = this.resources.get(resourceId);
      const booking = await this.createBookingForResource({
        resourceId,
        title: dto.projectName,
        startTime: hold.startTime,
        endTime: hold.endTime,
        quoteId: hold.quoteId,
        orderId: dto.orderId,
        projectName: dto.projectName,
      });
      bookings.push(booking);
    }

    // Update hold status
    hold.status = 'converted';
    hold.convertedAt = new Date().toISOString();

    this.logger.log(`Converted hold ${dto.holdId} to ${bookings.length} bookings`);

    return { bookings };
  }

  /**
   * Release a hold
   */
  async releaseHold(holdId: string): Promise<Hold> {
    const hold = this.holds.get(holdId);
    if (!hold) {
      throw new NotFoundException(`Hold ${holdId} not found`);
    }
    
    hold.status = 'released';
    hold.releasedAt = new Date().toISOString();
    
    this.logger.log(`Released hold ${holdId}`);
    
    return hold;
  }

  /**
   * Get hold by ID
   */
  async getHold(holdId: string): Promise<Hold> {
    const hold = this.holds.get(holdId);
    if (!hold) {
      throw new NotFoundException(`Hold ${holdId} not found`);
    }
    return hold;
  }

  /**
   * Get active holds for a quote
   */
  async getHoldsForQuote(quoteId: string): Promise<Hold[]> {
    return Array.from(this.holds.values())
      .filter(h => h.quoteId === quoteId && h.status === 'active');
  }

  // ============================================================================
  // BOOKINGS
  // ============================================================================

  /**
   * Create bookings for resources
   */
  async createBooking(dto: CreateBookingDto): Promise<BookingResponse> {
    const bookings: Booking[] = [];
    
    for (const resourceId of dto.resourceIds) {
      const booking = await this.createBookingForResource({
        resourceId,
        title: dto.title,
        description: dto.description,
        startTime: dto.startTime,
        endTime: dto.endTime,
        quoteId: dto.quoteId,
        orderId: dto.orderId,
        projectName: dto.projectName,
      });
      bookings.push(booking);
    }

    return { bookings };
  }

  private async createBookingForResource(data: {
    resourceId: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    quoteId?: string;
    orderId?: string;
    projectName?: string;
  }): Promise<Booking> {
    const resource = this.resources.get(data.resourceId);
    if (!resource) {
      throw new NotFoundException(`Resource ${data.resourceId} not found`);
    }

    const bookingId = uuid();
    const booking: Booking = {
      id: bookingId,
      resourceId: data.resourceId,
      resourceType: resource.type,
      title: data.title,
      description: data.description,
      startTime: data.startTime,
      endTime: data.endTime,
      duration: this.calculateDuration(data.startTime, data.endTime),
      status: 'confirmed',
      quoteId: data.quoteId,
      orderId: data.orderId,
      projectName: data.projectName,
      createdBy: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.bookings.set(bookingId, booking);
    this.logger.log(`Created booking ${bookingId} for ${resource.name}`);

    // TODO: Create Google Calendar event if calendarId exists
    // await this.createCalendarEvent(booking, resource);

    return booking;
  }

  /**
   * Get bookings for a resource
   */
  async getBookingsForResource(
    resourceId: string, 
    dateRange?: { start: string; end: string }
  ): Promise<Booking[]> {
    let bookings = Array.from(this.bookings.values())
      .filter(b => b.resourceId === resourceId);
    
    if (dateRange) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      bookings = bookings.filter(b => {
        const bookingDate = new Date(b.startTime);
        return bookingDate >= start && bookingDate <= end;
      });
    }
    
    return bookings.sort((a, b) => 
      new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }

  /**
   * Cancel a booking
   */
  async cancelBooking(bookingId: string, reason?: string): Promise<Booking> {
    const booking = this.bookings.get(bookingId);
    if (!booking) {
      throw new NotFoundException(`Booking ${bookingId} not found`);
    }

    booking.status = 'available';
    booking.updatedAt = new Date().toISOString();
    
    // TODO: Delete Google Calendar event
    // await this.deleteCalendarEvent(booking.externalCalendarEventId);

    this.logger.log(`Cancelled booking ${bookingId}: ${reason || 'no reason'}`);
    
    return booking;
  }

  // ============================================================================
  // CRON JOBS
  // ============================================================================

  /**
   * Expire old holds (runs every minute)
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async expireHolds(): Promise<void> {
    const now = new Date();
    let expiredCount = 0;
    
    for (const hold of this.holds.values()) {
      if (hold.status === 'active' && new Date(hold.expiresAt) < now) {
        hold.status = 'expired';
        expiredCount++;
      }
    }
    
    if (expiredCount > 0) {
      this.logger.log(`Expired ${expiredCount} holds`);
    }
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private calculateDuration(startTime: string, endTime: string): number {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return Math.round((end.getTime() - start.getTime()) / 60000);
  }
}
