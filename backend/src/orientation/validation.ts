import { catalogue, questions } from './content/contenu.js';
import type { Reponses } from './domain/types.js';

export class ReponsesInvalides extends Error {
  constructor(readonly problemes: string[]) {
    super(`Réponses invalides : ${problemes.join(' ; ')}`);
  }
}

const estObjet = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

const NOTES = [1, 2, 3, 4];

/**
 * Vérifie qu'un corps de requête contient une réponse valide à chacune des 40 questions.
 * Ne fait confiance à rien de ce qui vient du navigateur.
 */
export function validerReponses(corps: unknown): Reponses {
  const problemes: string[] = [];
  if (!estObjet(corps)) throw new ReponsesInvalides(['le corps doit être un objet']);
  const { activites, matieres, cadre, etudes } = corps;

  const notes = (bloc: unknown, nom: string, ids: string[]) => {
    if (!estObjet(bloc)) return problemes.push(`${nom} manquant`);
    for (const id of ids) {
      if (!NOTES.includes(bloc[id] as number))
        problemes.push(`${nom}.${id} doit valoir 1, 2, 3 ou 4`);
    }
  };
  notes(
    activites,
    'activites',
    questions.activites.map((a) => a.id),
  );
  notes(
    matieres,
    'matieres',
    questions.matieres.map((m) => m.matiere),
  );

  const choix = (bloc: unknown, nom: string, liste: { champ: string; options: unknown }[]) => {
    if (!estObjet(bloc)) return problemes.push(`${nom} manquant`);
    for (const q of liste) {
      if (!Array.isArray(q.options)) continue;
      const permis = (q.options as { valeur: string }[]).map((o) => o.valeur);
      if (!permis.includes(bloc[q.champ] as string)) {
        problemes.push(`${nom}.${q.champ} doit valoir ${permis.join(', ')}`);
      }
    }
  };
  choix(cadre, 'cadre', questions.cadre);
  choix(etudes, 'etudes', questions.etudes);

  if (estObjet(etudes)) {
    const familles = catalogue.familles.map((f) => f.id);
    const exclus = etudes.exclus ?? [];
    if (!Array.isArray(exclus) || exclus.some((f) => !familles.includes(f as string))) {
      problemes.push(`etudes.exclus doit être une liste parmi ${familles.join(', ')}`);
    }
  }

  if (problemes.length) throw new ReponsesInvalides(problemes);
  const r = corps as unknown as Reponses;
  return { ...r, etudes: { ...r.etudes, exclus: r.etudes.exclus ?? [] } };
}
