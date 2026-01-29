/**
 * SESSION PLANS DTOs
 * 
 * Data Transfer Objects for session planning API
 */

import { IsString, IsOptional, IsNumber, IsArray, IsBoolean, IsEnum, ValidateNested, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

// ============================================================================
// ENUMS
// ============================================================================

export enum SegmentType {
  PODCAST = 'PODCAST',
  SOLO_QA = 'SOLO_QA',
  INTERVIEW = 'INTERVIEW',
  BROLL = 'BROLL',
  SETUP = 'SETUP',
  BREAK = 'BREAK',
  TRAVEL_BUFFER = 'TRAVEL_BUFFER',
  REHEARSAL = 'REHEARSAL',
  PHOTO_SESSION = 'PHOTO_SESSION',
  OTHER = 'OTHER',
}

export enum ParticipantRole {
  GUEST = 'GUEST',
  HOST = 'HOST',
  TALENT = 'TALENT',
  DIRECTOR = 'DIRECTOR',
  CAMERA_OP = 'CAMERA_OP',
  SOUND_OP = 'SOUND_OP',
  PRODUCER = 'PRODUCER',
  CLIENT = 'CLIENT',
  CREW = 'CREW',
  OTHER = 'OTHER',
}

export enum ResourceType {
  STUDIO_ROOM = 'STUDIO_ROOM',
  CAMERA_KIT = 'CAMERA_KIT',
  AUDIO_KIT = 'AUDIO_KIT',
  LIGHTING_KIT = 'LIGHTING_KIT',
  TELEPROMPTER = 'TELEPROMPTER',
  BACKDROP = 'BACKDROP',
  PROPS = 'PROPS',
  VEHICLE = 'VEHICLE',
  OTHER = 'OTHER',
}

export enum ConstraintType {
  FIXED_START = 'FIXED_START',
  DEPENDENCY = 'DEPENDENCY',
  ARRIVAL_TIME = 'ARRIVAL_TIME',
  DEPARTURE_TIME = 'DEPARTURE_TIME',
  MAX_IDLE_TIME = 'MAX_IDLE_TIME',
  SEQUENTIAL = 'SEQUENTIAL',
  PARALLEL = 'PARALLEL',
  BUFFER = 'BUFFER',
  ENERGY_LEVEL = 'ENERGY_LEVEL',
  RESOURCE = 'RESOURCE',
}

export enum Priority {
  HARD = 'HARD',
  SOFT = 'SOFT',
}

export enum SegmentPriority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  NORMAL = 'NORMAL',
  LOW = 'LOW',
}

// ============================================================================
// CREATE SESSION PLAN
// ============================================================================

export class CreateSessionPlanDto {
  @IsString()
  projectId: string;

  @IsOptional()
  @IsString()
  orderId?: string;

  @IsString()
  title: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsString()
  locationName?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

// ============================================================================
// ADD SEGMENT
// ============================================================================

export class ParticipantDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  talentId?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsEnum(ParticipantRole)
  role: ParticipantRole;

  @IsBoolean()
  isRequired: boolean;
}

export class ResourceDto {
  @IsEnum(ResourceType)
  type: ResourceType;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  resourceId?: string;

  @IsBoolean()
  isRequired: boolean;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class AddSegmentDto {
  @IsEnum(SegmentType)
  type: SegmentType;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(5)
  @Max(480)
  durationMinutes: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(120)
  setupBufferMinutes?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(60)
  teardownBufferMinutes?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantDto)
  participants?: ParticipantDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResourceDto)
  resources?: ResourceDto[];

  @IsOptional()
  @IsEnum(SegmentPriority)
  priority?: SegmentPriority;

  @IsOptional()
  @IsBoolean()
  isFlexible?: boolean;

  @IsOptional()
  @IsString()
  earliestStart?: string; // "08:00"

  @IsOptional()
  @IsString()
  latestEnd?: string; // "18:00"

  @IsOptional()
  @IsString()
  fixedStart?: string; // "11:00"
}

// ============================================================================
// UPDATE SEGMENT
// ============================================================================

export class UpdateSegmentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(480)
  durationMinutes?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(120)
  setupBufferMinutes?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(60)
  teardownBufferMinutes?: number;

  @IsOptional()
  @IsEnum(SegmentPriority)
  priority?: SegmentPriority;

  @IsOptional()
  @IsBoolean()
  isFlexible?: boolean;

  @IsOptional()
  @IsString()
  earliestStart?: string;

  @IsOptional()
  @IsString()
  latestEnd?: string;

  @IsOptional()
  @IsString()
  fixedStart?: string;
}

// ============================================================================
// ADD CONSTRAINT
// ============================================================================

export class AddConstraintDto {
  @IsEnum(ConstraintType)
  type: ConstraintType;

  @IsEnum(Priority)
  priority: Priority;

  @IsOptional()
  @IsString()
  reason?: string;

  // Type-specific fields
  @IsOptional()
  @IsString()
  segmentId?: string;

  @IsOptional()
  @IsString()
  dependsOnSegmentId?: string;

  @IsOptional()
  @IsString()
  participantId?: string;

  @IsOptional()
  @IsString()
  participantName?: string;

  @IsOptional()
  @IsString()
  timeValue?: string;

  @IsOptional()
  @IsNumber()
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  windowStart?: string;

  @IsOptional()
  @IsString()
  windowEnd?: string;

  @IsOptional()
  @IsString()
  preference?: string;

  @IsOptional()
  @IsString()
  resourceId?: string;

  @IsOptional()
  @IsString()
  resourceName?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  affectedSegmentIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  participantIds?: string[];

  @IsOptional()
  @IsBoolean()
  mustBeSameDay?: boolean;

  @IsOptional()
  @IsString()
  relation?: 'AFTER' | 'IMMEDIATELY_AFTER';

  @IsOptional()
  @IsNumber()
  bufferMinutes?: number;

  @IsOptional()
  @IsString()
  bufferType?: 'SETUP' | 'TEARDOWN' | 'TRAVEL';
}

// ============================================================================
// PARTICIPANT PORTAL
// ============================================================================

export class ParticipantConstraintDto {
  @IsString()
  type: string;

  @IsEnum(Priority)
  priority: Priority;

  @IsOptional()
  @IsString()
  timeValue?: string;

  @IsOptional()
  @IsNumber()
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  windowStart?: string;

  @IsOptional()
  @IsString()
  windowEnd?: string;

  @IsOptional()
  @IsString()
  preference?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class SubmitParticipantConstraintsDto {
  @IsOptional()
  @IsString()
  arrivalTime?: string;

  @IsOptional()
  @IsString()
  departureTime?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(480)
  maxIdleMinutes?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

// ============================================================================
// SCHEDULE OPERATIONS
// ============================================================================

export class SelectScheduleOptionDto {
  @IsString()
  draftId: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class RecomputeScheduleDto {
  @IsOptional()
  @IsBoolean()
  force?: boolean;
}

// ============================================================================
// INVITE PARTICIPANT
// ============================================================================

export class InviteParticipantDto {
  @IsString()
  segmentId: string;

  @IsString()
  name: string;

  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsEnum(ParticipantRole)
  role: ParticipantRole;

  @IsBoolean()
  isRequired: boolean;

  @IsOptional()
  @IsBoolean()
  sendInviteNow?: boolean;
}
