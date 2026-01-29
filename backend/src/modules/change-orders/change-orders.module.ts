/**
 * CHANGE ORDERS MODULE
 * 
 * Scope change management and client approval workflow.
 */

import { Module } from '@nestjs/common';
import { ChangeOrdersController } from './change-orders.controller';
import { ChangeOrdersService } from './change-orders.service';

@Module({
  controllers: [ChangeOrdersController],
  providers: [ChangeOrdersService],
  exports: [ChangeOrdersService],
})
export class ChangeOrdersModule {}
