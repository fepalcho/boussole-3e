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

/** Remplit les 4 étapes du questionnaire avec les réponses de Léa, depuis la page du questionnaire. */
export function repondreCommeLea(): void {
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
      cy.findByRole('button', { name: 'Voir mes métiers' }).click();
    });
  });
}
