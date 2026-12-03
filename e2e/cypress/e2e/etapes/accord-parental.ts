import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import {
  ELEVES,
  cartes,
  connecter,
  indiquerAge,
  retrouverMesPistes,
  revenirPlusTard,
  terminerQuestionnaire,
} from './commun';

const PARENT = 'parent.lea@exemple.test';

/** Lien de confirmation lu dans l'e-mail capturé par Mailpit (aucun envoi réel en test). */
const lienDuCourriel = () =>
  cy.task<string>('dernierCourriel', PARENT).then((texte) => {
    const lien = /https?:\/\/\S+\/accord\/[\w-]+/.exec(texte)?.[0];
    expect(lien, 'lien de confirmation dans l’e-mail').to.be.a('string');
    return new URL(lien!).pathname;
  });

const terminerAvantQuinzeAns = () => {
  connecter(ELEVES.Léa);
  terminerQuestionnaire(() => indiquerAge('Moins de 15 ans', PARENT));
};

When(
  "je termine le questionnaire en indiquant avoir moins de 15 ans et l'e-mail de mon parent",
  () => terminerQuestionnaire(() => indiquerAge('Moins de 15 ans', PARENT)),
);

When('je termine le questionnaire en indiquant avoir 15 ans ou plus', () =>
  terminerQuestionnaire(() => indiquerAge('15 ans ou plus')),
);

Then('je vois mes 10 pistes de métiers', () => {
  cartes().should('have.length', 10);
});

Then('mon parent reçoit un e-mail avec un lien de confirmation', () => {
  lienDuCourriel();
});

Then("en revenant plus tard, je vois que l'accord de mon parent est attendu", () => {
  revenirPlusTard();
  cy.findByRole('link', { name: 'Mes derniers résultats' }).click();
  cy.findByRole('heading', { level: 1 }).should(
    'have.text',
    'En attente de l’accord de ton parent',
  );
  cy.task<number>('compterResultats').should('eq', 0);
});

Given("mon parent a reçu l'e-mail de confirmation", () => {
  terminerAvantQuinzeAns();
  lienDuCourriel().as('lien');
});

When('mon parent ouvre le lien et confirme son accord', () => {
  cy.get<string>('@lien').then((chemin) => cy.visit(chemin));
  cy.findByRole('button', { name: 'Je donne mon accord' }).click();
});

Then('il voit que la sauvegarde est confirmée', () => {
  cy.findByRole('status').should('contain.text', 'Merci, votre accord est enregistré.');
  cy.task<number>('compterResultats').should('eq', 1);
});

Then('en revenant plus tard, je retrouve mes 10 pistes de métiers', () => {
  revenirPlusTard();
  retrouverMesPistes();
});

When("quelqu'un ouvre un lien de confirmation inconnu et confirme", () => {
  cy.visit('/accord/lien-inconnu-0000');
  cy.findByRole('button', { name: 'Je donne mon accord' }).click();
});

Then("il voit que le lien n'est pas ou plus valable", () => {
  cy.findByRole('alert').should('contain.text', 'Ce lien n’est pas ou plus valable.');
  cy.task<number>('compterResultats').should('eq', 0);
});

Then("aucun e-mail n'est envoyé", () => {
  cy.task<number>('compterCourriels').should('eq', 0);
});
