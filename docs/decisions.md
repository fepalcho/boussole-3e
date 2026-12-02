# Décisions du projet

Décisions validées par le porteur du projet. Chaque ligne indique le risque ou la contrainte qui l'explique.

| Date       | Sujet                     | Décision                                                                                                    | Pourquoi                                                                          |
| ---------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 2026-12-01 | Stack                     | Angular + NestJS (TypeScript), Vitest, Cypress + Cucumber en français                                       | Un seul langage, outils gratuits, Gherkin lisible par un non-développeur          |
| 2026-12-01 | Modèle d'orientation      | RIASEC de Holland + matières + contraintes, 40 questions, 100 métiers, pondérations 55/20/15/10             | Modèle le plus étudié en orientation ; voir `docs/contenu.md`                     |
| 2026-12-01 | Catalogue                 | 5 métiers à dominante C ajoutés, 5 doublons R retirés                                                       | Un élève « Conventionnel » doit trouver des métiers qui lui correspondent         |
| 2026-12-02 | Fusion des PR #1 à #3     | Fusion de la PR #3 seule, en « merge commit »                                                               | Garde l'historique « test rouge puis vert » de BOUS-2                             |
| 2026-12-02 | Hébergement               | Deux projets Google Cloud : `boussole-3e-dev` et `boussole-3e-prod`                                         | Isolation totale entre essais et données réelles d'élèves                         |
| 2026-12-02 | Base de données           | Cluster MongoDB Atlas gratuit existant, bases `boussole_dev` et `boussole_prod`, un utilisateur par base    | 0 € ; chaque environnement ne peut lire que sa base                               |
| 2026-12-02 | Facturation               | Compte de facturation Google rattaché par le porteur, alertes budget à 1, 3 et 5 €, instances limitées      | Cloud Run l'exige ; le budget reste sous 5 €/mois                                 |
| 2026-12-02 | Élèves de moins de 15 ans | Accord d'un parent par e-mail (lien de confirmation) avant toute sauvegarde ; envoi via Brevo (gratuit, UE) | Article 45 de la loi Informatique et Libertés ; données hébergées en Europe       |
| 2026-12-02 | Jira                      | Colonne « En revue » ajoutée ; tickets BOUS-2 à BOUS-10 créés pour les étapes suivantes                     | Prépare l'automatisation « PR ouverte → En revue »                                |
| 2026-12-02 | Ordre des travaux         | Déploiement (BOUS-3) avant les comptes (BOUS-4) et l'accord parental (BOUS-5)                               | Avoir l'appli en ligne tôt ; chaque fonctionnalité suivante est livrée en continu |
