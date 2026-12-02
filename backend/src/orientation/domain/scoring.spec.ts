import { carteActivites, catalogue } from '../content/contenu.js';
import { criteresCadre } from './cadre.js';
import { activitesPour, lea } from './fixtures.js';
import {
  MAX_PAR_FAMILLE,
  TAILLE_TOP,
  calculerProfil,
  classer,
  jauge,
  noteEtudes,
  noteMatieres,
  noteRiasec,
  scoreMetier,
} from './scoring.js';
import type { Metier, Profil, Reponses } from './types.js';

const metier = (id: string): Metier => {
  const m = catalogue.metiers.find((x) => x.id === id);
  if (!m) throw new Error(`Métier inconnu : ${id}`);
  return m;
};

describe('calculerProfil', () => {
  it('additionne les 4 activités de chaque type et ramène le profil entre 0 et 1', () => {
    const profil = calculerProfil(lea, carteActivites);
    expect(profil.totaux).toEqual({ R: 6, I: 11, A: 13, S: 15, E: 9, C: 7 });
    expect(profil.normalise.S).toBe(1);
    expect(profil.normalise.R).toBe(0);
    expect(profil.normalise.A).toBeCloseTo(7 / 9);
    expect(profil.code).toEqual(['S', 'A', 'I']);
    expect(profil.plat).toBe(false);
  });

  it('détecte un profil plat (écart ≤ 2) et évite la division par zéro', () => {
    const toutPareil = {
      ...lea,
      activites: activitesPour({ R: 12, I: 12, A: 12, S: 12, E: 12, C: 12 }),
    };
    const profil = calculerProfil(toutPareil, carteActivites);
    expect(profil.plat).toBe(true);
    expect(Object.values(profil.normalise)).toEqual([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
  });

  it('refuse un questionnaire incomplet', () => {
    const { A1: _oublie, ...reste } = lea.activites;
    expect(() => calculerProfil({ ...lea, activites: reste }, carteActivites)).toThrow('A1');
  });
});

describe('notes partielles', () => {
  it("applique la formule (3·p1 + 2·p2 + p3) / 6 de l'exemple du document", () => {
    const profil = { normalise: { R: 0, I: 0.6, A: 0, S: 1, E: 0, C: 0.2 } } as Profil;
    expect(noteRiasec(profil, metier('infirmier-infirmiere'))).toBeCloseTo(0.7333, 4);
  });

  it('moyenne le goût pour les matières utiles au métier', () => {
    // Infirmier : sciences (3 → 0,67) et français (4 → 1)
    expect(noteMatieres(lea, metier('infirmier-infirmiere'))).toBeCloseTo(0.8333, 4);
  });

  it('retient la matière préférée quand le métier dit « selon la matière »', () => {
    expect(noteMatieres(lea, metier('professeur-de-college-ou-lycee'))).toBe(1);
  });

  it('note le cadre critère par critère', () => {
    expect(criteresCadre(lea, metier('infirmier-infirmiere'))).toEqual({
      lieu: 1,
      equipe: 1,
      physique: 0.5,
      public: 1,
      valeur: 1,
    });
    const dehors: Reponses = {
      ...lea,
      cadre: { ...lea.cadre, lieu: 'exterieur', physique: 'un_peu', public: 'un_peu' },
    };
    expect(criteresCadre(dehors, metier('educateur-specialise'))).toMatchObject({
      lieu: 0.5,
      physique: 1,
      public: 0.5,
    });
    const lesDeux: Reponses = {
      ...lea,
      cadre: { ...lea.cadre, lieu: 'les_deux', equipe: 'peu_importe' },
    };
    expect(criteresCadre(lesDeux, metier('infirmier-infirmiere'))).toMatchObject({
      lieu: 0.5,
      equipe: 1,
    });
  });

  it("compare la durée d'études : 1 dans la durée voulue, 0,5 un cran au-dessus, 0 deux crans", () => {
    const court: Reponses = { ...lea, etudes: { ...lea.etudes, duree: 'court' } };
    expect(noteEtudes(court, metier('macon'))).toBe(1);
    expect(noteEtudes(court, metier('infirmier-infirmiere'))).toBe(0.5);
    expect(noteEtudes(court, metier('medecin'))).toBe(0);
    const indecis: Reponses = { ...lea, etudes: { ...lea.etudes, duree: 'ne_sait_pas' } };
    expect(noteEtudes(indecis, metier('medecin'))).toBe(1);
  });
});

describe('scoreMetier', () => {
  it('retire 20 points quand la famille du métier est exclue', () => {
    const profil = calculerProfil(lea, carteActivites);
    const exclut: Reponses = { ...lea, etudes: { ...lea.etudes, exclus: ['sante'] } };
    const avant = scoreMetier(profil, lea, metier('infirmier-infirmiere'));
    expect(scoreMetier(profil, exclut, metier('infirmier-infirmiere'))).toBeCloseTo(avant - 20);
  });

  it('donne plus de poids aux matières pour un profil plat', () => {
    const plat = { ...lea, activites: activitesPour({ R: 10, I: 10, A: 11, S: 11, E: 10, C: 10 }) };
    const profil = calculerProfil(plat, carteActivites);
    expect(profil.plat).toBe(true);
    const peintre = scoreMetier(profil, plat, metier('peintre-en-batiment'));
    const sansPoidsPlat = 100 * (0.55 * noteRiasec(profil, metier('peintre-en-batiment')));
    expect(peintre).toBeGreaterThan(sansPoidsPlat);
  });

  it('classe les jauges', () => {
    expect([jauge(80), jauge(75), jauge(60), jauge(59.9)]).toEqual([
      'tres_proche',
      'tres_proche',
      'proche',
      'a_explorer',
    ]);
  });
});

describe('classer', () => {
  const resultat = classer(lea, catalogue, carteActivites);

  it('donne le top 10 de Léa publié dans le document de contenu', () => {
    expect(resultat.recommandations.map((r) => [r.metier.intitule, r.score])).toEqual([
      ['Auxiliaire de puériculture', 83],
      ['Professeur(e) de collège ou lycée', 82],
      ['Esthéticien(ne)', 80],
      ['Éducateur(trice) spécialisé(e)', 79],
      ['Professeur(e) des écoles', 79],
      ['Infirmier / infirmière', 79],
      ['Coiffeur(se)', 77],
      ['Comédien(ne)', 77],
      ['Musicien(ne) / chanteur(se)', 77],
      ['Diététicien(ne)', 73],
    ]);
  });

  it(`garde ${TAILLE_TOP} métiers dont ${MAX_PAR_FAMILLE} au maximum par famille`, () => {
    expect(resultat.recommandations).toHaveLength(TAILLE_TOP);
    const compte = new Map<string, number>();
    for (const r of resultat.recommandations)
      compte.set(r.metier.famille, (compte.get(r.metier.famille) ?? 0) + 1);
    expect(Math.max(...compte.values())).toBeLessThanOrEqual(MAX_PAR_FAMILLE);
    expect(resultat.recommandations.map((r) => r.metier.id)).not.toContain('psychologue');
  });

  it('numérote les rangs de 1 à 10', () => {
    expect(resultat.recommandations.map((r) => r.rang)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('est déterministe : mêmes réponses, même classement', () => {
    expect(classer(lea, catalogue, carteActivites)).toEqual(resultat);
  });

  it('fait descendre une famille exclue', () => {
    const sansSante: Reponses = { ...lea, etudes: { ...lea.etudes, exclus: ['sante'] } };
    const ids = classer(sansSante, catalogue, carteActivites).recommandations.map(
      (r) => r.metier.famille,
    );
    expect(ids).not.toContain('sante');
  });
});
