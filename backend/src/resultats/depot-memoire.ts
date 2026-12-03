import { randomUUID } from 'node:crypto';
import type { DepotResultats, ResultatEnregistre } from './depot-resultats.js';

/** Dépôt en mémoire : tests et développement sans MongoDB. Les données disparaissent au redémarrage. */
export class DepotMemoire implements DepotResultats {
  private readonly resultats: ResultatEnregistre[] = [];

  enregistrer(r: Omit<ResultatEnregistre, 'id'>): Promise<string> {
    const id = randomUUID();
    this.resultats.push({ ...r, id });
    return Promise.resolve(id);
  }

  dernier(uid: string): Promise<ResultatEnregistre | null> {
    const siens = this.resultats.filter((r) => r.uid === uid);
    return Promise.resolve(
      siens.sort((a, b) => b.creeLe.getTime() - a.creeLe.getTime())[0] ?? null,
    );
  }

  parId(id: string): Promise<ResultatEnregistre | null> {
    return Promise.resolve(this.resultats.find((r) => r.id === id) ?? null);
  }

  supprimerTout(uid: string): Promise<number> {
    const avant = this.resultats.length;
    for (let i = this.resultats.length - 1; i >= 0; i--) {
      if (this.resultats[i].uid === uid) this.resultats.splice(i, 1);
    }
    return Promise.resolve(avant - this.resultats.length);
  }
}
