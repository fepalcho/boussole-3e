# Boussole 3e

Application d'aide à l'orientation pour les élèves de 3e : 40 questions en 10 à 15 minutes, puis
10 métiers classés du plus au moins pertinent, chacun avec une explication personnalisée.

> Projet en construction. Le contenu (questionnaire, 100 fiches métiers, algorithme) est validé :
> voir [docs/contenu.md](docs/contenu.md).

## Stack

| Partie   | Technologie                               |
| -------- | ----------------------------------------- |
| Front    | Angular 22 (`frontend/`), tests Vitest    |
| API      | NestJS 12 (`backend/`), tests Vitest      |
| Données  | MongoDB Atlas                             |
| Comptes  | Firebase Auth (connexion Google)          |
| Hébergt. | Firebase Hosting (front), Cloud Run (API) |

## Lancer en local

Prérequis : Node 24 (voir `.nvmrc`).

```bash
npm install                      # outils du dépôt (Prettier, hooks)
cd backend && npm install && npm test && npm run start:dev
cd frontend && npm install && npm start
```

## Conventions

- Branches : `dev` (intégration, par défaut) et `master` (production) ; branches courtes
  `feature/BOUS-<n>-<sujet>`, `fix/…`, `chore/…`, `ci/…` créées depuis `dev`.
- Commits : `BOUS-<n> description` ou `feat|fix|chore|ci|docs|test|refactor(scope): description`
  (vérifié par le hook `commit-msg`).
- Prettier est appliqué automatiquement aux fichiers modifiés avant chaque commit.
