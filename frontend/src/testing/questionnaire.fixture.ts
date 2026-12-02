import type { Questionnaire, Resultat } from '../app/orientation/orientation.types';

export const echelle = [
  { valeur: 1, libelle: 'Pas du tout' },
  { valeur: 2, libelle: 'Un peu' },
  { valeur: 3, libelle: 'Beaucoup' },
  { valeur: 4, libelle: 'Énormément' },
];

/** Questionnaire réduit : 2 activités, 1 matière, 1 question de cadre, 2 d'études. */
export const questionnaire: Questionnaire = {
  echelle,
  activites: [
    { id: 'A1', texte: 'Réparer un vélo' },
    { id: 'A5', texte: 'Faire une expérience' },
  ],
  matieres: [{ id: 'B1', matiere: 'maths', libelle: 'Mathématiques' }],
  cadre: [
    {
      id: 'C1',
      champ: 'lieu',
      texte: 'Où aimerais-tu travailler ?',
      options: [
        { valeur: 'interieur', libelle: 'Plutôt à l’intérieur' },
        { valeur: 'exterieur', libelle: 'Plutôt dehors' },
      ],
    },
  ],
  etudes: [
    {
      id: 'D1',
      champ: 'duree',
      texte: 'Combien de temps d’études ?',
      options: [{ valeur: 'court', libelle: 'Court' }],
    },
    {
      id: 'D3',
      champ: 'exclus',
      texte: 'Des domaines qui ne t’intéressent pas ?',
      multiple: true,
      options: 'familles',
    },
  ],
  familles: [
    { id: 'sante', numero: 1, libelle: 'Santé' },
    { id: 'btp', numero: 3, libelle: 'Bâtiment et travaux publics' },
  ],
};

export const resultat: Resultat = {
  profil: { code: ['S', 'A', 'I'], plat: false },
  recommandations: [
    {
      rang: 1,
      score: 83,
      jauge: 'tres_proche',
      metier: {
        id: 'auxiliaire-de-puericulture',
        intitule: 'Auxiliaire de puériculture',
        famille: 'sante',
        code: ['S', 'A', 'C'],
        quotidien: 'Prend soin des bébés et des jeunes enfants',
        acces: { niveau: 'court', formation: 'DEAP (1 an)', voie3e: '2de pro' },
      },
      explication: {
        interets: 'Tes intérêts dominants : Social, Artistique et Investigateur.',
        matieres: 'Tu aimes les arts : une matière utile pour ce métier.',
        cadre: null,
        acces: 'Accès : DEAP (1 an). Après la 3e : 2de pro.',
        aSavoir: ['Son cadre de travail est assez différent de ce que tu préfères.'],
      },
    },
  ],
};
