import { Controller, Get } from '@nestjs/common';

/** Utilisé par la CI (wait-on) et par Cloud Run pour savoir si l'API répond. */
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
