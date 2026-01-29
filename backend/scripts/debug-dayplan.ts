import 'reflect-metadata';
console.log('debug script start');
import { NestFactory } from '@nestjs/core';
import { DayPlanModule } from '../src/modules/dayplan/dayplan.module';

async function debug() {
  try {
    console.log('creating application context');
    const app = await NestFactory.createApplicationContext(DayPlanModule, { logger: ['error'] });
    console.log('DayPlanModule bootstrapped successfully');
    await app.close();
  } catch (e: any) {
    console.error('Boot error:', e && e.stack ? e.stack : e);
    if (e && e.message) console.error('Message:', e.message);
    process.exit(1);
  }
}

debug();
