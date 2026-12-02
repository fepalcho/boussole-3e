import { MATIERES, TYPES_RIASEC } from '../domain/types.js';
import { carteActivites, catalogue, questions } from './contenu.js';

describe('questionnaire', () => {
  it('compte 40 questions : 24 activités, 8 matières, 5 de cadre, 3 d’études', () => {
    expect(questions.activites).toHaveLength(24);
    expect(questions.matieres).toHaveLength(8);
    expect(questions.cadre).toHaveLength(5);
    expect(questions.etudes).toHaveLength(3);
  });

  it('mesure chaque type RIASEC avec exactement 4 activités', () => {
    for (const type of TYPES_RIASEC) {
      expect(Object.values(carteActivites).filter((t) => t === type)).toHaveLength(4);
    }
  });

  it('couvre les 8 matières du bloc B', () => {
    expect(questions.matieres.map((m) => m.matiere).sort()).toEqual([...MATIERES].sort());
  });
});

describe('catalogue', () => {
  const { metiers, familles } = catalogue;
  const premieres = (t: string) => metiers.filter((m) => m.code[0] === t).length;

  it('contient 100 métiers aux identifiants uniques, répartis en 12 familles', () => {
    expect(metiers).toHaveLength(100);
    expect(new Set(metiers.map((m) => m.id)).size).toBe(100);
    expect(familles).toHaveLength(12);
    const ids = new Set(familles.map((f) => f.id));
    for (const m of metiers) expect(ids.has(m.famille), m.id).toBe(true);
  });

  it('donne à chaque métier un code de 3 types RIASEC distincts', () => {
    for (const m of metiers) {
      expect(new Set(m.code).size, m.id).toBe(3);
      for (const t of m.code) expect(TYPES_RIASEC, m.id).toContain(t);
    }
  });

  it('reste équilibré : au moins 10 métiers par type en première lettre', () => {
    for (const t of TYPES_RIASEC) expect(premieres(t), t).toBeGreaterThanOrEqual(10);
  });

  it('garde au moins 30 métiers accessibles par une voie courte', () => {
    expect(metiers.filter((m) => m.acces.niveau === 'court').length).toBeGreaterThanOrEqual(30);
  });

  it('renseigne matières, valeurs et voie après la 3e', () => {
    for (const m of metiers) {
      expect(m.matieres.length, m.id).toBeGreaterThan(0);
      expect(m.valeurs.length, m.id).toBeGreaterThan(0);
      expect(m.acces.voie3e, m.id).not.toBe('');
    }
  });
});
