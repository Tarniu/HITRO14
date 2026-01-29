/**
 * SESSION PLANS MODULE
 * 
 * NestJS module for session planning and scheduling
 */

import { Module } from '@nestjs/common';
import { PlansController } from './plans.controller';
import { PlansService } from './plans.service';
import { ConstraintsService } from './constraints.service';
import { SchedulerService } from './scheduler.service';

@Module({
  controllers: [PlansController],
  providers: [PlansService, ConstraintsService, SchedulerService],
  exports: [PlansService, ConstraintsService, SchedulerService],
})
export class PlansModule {}
