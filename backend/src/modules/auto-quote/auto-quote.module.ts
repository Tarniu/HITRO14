/**
 * AUTO-QUOTE MODULE
 * 
 * Automatically generates Quote drafts (A/B/C) based on:
 * - Estimation Engine (time)
 * - Pricing Engine (cost)
 * - Smart assumptions
 */

import { Module, forwardRef } from '@nestjs/common';
import { AutoQuoteService } from './auto-quote.service';
import { AutoQuoteController } from './auto-quote.controller';
import { DatabaseModule } from '../../core/database/database.module';
import { EstimationModule } from '../estimation/estimation.module';

@Module({
  imports: [
    DatabaseModule,
    forwardRef(() => EstimationModule),
  ],
  controllers: [AutoQuoteController],
  providers: [AutoQuoteService],
  exports: [AutoQuoteService],
})
export class AutoQuoteModule {}
