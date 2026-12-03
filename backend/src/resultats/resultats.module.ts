import { Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { AuthModule } from '../auth/auth.module.js';
import { DepotMemoire } from './depot-memoire.js';
import { DepotMongo } from './depot-mongo.js';
import { DEPOT_RESULTATS, type DepotResultats } from './depot-resultats.js';
import { ResultatsController } from './resultats.controller.js';

const CLIENT_MONGO = Symbol('CLIENT_MONGO');

/**
 * MONGODB_URI présent : MongoDB (CI, dev, production). Absent : dépôt en mémoire, avec un
 * avertissement, pour pouvoir lancer l'API en local sans base.
 */
export async function creerDepot(
  uri: string | undefined,
  base: string,
  client?: MongoClient,
): Promise<{ depot: DepotResultats; client: MongoClient | null }> {
  if (!uri) {
    new Logger('Resultats').warn('MONGODB_URI absent : résultats gardés en mémoire seulement.');
    return { depot: new DepotMemoire(), client: null };
  }
  const connecte = client ?? (await MongoClient.connect(uri));
  const depot = new DepotMongo(connecte, base);
  await depot.preparer();
  return { depot, client: connecte };
}

@Module({
  imports: [AuthModule],
  controllers: [ResultatsController],
  providers: [
    {
      provide: CLIENT_MONGO,
      useFactory: () => creerDepot(process.env.MONGODB_URI, process.env.MONGODB_DB ?? 'boussole'),
    },
    {
      provide: DEPOT_RESULTATS,
      useFactory: (c: Awaited<ReturnType<typeof creerDepot>>) => c.depot,
      inject: [CLIENT_MONGO],
    },
  ],
})
export class ResultatsModule implements OnApplicationShutdown {
  constructor(
    @Inject(CLIENT_MONGO) private readonly mongo: Awaited<ReturnType<typeof creerDepot>>,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    await this.mongo.client?.close();
  }
}
