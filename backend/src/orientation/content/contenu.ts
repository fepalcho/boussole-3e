import metiersJson from './metiers.json' with { type: 'json' };
import questionsJson from './questions.json' with { type: 'json' };
import type { CarteActivites } from '../domain/scoring.js';
import type { Catalogue, TypeRiasec } from '../domain/types.js';

/** Catalogue validé dans le document de contenu (100 métiers, 12 familles). */
export const catalogue = metiersJson as unknown as Catalogue;

export const questions = questionsJson;

/** Activité du bloc A → type RIASEC mesuré. */
export const carteActivites: CarteActivites = Object.fromEntries(
  questionsJson.activites.map((a) => [a.id, a.type as TypeRiasec]),
);
