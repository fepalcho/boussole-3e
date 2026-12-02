import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { OrientationModule } from './orientation/orientation.module.js';

@Module({
  imports: [OrientationModule],
  controllers: [HealthController],
})
export class AppModule {}
