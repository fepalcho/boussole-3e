import { Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { AuthModule } from '../auth/auth.module.js';
import { EXPEDITEUR, creerExpediteur } from '../courriel/expediteur.js';
import { AccordsController } from './accords.controller.js';
import { DEPOT_DEMANDES, DemandesMemoire, type DepotDemandes } from './demandes-accord.js';
import { DemandesMongo } from './demandes-mongo.js';
import { DepotMemoire } from './depot-memoire.js';
import { DepotMongo } from './depot-mongo.js';
import { DEPOT_RESULTATS, type DepotResultats } from './depot-resultats.js';
import { ResultatsController, URL_APPLI } from './resultats.controller.js';

const STOCKAGE = Symbol('STOCKAGE');

export interface Stockage {
  resultats: DepotResultats;
  demandes: DepotDemandes;
  client: MongoClient | null;
}

/**
 * MONGODB_URI présent : MongoDB (CI, dev, production). Absent : dépôts en mémoire, avec un
 * avertissement, pour pouvoir lancer l'API en local sans base.
 */
export async function creerStockage(
  uri: string | undefined,
  base: string,
  client?: MongoClient,
): Promise<Stockage> {
  if (!uri) {
    new Logger('Resultats').warn('MONGODB_URI absent : résultats gardés en mémoire seulement.');
    return { resultats: new DepotMemoire(), demandes: new DemandesMemoire(), client: null };
  }
  const connecte = client ?? (await MongoClient.connect(uri));
  const resultats = new DepotMongo(connecte, base);
  const demandes = new DemandesMongo(connecte, base);
  await Promise.all([resultats.preparer(), demandes.preparer()]);
  return { resultats, demandes, client: connecte };
}

@Module({
  imports: [AuthModule],
  controllers: [ResultatsController, AccordsController],
  providers: [
    {
      provide: STOCKAGE,
      useFactory: () =>
        creerStockage(process.env.MONGODB_URI, process.env.MONGODB_DB ?? 'boussole'),
    },
    { provide: DEPOT_RESULTATS, useFactory: (s: Stockage) => s.resultats, inject: [STOCKAGE] },
    { provide: DEPOT_DEMANDES, useFactory: (s: Stockage) => s.demandes, inject: [STOCKAGE] },
    { provide: EXPEDITEUR, useFactory: () => creerExpediteur(process.env) },
    { provide: URL_APPLI, useValue: process.env.APP_URL ?? 'http://localhost:4200' },
  ],
})
export class ResultatsModule implements OnApplicationShutdown {
  constructor(@Inject(STOCKAGE) private readonly stockage: Stockage) {}

  async onApplicationShutdown(): Promise<void> {
    await this.stockage.client?.close();
  }
}
