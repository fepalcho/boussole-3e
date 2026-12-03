/** Briques partagées par les étapes de plusieurs stories. */
interface Option {
  valeur: string | number;
  libelle: string;
}
export interface Questionnaire {
  echelle: Option[];
  activites: { id: string; texte: string }[];
  matieres: { id: string; matiere: string; libelle: string }[];
  cadre: { id: string; champ: string; texte: string; options: Option[] }[];
  etudes: { id: string; champ: string; texte: string; options: Option[] | 'familles' }[];
}
export type Reponses = {
  activites: Record<string, number>;
  matieres: Record<string, number>;
  cadre: Record<string, string>;
  etudes: Record<string, string | string[]>;
};

export const choisir = (question: string, reponse: string) =>
  cy.findByRole('group', { name: question }).within(() => {
    cy.findByRole('radio', { name: reponse }).check();
  });

/** Les cartes métiers : enfants directs de la liste (pas les puces « À savoir »). */
export const cartes = () => cy.findByRole('list', { name: 'Métiers proposés' }).children('li');

export const etapeSuivante = () => cy.findByRole('button', { name: 'Étape suivante' }).click();

/**
 * Remplit les 4 étapes du questionnaire avec les réponses de Léa, depuis la page du questionnaire.
 * `avantEnvoi` complète la dernière étape (ex. tranche d'âge d'un élève connecté) avant l'envoi.
 */
export function repondreCommeLea(avantEnvoi?: () => void): void {
  cy.request<Questionnaire>('/api/orientation/questionnaire').then(({ body: q }) => {
    cy.fixture<Reponses>('lea.json').then((lea) => {
      const libelleEchelle = (note: number) => q.echelle.find((e) => e.valeur === note)!.libelle;

      for (const a of q.activites) choisir(a.texte, libelleEchelle(lea.activites[a.id]));
      etapeSuivante();

      for (const m of q.matieres) choisir(m.libelle, libelleEchelle(lea.matieres[m.matiere]));
      etapeSuivante();

      for (const c of q.cadre) {
        choisir(c.texte, c.options.find((o) => o.valeur === lea.cadre[c.champ])!.libelle);
      }
      etapeSuivante();

      for (const e of q.etudes) {
        if (e.options === 'familles') continue; // D3 est facultative : Léa n'exclut rien
        choisir(e.texte, e.options.find((o) => o.valeur === lea.etudes[e.champ])!.libelle);
      }
      avantEnvoi?.();
      cy.findByRole('button', { name: 'Voir mes métiers' }).click();
    });
  });
}

export interface Eleve {
  sub: string;
  email: string;
  nom: string;
}

export const ELEVES: Record<string, Eleve> = {
  Léa: { sub: 'eleve-lea', email: 'lea@exemple.test', nom: 'Léa' },
  Tom: { sub: 'eleve-tom', email: 'tom@exemple.test', nom: 'Tom' },
};

/** Connexion Google via l'émulateur Firebase Auth (la vraie fenêtre Google n'existe pas en test). */
export const connecter = (eleve: Eleve) => {
  cy.visit('/');
  cy.window().its('__boussoleTest').invoke('connexion', eleve.sub, eleve.email, eleve.nom);
  cy.findByRole('button', { name: 'Se déconnecter' }).should('be.visible');
};

/** Tranche d'âge demandée à l'élève connecté avant la sauvegarde (accord parental sous 15 ans). */
export const QUESTION_AGE = 'As-tu 15 ans ou plus ?';
export const indiquerAge = (age: '15 ans ou plus' | 'Moins de 15 ans', emailParent?: string) => {
  choisir(QUESTION_AGE, age);
  if (emailParent) cy.findByRole('textbox', { name: 'E-mail de ton parent' }).type(emailParent);
};

/** Commence le questionnaire depuis l'accueil et le termine comme Léa. */
export const terminerQuestionnaire = (avantEnvoi?: () => void) => {
  cy.findByRole('link', { name: 'Commencer le questionnaire' }).click();
  repondreCommeLea(avantEnvoi);
  cartes().should('have.length', 10);
};

/** Vérifie la liste des 10 pistes de Léa depuis l'en-tête « Mes derniers résultats ». */
export const retrouverMesPistes = () => {
  cy.findByRole('link', { name: 'Mes derniers résultats' }).click();
  cartes().should('have.length', 10);
  cartes()
    .first()
    .findByRole('heading', { level: 2 })
    .should('have.text', 'Auxiliaire de puériculture');
};

/** Recharge l'appli comme un élève qui revient plus tard (la session Google est restaurée). */
export const revenirPlusTard = () => {
  cy.visit('/');
  cy.findByRole('button', { name: 'Se déconnecter' }).should('be.visible');
};
