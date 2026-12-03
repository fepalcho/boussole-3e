import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import type { VerificateurJeton } from '../auth/verificateur-jeton.js';
import { lea } from '../orientation/domain/fixtures.js';
import { DepotMemoire } from './depot-memoire.js';
import { DepotMongo } from './depot-mongo.js';
import type { DepotResultats } from './depot-resultats.js';
import type { Courriel, Expediteur } from '../courriel/expediteur.js';
import { AccordsController } from './accords.controller.js';
import { empreinte } from './accord.js';
import { type DemandeAccord, DemandesMemoire, type DepotDemandes } from './demandes-accord.js';
import { DemandesMongo } from './demandes-mongo.js';
import { type ResultatPublic, ResultatsController } from './resultats.controller.js';
import { creerStockage } from './resultats.module.js';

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

const JOUR = 24 * 60 * 60 * 1000;
const T0 = new Date(2026, 11, 3);

/** Contrat commun aux deux dépôts de demandes d'accord. */
function contratDemandes(nom: string, fabrique: () => Promise<DepotDemandes>) {
  describe(nom, () => {
    let depot: DepotDemandes;
    beforeEach(async () => {
      depot = await fabrique();
    });

    const demande = (uid: string, cle: string, jours = 7): DemandeAccord => ({
      uid,
      reponses: lea,
      resultat: { profil: {} as never, recommandations: [] },
      empreinte: cle,
      creeLe: T0,
      expireLe: new Date(T0.getTime() + jours * JOUR),
    });

    it('confirme une demande valable une seule fois', async () => {
      await depot.creer(demande('lea', 'e1'));
      expect(await depot.enAttente('lea', T0)).toBe(true);
      expect(await depot.confirmer('e1', T0)).toMatchObject({ uid: 'lea', empreinte: 'e1' });
      expect(await depot.confirmer('e1', T0)).toBeNull();
      expect(await depot.enAttente('lea', T0)).toBe(false);
    });

    it('ignore une demande expirée ou inconnue', async () => {
      await depot.creer(demande('lea', 'e1', 7));
      const apres = new Date(T0.getTime() + 8 * JOUR);
      expect(await depot.enAttente('lea', apres)).toBe(false);
      expect(await depot.confirmer('e1', apres)).toBeNull();
      expect(await depot.confirmer('inconnue', T0)).toBeNull();
    });

    it('remplace la demande précédente du même élève', async () => {
      await depot.creer(demande('lea', 'ancienne'));
      await depot.creer(demande('lea', 'nouvelle'));
      expect(await depot.confirmer('ancienne', T0)).toBeNull();
      expect(await depot.confirmer('nouvelle', T0)).not.toBeNull();
    });

    it('supprime les demandes d’un élève et seulement les siennes', async () => {
      await depot.creer(demande('lea', 'e1'));
      await depot.creer(demande('tom', 'e2'));
      await depot.supprimerTout('lea');
      expect(await depot.enAttente('lea', T0)).toBe(false);
      expect(await depot.enAttente('tom', T0)).toBe(true);
    });
  });
}

contratDemandes('DemandesMemoire', async () => new DemandesMemoire());

// Les contrats sont aussi vérifiés sur un vrai MongoDB quand il est disponible (jobs build et sonar).
const URI = process.env.MONGODB_URI;
const BASE = 'boussole_tests_unitaires';
describe.runIf(URI)('MongoDB réel', () => {
  let client: MongoClient;
  beforeAll(async () => {
    client = await MongoClient.connect(URI!);
  });
  afterAll(async () => {
    await client.db(BASE).dropDatabase();
    await client.close();
  });
  contratDepot('DepotMongo', async () => {
    await client.db(BASE).dropDatabase();
    const depot = new DepotMongo(client, BASE);
    await depot.preparer();
    return depot;
  });
  contratDemandes('DemandesMongo', async () => {
    await client.db(BASE).dropDatabase();
    const depot = new DemandesMongo(client, BASE);
    await depot.preparer();
    return depot;
  });

  it('creerStockage se connecte à MongoDB quand MONGODB_URI est fourni', async () => {
    const s = await creerStockage(URI, BASE, client);
    expect(s.resultats).toBeInstanceOf(DepotMongo);
    expect(s.demandes).toBeInstanceOf(DemandesMongo);
    expect(s.client).toBe(client);
  });
});

describe('creerStockage', () => {
  it('garde les données en mémoire sans MONGODB_URI', async () => {
    const s = await creerStockage(undefined, 'x');
    expect(s.resultats).toBeInstanceOf(DepotMemoire);
    expect(s.demandes).toBeInstanceOf(DemandesMemoire);
    expect(s.client).toBeNull();
  });
});

describe('ResultatsController et AccordsController', () => {
  let depot: DepotMemoire;
  let demandes: DemandesMemoire;
  let envoyes: Courriel[];
  let supprimes: string[];
  let controleur: ResultatsController;
  let accords: AccordsController;
  let statut: number;
  const reponse = {
    status: (code: number) => {
      statut = code;
    },
  };
  const plus15 = { reponses: lea, age: '15_ou_plus' };
  const moins15 = { reponses: lea, age: 'moins_de_15', emailParent: 'parent@exemple.test' };
  const jetonDuCourriel = () => /\/accord\/([\w-]+)/.exec(envoyes.at(-1)!.texte)![1];

  beforeEach(() => {
    depot = new DepotMemoire();
    demandes = new DemandesMemoire();
    envoyes = [];
    supprimes = [];
    const verificateur: VerificateurJeton = {
      verifier: async () => LEA,
      supprimerCompte: async (uid) => {
        supprimes.push(uid);
      },
    };
    const expediteur: Expediteur = {
      envoyer: async (c) => {
        envoyes.push(c);
      },
    };
    controleur = new ResultatsController(
      depot,
      verificateur,
      demandes,
      expediteur,
      'https://boussole.test',
    );
    accords = new AccordsController(demandes, depot);
  });

  const enregistrer = async (corps: unknown = plus15) =>
    (await controleur.enregistrer(LEA, corps, reponse)) as ResultatPublic;

  it('15 ans ou plus : enregistre (201) sans renvoyer ni uid ni réponses', async () => {
    const r = await enregistrer();
    expect(statut).toBe(201);
    expect(r.statut).toBe('enregistre');
    expect(r.recommandations[0].metier.intitule).toBe('Auxiliaire de puériculture');
    expect(r).not.toHaveProperty('uid');
    expect(r).not.toHaveProperty('reponses');
    expect((await depot.parId(r.id))?.uid).toBe('lea');
    expect(envoyes).toHaveLength(0);
  });

  it('refuse un corps invalide (400)', async () => {
    await expect(controleur.enregistrer(LEA, {}, reponse)).rejects.toThrow(BadRequestException);
    await expect(
      controleur.enregistrer(LEA, { ...moins15, emailParent: 'pas-un-email' }, reponse),
    ).rejects.toThrow(BadRequestException);
  });

  it('moins de 15 ans : met en attente (202), écrit au parent, n’enregistre rien', async () => {
    const r = await controleur.enregistrer(LEA, moins15, reponse);
    expect(statut).toBe(202);
    expect(r.statut).toBe('en_attente');
    expect(r.recommandations).toHaveLength(10);
    expect(await depot.dernier('lea')).toBeNull();
    expect(envoyes).toHaveLength(1);
    expect(envoyes[0].a).toBe('parent@exemple.test');
    expect(envoyes[0].texte).toContain('https://boussole.test/accord/');
    expect(envoyes[0].html).toContain('<a href="https://boussole.test/accord/');
    // Seule l'empreinte du jeton est stockée ; l'e-mail du parent ne l'est pas.
    const jeton = jetonDuCourriel();
    expect(JSON.stringify(demandes)).not.toContain(jeton);
    expect(JSON.stringify(demandes)).not.toContain('parent@exemple.test');
    expect(JSON.stringify(demandes)).toContain(empreinte(jeton));
    expect(await controleur.dernier(LEA)).toEqual({ statut: 'en_attente' });
  });

  it('accord du parent : enregistre le résultat ; le lien ne sert qu’une fois', async () => {
    await controleur.enregistrer(LEA, moins15, reponse);
    const jeton = jetonDuCourriel();
    expect(await accords.confirmer(jeton)).toEqual({ statut: 'confirme' });
    const r = (await controleur.dernier(LEA)) as ResultatPublic;
    expect(r.statut).toBe('enregistre');
    expect(r.recommandations[0].metier.intitule).toBe('Auxiliaire de puériculture');
    await expect(accords.confirmer(jeton)).rejects.toThrow(NotFoundException);
  });

  it('lien inconnu : 404, rien n’est enregistré', async () => {
    await expect(accords.confirmer('inconnu')).rejects.toThrow(NotFoundException);
    expect(await depot.dernier('lea')).toBeNull();
  });

  it('retrouve le dernier résultat, ou 404 s’il n’y a ni résultat ni demande', async () => {
    await expect(controleur.dernier(LEA)).rejects.toThrow(NotFoundException);
    const { id } = await enregistrer();
    expect(((await controleur.dernier(LEA)) as ResultatPublic).id).toBe(id);
  });

  it('refuse (403) les résultats d’un autre élève, 404 pour un identifiant inconnu', async () => {
    const { id } = await enregistrer();
    expect((await controleur.parId(LEA, id)).id).toBe(id);
    await expect(controleur.parId(TOM, id)).rejects.toThrow(ForbiddenException);
    await expect(controleur.parId(LEA, 'inconnu')).rejects.toThrow(NotFoundException);
  });

  it('efface résultats, demande en attente et compte de l’élève', async () => {
    await enregistrer();
    await controleur.enregistrer(LEA, moins15, reponse);
    await controleur.supprimer(LEA);
    expect(await depot.dernier('lea')).toBeNull();
    expect(await demandes.enAttente('lea', new Date())).toBe(false);
    expect(supprimes).toEqual(['lea']);
  });
});
