import type { Note, Reponses, TypeRiasec } from './types.js';

/** Construit les 24 réponses du bloc A à partir d'un total voulu par type (4 à 16). */
export function activitesPour(totaux: Record<TypeRiasec, number>): Record<string, Note> {
  const ordre: TypeRiasec[] = ['R', 'I', 'A', 'S', 'E', 'C'];
  const activites: Record<string, Note> = {};
  ordre.forEach((type, i) => {
    let reste = totaux[type];
    for (let k = 0; k < 4; k++) {
      const note = Math.min(4, Math.max(1, reste - (3 - k))) as Note;
      activites[`A${i * 4 + k + 1}`] = note;
      reste -= note;
    }
  });
  return activites;
}

/** Léa, l'exemple du document de contenu : profil S-A-I. */
export const lea: Reponses = {
  activites: activitesPour({ R: 6, I: 11, A: 13, S: 15, E: 9, C: 7 }),
  matieres: {
    maths: 2,
    sciences: 3,
    techno: 1,
    francais: 4,
    langues: 3,
    histoire_geo: 3,
    arts: 4,
    eps: 2,
  },
  cadre: { lieu: 'interieur', equipe: 'equipe', physique: 'non', public: 'oui', valeur: 'aider' },
  etudes: { duree: 'moyen', apprentissage: 'les_deux', exclus: [] },
};
