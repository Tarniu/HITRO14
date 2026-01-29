/**
 * ESTIMATION MODULE
 * 
 * Predicts execution time (min/likely/max) with confidence scores
 * Uses historical SOP step metrics + rule-based adjustments
 */

import { Module } from '@nestjs/common';
import { EstimationService } from './estimation.service';
import { EstimationController } from './estimation.controller';
import { DatabaseModule } from '../../core/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [EstimationController],
  providers: [EstimationService],
  exports: [EstimationService],
})
export class EstimationModule {}
