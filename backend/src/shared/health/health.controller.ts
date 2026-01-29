import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'HITRO Backend',
      version: '0.1.0',
    };
  }

  @Get('ready')
  ready() {
    // TODO: check database connection, event store health
    return {
      status: 'ready',
      checks: {
        database: 'ok',
        eventStore: 'ok',
      },
    };
  }
}
