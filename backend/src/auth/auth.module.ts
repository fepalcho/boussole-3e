import { Module } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';
import { FirebaseVerificateur } from './firebase-verificateur.js';
import { VERIFICATEUR_JETON } from './verificateur-jeton.js';

@Module({
  providers: [{ provide: VERIFICATEUR_JETON, useClass: FirebaseVerificateur }, AuthGuard],
  exports: [VERIFICATEUR_JETON, AuthGuard],
})
export class AuthModule {}
