import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { cartes, etapeSuivante, repondreCommeLea } from './commun';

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
  repondreCommeLea();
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
