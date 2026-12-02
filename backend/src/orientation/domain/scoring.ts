import { criteresCadre } from './cadre.js';
import { expliquer } from './explication.js';
import {
  type Catalogue,
  type Jauge,
  type Metier,
  type NiveauEtudes,
  type NotesPartielles,
  type Profil,
  type Recommandation,
  type Reponses,
  type Resultat,
  type TypeRiasec,
  TYPES_RIASEC,
} from './types.js';

/** Pondérations validées dans le document de contenu (section « Algorithme de classement »). */
export const POIDS = { riasec: 0.55, matieres: 0.2, cadre: 0.15, etudes: 0.1 } as const;
/** Profil plat : les intérêts départagent mal, on donne plus de poids aux matières et au cadre. */
export const POIDS_PROFIL_PLAT = { riasec: 0.3, matieres: 0.35, cadre: 0.25, etudes: 0.1 } as const;
export const MALUS_FAMILLE_EXCLUE = 20;
export const MAX_PAR_FAMILLE = 3;
export const TAILLE_TOP = 10;
export const ECART_PROFIL_PLAT = 2;

/** Correspondance activité → type, issue de questions.json (A1-A4 = R, A5-A8 = I…). */
export type CarteActivites = Record<string, TypeRiasec>;

export function calculerProfil(reponses: Reponses, carte: CarteActivites): Profil {
  const totaux = Object.fromEntries(TYPES_RIASEC.map((t) => [t, 0])) as Record<TypeRiasec, number>;
  for (const [id, type] of Object.entries(carte)) {
    const note = reponses.activites[id];
    if (note === undefined) throw new Error(`Réponse manquante : ${id}`);
    totaux[type] += note;
  }
  const valeurs = Object.values(totaux);
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const normalise = Object.fromEntries(
    TYPES_RIASEC.map((t) => [t, max === min ? 0.5 : (totaux[t] - min) / (max - min)]),
  ) as Record<TypeRiasec, number>;
  // Tri stable : à égalité, l'ordre de l'hexagone R-I-A-S-E-C départage.
  const tries = [...TYPES_RIASEC].sort((a, b) => totaux[b] - totaux[a]);
  return {
    totaux,
    normalise,
    code: [tries[0], tries[1], tries[2]],
    plat: max - min <= ECART_PROFIL_PLAT,
  };
}

export function noteRiasec(profil: Profil, metier: Metier): number {
  const [l1, l2, l3] = metier.code;
  const p = profil.normalise;
  return (3 * p[l1] + 2 * p[l2] + p[l3]) / 6;
}

const versUnite = (note: number) => (note - 1) / 3;

export function noteMatieres(reponses: Reponses, metier: Metier): number {
  const gouts = metier.matieres.map((m) =>
    m === 'au_choix'
      ? Math.max(...Object.values(reponses.matieres).map(versUnite))
      : versUnite(reponses.matieres[m]),
  );
  return gouts.reduce((a, b) => a + b, 0) / gouts.length;
}

export function noteCadre(reponses: Reponses, metier: Metier): number {
  const c = Object.values(criteresCadre(reponses, metier));
  return c.reduce((a, b) => a + b, 0) / c.length;
}

const RANG_NIVEAU: Record<NiveauEtudes, number> = { court: 0, moyen: 1, long: 2 };

export function noteEtudes(reponses: Reponses, metier: Metier): number {
  const voulu = reponses.etudes.duree;
  if (voulu === 'ne_sait_pas') return 1;
  const ecart = RANG_NIVEAU[metier.acces.niveau] - RANG_NIVEAU[voulu];
  return ecart <= 0 ? 1 : ecart === 1 ? 0.5 : 0;
}

export function notesPartielles(
  profil: Profil,
  reponses: Reponses,
  metier: Metier,
): NotesPartielles {
  return {
    riasec: noteRiasec(profil, metier),
    matieres: noteMatieres(reponses, metier),
    cadre: noteCadre(reponses, metier),
    etudes: noteEtudes(reponses, metier),
  };
}

export function scoreMetier(profil: Profil, reponses: Reponses, metier: Metier): number {
  const n = notesPartielles(profil, reponses, metier);
  const w = profil.plat ? POIDS_PROFIL_PLAT : POIDS;
  const brut =
    100 * (w.riasec * n.riasec + w.matieres * n.matieres + w.cadre * n.cadre + w.etudes * n.etudes);
  const malus = reponses.etudes.exclus.includes(metier.famille) ? MALUS_FAMILLE_EXCLUE : 0;
  return brut - malus;
}

export function jauge(score: number): Jauge {
  if (score >= 75) return 'tres_proche';
  if (score >= 60) return 'proche';
  return 'a_explorer';
}

const arrondi = (x: number) => Math.round(x * 1e9) / 1e9;

export function classer(reponses: Reponses, catalogue: Catalogue, carte: CarteActivites): Resultat {
  const profil = calculerProfil(reponses, carte);
  const notes = catalogue.metiers.map((metier) => ({
    metier,
    notes: notesPartielles(profil, reponses, metier),
    score: arrondi(scoreMetier(profil, reponses, metier)),
  }));
  notes.sort(
    (a, b) =>
      b.score - a.score ||
      b.notes.riasec - a.notes.riasec ||
      a.metier.intitule.localeCompare(b.metier.intitule, 'fr'),
  );

  const parFamille = new Map<string, number>();
  const retenus: typeof notes = [];
  for (const n of notes) {
    const deja = parFamille.get(n.metier.famille) ?? 0;
    if (deja >= MAX_PAR_FAMILLE) continue;
    parFamille.set(n.metier.famille, deja + 1);
    retenus.push(n);
    if (retenus.length === TAILLE_TOP) break;
  }

  const recommandations: Recommandation[] = retenus.map((n, i) => ({
    rang: i + 1,
    metier: n.metier,
    score: Math.round(n.score),
    jauge: jauge(n.score),
    notes: n.notes,
    explication: expliquer(profil, reponses, n.metier, n.notes, catalogue),
  }));
  return { profil, recommandations };
}
