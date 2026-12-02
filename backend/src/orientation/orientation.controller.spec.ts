import { BadRequestException } from '@nestjs/common';
import { lea } from './domain/fixtures.js';
import { OrientationController, ordreAffichage } from './orientation.controller.js';
import { validerReponses } from './validation.js';

describe('ordreAffichage', () => {
  it('alterne les types : A1, A5, A9, A13, A17, A21, A2…', () => {
    const ids = Array.from({ length: 24 }, (_, i) => `A${i + 1}`);
    expect(ordreAffichage(ids).slice(0, 7)).toEqual(['A1', 'A5', 'A9', 'A13', 'A17', 'A21', 'A2']);
    expect(new Set(ordreAffichage(ids)).size).toBe(24);
  });
});

describe('OrientationController', () => {
  const controleur = new OrientationController();

  it('sert les 40 questions et les 12 familles', () => {
    const q = controleur.questionnaire();
    expect(q.activites).toHaveLength(24);
    expect(q.activites[0]).toEqual({ id: 'A1', texte: expect.any(String) });
    expect(q.activites[1].id).toBe('A5');
    expect(q.matieres.length + q.cadre.length + q.etudes.length).toBe(16);
    expect(q.familles).toHaveLength(12);
  });

  it('classe les métiers de Léa', () => {
    const r = controleur.classement(lea);
    expect(r.recommandations[0].metier.intitule).toBe('Auxiliaire de puériculture');
  });

  it('répond 400 avec la liste des problèmes', () => {
    expect(() => controleur.classement({})).toThrow(BadRequestException);
  });
});

describe('validerReponses', () => {
  const erreurs = (corps: unknown) => {
    try {
      validerReponses(corps);
      return [];
    } catch (e) {
      return (e as { problemes: string[] }).problemes;
    }
  };

  it('accepte les réponses complètes de Léa et met exclus à [] par défaut', () => {
    const { exclus: _e, ...etudes } = lea.etudes;
    expect(validerReponses({ ...lea, etudes }).etudes.exclus).toEqual([]);
  });

  it("refuse ce qui n'est pas un objet", () => {
    expect(erreurs(null)).toEqual(['le corps doit être un objet']);
    expect(erreurs([])).toEqual(['le corps doit être un objet']);
  });

  it('signale chaque bloc manquant', () => {
    expect(erreurs({})).toEqual([
      'activites manquant',
      'matieres manquant',
      'cadre manquant',
      'etudes manquant',
    ]);
  });

  it('refuse une note hors échelle', () => {
    expect(erreurs({ ...lea, activites: { ...lea.activites, A3: 5 } })).toEqual([
      'activites.A3 doit valoir 1, 2, 3 ou 4',
    ]);
  });

  it('refuse un choix inconnu', () => {
    expect(erreurs({ ...lea, cadre: { ...lea.cadre, lieu: 'lune' } })).toEqual([
      'cadre.lieu doit valoir interieur, exterieur, les_deux, peu_importe',
    ]);
  });

  it('refuse une famille exclue inconnue', () => {
    expect(erreurs({ ...lea, etudes: { ...lea.etudes, exclus: ['espace'] } })[0]).toMatch(
      /^etudes.exclus doit être une liste parmi sante/,
    );
  });
});
