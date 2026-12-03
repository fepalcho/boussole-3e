import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { OrientationModule } from './orientation/orientation.module.js';
import { ResultatsModule } from './resultats/resultats.module.js';

@Module({
  imports: [OrientationModule, ResultatsModule],
  controllers: [HealthController],
})
export class AppModule {}
