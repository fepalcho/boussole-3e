/** Identité minimale d'un élève connecté : l'identifiant Firebase, rien d'autre. */
export interface Utilisateur {
  uid: string;
}

/**
 * Vérifie un jeton d'identité et gère le compte côté fournisseur d'identité.
 * Le reste de l'API ne dépend que de cette interface : on peut la remplacer en test.
 */
export interface VerificateurJeton {
  verifier(jeton: string): Promise<Utilisateur>;
  supprimerCompte(uid: string): Promise<void>;
}

export const VERIFICATEUR_JETON = Symbol('VERIFICATEUR_JETON');
