import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../core/database/database.module';
import { EventStoreModule } from '../../core/event-store/event-store.module';
import { VoiceCaptureService } from './voice-capture.service';
import { VoiceController } from './voice.controller';
import { AISuggestionService } from './ai-suggestion.service';
import { AISuggestionController } from './ai-suggestion.controller';

/**
 * Ingestion Module
 * 
 * Handles:
 * - Voice capture CRUD and transcription management
 * - AI suggestion lifecycle (create, review, accept/reject)
 * - Human-in-the-loop workflow for AI suggestions
 * 
 * Endpoints:
 * - POST   /api/v1/voice                - Create voice capture
 * - GET    /api/v1/voice                - Query voice captures
 * - GET    /api/v1/voice/:id            - Get voice capture by ID
 * - POST   /api/v1/voice/:id/transcript - Update transcript
 * - GET    /api/v1/voice/queue/pending  - Get pending transcriptions
 * - GET    /api/v1/voice/stats/overview - Get voice stats
 * 
 * - POST   /api/v1/suggestions          - Create AI suggestion
 * - GET    /api/v1/suggestions          - Query suggestions
 * - GET    /api/v1/suggestions/:id      - Get suggestion by ID
 * - POST   /api/v1/suggestions/:id/accept - Accept suggestion
 * - POST   /api/v1/suggestions/:id/reject - Reject suggestion
 * - GET    /api/v1/suggestions/queue/pending - Get pending suggestions
 * - GET    /api/v1/suggestions/stats/overview - Get suggestion stats
 */
@Module({
  imports: [
    DatabaseModule,
    EventStoreModule,
  ],
  controllers: [
    VoiceController,
    AISuggestionController,
  ],
  providers: [
    VoiceCaptureService,
    AISuggestionService,
  ],
  exports: [
    VoiceCaptureService,
    AISuggestionService,
  ],
})
export class IngestionModule {}
