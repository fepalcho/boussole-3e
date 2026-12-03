import type { Collection, MongoClient } from 'mongodb';
import type { DemandeAccord, DepotDemandes } from './demandes-accord.js';

/**
 * Collection « demandes_accord ». L'index TTL sur `expireLe` fait supprimer par MongoDB les demandes
 * expirées (sous une minute environ) ; les lectures filtrent aussi sur la date pour être exactes.
 */
export class DemandesMongo implements DepotDemandes {
  private readonly collection: Collection<DemandeAccord>;

  constructor(client: MongoClient, base: string) {
    this.collection = client.db(base).collection<DemandeAccord>('demandes_accord');
  }

  async preparer(): Promise<void> {
    await this.collection.createIndex({ expireLe: 1 }, { expireAfterSeconds: 0 });
    await this.collection.createIndex({ empreinte: 1 }, { unique: true });
    await this.collection.createIndex({ uid: 1 }, { unique: true });
  }

  async creer(demande: DemandeAccord): Promise<void> {
    await this.collection.replaceOne({ uid: demande.uid }, demande, { upsert: true });
  }

  async enAttente(uid: string, maintenant: Date): Promise<boolean> {
    return (await this.collection.countDocuments({ uid, expireLe: { $gt: maintenant } })) > 0;
  }

  async confirmer(empreinte: string, maintenant: Date): Promise<DemandeAccord | null> {
    const doc = await this.collection.findOneAndDelete(
      { empreinte, expireLe: { $gt: maintenant } },
      { projection: { _id: 0 } },
    );
    return doc ?? null;
  }

  async supprimerTout(uid: string): Promise<void> {
    await this.collection.deleteMany({ uid });
  }
}
