import { Before, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { cartes, repondreCommeLea, type Reponses } from './commun';

interface Eleve {
  sub: string;
  email: string;
  nom: string;
}

const ELEVES: Record<string, Eleve> = {
  Léa: { sub: 'eleve-lea', email: 'lea@exemple.test', nom: 'Léa' },
  Tom: { sub: 'eleve-tom', email: 'tom@exemple.test', nom: 'Tom' },
};

// Chaque scénario repart d'une base vide et d'un émulateur sans compte : tests indépendants.
Before({ tags: '@BOUS-4' }, () => {
  cy.task('reinitialiser');
});

/** Connexion Google via l'émulateur Firebase Auth (la vraie fenêtre Google n'existe pas en test). */
const connecter = (eleve: Eleve) => {
  cy.visit('/');
  cy.window().its('__boussoleTest').invoke('connexion', eleve.sub, eleve.email, eleve.nom);
  cy.findByRole('button', { name: 'Se déconnecter' }).should('be.visible');
};

/** Jeton d'identité d'un élève, obtenu auprès de l'émulateur, pour appeler l'API directement. */
const jeton = (eleve: Eleve) => cy.task<string>('jetonGoogle', eleve);

const terminerQuestionnaire = () => {
  cy.findByRole('link', { name: 'Commencer le questionnaire' }).click();
  repondreCommeLea();
  cartes().should('have.length', 10);
};

Given('je suis connecté avec mon compte Google', () => {
  connecter(ELEVES.Léa);
});

Given("j'ai terminé le questionnaire", () => {
  terminerQuestionnaire();
});

Given("je suis connecté et que j'ai terminé le questionnaire", () => {
  connecter(ELEVES.Léa);
  terminerQuestionnaire();
});

When('je me déconnecte puis je me reconnecte', () => {
  cy.findByRole('button', { name: 'Se déconnecter' }).click();
  cy.findByRole('button', { name: 'Se connecter avec Google' }).should('be.visible');
  connecter(ELEVES.Léa);
});

Then('je retrouve mes 10 pistes de métiers', () => {
  cy.findByRole('link', { name: 'Mes derniers résultats' }).click();
  cartes().should('have.length', 10);
  cartes()
    .first()
    .findByRole('heading', { level: 2 })
    .should('have.text', 'Auxiliaire de puériculture');
});

Given('Léa et Tom ont chacun terminé le questionnaire', () => {
  cy.fixture<Reponses>('lea.json').then((reponses) => {
    for (const prenom of ['Léa', 'Tom']) {
      jeton(ELEVES[prenom]).then((t) => {
        cy.request({
          method: 'POST',
          url: '/api/moi/resultat',
          headers: { Authorization: `Bearer ${t}` },
          body: reponses,
        }).then(({ body }) => cy.wrap(body.id).as(`resultat${prenom}`));
      });
    }
  });
});

When('Tom demande les résultats de Léa', () => {
  cy.get<string>('@resultatLéa').then((id) => {
    jeton(ELEVES.Tom).then((t) => {
      cy.request({
        url: `/api/resultats/${id}`,
        headers: { Authorization: `Bearer ${t}` },
        failOnStatusCode: false,
      }).as('reponseTom');
    });
  });
  // L'audit d'accessibilité du hook After porte sur une page affichée.
  cy.visit('/');
});

Then("l'accès lui est refusé", () => {
  cy.get<Cypress.Response<unknown>>('@reponseTom').its('status').should('eq', 403);
});

When('je supprime mon compte', () => {
  // Jeton gardé avant la suppression, pour vérifier ensuite côté API.
  jeton(ELEVES.Léa).as('jetonLea');
  cy.findByRole('link', { name: 'Mon compte' }).click();
  cy.findByRole('button', { name: 'Supprimer mon compte et mes réponses' }).click();
  cy.findByRole('button', { name: 'Oui, tout supprimer' }).click();
});

Then('mes réponses et mes résultats sont effacés', () => {
  cy.findByRole('status').should('contain.text', 'Ton compte et tes réponses ont été supprimés.');
  cy.get<string>('@jetonLea').then((t) => {
    cy.request({
      url: '/api/moi/resultat',
      headers: { Authorization: `Bearer ${t}` },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 404);
  });
});
