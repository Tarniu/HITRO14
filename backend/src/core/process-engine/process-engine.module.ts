import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { EventStoreModule } from '../event-store/event-store.module';
import { ProcessTemplateService } from './process-template.service';
import { ProcessRunService } from './process-run.service';
import { StepExecutionService } from './step-execution.service';
import { ProcessController } from './process.controller';

@Module({
  imports: [
    DatabaseModule,
    forwardRef(() => EventStoreModule),
  ],
  controllers: [ProcessController],
  providers: [
    ProcessTemplateService,
    ProcessRunService,
    StepExecutionService,
  ],
  exports: [
    ProcessTemplateService,
    ProcessRunService,
    StepExecutionService,
  ],
})
export class ProcessEngineModule {}
