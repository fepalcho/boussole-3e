import { Module } from '@nestjs/common';
import { OrientationController } from './orientation.controller.js';

@Module({
  controllers: [OrientationController],
})
export class OrientationModule {}
