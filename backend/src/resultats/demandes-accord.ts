import type { Reponses, Resultat } from '../orientation/domain/types.js';

/**
 * Résultat d'un élève de moins de 15 ans en attente de l'accord d'un parent (article 45 de la loi
 * Informatique et Libertés). Supprimé dès l'accord, ou automatiquement à `expireLe`.
 * Ni l'e-mail du parent ni le jeton du lien ne sont conservés : seulement l'empreinte du jeton.
 */
export interface DemandeAccord {
  uid: string;
  reponses: Reponses;
  resultat: Resultat;
  empreinte: string;
  creeLe: Date;
  expireLe: Date;
}

export interface DepotDemandes {
  /** Une seule demande par élève : une nouvelle remplace la précédente. */
  creer(demande: DemandeAccord): Promise<void>;
  enAttente(uid: string, maintenant: Date): Promise<boolean>;
  /** Retire et renvoie la demande valable qui correspond à l'empreinte, sinon null. */
  confirmer(empreinte: string, maintenant: Date): Promise<DemandeAccord | null>;
  supprimerTout(uid: string): Promise<void>;
}

export const DEPOT_DEMANDES = Symbol('DEPOT_DEMANDES');

/** Dépôt en mémoire : tests et développement sans MongoDB. */
export class DemandesMemoire implements DepotDemandes {
  private demandes: DemandeAccord[] = [];

  creer(demande: DemandeAccord): Promise<void> {
    this.demandes = [...this.demandes.filter((d) => d.uid !== demande.uid), demande];
    return Promise.resolve();
  }

  enAttente(uid: string, maintenant: Date): Promise<boolean> {
    return Promise.resolve(this.demandes.some((d) => d.uid === uid && d.expireLe > maintenant));
  }

  confirmer(empreinte: string, maintenant: Date): Promise<DemandeAccord | null> {
    const demande = this.demandes.find((d) => d.empreinte === empreinte && d.expireLe > maintenant);
    this.demandes = this.demandes.filter((d) => d.empreinte !== empreinte);
    return Promise.resolve(demande ?? null);
  }

  supprimerTout(uid: string): Promise<void> {
    this.demandes = this.demandes.filter((d) => d.uid !== uid);
    return Promise.resolve();
  }
}
