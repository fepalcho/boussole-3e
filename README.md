# Boussole 3e

[![pipeline](https://github.com/fepalcho/boussole-3e/actions/workflows/pipeline.yml/badge.svg?branch=dev)](https://github.com/fepalcho/boussole-3e/actions/workflows/pipeline.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=fepalcho_boussole-3e&metric=alert_status)](https://sonarcloud.io/project/overview?id=fepalcho_boussole-3e)
[![Couverture](https://sonarcloud.io/api/project_badges/measure?project=fepalcho_boussole-3e&metric=coverage)](https://sonarcloud.io/component_measures?id=fepalcho_boussole-3e&metric=coverage)

**Aider un élève de 3e à découvrir des métiers qui lui ressemblent, et à comprendre pourquoi.**
L'élève répond à 40 questions en 10 à 15 minutes ; l'application classe 100 métiers et lui
présente les 10 plus proches, chacun avec une explication personnalisée et des points de vigilance
honnêtes (« ce métier demande plus d'études que ce que tu envisages »).

Le classement repose sur le modèle RIASEC de Holland, le plus étudié en orientation, croisé avec les
matières aimées, le cadre de travail souhaité et la durée d'études envisagée. Le contenu
(questionnaire, fiches métiers, algorithme) est documenté et sourcé dans
[docs/contenu.md](docs/contenu.md) ; les décisions du projet sont tracées dans
[docs/decisions.md](docs/decisions.md).

> **Démo en ligne : à venir.** Le déploiement (Firebase Hosting + Cloud Run) est prêt côté GitHub
> (environnements `dev` et `production`) et attend son projet Google Cloud. En attendant :
> [lancer en local](#lancer-en-local).

| Accueil                                                                 | Questionnaire                                                                                       | Résultats                                                                      |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Page d'accueil avec le message aux élèves](docs/captures/accueil.png) | ![Questionnaire : alerte quand des questions restent sans réponse](docs/captures/questionnaire.png) | ![Les 10 pistes de métiers avec leur explication](docs/captures/resultats.png) |

## Ce que ce dépôt montre

- **Un produit pensé pour son public** : textes pour des 14-15 ans, résultats présentés comme des
  pistes et jamais comme un verdict, accessibilité vérifiée automatiquement à chaque PR.
- **Des tests qui suivent le métier** : chaque story Jira contient ses critères d'acceptance en
  Gherkin ; le fichier `.feature` les reprend à l'identique, et la CI échoue s'ils divergent.
- **Le test avant le code** : le scénario de BOUS-2 a d'abord été poussé seul et a fait échouer la
  CI ([run rouge](https://github.com/fepalcho/boussole-3e/actions/runs/46851104756)), puis le code
  l'a fait passer ([run vert](https://github.com/fepalcho/boussole-3e/actions/runs/46851770477)).
- **Une chaîne CI/CD raisonnable** : chaque outil répond à un risque précis, tout est gratuit sur
  un dépôt public.

## La chaîne CI/CD

```mermaid
flowchart LR
  poste[Poste du développeur<br/>Prettier + format des commits] --> pr[Pull request vers dev]
  pr --> build[build<br/>lint, tests, couverture, compilation]
  build --> e2e[e2e<br/>Cypress + Gherkin + axe]
  pr --> jira[jira<br/>Gherkin identique à la story]
  pr --> sonar[sonar<br/>Quality Gate]
  pr --> codeql[CodeQL]
  e2e & jira & sonar --> regle{Ruleset :<br/>4 vérifications vertes}
  regle --> devb[(dev)]
  devb --> master[(master)]
  devb -. bientôt .-> depdev[Déploiement dev<br/>automatique]
  master -. bientôt .-> depprod[Déploiement production<br/>après approbation]
```

| Job        | Ce qu'il vérifie                                                                                                 | Risque évité                                                          | Obligatoire pour fusionner |
| ---------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------- |
| `build`    | Prettier, lint front et API, tests unitaires avec seuils de couverture, test d'intégration de l'API, compilation | Code mal formaté, erreurs, code non testé, PR qui ne se construit pas | Oui                        |
| `e2e`      | Parcours complet dans un vrai navigateur (Cypress + Cucumber en français), audit d'accessibilité axe             | Fonctionnalité cassée de bout en bout, régression d'accessibilité     | Oui                        |
| `jira`     | Le Gherkin de chaque story Jira est identique à son fichier `.feature`                                           | Tests qui ne vérifient plus ce que le métier a validé                 | Oui                        |
| `sonar`    | Analyse SonarQube Cloud avec la couverture des tests                                                             | Dette technique, failles, baisse de couverture                        | Oui (Quality Gate)         |
| CodeQL     | Analyse de sécurité du code et des workflows                                                                     | Vulnérabilités connues                                                | Non (alertes)              |
| Dependabot | Mises à jour hebdomadaires, groupées pour les paquets liés                                                       | Dépendances vulnérables ou obsolètes                                  | —                          |

Autres garde-fous : actions tierces épinglées par SHA de commit, `npm ci --ignore-scripts`, droits
`contents: read` par défaut, détection de secrets avec blocage des pushes, branches `dev` et `master`
protégées (PR obligatoire, pas de force-push), environnement `production` réservé à `master` avec
approbation obligatoire.

## Stack

| Partie      | Technologie                                                            |
| ----------- | ---------------------------------------------------------------------- |
| Front       | Angular 22 (`frontend/`), Vitest, angular-eslint                       |
| API         | NestJS 12 (`backend/`), Vitest, supertest, oxlint                      |
| Tests e2e   | Cypress + Cucumber (Gherkin en français), Testing Library, cypress-axe |
| Données     | MongoDB Atlas (à venir avec les comptes élèves)                        |
| Comptes     | Firebase Auth, connexion Google (à venir)                              |
| Hébergement | Firebase Hosting (front), Cloud Run (API) — à venir                    |
| Suivi       | Jira (projet `BOUS`), GitHub Actions, SonarQube Cloud                  |

## Lancer en local

Prérequis : Node 24 (voir `.nvmrc`).

```bash
npm install                                   # outils du dépôt : Prettier, hooks Git
cd backend && npm ci && npm run start:dev     # API sur http://localhost:3000/api
cd frontend && npm ci && npm start            # appli sur http://localhost:4200
```

Tests :

```bash
cd backend && npm run test:cov && npm run test:e2e   # API : unitaires + intégration
cd frontend && npm run test:ci                      # front : unitaires + couverture
npm run test:scripts                                # scripts de la CI
cd e2e && npm ci && npx cypress open                # e2e (API et front démarrés)
```

## Organisation du code

```
backend/src/orientation/
  content/      questions.json et metiers.json (100 métiers, 12 familles)
  domain/       moteur de classement pur, sans dépendance au framework
frontend/src/app/pages/   accueil, questionnaire en 4 étapes, résultats
e2e/cypress/e2e/          scénarios Gherkin (un fichier par story) et leurs étapes
scripts/                  vérification Gherkin Jira ↔ .feature
docs/                     contenu validé, décisions, captures
```

## Limites connues

- **Pas encore en ligne** : le déploiement attend un projet Google Cloud libre.
- **Pas de compte élève** : les résultats ne sont pas sauvegardés. La connexion Google (BOUS-4) et
  l'accord parental par e-mail pour les moins de 15 ans (BOUS-5) sont spécifiés dans Jira.
- **Codes RIASEC à faire relire** : ils sont attribués à partir des profils O\*NET et des fiches
  ONISEP ; une relecture par un ou une psychologue de l'Éducation nationale est prévue avant diffusion.
- **Un test indicatif** : le modèle prédit bien le choix d'une filière, moins la satisfaction future.
  L'application le dit aux élèves et les renvoie vers leur professeur principal et le ou la psy-EN.

## Contribuer

Voir [CONTRIBUTING.md](CONTRIBUTING.md) : branches, messages de commit, conventions de tests et de
sélecteurs, Definition of Done.
