import { criteresCadre } from './cadre.js';
import type {
  Catalogue,
  Explication,
  Matiere,
  Metier,
  NotesPartielles,
  Profil,
  Reponses,
  TypeRiasec,
  Valeur,
} from './types.js';

export const NOM_TYPE: Record<TypeRiasec, string> = {
  R: 'Réaliste',
  I: 'Investigateur',
  A: 'Artistique',
  S: 'Social',
  E: 'Entreprenant',
  C: 'Conventionnel',
};

export const PHRASE_TYPE: Record<TypeRiasec, string> = {
  R: 'on y travaille concrètement, avec ses mains, des outils ou des machines',
  I: 'on y cherche à comprendre, analyser et résoudre des problèmes',
  A: 'on y imagine, on crée et on exprime des idées',
  S: 'on y aide, écoute, soigne ou accompagne des personnes',
  E: 'on y convainc, organise et prend des décisions',
  C: 'on y organise, vérifie et suit des méthodes précises',
};

export const NOM_MATIERE: Record<Matiere, string> = {
  maths: 'les maths',
  sciences: 'les sciences',
  techno: 'la technologie',
  francais: 'le français',
  langues: 'les langues',
  histoire_geo: "l'histoire-géo",
  arts: 'les arts',
  eps: 'le sport',
};

export const NOM_VALEUR: Record<Valeur, string> = {
  aider: 'aider les autres',
  creer: 'créer',
  apprendre: 'apprendre et découvrir',
  gagner: 'bien gagner ta vie',
  securite: 'avoir un emploi sûr',
  autonomie: 'être libre et autonome',
};

/** « a, b et c » */
export function liste(mots: string[]): string {
  if (mots.length <= 1) return mots.join('');
  return `${mots.slice(0, -1).join(', ')} et ${mots.at(-1)}`;
}

const SEUIL_VIGILANCE = 0.5;

function matieresDuMetier(reponses: Reponses, metier: Metier): Matiere[] {
  return metier.matieres.flatMap((m): Matiere[] => {
    if (m !== 'au_choix') return [m];
    const entrees = Object.entries(reponses.matieres) as [Matiere, number][];
    const max = Math.max(...entrees.map(([, n]) => n));
    return [entrees.find(([, n]) => n === max)![0]];
  });
}

export function expliquer(
  profil: Profil,
  reponses: Reponses,
  metier: Metier,
  notes: NotesPartielles,
  catalogue: Catalogue,
): Explication {
  const aSavoir: string[] = [];
  const [t1, t2, t3] = profil.code;
  const communs = metier.code.filter((t) => profil.code.includes(t));

  let interets = `Tes intérêts dominants : ${liste([t1, t2, t3].map((t) => NOM_TYPE[t]))}. Ce métier est ${metier.code.join('-')} : ${PHRASE_TYPE[metier.code[0]]}.`;
  if (communs.length > 0) {
    interets += ` Vous partagez ${communs.length === 1 ? 'le type' : 'les types'} ${liste(communs.map((t) => NOM_TYPE[t]))}.`;
  }
  if (profil.plat) {
    interets +=
      ' Tes goûts sont variés : tes matières et le cadre de travail ont compté davantage.';
  }
  if (notes.riasec < SEUIL_VIGILANCE) {
    aSavoir.push("Ce métier correspond moins à tes centres d'intérêt qu'à tes autres réponses.");
  }

  const utiles = matieresDuMetier(reponses, metier);
  const aimees = utiles.filter((m) => reponses.matieres[m] >= 3);
  const matieres = aimees.length
    ? `Tu aimes ${liste(aimees.map((m) => NOM_MATIERE[m]))} : ${aimees.length === 1 ? 'une matière utile' : 'des matières utiles'} pour ce métier.`
    : null;
  if (notes.matieres < SEUIL_VIGILANCE) {
    aSavoir.push(
      `Il s'appuie sur ${liste(utiles.map((m) => NOM_MATIERE[m]))}, des matières que tu aimes peu pour l'instant.`,
    );
  }

  const c = criteresCadre(reponses, metier);
  const morceaux: string[] = [];
  if (c.lieu === 1 && reponses.cadre.lieu !== 'peu_importe') {
    morceaux.push(
      {
        interieur: "à l'intérieur",
        exterieur: 'dehors',
        mixte: "entre l'intérieur et l'extérieur",
      }[metier.cadre.lieu],
    );
  }
  if (c.equipe === 1 && reponses.cadre.equipe !== 'peu_importe') {
    morceaux.push(metier.cadre.equipe === 'equipe' ? 'en équipe' : 'plutôt seul');
  }
  if (c.public === 1 && metier.cadre.public === 'fort') morceaux.push('au contact du public');
  let cadre: string | null = morceaux.length
    ? `Il se pratique ${liste(morceaux)}, comme tu le souhaites.`
    : null;
  if (c.valeur === 1) {
    const phrase = `Il répond à ce qui compte le plus pour toi : ${NOM_VALEUR[reponses.cadre.valeur]}.`;
    cadre = cadre ? `${cadre} ${phrase}` : phrase;
  }
  if (notes.cadre < SEUIL_VIGILANCE) {
    aSavoir.push('Son cadre de travail est assez différent de ce que tu préfères.');
  }

  let acces = `Accès : ${metier.acces.formation}. Après la 3e : ${metier.acces.voie3e}.`;
  if (reponses.etudes.duree !== 'ne_sait_pas' && notes.etudes === 1) {
    acces += " Cela correspond à la durée d'études que tu envisages.";
  }
  if (reponses.etudes.apprentissage === 'pratique' && /pro|CAP/.test(metier.acces.voie3e)) {
    acces += " La voie professionnelle permet d'apprendre en pratiquant, comme tu le préfères.";
  }
  if (notes.etudes < 1) {
    aSavoir.push(
      "Ce métier demande plus d'études que ce que tu envisages ; des métiers voisins sont accessibles plus vite.",
    );
  }

  if (reponses.etudes.exclus.includes(metier.famille)) {
    const famille =
      catalogue.familles.find((f) => f.id === metier.famille)?.libelle ?? metier.famille;
    aSavoir.push(
      `Tu as indiqué que le domaine « ${famille} » ne t'intéresse pas : ce métier a reculé dans le classement.`,
    );
  }

  return { interets, matieres, cadre, acces, aSavoir };
}
