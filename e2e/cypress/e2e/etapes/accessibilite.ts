import { After } from '@badeball/cypress-cucumber-preprocessor';

// Accessibilité : chaque scénario se termine par un audit axe de la page affichée.
// Échec sur les impacts « critical » et « serious », sans étape Gherkin dédiée.
After(() => {
  cy.injectAxe();
  cy.checkA11y(undefined, { includedImpacts: ['critical', 'serious'] });
});
