export interface Option<V = string> {
  valeur: V;
  libelle: string;
}

export interface QuestionChoix {
  id: string;
  champ: string;
  texte: string;
  options: Option[] | 'familles';
  multiple?: boolean;
}

export interface Questionnaire {
  echelle: Option<number>[];
  activites: { id: string; texte: string }[];
  matieres: { id: string; matiere: string; libelle: string }[];
  cadre: QuestionChoix[];
  etudes: QuestionChoix[];
  familles: { id: string; numero: number; libelle: string }[];
}

export interface Reponses {
  activites: Record<string, number>;
  matieres: Record<string, number>;
  cadre: Record<string, string>;
  etudes: { duree?: string; apprentissage?: string; exclus: string[] };
}

export type Jauge = 'tres_proche' | 'proche' | 'a_explorer';

export interface Recommandation {
  rang: number;
  score: number;
  jauge: Jauge;
  metier: {
    id: string;
    intitule: string;
    famille: string;
    code: string[];
    quotidien: string;
    acces: { niveau: string; formation: string; voie3e: string };
  };
  explication: {
    interets: string;
    matieres: string | null;
    cadre: string | null;
    acces: string;
    aSavoir: string[];
  };
}

export interface Resultat {
  profil: { code: string[]; plat: boolean };
  recommandations: Recommandation[];
}

/** Tranche d'âge déclarée par l'élève connecté avant la sauvegarde (accord parental sous 15 ans). */
export type TrancheAge = '15_ou_plus' | 'moins_de_15';

/** Réponse de la sauvegarde : enregistré tout de suite, ou en attente de l'accord d'un parent. */
export type ResultatSauvegarde = Resultat & { statut: 'enregistre' | 'en_attente' };

/** Dernier résultat de l'élève connecté, ou seulement le signal d'une demande d'accord en cours. */
export type DernierResultat = (Resultat & { statut: 'enregistre' }) | { statut: 'en_attente' };
