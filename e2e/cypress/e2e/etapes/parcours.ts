import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';

interface Option {
  valeur: string | number;
  libelle: string;
}
interface Questionnaire {
  echelle: Option[];
  activites: { id: string; texte: string }[];
  matieres: { id: string; matiere: string; libelle: string }[];
  cadre: { id: string; champ: string; texte: string; options: Option[] }[];
  etudes: { id: string; champ: string; texte: string; options: Option[] | 'familles' }[];
}
type Reponses = {
  activites: Record<string, number>;
  matieres: Record<string, number>;
  cadre: Record<string, string>;
  etudes: Record<string, string | string[]>;
};

const choisir = (question: string, reponse: string) =>
  cy.findByRole('group', { name: question }).within(() => {
    cy.findByRole('radio', { name: reponse }).check();
  });

/** Les cartes métiers : enfants directs de la liste (pas les puces « À savoir »). */
const cartes = () => cy.findByRole('list', { name: 'Métiers proposés' }).children('li');

const etapeSuivante = () => cy.findByRole('button', { name: 'Étape suivante' }).click();

Given("je suis sur la page d'accueil", () => {
  cy.visit('/');
  cy.findByRole('heading', { level: 1, name: 'Boussole 3e' }).should('be.visible');
});

Given("j'ai commencé le questionnaire", () => {
  cy.visit('/');
  cy.findByRole('link', { name: 'Commencer le questionnaire' }).click();
});

When('je réponds au questionnaire comme Léa', () => {
  cy.findByRole('link', { name: 'Commencer le questionnaire' }).click();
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
});

When("je demande l'étape suivante sans avoir répondu", () => {
  etapeSuivante();
});

Then('je vois 10 métiers classés du plus au moins pertinent', () => {
  cy.findByRole('heading', { level: 1, name: 'Tes 10 pistes de métiers' }).should('be.visible');
  cartes().should('have.length', 10);
});

Then('le métier n°{int} est {string}', (rang: number, intitule: string) => {
  cartes()
    .eq(rang - 1)
    .findByRole('heading', { level: 2 })
    .should('have.text', intitule);
});

Then('chaque métier explique pourquoi il me correspond', () => {
  cartes().each(($li) => {
    cy.wrap($li).findByText('Pourquoi ce métier pour toi ?').should('exist');
    cy.wrap($li)
      .findByText(/^Tes intérêts dominants/)
      .should('exist');
  });
});

Then("un message m'indique qu'il reste {int} questions sans réponse", (n: number) => {
  cy.findByRole('alert').should('have.text', `Il reste ${n} questions sans réponse.`);
});
