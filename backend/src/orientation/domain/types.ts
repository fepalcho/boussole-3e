export const TYPES_RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'] as const;
export type TypeRiasec = (typeof TYPES_RIASEC)[number];

export const MATIERES = [
  'maths',
  'sciences',
  'techno',
  'francais',
  'langues',
  'histoire_geo',
  'arts',
  'eps',
] as const;
export type Matiere = (typeof MATIERES)[number];
/** « Selon la matière » (professeur) : on retient la matière préférée de l'élève. */
export type MatiereMetier = Matiere | 'au_choix';

export type Valeur = 'aider' | 'creer' | 'apprendre' | 'gagner' | 'securite' | 'autonomie';
export type NiveauEtudes = 'court' | 'moyen' | 'long';
export type Note = 1 | 2 | 3 | 4;

export interface Famille {
  id: string;
  numero: number;
  libelle: string;
}

export interface Metier {
  id: string;
  intitule: string;
  famille: string;
  code: [TypeRiasec, TypeRiasec, TypeRiasec];
  quotidien: string;
  matieres: MatiereMetier[];
  cadre: {
    lieu: 'interieur' | 'exterieur' | 'mixte';
    equipe: 'equipe' | 'seul';
    physique: 'faible' | 'modere' | 'fort';
    public: 'faible' | 'un_peu' | 'fort';
  };
  valeurs: Valeur[];
  acces: { niveau: NiveauEtudes; formation: string; voie3e: string };
}

export interface Catalogue {
  familles: Famille[];
  metiers: Metier[];
}

export interface Reponses {
  /** A1 à A24 → note de 1 à 4 */
  activites: Record<string, Note>;
  matieres: Record<Matiere, Note>;
  cadre: {
    lieu: 'interieur' | 'exterieur' | 'les_deux' | 'peu_importe';
    equipe: 'seul' | 'equipe' | 'peu_importe';
    physique: 'oui' | 'un_peu' | 'non';
    public: 'oui' | 'un_peu' | 'non';
    valeur: Valeur;
  };
  etudes: {
    duree: NiveauEtudes | 'ne_sait_pas';
    apprentissage: 'pratique' | 'theorie' | 'les_deux';
    /** identifiants de familles que l'élève ne veut pas */
    exclus: string[];
  };
}

export interface Profil {
  /** totaux bruts du bloc A, de 4 à 16 */
  totaux: Record<TypeRiasec, number>;
  /** profil ramené entre 0 et 1, relatif à l'élève */
  normalise: Record<TypeRiasec, number>;
  /** trois types les plus forts, dans l'ordre */
  code: [TypeRiasec, TypeRiasec, TypeRiasec];
  /** écart de 2 points ou moins entre le type le plus fort et le plus faible */
  plat: boolean;
}

export interface NotesPartielles {
  riasec: number;
  matieres: number;
  cadre: number;
  etudes: number;
}

export type Jauge = 'tres_proche' | 'proche' | 'a_explorer';

export interface Explication {
  interets: string;
  matieres: string | null;
  cadre: string | null;
  acces: string;
  aSavoir: string[];
}

export interface Recommandation {
  rang: number;
  metier: Metier;
  score: number;
  jauge: Jauge;
  notes: NotesPartielles;
  explication: Explication;
}

export interface Resultat {
  profil: Profil;
  recommandations: Recommandation[];
}
