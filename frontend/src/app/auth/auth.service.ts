import { Injectable, computed, inject, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { PASSERELLE_FIREBASE } from './passerelle-firebase';

/** Crochet exposé aux tests e2e quand l'émulateur est actif (jamais en production). */
export interface CrochetTest {
  connexion(sub: string, email: string, nom: string): Promise<void>;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly firebase = inject(PASSERELLE_FIREBASE);
  private readonly nom = signal<string | null | undefined>(undefined);

  /** Vrai une fois l'état de connexion restauré (au rechargement de la page). */
  readonly pret = computed(() => this.nom() !== undefined);
  readonly connecte = computed(() => this.nom() !== undefined && this.nom() !== null);
  readonly prenom = computed(() => this.nom()?.split(' ')[0] ?? null);

  constructor() {
    this.firebase.observer((u) => this.nom.set(u ? (u.displayName ?? '') : null));
    if (environment.emulateurAuth) {
      const crochet: CrochetTest = {
        connexion: (sub, email, nom) =>
          this.firebase.connexionJetonGoogle(
            JSON.stringify({ sub, email, email_verified: true, name: nom }),
          ),
      };
      (window as unknown as { __boussoleTest?: CrochetTest }).__boussoleTest = crochet;
    }
  }

  connexionGoogle(): Promise<void> {
    return this.firebase.connexionGoogle();
  }

  deconnexion(): Promise<void> {
    return this.firebase.deconnexion();
  }

  /** Jeton d'identité à joindre aux appels de l'API, ou null si personne n'est connecté. */
  jeton(): Promise<string | null> {
    return this.firebase.jeton();
  }
}
