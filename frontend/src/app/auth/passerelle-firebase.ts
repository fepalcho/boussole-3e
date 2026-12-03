import { InjectionToken } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { environment } from '../../environments/environment';

/** Ce que l'appli utilise de Firebase Auth. Isolé pour être remplacé dans les tests unitaires. */
export interface PasserelleFirebase {
  observer(rappel: (utilisateur: { displayName: string | null } | null) => void): void;
  connexionGoogle(): Promise<void>;
  /** Émulateur seulement : connexion avec un faux jeton Google (JSON non signé). */
  connexionJetonGoogle(jeton: string): Promise<void>;
  deconnexion(): Promise<void>;
  jeton(): Promise<string | null>;
}

export function passerelleReelle(): PasserelleFirebase {
  const auth = getAuth(initializeApp(environment.firebase));
  if (environment.emulateurAuth) {
    connectAuthEmulator(auth, environment.emulateurAuth, { disableWarnings: true });
  }
  return {
    observer: (rappel) => onAuthStateChanged(auth, rappel),
    connexionGoogle: async () => {
      await signInWithPopup(auth, new GoogleAuthProvider());
    },
    connexionJetonGoogle: async (jeton) => {
      await signInWithCredential(auth, GoogleAuthProvider.credential(jeton));
    },
    deconnexion: () => signOut(auth),
    jeton: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
  };
}

export const PASSERELLE_FIREBASE = new InjectionToken<PasserelleFirebase>('PASSERELLE_FIREBASE', {
  providedIn: 'root',
  factory: passerelleReelle,
});
