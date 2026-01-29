import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { EventStoreService } from './event-store.service';
import { EventsController } from './events.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [EventsController],
  providers: [EventStoreService],
  exports: [EventStoreService],
})
export class EventStoreModule {}
