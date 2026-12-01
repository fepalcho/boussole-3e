# Boussole 3e — Contenu du questionnaire d'orientation et des fiches métiers

Version validée le 1er décembre 2026. Source de vérité du code : `backend/src/orientation/content/*.json`.

## En bref

L'élève répond à 40 questions en 10 à 15 minutes ; l'appli calcule son profil d'intérêts RIASEC, croise ses goûts scolaires et ses contraintes, puis classe 100 métiers et affiche les 10 plus pertinents, chacun avec une explication personnalisée. Ce document fixe le contenu à valider **avant** d'écrire le code : il deviendra ensuite des fichiers JSON versionnés dans le dépôt (`backend/src/content/`).

| Décision            | Choix retenu                                                                         |
| ------------------- | ------------------------------------------------------------------------------------ |
| Nom de travail      | Boussole 3e (à confirmer)                                                            |
| Front / API         | Angular + NestJS (TypeScript), tests Vitest + Cypress/Cucumber                       |
| Base de données     | MongoDB Atlas M0 (gratuit)                                                           |
| Comptes             | Connexion Google (Firebase Auth), réponses et résultats enregistrés en base          |
| Hébergement         | Firebase Hosting (front), Cloud Run europe-west1 (API)                               |
| Modèle              | RIASEC de Holland + matières scolaires + contraintes d'études et de cadre de travail |
| Questionnaire       | 40 questions, 4 blocs                                                                |
| Catalogue           | 100 métiers, du CAP au bac+5 et plus                                                 |
| Dépôt GitHub / Jira | À créer ensemble, étape 1 de la chaîne CI/CD                                         |

## Fondements : pourquoi RIASEC

Le questionnaire s'appuie sur le modèle de John Holland, le plus étudié en orientation : six types d'intérêts, rangés sur un hexagone où les types voisins se ressemblent. Les codes RIASEC des métiers sont aussi utilisés par O\*NET (ministère du Travail américain) et par des outils publics français reliés au ROME de France Travail.

| Lettre | Type          | Ce qui attire l'élève                           | Exemples de milieux                   |
| ------ | ------------- | ----------------------------------------------- | ------------------------------------- |
| R      | Réaliste      | Le concret, les outils, les machines, le dehors | Atelier, chantier, ferme, garage      |
| I      | Investigateur | Comprendre, chercher, résoudre des problèmes    | Laboratoire, bureau d'études, hôpital |
| A      | Artistique    | Créer, imaginer, s'exprimer                     | Studio, scène, agence                 |
| S      | Social        | Aider, soigner, enseigner, écouter              | École, hôpital, association           |
| E      | Entreprenant  | Convaincre, diriger, vendre, décider            | Commerce, entreprise, politique       |
| C      | Conventionnel | Organiser, classer, vérifier, suivre des règles | Bureau, banque, logistique            |

Ordre de l'hexagone : R – I – A – S – E – C – (retour à R). Deux lettres voisines (R et I) sont proches, deux lettres opposées (R et S) s'opposent.

Ce que la recherche permet de dire, et ce qu'elle ne permet pas :

- La structure en six types tient bien chez les filles comme chez les garçons ; l'hexagone est plutôt un cercle déformé qu'une figure parfaite.
- L'accord entre intérêts et métier prédit bien le choix et la persévérance dans une filière, mais seulement modestement la satisfaction (corrélation moyenne d'environ 0,17).
- Les intérêts sont moyennement stables de l'adolescence à l'âge adulte (environ 0,61) : à 14-15 ans, ils peuvent encore bouger.
- Holland recommandait d'utiliser le classement des six types, pas seulement les trois premières lettres : c'est ce que fait l'algorithme.
- Les auteurs conseillent de présenter le résultat comme une piste à explorer, par familles de métiers, et non comme un verdict.

Conséquence pour l'appli : le résultat s'affiche comme « des pistes à explorer », jamais comme « ton métier ». Chaque fiche renvoie vers l'ONISEP pour approfondir, et l'élève peut refaire le test plus tard.

Deux précisions sur les sources françaises :

- Le ROME 4.0 de France Travail ne publie pas de codes RIASEC officiels ; il classe ses fiches en centres d'intérêt. Les codes RIASEC du catalogue sont donc attribués par nous, à partir des profils O\*NET des métiers équivalents et des descriptions ONISEP, et chaque code reste à relire.
- Les fiches métiers ONISEP (Idéo) sont en données ouvertes sous licence ODbL, avec le niveau d'études minimal et les centres d'intérêt : on peut s'en servir comme base, en citant la source.

## Le questionnaire : 40 questions en 4 blocs

Le questionnaire comprend 24 activités RIASEC, 8 matières, 5 questions sur le cadre de travail et 3 sur les études. Les activités parlent de la vie d'un collégien (loisirs, collège, famille), pas d'expérience professionnelle, et sont mélangées à l'affichage pour que l'élève ne devine pas le type mesuré.

**Échelle des blocs A et B** (4 niveaux, sans case neutre pour éviter les réponses « au milieu ») : 1 Pas du tout · 2 Un peu · 3 Beaucoup · 4 Énormément.

### Bloc A — « Est-ce que tu aimerais… » (24 activités, 4 par type)

| #   | Activité                                                                  | Type |
| --- | ------------------------------------------------------------------------- | ---- |
| A1  | Réparer un vélo, une trottinette ou un appareil en panne                  | R    |
| A2  | Construire quelque chose avec des outils (meuble, cabane, maquette)       | R    |
| A3  | Travailler dehors : jardiner, soigner des animaux, être dans la nature    | R    |
| A4  | Conduire ou piloter une machine, un engin, un drone                       | R    |
| A5  | Faire une expérience pour comprendre comment ça marche                    | I    |
| A6  | Résoudre une énigme ou un problème de logique difficile                   | I    |
| A7  | Regarder des documentaires sur l'espace, le corps humain, les animaux     | I    |
| A8  | Chercher pourquoi un phénomène se produit (une maladie, la météo, un bug) | I    |
| A9  | Dessiner, peindre, faire des montages photo ou vidéo                      | A    |
| A10 | Écrire des histoires, des poèmes ou des paroles de chansons               | A    |
| A11 | Jouer de la musique, chanter, faire du théâtre ou de la danse             | A    |
| A12 | Imaginer la déco d'une pièce, un vêtement ou un logo                      | A    |
| A13 | Expliquer une leçon à un camarade qui n'a pas compris                     | S    |
| A14 | T'occuper d'enfants plus jeunes ou de personnes âgées                     | S    |
| A15 | Écouter un ami qui a un souci et l'aider à trouver une solution           | S    |
| A16 | Participer à une action solidaire (collecte, bénévolat, aide aux devoirs) | S    |
| A17 | Organiser une sortie, une fête ou un tournoi                              | E    |
| A18 | Convaincre les autres de ton avis lors d'un débat                         | E    |
| A19 | Vendre quelque chose (vide-grenier, gâteaux, objets fabriqués)            | E    |
| A20 | Être délégué de classe ou capitaine d'une équipe                          | E    |
| A21 | Ranger et classer des documents, des fichiers, une collection             | C    |
| A22 | Tenir un budget, compter, vérifier que les comptes sont justes            | C    |
| A23 | Suivre une méthode précise, étape par étape, sans rien oublier            | C    |
| A24 | Remplir un tableau ou un planning bien organisé                           | C    |

### Bloc B — « Est-ce que tu aimes cette matière ? » (8 questions)

On mesure le goût, pas les notes : un élève peut aimer les maths sans y briller.

| #   | Matière                               |
| --- | ------------------------------------- |
| B1  | Mathématiques                         |
| B2  | Sciences : physique-chimie et SVT     |
| B3  | Technologie                           |
| B4  | Français                              |
| B5  | Langues vivantes                      |
| B6  | Histoire-géographie et EMC            |
| B7  | Arts plastiques et éducation musicale |
| B8  | EPS (sport)                           |

### Bloc C — Le cadre de travail (5 questions à choix)

| #   | Question                                                                       | Réponses possibles                                                                                                    |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| C1  | Où aimerais-tu travailler ?                                                    | Plutôt à l'intérieur · Plutôt dehors · Un peu des deux · Peu importe                                                  |
| C2  | Tu préfères travailler…                                                        | Plutôt seul · Plutôt en équipe · Peu importe                                                                          |
| C3  | Un métier où l'on bouge et où l'on porte des choses, ça te plaît ?             | Oui · Un peu · Non, je préfère rester assis                                                                           |
| C4  | Être en contact toute la journée avec des clients, des patients ou du public ? | Oui, j'aime ça · Un peu · Plutôt non                                                                                  |
| C5  | Dans un futur métier, ce qui compte le plus pour toi (un seul choix)           | Aider les autres · Créer · Apprendre et découvrir · Bien gagner ma vie · Avoir un emploi sûr · Être libre et autonome |

### Bloc D — Les études (3 questions)

| #   | Question                                                                               | Réponses possibles                                                                                                 |
| --- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| D1  | Combien de temps d'études envisages-tu après la 3e ?                                   | Court : CAP ou bac pro (2 à 3 ans) · Moyen : jusqu'à bac+2 ou bac+3 · Long : bac+5 ou plus · Je ne sais pas encore |
| D2  | Pour apprendre, tu préfères…                                                           | La pratique (atelier, stage, alternance) · Les cours et la théorie · Les deux                                      |
| D3  | Y a-t-il des domaines qui ne t'intéressent pas du tout ? (plusieurs choix, facultatif) | Les 12 familles du catalogue (santé, bâtiment, numérique, etc.)                                                    |

D1 et D3 ne suppriment jamais un métier : ils le font descendre dans le classement. À 14 ans, on change d'avis, et un métier « long » a souvent aussi des voies courtes voisines.

## Algorithme de classement

Chaque métier reçoit une note de 0 à 100 : 55 % viennent de l'accord avec le profil RIASEC, 20 % des matières aimées, 15 % du cadre de travail et 10 % des études envisagées. Les intérêts pèsent le plus, car c'est ce que la recherche valide le mieux ; le reste affine.

```mermaid
flowchart LR
  A[Bloc A · 24 activités] --> RA[Accord RIASEC · 55 %]
  B[Bloc B · 8 matières] --> MA[Matières · 20 %]
  C[Bloc C · 5 questions] --> CA[Cadre · 15 %]
  D[Bloc D · 3 questions] --> ET[Études · 10 %]
  RA & MA & CA & ET --> S[Score 0-100, −20 si domaine exclu]
  S --> T[Tri et diversité : 3 métiers max par famille]
  T --> R[Top 10 + explications]
```

### Étape 1 — Profil RIASEC de l'élève

1. Pour chaque type, on additionne ses 4 réponses du bloc A : un total de 4 à 16.
2. On ramène les six totaux entre 0 et 1, relativement à l'élève lui-même : son type le plus fort vaut 1, le plus faible vaut 0. Ainsi, un élève qui répond « énormément » partout n'écrase pas les différences.
3. Le code de l'élève = ses trois types les plus forts, dans l'ordre (par exemple S-A-I).
4. Profil plat (écart de 2 points ou moins entre le plus fort et le plus faible) : on affiche un message bienveillant (« tes goûts sont variés ») et on donne plus de poids aux matières (35 %) et au cadre (25 %).

### Étape 2 — Les quatre notes partielles d'un métier

Chaque fiche porte un code de 3 lettres (exemple : infirmier S-I-C). L'accord RIASEC donne 3 points à la 1re lettre, 2 à la 2e et 1 à la 3e :

```latex
\text{RIASEC} = \frac{3\,p_{L1} + 2\,p_{L2} + 1\,p_{L3}}{6}
```

| Note partielle  | Calcul                                                                                                                             | Exemple                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| RIASEC (55 %)   | Formule ci-dessus, avec p = profil de l'élève entre 0 et 1                                                                         | Élève S=1, I=0,6, C=0,2 → infirmier = (3 + 1,2 + 0,2) / 6 = 0,73    |
| Matières (20 %) | Moyenne du goût de l'élève pour les 2 ou 3 matières utiles au métier, ramenée entre 0 et 1                                         | Sciences = 4, Français = 3 → (1 + 0,67) / 2 = 0,83                  |
| Cadre (15 %)    | Moyenne des 5 réponses du bloc C : 1 si compatible, 0,5 si partiel, 0 si opposé ; « peu importe » vaut 1                           | Veut l'intérieur, en équipe, contact public, valeur « aider » → 0,9 |
| Études (10 %)   | Niveau d'accès du métier comparé à D1 : 1 si dans la durée voulue, 0,5 un cran au-dessus, 0 deux crans ; « je ne sais pas » vaut 1 | Veut des études moyennes, infirmier = bac+3 → 1                     |

```latex
\text{Score} = 100 \times (0{,}55\,\text{RIASEC} + 0{,}20\,\text{Matières} + 0{,}15\,\text{Cadre} + 0{,}10\,\text{Études}) - \text{malus}
```

Malus : 20 points si l'élève a coché la famille du métier dans D3.

### Étape 3 — Le top 10

1. Tri par score décroissant ; en cas d'égalité, le meilleur accord RIASEC passe devant, puis l'ordre alphabétique.
2. Diversité : 3 métiers maximum de la même famille dans le top 10, pour que l'élève découvre plusieurs univers (recommandation d'explorer par familles).
3. Le score n'est pas affiché en pourcentage (trop « verdict ») : on affiche un rang et une jauge à 3 niveaux (très proche, proche, à explorer).

### Étape 4 — Le texte « Pourquoi ce métier pour toi ? »

Le texte est assemblé à partir des notes partielles, sans IA, donc reproductible et testable :

- **Intérêts** : « Tu es surtout {type 1} et {type 2}. Ce métier est {code} : {phrase du type}. » Une phrase par type, par exemple S : « on y passe ses journées à aider, écouter ou accompagner des personnes ».
- **Matières** : cite les matières aimées (note 3 ou 4) que le métier utilise.
- **Cadre** : reprend les réponses du bloc C qui correspondent (dehors, en équipe, valeur choisie).
- **Accès** : niveau d'études et voie après la 3e (2de pro, CAP ou 2de GT), reliés à D1 et D2.
- **À savoir** (si une note partielle est sous 0,5) : un point de vigilance honnête, par exemple « ce métier demande plus d'études que ce que tu envisages ».

Chaque règle devient un scénario Gherkin et un test unitaire : mêmes réponses, même top 10, même texte.

## Catalogue des 100 métiers

Le catalogue couvre 12 familles et tous les niveaux, du CAP au bac+8, pour que chaque élève trouve des pistes quelle que soit la durée d'études envisagée. Les codes RIASEC sont attribués à partir des profils O\*NET des métiers équivalents et des descriptions ONISEP ; ils sont à relire par un psy-EN ou un professeur principal avant la mise en ligne.

**Légende.** Code = 3 types RIASEC, du plus fort au plus faible. Matières = celles du bloc B utiles au métier. Cadre = lieu · seul ou équipe · effort physique · contact public. Valeur = réponse C5 la plus proche. Accès = niveau d'études habituel · voie après la 3e.

Dans le dépôt, chaque ligne devient une fiche JSON complète, par exemple :

```json
{
  "id": "infirmier",
  "intitule": "Infirmier / Infirmière",
  "famille": "sante",
  "code": ["S", "I", "C"],
  "quotidien": "Soigne les patients, prépare et pose les traitements, surveille leur état.",
  "matieres": ["sciences", "francais"],
  "cadre": { "lieu": "interieur", "equipe": "equipe", "physique": "modere", "public": "fort" },
  "valeurs": ["aider", "securite"],
  "acces": {
    "niveau": "bac+3",
    "voie3e": "2de GT",
    "formation": "Diplôme d'État infirmier (IFSI, 3 ans)"
  },
  "source": "ONISEP Idéo-Fiches métiers (ODbL) ; O*NET Registered Nurses"
}
```

### 1. Santé

| Métier                          | Au quotidien                                         | Code  | Matières                  | Cadre                         | Valeur    | Accès                                             |
| ------------------------------- | ---------------------------------------------------- | ----- | ------------------------- | ----------------------------- | --------- | ------------------------------------------------- |
| Infirmier / infirmière          | Soigne, pose les traitements, surveille les patients | S-I-C | Sciences, Français        | Int. · équipe · modéré · fort | Aider     | Bac+3 (IFSI) · 2de GT                             |
| Aide-soignant(e)                | Aide les patients à se laver, manger, se déplacer    | S-R-C | Sciences, EPS             | Int. · équipe · fort · fort   | Aider     | DEAS (1 an) souvent après bac pro ASSP · 2de pro  |
| Auxiliaire de puériculture      | Prend soin des bébés et des jeunes enfants           | S-A-C | Sciences, Arts            | Int. · équipe · modéré · fort | Aider     | DEAP (1 an) souvent après bac pro ASSP · 2de pro  |
| Médecin                         | Examine, trouve la maladie, soigne                   | I-S-R | Sciences, Maths, Français | Int. · équipe · modéré · fort | Aider     | Bac+9 à +11 · 2de GT                              |
| Sage-femme                      | Suit la grossesse, accompagne l'accouchement         | S-I-R | Sciences, Français        | Int. · équipe · modéré · fort | Aider     | Bac+5 à +6 · 2de GT                               |
| Masseur-kinésithérapeute        | Rééduque le corps par des exercices et des massages  | S-R-I | Sciences, EPS             | Int. · seul · fort · fort     | Aider     | Bac+5 · 2de GT                                    |
| Pharmacien(ne)                  | Contrôle et délivre les médicaments, conseille       | I-C-S | Sciences, Maths           | Int. · équipe · faible · fort | Apprendre | Bac+6 · 2de GT                                    |
| Préparateur(trice) en pharmacie | Prépare les commandes et délivre au comptoir         | C-S-I | Sciences, Maths           | Int. · équipe · modéré · fort | Sécurité  | Bac+2 (DEUST) · 2de GT ou pro                     |
| Opticien-lunetier               | Mesure la vue, conseille et ajuste les lunettes      | S-R-E | Sciences, Maths           | Int. · équipe · faible · fort | Sécurité  | Bac+2 (BTS) · 2de GT                              |
| Secrétaire médical(e)           | Accueille les patients, gère rendez-vous et dossiers | C-S-E | Français, Sciences        | Int. · équipe · faible · fort | Aider     | Bac pro AGOrA ou titre pro (niveau bac) · 2de pro |

### 2. Social, éducation et sport

| Métier                                       | Au quotidien                                             | Code  | Matières                        | Cadre                           | Valeur    | Accès                                             |
| -------------------------------------------- | -------------------------------------------------------- | ----- | ------------------------------- | ------------------------------- | --------- | ------------------------------------------------- |
| Professeur(e) des écoles                     | Enseigne toutes les matières à des enfants de 3 à 11 ans | S-A-E | Français, Maths, Arts           | Int. · équipe · modéré · fort   | Aider     | Concours à bac+3 puis 2 ans de formation · 2de GT |
| Professeur(e) de collège ou lycée            | Enseigne sa matière préférée à des ados                  | S-I-A | Selon la matière                | Int. · équipe · faible · fort   | Apprendre | Concours à bac+3 puis 2 ans de formation · 2de GT |
| Éducateur(trice) spécialisé(e)               | Accompagne des jeunes ou adultes en difficulté           | S-E-A | Français, Histoire-géo          | Mixte · équipe · modéré · fort  | Aider     | Bac+3 (DEES) · 2de GT ou pro                      |
| Assistant(e) de service social               | Aide les familles dans leurs démarches et leurs droits   | S-E-C | Français, Histoire-géo          | Int. · équipe · faible · fort   | Aider     | Bac+3 (DEASS) · 2de GT                            |
| Animateur(trice) socioculturel(le)           | Organise des activités pour enfants, ados ou seniors     | S-E-A | Arts, EPS, Français             | Mixte · équipe · modéré · fort  | Créer     | BPJEPS (niveau bac) · 2de pro ou GT               |
| Éducateur(trice) sportif(ve)                 | Entraîne et fait progresser des sportifs                 | S-R-E | EPS, Sciences                   | Mixte · équipe · fort · fort    | Aider     | BPJEPS ou licence STAPS · 2de GT ou pro           |
| Accompagnant(e) éducatif et social           | Aide des personnes âgées ou handicapées au quotidien     | S-R-C | Français, EPS                   | Int. · équipe · fort · fort     | Aider     | DEAES (niveau CAP) · CAP ou 2de pro               |
| Psychologue                                  | Écoute, évalue et aide des personnes en souffrance       | S-I-A | Français, Sciences              | Int. · seul · faible · fort     | Aider     | Bac+5 · 2de GT                                    |
| Conseiller(ère) en insertion professionnelle | Aide des adultes à trouver un emploi ou une formation    | S-E-C | Français, Histoire-géo          | Int. · équipe · faible · fort   | Aider     | Bac+2 (titre pro) · 2de GT                        |
| Documentaliste                               | Gère livres et ressources, aide à chercher l'information | C-I-S | Français, Histoire-géo, Langues | Int. · équipe · faible · un peu | Apprendre | Bac+3 à +5 (concours ou master) · 2de GT          |

### 3. Bâtiment et travaux publics

| Métier                       | Au quotidien                                       | Code  | Matières                    | Cadre                            | Valeur    | Accès                                          |
| ---------------------------- | -------------------------------------------------- | ----- | --------------------------- | -------------------------------- | --------- | ---------------------------------------------- |
| Maçon(ne)                    | Monte les murs, coule les dalles d'une maison      | R-C-E | Maths, Techno, EPS          | Ext. · équipe · fort · faible    | Sécurité  | CAP ou bac pro · CAP / 2de pro                 |
| Électricien(ne)              | Installe et répare l'électricité des bâtiments     | R-I-C | Maths, Sciences, Techno     | Mixte · équipe · modéré · un peu | Sécurité  | CAP ou bac pro MELEC · CAP / 2de pro           |
| Plombier(ère)-chauffagiste   | Installe sanitaires et chauffage, dépanne          | R-C-I | Maths, Techno               | Int. · seul · fort · un peu      | Autonomie | CAP ou bac pro · CAP / 2de pro                 |
| Menuisier(ère)               | Fabrique et pose portes, fenêtres, meubles en bois | R-A-C | Techno, Maths, Arts         | Int. · équipe · fort · faible    | Créer     | CAP ou bac pro · CAP / 2de pro                 |
| Peintre en bâtiment          | Prépare et décore murs et façades                  | R-A-C | Arts, Techno                | Mixte · équipe · fort · un peu   | Créer     | CAP ou bac pro · CAP / 2de pro                 |
| Géomètre-topographe          | Mesure les terrains et dessine les plans           | R-I-C | Maths, Techno, Histoire-géo | Mixte · équipe · modéré · un peu | Apprendre | Bac+2 (BTS) · 2de GT ou pro                    |
| Conducteur(trice) de travaux | Organise le chantier, les équipes et le budget     | E-R-C | Maths, Techno, Français     | Mixte · équipe · modéré · un peu | Gagner    | Bac+2 à +5 · 2de GT ou pro                     |
| Architecte                   | Imagine et dessine bâtiments et quartiers          | A-I-E | Arts, Maths, Histoire-géo   | Int. · équipe · faible · un peu  | Créer     | Bac+5 (+1 an pour exercer en son nom) · 2de GT |

### 4. Industrie, mécanique et énergie

| Métier                                     | Au quotidien                                          | Code  | Matières                  | Cadre                           | Valeur    | Accès                                 |
| ------------------------------------------ | ----------------------------------------------------- | ----- | ------------------------- | ------------------------------- | --------- | ------------------------------------- |
| Mécanicien(ne) automobile                  | Entretient et répare voitures et motos                | R-I-C | Techno, Sciences          | Int. · équipe · fort · un peu   | Sécurité  | CAP ou bac pro · CAP / 2de pro        |
| Mécanicien(ne) aéronautique                | Contrôle et répare les avions et hélicoptères         | R-I-C | Techno, Sciences, Langues | Int. · équipe · modéré · faible | Apprendre | CAP ou bac pro aéronautique · 2de pro |
| Technicien(ne) de maintenance industrielle | Dépanne et règle les machines d'une usine             | R-I-C | Techno, Sciences, Maths   | Int. · équipe · modéré · faible | Sécurité  | Bac pro puis BTS · 2de pro            |
| Soudeur(se) / chaudronnier(ère)            | Assemble et façonne des pièces en métal               | R-C-I | Techno, Maths             | Int. · équipe · fort · faible   | Sécurité  | CAP ou bac pro · CAP / 2de pro        |
| Technicien(ne) en énergies renouvelables   | Installe et entretient éoliennes et panneaux solaires | R-I-C | Sciences, Techno, Maths   | Ext. · équipe · fort · faible   | Apprendre | Bac pro puis BTS · 2de pro ou GT      |
| Ingénieur(e) mécanique ou aéronautique     | Conçoit et teste moteurs, avions, machines            | I-R-C | Maths, Sciences, Langues  | Int. · équipe · faible · faible | Apprendre | Bac+5 · 2de GT                        |

### 5. Numérique et électronique

| Métier                                 | Au quotidien                                              | Code  | Matières                | Cadre                           | Valeur    | Accès                                          |
| -------------------------------------- | --------------------------------------------------------- | ----- | ----------------------- | ------------------------------- | --------- | ---------------------------------------------- |
| Développeur(se) web ou logiciel        | Écrit le code des sites, applis et logiciels              | I-C-A | Maths, Techno, Langues  | Int. · équipe · faible · faible | Apprendre | Bac+2 à +5 · 2de GT (ou bac pro CIEL puis BTS) |
| Technicien(ne) informatique et réseaux | Installe ordinateurs et réseaux, dépanne les utilisateurs | R-I-C | Techno, Maths           | Int. · équipe · modéré · un peu | Sécurité  | Bac pro CIEL puis BTS · 2de pro ou GT          |
| Expert(e) en cybersécurité             | Protège les systèmes contre les attaques                  | I-C-R | Maths, Techno, Langues  | Int. · équipe · faible · faible | Apprendre | Bac+5 · 2de GT                                 |
| Data analyst / data scientist          | Fait parler les données avec des statistiques             | I-C-E | Maths, Langues          | Int. · équipe · faible · faible | Apprendre | Bac+5 · 2de GT                                 |
| Ingénieur(e) en robotique              | Conçoit et programme des robots                           | I-R-C | Maths, Sciences, Techno | Int. · équipe · faible · faible | Apprendre | Bac+5 · 2de GT                                 |
| Concepteur(trice) de jeux vidéo        | Invente les règles, les niveaux et l'univers d'un jeu     | A-I-E | Arts, Maths, Français   | Int. · équipe · faible · faible | Créer     | Bac+3 à +5 · 2de GT                            |
| UX/UI designer                         | Dessine des applis et des sites faciles à utiliser        | A-E-I | Arts, Techno, Français  | Int. · équipe · faible · un peu | Créer     | Bac+3 à +5 · 2de GT                            |

### 6. Agriculture, nature et animaux

| Métier                               | Au quotidien                                                     | Code  | Matières               | Cadre                            | Valeur    | Accès                                                  |
| ------------------------------------ | ---------------------------------------------------------------- | ----- | ---------------------- | -------------------------------- | --------- | ------------------------------------------------------ |
| Agriculteur(trice) / éleveur(se)     | Cultive, élève des animaux, gère son exploitation                | R-E-C | Sciences, Techno, EPS  | Ext. · seul · fort · faible      | Autonomie | CAPa ou bac pro agricole, puis BTSA · 2de pro agricole |
| Jardinier(ère) paysagiste            | Crée et entretient parcs et jardins                              | R-A-C | Sciences, Arts, EPS    | Ext. · équipe · fort · un peu    | Créer     | CAPa ou bac pro · CAP / 2de pro                        |
| Soigneur(se) animalier(ère)          | Nourrit et soigne les animaux d'un zoo ou d'un refuge            | R-S-I | Sciences, EPS          | Ext. · équipe · fort · un peu    | Aider     | CAPa ou bac pro, puis spécialisation · 2de pro         |
| Auxiliaire spécialisé(e) vétérinaire | Accueille les clients, aide le vétérinaire pendant les soins     | S-R-C | Sciences, Français     | Int. · équipe · modéré · fort    | Aider     | Formation ASV (niveau bac) · 2de GT ou pro             |
| Vétérinaire                          | Soigne les animaux de compagnie ou d'élevage                     | I-R-S | Sciences, Maths        | Mixte · équipe · modéré · fort   | Aider     | Bac+6 · 2de GT                                         |
| Technicien(ne) forestier(ère)        | Gère les forêts, choisit les arbres à couper ou planter          | R-I-C | Sciences, Histoire-géo | Ext. · seul · fort · faible      | Autonomie | Bac+2 (BTSA) · 2de pro ou GT                           |
| Ingénieur(e) agronome                | Améliore les cultures et l'alimentation de façon durable         | I-R-E | Sciences, Maths        | Mixte · équipe · faible · un peu | Apprendre | Bac+5 · 2de GT                                         |
| Écologue                             | Étudie faune et flore, mesure l'impact des projets sur la nature | I-R-C | Sciences, Histoire-géo | Mixte · équipe · modéré · faible | Apprendre | Bac+5 · 2de GT                                         |

### 7. Commerce, gestion et services

| Métier                    | Au quotidien                                             | Code  | Matières                 | Cadre                           | Valeur    | Accès                                   |
| ------------------------- | -------------------------------------------------------- | ----- | ------------------------ | ------------------------------- | --------- | --------------------------------------- |
| Vendeur(se)-conseil       | Accueille, conseille et vend en magasin                  | E-S-C | Français, Langues        | Int. · équipe · modéré · fort   | Gagner    | CAP ou bac pro commerce · CAP / 2de pro |
| Commercial(e)             | Trouve des clients et négocie des contrats               | E-C-S | Français, Langues, Maths | Mixte · seul · faible · fort    | Gagner    | Bac+2 (BTS NDRC) · 2de GT ou pro        |
| Conseiller(ère) bancaire  | Conseille les clients pour leur argent et leurs projets  | E-C-S | Maths, Français          | Int. · équipe · faible · fort   | Gagner    | Bac+2 à +5 · 2de GT                     |
| Agent(e) immobilier(ère)  | Fait visiter, vend et loue des logements                 | E-C-S | Français, Maths          | Mixte · seul · faible · fort    | Gagner    | Bac+2 (BTS) · 2de GT ou pro             |
| Chef(fe) d'entreprise     | Crée sa société, décide, recrute                         | E-C-A | Maths, Français, Langues | Mixte · équipe · modéré · fort  | Autonomie | Tous niveaux · toutes voies             |
| Comptable                 | Tient les comptes et prépare les bilans d'une entreprise | C-E-I | Maths, Français          | Int. · seul · faible · faible   | Sécurité  | Bac+2 à +3 (BTS, DCG) · 2de GT ou pro   |
| Assistant(e) de gestion   | Gère courrier, agendas, factures et dossiers             | C-E-S | Français, Maths          | Int. · équipe · faible · un peu | Sécurité  | Bac pro AGOrA puis BTS · 2de pro ou GT  |
| Coiffeur(se)              | Coupe, coiffe et conseille les clients                   | A-S-R | Arts                     | Int. · seul · modéré · fort     | Créer     | CAP puis BP · CAP / 2de pro             |
| Esthéticien(ne)           | Soigne la peau, maquille, conseille en beauté            | A-S-E | Arts, Sciences           | Int. · seul · modéré · fort     | Aider     | CAP ou bac pro · CAP / 2de pro          |
| Gestionnaire de paie      | Calcule les salaires et prépare les fiches de paie       | C-E-I | Maths, Français          | Int. · seul · faible · faible   | Sécurité  | Bac+2 (BTS) · 2de GT ou pro             |
| Contrôleur(se) de gestion | Suit les dépenses et aide la direction à décider         | C-I-E | Maths, Langues           | Int. · équipe · faible · faible | Gagner    | Bac+5 · 2de GT                          |

### 8. Arts, design et médias

| Métier                                         | Au quotidien                                                | Code  | Matières                        | Cadre                            | Valeur    | Accès                                                   |
| ---------------------------------------------- | ----------------------------------------------------------- | ----- | ------------------------------- | -------------------------------- | --------- | ------------------------------------------------------- |
| Graphiste                                      | Crée logos, affiches et visuels                             | A-R-E | Arts, Français                  | Int. · seul · faible · faible    | Créer     | Bac+3 (DN MADE) · 2de GT                                |
| Illustrateur(trice) / auteur(e) de BD          | Dessine pour des livres, des BD, des jeux                   | A-I-R | Arts, Français                  | Int. · seul · faible · faible    | Créer     | Bac+3 à +5 · 2de GT                                     |
| Styliste de mode                               | Imagine et dessine des vêtements                            | A-E-R | Arts, Techno                    | Int. · équipe · faible · faible  | Créer     | Bac+3 (DN MADE) · 2de GT ou bac pro couture             |
| Photographe                                    | Prend et retouche des photos                                | A-R-E | Arts, Techno                    | Mixte · seul · modéré · un peu   | Créer     | CAP, bac pro ou BTS · 2de pro ou GT                     |
| Monteur(se) vidéo / technicien(ne) audiovisuel | Filme, monte, règle le son et l'image                       | A-R-I | Arts, Techno                    | Int. · équipe · modéré · faible  | Créer     | Bac+2 (BTS audiovisuel) · 2de GT                        |
| Musicien(ne) / chanteur(se)                    | Compose, répète, joue en concert                            | A-E-S | Arts                            | Int. · équipe · modéré · fort    | Créer     | Conservatoire ou école, niveau variable · 2de GT ou TMD |
| Comédien(ne)                                   | Joue au théâtre, au cinéma, à la télé                       | A-E-S | Français, Arts                  | Int. · équipe · modéré · fort    | Créer     | École ou conservatoire, niveau variable · 2de GT        |
| Journaliste                                    | Enquête, interroge, raconte l'actualité                     | A-E-S | Français, Langues, Histoire-géo | Mixte · équipe · modéré · un peu | Apprendre | Bac+5 · 2de GT                                          |
| Chargé(e) de communication                     | Fait connaître une entreprise : réseaux sociaux, événements | E-A-S | Français, Langues, Arts         | Int. · équipe · faible · un peu  | Créer     | Bac+3 à +5 · 2de GT                                     |

### 9. Hôtellerie, restauration et alimentation

| Métier                                    | Au quotidien                                             | Code  | Matières                 | Cadre                           | Valeur    | Accès                                  |
| ----------------------------------------- | -------------------------------------------------------- | ----- | ------------------------ | ------------------------------- | --------- | -------------------------------------- |
| Cuisinier(ère)                            | Prépare les plats, de l'entrée au dessert                | R-A-E | Techno, Arts, EPS        | Int. · équipe · fort · faible   | Créer     | CAP ou bac pro cuisine · CAP / 2de pro |
| Pâtissier(ère)                            | Fabrique gâteaux, viennoiseries et chocolats             | R-A-C | Arts, Maths              | Int. · équipe · fort · faible   | Créer     | CAP · CAP / 2de pro                    |
| Boulanger(ère)                            | Pétrit et cuit le pain chaque jour                       | R-C-E | Techno, Maths            | Int. · équipe · fort · un peu   | Autonomie | CAP · CAP                              |
| Serveur(se) / commis de salle             | Accueille et sert les clients au restaurant              | E-S-R | Langues, Français, EPS   | Int. · équipe · fort · fort     | Aider     | CAP ou bac pro · CAP / 2de pro         |
| Réceptionniste d'hôtel                    | Accueille les clients, gère les réservations             | C-E-S | Langues, Français        | Int. · équipe · faible · fort   | Sécurité  | Bac pro puis BTS · 2de pro ou 2de STHR |
| Directeur(trice) d'hôtel ou de restaurant | Dirige les équipes, gère budget et qualité               | E-S-C | Langues, Maths, Français | Int. · équipe · modéré · fort   | Gagner    | Bac+3 à +5 · 2de STHR ou GT            |
| Diététicien(ne)                           | Conseille pour bien manger, adapte les menus aux malades | I-S-C | Sciences, Français       | Int. · seul · faible · fort     | Aider     | Bac+3 (BUT) · 2de GT                   |
| Technicien(ne) qualité en agroalimentaire | Contrôle l'hygiène et la qualité des aliments            | I-C-R | Sciences, Maths          | Int. · équipe · modéré · faible | Sécurité  | Bac+2 (BTS) · 2de GT ou pro            |

### 10. Transport, logistique et tourisme

| Métier                         | Au quotidien                                       | Code  | Matières                 | Cadre                           | Valeur    | Accès                                                |
| ------------------------------ | -------------------------------------------------- | ----- | ------------------------ | ------------------------------- | --------- | ---------------------------------------------------- |
| Conducteur(trice) routier(ère) | Transporte des marchandises en camion              | R-C-E | Histoire-géo, Techno     | Ext. · seul · modéré · faible   | Autonomie | CAP ou titre pro, permis poids lourd · CAP / 2de pro |
| Agent(e) logistique / cariste  | Reçoit, range et prépare les commandes en entrepôt | R-C-E | Maths, EPS               | Int. · équipe · fort · faible   | Sécurité  | CAP ou bac pro logistique · CAP / 2de pro            |
| Responsable logistique         | Organise stocks et transports pour livrer à temps  | E-C-I | Maths, Langues           | Int. · équipe · faible · un peu | Gagner    | Bac+3 à +5 · 2de GT ou pro                           |
| Pilote de ligne                | Pilote des avions de passagers                     | R-I-E | Maths, Sciences, Langues | Int. · équipe · faible · faible | Gagner    | Bac+3 à +5 (ENAC ou école privée) · 2de GT           |
| Contrôleur(se) aérien(ne)      | Guide les avions depuis la tour de contrôle        | I-C-E | Maths, Langues, Sciences | Int. · équipe · faible · faible | Sécurité  | Concours ENAC après bac+2 · 2de GT                   |
| Hôtesse de l'air / steward     | Veille à la sécurité et au confort des passagers   | S-E-C | Langues, EPS             | Int. · équipe · modéré · fort   | Apprendre | Bac + certificat CCA · 2de GT ou pro                 |
| Conseiller(ère) en voyages     | Conçoit et vend des séjours                        | E-S-C | Langues, Histoire-géo    | Int. · équipe · faible · fort   | Apprendre | Bac+2 (BTS tourisme) · 2de GT ou pro                 |

### 11. Sécurité, droit et administration

| Métier                     | Au quotidien                                                    | Code  | Matières                        | Cadre                           | Valeur   | Accès                                                       |
| -------------------------- | --------------------------------------------------------------- | ----- | ------------------------------- | ------------------------------- | -------- | ----------------------------------------------------------- |
| Policier(ère)              | Protège les habitants, enquête, intervient                      | R-S-E | EPS, Français                   | Mixte · équipe · fort · fort    | Aider    | Concours de gardien de la paix (niveau bac) · 2de GT ou pro |
| Gendarme                   | Assure la sécurité, surtout en zone rurale                      | R-S-E | EPS, Histoire-géo               | Mixte · équipe · fort · fort    | Sécurité | Concours de sous-officier (niveau bac) · 2de GT ou pro      |
| Sapeur-pompier             | Éteint les incendies, secourt les blessés                       | R-S-E | EPS, Sciences                   | Mixte · équipe · fort · fort    | Aider    | Concours ou volontariat (dès 16 ans) · toutes voies         |
| Militaire du rang          | Sert dans l'armée de terre, de l'air ou la marine               | R-C-E | EPS, Histoire-géo               | Ext. · équipe · fort · faible   | Sécurité | Engagement dès 17 ans, sans diplôme exigé · toutes voies    |
| Avocat(e)                  | Défend et conseille ses clients devant la justice               | E-I-S | Français, Histoire-géo, Langues | Int. · seul · faible · fort     | Gagner   | Bac+6 à +7 · 2de GT                                         |
| Magistrat(e) / juge        | Juge les affaires et rend les décisions                         | I-E-S | Français, Histoire-géo          | Int. · seul · faible · un peu   | Aider    | Bac+5 puis École nationale de la magistrature · 2de GT      |
| Assistant(e) juridique     | Prépare les dossiers d'un avocat ou d'un notaire                | C-E-I | Français, Histoire-géo          | Int. · équipe · faible · un peu | Sécurité | Bac+2 à +3 · 2de GT                                         |
| Agent(e) administratif(ve) | Traite les dossiers et accueille le public d'une administration | C-E-S | Français, Maths                 | Int. · équipe · faible · un peu | Sécurité | Concours de catégorie C ou bac pro AGOrA · 2de pro          |

### 12. Sciences et recherche

| Métier                        | Au quotidien                                         | Code  | Matières                         | Cadre                            | Valeur    | Accès                                    |
| ----------------------------- | ---------------------------------------------------- | ----- | -------------------------------- | -------------------------------- | --------- | ---------------------------------------- |
| Technicien(ne) de laboratoire | Réalise analyses et expériences                      | I-R-C | Sciences, Maths                  | Int. · équipe · modéré · faible  | Apprendre | Bac+2 à +3 (BTS, BUT) · 2de GT (bac STL) |
| Chercheur(se) en biologie     | Mène des expériences pour comprendre le vivant       | I-R-A | Sciences, Maths, Langues         | Int. · équipe · faible · faible  | Apprendre | Bac+8 · 2de GT                           |
| Ingénieur(e) chimiste         | Invente des matériaux et des produits plus sûrs      | I-R-C | Sciences, Maths                  | Int. · équipe · faible · faible  | Apprendre | Bac+5 · 2de GT                           |
| Ingénieur(e) biomédical(e)    | Conçoit et entretient les machines des hôpitaux      | I-R-S | Sciences, Maths, Techno          | Int. · équipe · modéré · un peu  | Aider     | Bac+5 · 2de GT                           |
| Astrophysicien(ne)            | Étudie les étoiles, les planètes, l'univers          | I-A-R | Maths, Sciences, Langues         | Int. · équipe · faible · faible  | Apprendre | Bac+8 · 2de GT                           |
| Météorologue                  | Analyse les données pour prévoir le temps            | I-C-R | Maths, Sciences, Histoire-géo    | Int. · équipe · faible · faible  | Apprendre | Bac+3 à +5 · 2de GT                      |
| Géologue                      | Étudie les roches, le sous-sol, les risques naturels | I-R-C | Sciences, Histoire-géo           | Mixte · équipe · modéré · faible | Apprendre | Bac+5 · 2de GT                           |
| Archéologue                   | Fouille et étudie les traces du passé                | I-A-R | Histoire-géo, Sciences, Français | Ext. · équipe · fort · faible    | Apprendre | Bac+5 à +8 · 2de GT                      |

**Équilibre du catalogue (vérifié par script, après rééquilibrage validé le 1er décembre).** 5 métiers à dominante C ont remplacé 5 doublons R (carrossier-peintre, conducteur d'engins, technicien en électronique, technicien d'usinage, agent de sécurité). En première lettre du code : R 26, I 22, S 17, A 13, E 12, C 10. Accès, d'après la première voie citée : 37 métiers par une voie courte (CAP, bac pro ou niveau bac), 38 à bac+2 ou +3, 25 à bac+5 ou plus. Le top 10 de Léa ci-dessous ne change pas. Un test unitaire vérifiera ces équilibres sur le fichier JSON.

## Exemple : le top 10 de Léa

Pour un profil Social-Artistique-Investigateur, l'algorithme propose surtout des métiers d'aide et d'éducation, puis des métiers artistiques ; résultat calculé par script sur le catalogue ci-dessus.

**Réponses de Léa.** Bloc A : S 15, A 13, I 11, E 9, C 7, R 6 sur 16, soit le code S-A-I. Matières : adore le français et les arts (4), aime les sciences, les langues et l'histoire-géo (3), peu les maths et le sport (2), pas la techno (1). Cadre : intérieur, en équipe, plutôt assise, contact public oui, valeur « aider ». Études : moyennes (bac+2 ou +3). Aucun domaine exclu.

| Rang | Métier                            | Code  | Score | Point fort                         | À savoir                                               |
| ---- | --------------------------------- | ----- | ----- | ---------------------------------- | ------------------------------------------------------ |
| 1    | Auxiliaire de puériculture        | S-A-C | 83    | Aider + créer avec les tout-petits | Travail debout une partie du temps                     |
| 2    | Professeur(e) de collège ou lycée | S-I-A | 82    | Ses trois types forts              | Plus d'études que prévu (concours à bac+3, puis 2 ans) |
| 3    | Esthéticien(ne)                   | A-S-E | 80    | Créer et prendre soin des autres   | Travail souvent seul en cabine                         |
| 4    | Éducateur(trice) spécialisé(e)    | S-E-A | 79    | Aider, bac+3 comme souhaité        | —                                                      |
| 5    | Professeur(e) des écoles          | S-A-E | 79    | Français et arts au quotidien      | Plus d'études que prévu                                |
| 6    | Infirmier / infirmière            | S-I-C | 79    | Aider, sciences, bac+3             | —                                                      |
| 7    | Coiffeur(se)                      | A-S-R | 77    | Créer au contact des clients       | Travail seul et debout                                 |
| 8    | Comédien(ne)                      | A-E-S | 77    | Français et arts                   | Valeur « créer » plutôt qu'« aider »                   |
| 9    | Musicien(ne) / chanteur(se)       | A-E-S | 77    | Arts au cœur du métier             | Valeur « créer » plutôt qu'« aider »                   |
| 10   | Diététicien(ne)                   | I-S-C | 73    | Sciences et conseil aux patients   | —                                                      |

La règle de diversité a joué : Psychologue (78) était 7e, mais c'était le 4e métier de la famille « Social, éducation et sport » ; il laisse sa place au diététicien. Coiffeur, comédien et musicien ont le même score : le coiffeur passe devant grâce à un meilleur accord RIASEC, puis l'ordre alphabétique départage les deux autres.

**Texte affiché pour le n° 6, Infirmier / infirmière :**

> **Pourquoi ce métier pour toi ?** Tu es surtout Sociale et Artistique, avec un goût pour comprendre (Investigatrice). Ce métier est S-I-C : on y passe ses journées à aider et écouter des personnes, en s'appuyant sur des connaissances scientifiques. Tu aimes les sciences et le français, deux matières utiles en école d'infirmiers. Il se pratique en équipe, en contact avec les patients, et répond à ce qui compte pour toi : aider les autres. Accès : diplôme d'État en 3 ans après le bac, en passant par une 2de générale et technologique, ce qui correspond à la durée d'études que tu envisages.

## Précautions et points à valider

Les élèves de 3e ont 14 ou 15 ans : l'appli doit collecter le minimum, demander l'accord d'un parent avant 15 ans, et présenter ses résultats comme des pistes, pas comme un verdict.

### Message affiché aux élèves

Avant le questionnaire et sur la page de résultats : « Ce test ne te dit pas quoi faire. Il te propose des métiers à découvrir à partir de tes goûts d'aujourd'hui, qui peuvent changer. Parles-en avec ton professeur principal, le ou la psychologue de l'Éducation nationale (psy-EN) de ton collège et ta famille. » Chaque fiche mène vers l'ONISEP pour approfondir.

### Données personnelles (RGPD)

- En France, un mineur de moins de 15 ans ne peut pas consentir seul à un service en ligne fondé sur le consentement : un titulaire de l'autorité parentale doit donner son accord avec lui (article 45 de la loi Informatique et Libertés, recommandation 4 de la CNIL). L'appli demande l'âge au premier lancement et, sous 15 ans, l'accord d'un parent.
- Données stockées : identifiant Firebase, âge déclaré, réponses et résultats. Pas de nom, pas de photo, pas d'adresse ; l'e-mail Google reste chez Firebase et n'est pas copié dans MongoDB.
- Bouton « Supprimer mon compte et mes réponses » ; suppression automatique 12 mois après la dernière connexion (durée à confirmer).
- Scénario e2e de sécurité exigé par la chaîne CI/CD : un élève ne peut jamais lire les réponses ou résultats d'un autre.
- À vérifier avant le code : beaucoup d'élèves de 14 ans ont un compte Google supervisé par leurs parents ou n'en ont pas. Si la connexion Google bloque trop d'élèves, Firebase propose aussi la connexion par lien envoyé par e-mail.

### Points à valider avant de coder

- [x] Les 24 activités du bloc A (à tester aussi sur 3 ou 4 élèves dès la première version en ligne)
- [x] Les pondérations 55 / 20 / 15 / 10 et le malus de 20 points
- [x] La règle des 3 métiers maximum par famille
- [x] Le rééquilibrage : 5 métiers à dominante C ajoutés, 5 métiers R retirés
- [x] Les 100 codes RIASEC et les voies d'accès (relecture par un psy-EN conseillée avant diffusion)
- [x] Accord parental sous 15 ans ; connexion Google, avec lien par e-mail en secours
- [x] Nom de travail : Boussole 3e

Une fois ces points validés, on passe à l'étape 1 de ta chaîne CI/CD : création du dépôt, des branches `dev` / `master` et du projet Jira, puis les questions et fiches deviennent des fichiers JSON testés.

## Sources

- [Nauta (2010), The development, evolution, and status of Holland's theory of vocational personalities](https://openbooks.library.baylor.edu/app/uploads/sites/23/2020/09/Nauta-2010.pdf) : validité du modèle, congruence, stabilité des intérêts
- [Guglielmi, Fraccaroli et Pombeni, Les intérêts professionnels selon le modèle hexagonal de Holland, L'orientation scolaire et professionnelle](https://core.ac.uk/download/224176538.pdf)
- [ONISEP, Idéo-Fiches métiers (data.gouv.fr, licence ODbL)](https://www.data.gouv.fr/datasets/ideo-fiches-metiers)
- [ONISEP, Préparer son orientation après la 3e](https://www.onisep.fr/orientation/le-college/que-faire-apres-la-3/preparer-son-orientation-apres-la-3)
- [Académie de Paris, Après la 3e](https://www.ac-paris.fr/apres-la-3e-124106)
- [France Travail, Répertoire opérationnel des métiers et des emplois (ROME)](https://www.francetravail.org/opendata/repertoire-operationnel-des-meti.html?type=article)
- [Travail-industrie.com, RIASEC et ROME : ce qui est officiel](https://travail-industrie.com/outils/test-reconversion-professionnelle)
- [CNIL, Recommandation 4 : consentement d'un parent pour les moins de 15 ans](https://cnil.fr/fr/recommandation-4-rechercher-le-consentement-dun-parent-pour-les-mineurs-de-moins-de-15-ans)
- O\*NET OnLine (ministère du Travail américain) : profils d'intérêts utilisés pour attribuer les codes RIASEC, métier par métier
