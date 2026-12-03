import { Before, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import {
  ELEVES,
  connecter,
  indiquerAge,
  retrouverMesPistes,
  terminerQuestionnaire as terminer,
  type Eleve,
  type Reponses,
} from './commun';

// Chaque scénario repart d'une base vide et d'un émulateur sans compte : tests indépendants.
Before({ tags: '@BOUS-4 or @BOUS-5' }, () => {
  cy.task('reinitialiser');
});

/** Jeton d'identité d'un élève, obtenu auprès de l'émulateur, pour appeler l'API directement. */
const jeton = (eleve: Eleve) => cy.task<string>('jetonGoogle', eleve);

// BOUS-4 : élève de 15 ans ou plus, aucun accord parental n'est nécessaire.
const terminerQuestionnaire = () => terminer(() => indiquerAge('15 ans ou plus'));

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

Then('je retrouve mes 10 pistes de métiers', retrouverMesPistes);

Given('Léa et Tom ont chacun terminé le questionnaire', () => {
  cy.fixture<Reponses>('lea.json').then((reponses) => {
    for (const prenom of ['Léa', 'Tom']) {
      jeton(ELEVES[prenom]).then((t) => {
        cy.request({
          method: 'POST',
          url: '/api/moi/resultat',
          headers: { Authorization: `Bearer ${t}` },
          body: { reponses, age: '15_ou_plus' },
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
  cy.task<number>('compterResultats').should('eq', 1);
  cy.findByRole('link', { name: 'Mon compte' }).click();
  cy.findByRole('button', { name: 'Supprimer mon compte et mes réponses' }).click();
  cy.findByRole('button', { name: 'Oui, tout supprimer' }).click();
});

Then('mes réponses et mes résultats sont effacés', () => {
  cy.findByRole('status').should('contain.text', 'Ton compte et tes réponses ont été supprimés.');
  // Vérifié dans la base elle-même : le compte Firebase n'existe plus, son jeton est refusé.
  cy.task<number>('compterResultats').should('eq', 0);
  cy.findByRole('button', { name: 'Se connecter avec Google' }).should('be.visible');
});
