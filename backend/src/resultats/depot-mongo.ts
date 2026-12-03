import { type Collection, type MongoClient, ObjectId } from 'mongodb';
import type { DepotResultats, ResultatEnregistre } from './depot-resultats.js';

type Document = Omit<ResultatEnregistre, 'id'> & { _id: ObjectId };

const versResultat = ({ _id, ...reste }: Document): ResultatEnregistre => ({
  ...reste,
  id: _id.toHexString(),
});

/** Dépôt MongoDB : collection « resultats », un document par questionnaire terminé. */
export class DepotMongo implements DepotResultats {
  private readonly collection: Collection<Document>;

  constructor(client: MongoClient, base: string) {
    this.collection = client.db(base).collection<Document>('resultats');
  }

  async preparer(): Promise<void> {
    await this.collection.createIndex({ uid: 1, creeLe: -1 });
  }

  async enregistrer(r: Omit<ResultatEnregistre, 'id'>): Promise<string> {
    const { insertedId } = await this.collection.insertOne({ ...r, _id: new ObjectId() });
    return insertedId.toHexString();
  }

  async dernier(uid: string): Promise<ResultatEnregistre | null> {
    const doc = await this.collection.findOne({ uid }, { sort: { creeLe: -1 } });
    return doc ? versResultat(doc) : null;
  }

  async parId(id: string): Promise<ResultatEnregistre | null> {
    if (!ObjectId.isValid(id)) return null;
    const doc = await this.collection.findOne({ _id: new ObjectId(id) });
    return doc ? versResultat(doc) : null;
  }

  async supprimerTout(uid: string): Promise<number> {
    const { deletedCount } = await this.collection.deleteMany({ uid });
    return deletedCount;
  }
}
