# Contribuer à Boussole 3e

## Branches

- `dev` : intégration, branche par défaut. `master` : production.
- Toute modification part de `dev` sur une branche courte, puis revient par une **pull request** :
  - `feature/BOUS-<n>-<sujet>` pour une story ;
  - `fix/BOUS-<n>-<sujet>` pour un bug ;
  - `chore/…`, `ci/…`, `docs/…` pour le reste.
- Livraison : une PR `dev → master`. Le déploiement en production attend l'approbation du
  responsable du projet.
- `dev` et `master` sont protégées : pas de push direct ni de force-push, et 4 vérifications doivent
  être vertes pour fusionner (`build`, `e2e`, `jira`, Quality Gate Sonar).

## Messages de commit

Vérifiés par le hook `commit-msg` (husky) :

```
BOUS-12 ajoute le bloc C du questionnaire
feat(orientation): classe les métiers
fix|chore|ci|docs|test|refactor(scope): description
```

Avant chaque commit, `lint-staged` applique Prettier aux fichiers modifiés.

## Une story, de Jira au code

1. La story Jira contient ses critères d'acceptance en **Gherkin français**, dans un bloc de code.
2. Le fichier `e2e/cypress/e2e/BOUS-<n>-<sujet>.feature` reprend ce Gherkin **à l'identique**, avec
   le tag `@BOUS-<n>`. Seul le code des étapes (`e2e/cypress/e2e/etapes/`) peut changer. Le job
   `jira` échoue si les deux textes divergent.
3. **Le test d'abord** : pousser le scénario seul et montrer qu'il échoue (rouge), puis le code qui
   le fait passer (vert). Les deux runs sont liés dans la PR.

## Tests

| Niveau       | Outil                               | Où                           |
| ------------ | ----------------------------------- | ---------------------------- |
| Unitaires    | Vitest                              | `*.spec.ts` à côté du code   |
| Intégration  | Vitest + supertest                  | `backend/test/*.e2e-spec.ts` |
| Bout en bout | Cypress + Cucumber, Testing Library | `e2e/cypress/e2e/`           |
| Scripts CI   | `node:test`                         | `scripts/*.test.mjs`         |

- Seuils de couverture : API 90 % (lignes, fonctions, instructions) et 85 % (branches) ; front 80 %.
- Les scénarios e2e sont **indépendants** : chacun repart d'un état propre.
- Le moteur de classement (`backend/src/orientation/domain/`) reste **pur** : pas de dépendance à
  NestJS, testable sans serveur. Mêmes réponses, même top 10, même texte.

## Sélecteurs

Par ordre de préférence :

1. `findByRole` (avec `name`) ou `findByLabelText` (Testing Library) : ils testent aussi
   l'accessibilité ;
2. `findByText` pour un texte visible stable ;
3. en dernier recours, `data-cy` en anglais au format `zone-element[-action]`
   (ex. `results-card-share`).

## Accessibilité

Un audit `cypress-axe` tourne à la fin de chaque scénario (hook `After`), sans étape Gherkin. Il
échoue sur les impacts « critical » et « serious ». Formulaires en `fieldset`/`legend`, focus déplacé
sur le titre à chaque étape et sur la première question oubliée.

## Dépendances

Dependabot ouvre des PR chaque lundi (npm) et chaque mois (GitHub Actions). **On ne fusionne pas une
PR Dependabot parce qu'elle est verte** : on vérifie les dépendances paires (versions exigées par
Angular, NestJS, Cypress…) et la version de Node en production. Pour refuser une version majeure
incompatible, commenter **depuis le site GitHub** :

- `@dependabot ignore this major version` sur une PR simple ;
- `@dependabot ignore <paquet> major version` sur une PR groupée.

## Secrets

Aucun secret, e-mail ou donnée personnelle dans le code ni dans les journaux. Les secrets de la CI
(`JIRA_*`, `SONAR_TOKEN`) sont déclarés **deux fois** : dans « Actions » et dans « Dependabot », car
GitHub ne transmet pas les premiers aux PR de Dependabot. Un job dont le secret manque est ignoré avec
un avertissement, il n'échoue pas.

## Definition of Done

Elle figure dans le modèle de PR (`.github/pull_request_template.md`) : Gherkin identique, test
rouge puis vert, tests et seuils, sélecteurs, accessibilité, aucun secret, 4 vérifications vertes,
documentation à jour.
