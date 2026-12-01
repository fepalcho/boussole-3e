import { carteActivites, catalogue } from '../content/contenu.js';
import { liste } from './explication.js';
import { activitesPour, lea } from './fixtures.js';
import { classer } from './scoring.js';
import type { Reponses } from './types.js';

const explicationDe = (reponses: Reponses, id: string) => {
  const reco = classer(reponses, catalogue, carteActivites).recommandations.find(
    (r) => r.metier.id === id,
  );
  if (!reco) throw new Error(`${id} absent du top 10`);
  return reco.explication;
};

describe('liste', () => {
  it('joint les mots à la française', () => {
    expect([liste([]), liste(['a']), liste(['a', 'b']), liste(['a', 'b', 'c'])]).toEqual([
      '',
      'a',
      'a et b',
      'a, b et c',
    ]);
  });
});

describe('expliquer', () => {
  it("rédige le texte de l'infirmier pour Léa", () => {
    const e = explicationDe(lea, 'infirmier-infirmiere');
    expect(e.interets).toBe(
      'Tes intérêts dominants : Social, Artistique et Investigateur. Ce métier est S-I-C : on y aide, écoute, soigne ou accompagne des personnes. Vous partagez les types Social et Investigateur.',
    );
    expect(e.matieres).toBe(
      'Tu aimes les sciences et le français : des matières utiles pour ce métier.',
    );
    expect(e.cadre).toBe(
      "Il se pratique à l'intérieur, en équipe et au contact du public, comme tu le souhaites. Il répond à ce qui compte le plus pour toi : aider les autres.",
    );
    expect(e.acces).toBe(
      "Accès : Bac+3 (IFSI). Après la 3e : 2de GT. Cela correspond à la durée d'études que tu envisages.",
    );
    expect(e.aSavoir).toEqual([]);
  });

  it('signale honnêtement des études plus longues que prévu', () => {
    const e = explicationDe(lea, 'professeur-des-ecoles');
    expect(e.aSavoir).toContain(
      "Ce métier demande plus d'études que ce que tu envisages ; des métiers voisins sont accessibles plus vite.",
    );
  });

  it('valorise la voie pro pour un élève qui préfère la pratique', () => {
    const pratique: Reponses = { ...lea, etudes: { ...lea.etudes, apprentissage: 'pratique' } };
    expect(explicationDe(pratique, 'auxiliaire-de-puericulture').acces).toContain(
      'apprendre en pratiquant',
    );
  });

  it('prévient quand un domaine exclu reste dans le top 10', () => {
    const toutExclu: Reponses = {
      ...lea,
      etudes: { ...lea.etudes, exclus: catalogue.familles.map((f) => f.id) },
    };
    const e = explicationDe(toutExclu, 'auxiliaire-de-puericulture');
    expect(e.aSavoir.at(-1)).toBe(
      "Tu as indiqué que le domaine « Santé » ne t'intéresse pas : ce métier a reculé dans le classement.",
    );
  });

  it('explique un profil plat et les matières peu aimées', () => {
    const plat: Reponses = {
      ...lea,
      activites: activitesPour({ R: 10, I: 10, A: 10, S: 10, E: 10, C: 10 }),
      matieres: {
        maths: 1,
        sciences: 1,
        techno: 1,
        francais: 1,
        langues: 1,
        histoire_geo: 1,
        arts: 1,
        eps: 1,
      },
      cadre: {
        lieu: 'peu_importe',
        equipe: 'peu_importe',
        physique: 'oui',
        public: 'non',
        valeur: 'gagner',
      },
      etudes: { duree: 'ne_sait_pas', apprentissage: 'theorie', exclus: [] },
    };
    const [premier] = classer(plat, catalogue, carteActivites).recommandations;
    expect(premier.explication.interets).toContain('Tes goûts sont variés');
    expect(premier.explication.matieres).toBeNull();
    expect(
      premier.explication.aSavoir.some((t) => t.includes('des matières que tu aimes peu')),
    ).toBe(true);
  });

  it('signale un cadre et des intérêts éloignés', () => {
    const realiste: Reponses = {
      ...lea,
      activites: activitesPour({ R: 16, I: 4, A: 4, S: 4, E: 4, C: 4 }),
      cadre: {
        lieu: 'exterieur',
        equipe: 'seul',
        physique: 'oui',
        public: 'non',
        valeur: 'autonomie',
      },
    };
    const exclut: Reponses = {
      ...realiste,
      etudes: {
        ...realiste.etudes,
        exclus: ['btp', 'industrie', 'nature', 'transport', 'securite', 'hotellerie', 'numerique'],
      },
    };
    const textes = classer(exclut, catalogue, carteActivites).recommandations.flatMap(
      (r) => r.explication.aSavoir,
    );
    expect(textes.some((t) => t.includes('cadre de travail est assez différent'))).toBe(true);
    expect(textes.some((t) => t.includes("correspond moins à tes centres d'intérêt"))).toBe(true);
  });
});
