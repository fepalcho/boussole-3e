import type { Reponses, Resultat } from '../orientation/domain/types.js';

/**
 * Ce qui est conservé pour un élève connecté : son identifiant Firebase, ses réponses et son résultat.
 * Ni nom, ni e-mail, ni photo (minimisation RGPD, voir docs/contenu.md).
 */
export interface ResultatEnregistre {
  id: string;
  uid: string;
  reponses: Reponses;
  resultat: Resultat;
  creeLe: Date;
}

export interface DepotResultats {
  enregistrer(r: Omit<ResultatEnregistre, 'id'>): Promise<string>;
  dernier(uid: string): Promise<ResultatEnregistre | null>;
  parId(id: string): Promise<ResultatEnregistre | null>;
  /** Supprime toutes les données d'un élève ; renvoie le nombre de résultats effacés. */
  supprimerTout(uid: string): Promise<number>;
}

export const DEPOT_RESULTATS = Symbol('DEPOT_RESULTATS');
