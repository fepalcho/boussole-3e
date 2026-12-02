## Ticket

BOUS-<n> — <titre de la story ou de la tâche>

## Ce qui change

-

## Comment tester

1.

## Definition of Done

- [ ] Le scénario Gherkin est identique dans Jira et dans le fichier `.feature` (job `jira`)
- [ ] Le test e2e a été écrit avant le code et a échoué (rouge), puis passe (vert)
- [ ] Tests unitaires ajoutés ; les seuils de couverture passent
- [ ] Sélecteurs `findByRole` / `findByLabelText` en priorité, `data-cy` en dernier recours
- [ ] Aucune violation d'accessibilité « critical » ou « serious » (cypress-axe)
- [ ] Aucun secret, e-mail ou donnée personnelle dans le code ou les journaux
- [ ] Les jobs `build`, `e2e` et `jira` sont verts
- [ ] La documentation est à jour si besoin (`README`, `docs/`)
