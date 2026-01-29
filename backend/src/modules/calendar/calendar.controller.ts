/**
 * CALENDAR CONTROLLER
 * 
 * REST API for calendar availability and bookings.
 */

import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { CalendarService } from './calendar.service';
import {
  Resource,
  ResourceType,
  Booking,
  Hold,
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

@Controller('calendar')
export class CalendarController {
  private readonly logger = new Logger(CalendarController.name);
  
  constructor(private readonly calendarService: CalendarService) {}

  // ============================================================================
  // RESOURCE ENDPOINTS
  // ============================================================================

  /**
   * Get all resources
   * 
   * GET /calendar/resources
   * GET /calendar/resources?type=crew
   */
  @Get('resources')
  async getResources(
    @Query('type') type?: ResourceType,
  ): Promise<Resource[]> {
    return this.calendarService.getResources(type);
  }

  /**
   * Get resource by ID
   * 
   * GET /calendar/resources/:id
   */
  @Get('resources/:id')
  async getResource(
    @Param('id') id: string,
  ): Promise<Resource> {
    return this.calendarService.getResource(id);
  }

  /**
   * Create a new resource
   * 
   * POST /calendar/resources
   */
  @Post('resources')
  @HttpCode(HttpStatus.CREATED)
  async createResource(
    @Body() dto: CreateResourceDto,
  ): Promise<Resource> {
    this.logger.log(`Creating resource ${dto.name} (${dto.type})`);
    return this.calendarService.createResource(dto);
  }

  // ============================================================================
  // AVAILABILITY ENDPOINTS
  // ============================================================================

  /**
   * Check availability for resources
   * 
   * POST /calendar/availability/check
   */
  @Post('availability/check')
  async checkAvailability(
    @Body() dto: CheckAvailabilityDto,
  ): Promise<AvailabilityResponse> {
    this.logger.log(`Checking availability for ${dto.date}, ${dto.resourceIds.length} resources`);
    return this.calendarService.checkAvailability(dto);
  }

  /**
   * Get suggested time slots
   * 
   * POST /calendar/availability/suggestions
   */
  @Post('availability/suggestions')
  async getSuggestions(
    @Body() dto: GetSuggestionsDto,
  ): Promise<SuggestionsResponse> {
    this.logger.log(`Getting suggestions for ${dto.resourceIds.length} resources`);
    return this.calendarService.getSuggestions(dto);
  }

  // ============================================================================
  // HOLD ENDPOINTS
  // ============================================================================

  /**
   * Create a temporary hold
   * 
   * POST /calendar/holds
   */
  @Post('holds')
  @HttpCode(HttpStatus.CREATED)
  async createHold(
    @Body() dto: CreateHoldDto,
  ): Promise<HoldResponse> {
    this.logger.log(`Creating hold for quote ${dto.quoteId}`);
    return this.calendarService.createHold(dto);
  }

  /**
   * Get hold by ID
   * 
   * GET /calendar/holds/:holdId
   */
  @Get('holds/:holdId')
  async getHold(
    @Param('holdId') holdId: string,
  ): Promise<Hold> {
    return this.calendarService.getHold(holdId);
  }

  /**
   * Get holds for a quote
   * 
   * GET /calendar/holds/by-quote/:quoteId
   */
  @Get('holds/by-quote/:quoteId')
  async getHoldsForQuote(
    @Param('quoteId') quoteId: string,
  ): Promise<Hold[]> {
    return this.calendarService.getHoldsForQuote(quoteId);
  }

  /**
   * Convert hold to booking
   * 
   * POST /calendar/holds/:holdId/convert
   */
  @Post('holds/:holdId/convert')
  async convertHold(
    @Param('holdId') holdId: string,
    @Body() dto: Omit<ConvertHoldDto, 'holdId'>,
  ): Promise<BookingResponse> {
    this.logger.log(`Converting hold ${holdId} to booking`);
    return this.calendarService.convertHold({ ...dto, holdId });
  }

  /**
   * Release a hold
   * 
   * DELETE /calendar/holds/:holdId
   */
  @Delete('holds/:holdId')
  async releaseHold(
    @Param('holdId') holdId: string,
  ): Promise<Hold> {
    this.logger.log(`Releasing hold ${holdId}`);
    return this.calendarService.releaseHold(holdId);
  }

  // ============================================================================
  // BOOKING ENDPOINTS
  // ============================================================================

  /**
   * Create a booking
   * 
   * POST /calendar/bookings
   */
  @Post('bookings')
  @HttpCode(HttpStatus.CREATED)
  async createBooking(
    @Body() dto: CreateBookingDto,
  ): Promise<BookingResponse> {
    this.logger.log(`Creating booking for ${dto.resourceIds.length} resources`);
    return this.calendarService.createBooking(dto);
  }

  /**
   * Get bookings for a resource
   * 
   * GET /calendar/bookings/by-resource/:resourceId
   * GET /calendar/bookings/by-resource/:resourceId?start=2025-01-01&end=2025-01-31
   */
  @Get('bookings/by-resource/:resourceId')
  async getBookingsForResource(
    @Param('resourceId') resourceId: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ): Promise<Booking[]> {
    const dateRange = start && end ? { start, end } : undefined;
    return this.calendarService.getBookingsForResource(resourceId, dateRange);
  }

  /**
   * Cancel a booking
   * 
   * DELETE /calendar/bookings/:bookingId
   */
  @Delete('bookings/:bookingId')
  async cancelBooking(
    @Param('bookingId') bookingId: string,
    @Query('reason') reason?: string,
  ): Promise<Booking> {
    this.logger.log(`Cancelling booking ${bookingId}`);
    return this.calendarService.cancelBooking(bookingId, reason);
  }
}
