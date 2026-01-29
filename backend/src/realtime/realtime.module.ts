/**
 * Realtime Module
 * WebSocket support for SOP Brain real-time updates
 */

import { Module, Global } from '@nestjs/common';
import { SOPBrainGateway } from './sop-brain.gateway';

@Global()
@Module({
  providers: [SOPBrainGateway],
  exports: [SOPBrainGateway],
})
export class RealtimeModule {}
