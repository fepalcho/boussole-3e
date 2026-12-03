import { Injectable } from '@nestjs/common';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { Utilisateur, VerificateurJeton } from './verificateur-jeton.js';

/**
 * Vérification des jetons Firebase Auth.
 * En développement et dans la CI, FIREBASE_AUTH_EMULATOR_HOST oriente le SDK vers l'émulateur ;
 * en production, Cloud Run fournit les identifiants du compte de service (aucune clé dans le dépôt).
 */
@Injectable()
export class FirebaseVerificateur implements VerificateurJeton {
  private readonly auth = getAuth(
    getApps()[0] ??
      initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID ?? 'demo-boussole' }),
  );

  async verifier(jeton: string): Promise<Utilisateur> {
    const decode = await this.auth.verifyIdToken(jeton);
    return { uid: decode.uid };
  }

  async supprimerCompte(uid: string): Promise<void> {
    await this.auth.deleteUser(uid);
  }
}
