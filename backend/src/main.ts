import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS for frontend (support comma-separated list in FRONTEND_URL)
  const frontendOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(s => s.trim());
  app.enableCors({
    origin: (origin, callback) => {
      // Allow non-browser tools without origin
      if (!origin) return callback(null, true);
      if (frontendOrigins.includes(origin) || frontendOrigins.includes('*')) return callback(null, true);
      return callback(new Error('CORS: origin not allowed'), false);
    },
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 3002;
  await app.listen(port);

  console.log(`🚀 HITRO Backend running on: http://localhost:${port}`);
  console.log(`📊 Health check: http://localhost:${port}/api/v1/health`);
}

bootstrap();
