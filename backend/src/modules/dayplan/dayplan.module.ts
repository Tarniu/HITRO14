/**
 * DAY PLAN MODULE
 * 
 * Auto Day Plan Generator - przestawki, coverage, crew scaling
 */

import { Module } from '@nestjs/common';
import { DayPlanController } from './dayplan.controller';
import { DayPlanService } from './dayplan.service';
import { DayPlanPresetsService } from './dayplan.presets.service';
import { DayPlanPresetsController } from './dayplan.presets.controller';

@Module({
  controllers: [DayPlanController, DayPlanPresetsController],
  providers: [DayPlanService, DayPlanPresetsService],
  exports: [DayPlanService, DayPlanPresetsService],
})
export class DayPlanModule {}
