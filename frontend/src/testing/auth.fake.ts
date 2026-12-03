import { computed, signal } from '@angular/core';

/** Remplaçant de AuthService pour les tests : on choisit l'état de connexion. */
export function fauxAuth(connecte = false) {
  const etat = signal(connecte);
  return {
    pret: signal(true),
    connecte: computed(() => etat()),
    prenom: computed(() => (etat() ? 'Léa' : null)),
    etat,
    connexionGoogle: vi.fn(async () => etat.set(true)),
    deconnexion: vi.fn(async () => etat.set(false)),
    jeton: vi.fn(async () => (etat() ? 'jeton-lea' : null)),
  };
}
