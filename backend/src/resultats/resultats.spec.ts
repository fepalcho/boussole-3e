import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import type { VerificateurJeton } from '../auth/verificateur-jeton.js';
import { lea } from '../orientation/domain/fixtures.js';
import { DepotMemoire } from './depot-memoire.js';
import { DepotMongo } from './depot-mongo.js';
import type { DepotResultats } from './depot-resultats.js';
import { ResultatsController } from './resultats.controller.js';
import { creerDepot } from './resultats.module.js';

const LEA = { uid: 'lea' };
const TOM = { uid: 'tom' };

/** Contrat commun aux deux dépôts : même comportement en mémoire et dans MongoDB. */
function contratDepot(nom: string, fabrique: () => Promise<DepotResultats>) {
  describe(nom, () => {
    let depot: DepotResultats;
    beforeEach(async () => {
      depot = await fabrique();
    });

    const enregistrer = (uid: string, jour: number) =>
      depot.enregistrer({
        uid,
        reponses: lea,
        resultat: { profil: {} as never, recommandations: [] },
        creeLe: new Date(2026, 11, jour),
      });

    it('renvoie le dernier résultat de l’élève, pas celui d’un autre', async () => {
      await enregistrer('lea', 1);
      const recent = await enregistrer('lea', 3);
      await enregistrer('tom', 5);
      expect((await depot.dernier('lea'))?.id).toBe(recent);
      expect(await depot.dernier('personne')).toBeNull();
    });

    it('retrouve un résultat par son identifiant', async () => {
      const id = await enregistrer('lea', 1);
      expect(await depot.parId(id)).toMatchObject({ id, uid: 'lea' });
      expect(await depot.parId('inconnu')).toBeNull();
    });

    it('supprime toutes les données d’un élève et seulement les siennes', async () => {
      await enregistrer('lea', 1);
      await enregistrer('lea', 2);
      await enregistrer('tom', 3);
      expect(await depot.supprimerTout('lea')).toBe(2);
      expect(await depot.dernier('lea')).toBeNull();
      expect(await depot.dernier('tom')).not.toBeNull();
    });
  });
}

contratDepot('DepotMemoire', async () => new DepotMemoire());

// Le contrat est aussi vérifié sur un vrai MongoDB quand il est disponible (service du job build).
const URI = process.env.MONGODB_URI;
describe.runIf(URI)('DepotMongo (MongoDB réel)', () => {
  let client: MongoClient;
  beforeAll(async () => {
    client = await MongoClient.connect(URI!);
  });
  afterAll(async () => {
    await client.db('boussole_tests_unitaires').dropDatabase();
    await client.close();
  });
  contratDepot('contrat', async () => {
    await client.db('boussole_tests_unitaires').dropDatabase();
    const depot = new DepotMongo(client, 'boussole_tests_unitaires');
    await depot.preparer();
    return depot;
  });

  it('creerDepot se connecte à MongoDB quand MONGODB_URI est fourni', async () => {
    const { depot, client: c } = await creerDepot(URI, 'boussole_tests_unitaires', client);
    expect(depot).toBeInstanceOf(DepotMongo);
    expect(c).toBe(client);
  });
});

describe('creerDepot', () => {
  it('garde les résultats en mémoire sans MONGODB_URI', async () => {
    const { depot, client } = await creerDepot(undefined, 'x');
    expect(depot).toBeInstanceOf(DepotMemoire);
    expect(client).toBeNull();
  });
});

describe('ResultatsController', () => {
  let depot: DepotMemoire;
  let supprimes: string[];
  let controleur: ResultatsController;

  beforeEach(() => {
    depot = new DepotMemoire();
    supprimes = [];
    const verificateur: VerificateurJeton = {
      verifier: async () => LEA,
      supprimerCompte: async (uid) => {
        supprimes.push(uid);
      },
    };
    controleur = new ResultatsController(depot, verificateur);
  });

  it('enregistre le classement et ne renvoie ni uid ni réponses', async () => {
    const r = await controleur.enregistrer(LEA, lea);
    expect(r.recommandations[0].metier.intitule).toBe('Auxiliaire de puériculture');
    expect(r).not.toHaveProperty('uid');
    expect(r).not.toHaveProperty('reponses');
    expect((await depot.parId(r.id))?.uid).toBe('lea');
  });

  it('refuse des réponses invalides (400)', async () => {
    await expect(controleur.enregistrer(LEA, {})).rejects.toThrow(BadRequestException);
  });

  it('retrouve le dernier résultat, ou 404 s’il n’y en a pas', async () => {
    await expect(controleur.dernier(LEA)).rejects.toThrow(NotFoundException);
    const { id } = await controleur.enregistrer(LEA, lea);
    expect((await controleur.dernier(LEA)).id).toBe(id);
  });

  it('refuse (403) les résultats d’un autre élève, 404 pour un identifiant inconnu', async () => {
    const { id } = await controleur.enregistrer(LEA, lea);
    expect((await controleur.parId(LEA, id)).id).toBe(id);
    await expect(controleur.parId(TOM, id)).rejects.toThrow(ForbiddenException);
    await expect(controleur.parId(LEA, 'inconnu')).rejects.toThrow(NotFoundException);
  });

  it('efface les résultats et le compte de l’élève', async () => {
    await controleur.enregistrer(LEA, lea);
    await controleur.supprimer(LEA);
    expect(await depot.dernier('lea')).toBeNull();
    expect(supprimes).toEqual(['lea']);
  });
});
