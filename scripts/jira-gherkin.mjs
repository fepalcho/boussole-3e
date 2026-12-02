#!/usr/bin/env node
// Vérifie que le Gherkin des stories Jira et celui des fichiers .feature sont identiques.
// - erreur si un scénario automatisé (.feature tagué @BOUS-n) diffère du bloc Gherkin de sa story ;
// - avertissement si une story contient du Gherkin qui n'est pas encore automatisé ;
// - étape ignorée (avertissement) si les secrets Jira sont absents (PR de fork, Dependabot…).
// Sans dépendance : Node 24 fournit fetch. Rien de dérivé d'un secret n'est écrit dans les journaux.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Normalise un texte Gherkin : fins de ligne, espaces en fin de ligne, lignes vides aux bords. */
export function normaliser(texte) {
  return texte
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .trim();
}

/** Premier bloc de code Gherkin (ou, à défaut, premier bloc de code) d'une description Jira (format ADF). */
export function gherkinDeDescription(adf) {
  const blocs = [];
  const parcourir = (noeud) => {
    if (!noeud || typeof noeud !== 'object') return;
    if (noeud.type === 'codeBlock') {
      const texte = (noeud.content ?? []).map((c) => c.text ?? '').join('');
      blocs.push({ langage: noeud.attrs?.language ?? '', texte });
    }
    for (const enfant of noeud.content ?? []) parcourir(enfant);
  };
  parcourir(adf);
  const bloc = blocs.find((b) => b.langage === 'gherkin') ?? blocs[0];
  return bloc ? bloc.texte : null;
}

/** Clé Jira déclarée en tag dans un fichier .feature (ex. @BOUS-2), ou null. */
export function cleDuFeature(contenu, prefixe) {
  const m = contenu.match(new RegExp(`^\\s*@(${prefixe}-\\d+)\\b`, 'm'));
  return m ? m[1] : null;
}

/** Première ligne qui diffère, pour un message d'erreur utile. */
export function premiereDifference(attendu, obtenu) {
  const a = attendu.split('\n');
  const b = obtenu.split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return { ligne: i + 1, jira: a[i] ?? '(rien)', feature: b[i] ?? '(rien)' };
  }
  return null;
}

/** Compare les fichiers .feature et les stories : renvoie erreurs et avertissements. */
export function comparer(features, stories) {
  const erreurs = [];
  const avertissements = [];
  const automatisees = new Set();
  for (const f of features) {
    if (!f.cle) {
      erreurs.push(`${f.chemin} : aucun tag @CLE-n en tête de fichier`);
      continue;
    }
    automatisees.add(f.cle);
    const story = stories.get(f.cle);
    if (!story) {
      erreurs.push(`${f.chemin} : la story ${f.cle} est introuvable dans Jira`);
      continue;
    }
    if (story.gherkin === null) {
      erreurs.push(`${f.chemin} : la story ${f.cle} ne contient pas de bloc Gherkin`);
      continue;
    }
    const jira = normaliser(story.gherkin);
    const feature = normaliser(f.contenu);
    if (jira !== feature) {
      const d = premiereDifference(jira, feature);
      erreurs.push(
        `${f.chemin} diffère de ${f.cle} (ligne ${d.ligne})\n    Jira    : ${d.jira}\n    feature : ${d.feature}`,
      );
    }
  }
  for (const [cle, story] of stories) {
    if (story.gherkin !== null && !automatisees.has(cle)) {
      avertissements.push(
        `${cle} contient des scénarios Gherkin qui ne sont pas encore automatisés`,
      );
    }
  }
  return { erreurs, avertissements };
}

function lireFeatures(dossier, prefixe) {
  const fichiers = [];
  const parcourir = (d) => {
    for (const nom of readdirSync(d)) {
      const chemin = join(d, nom);
      if (statSync(chemin).isDirectory()) parcourir(chemin);
      else if (nom.endsWith('.feature')) {
        const contenu = readFileSync(chemin, 'utf8');
        fichiers.push({ chemin, contenu, cle: cleDuFeature(contenu, prefixe) });
      }
    }
  };
  parcourir(dossier);
  return fichiers;
}

async function principal() {
  const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;
  const prefixe = process.env.JIRA_PROJECT_KEY ?? 'BOUS';
  const dossier = process.env.FEATURES_DIR ?? 'e2e/cypress/e2e';

  if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
    console.log('::warning::Secrets Jira absents : vérification Gherkin ignorée.');
    return 0;
  }

  const entetes = {
    Authorization: `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64')}`,
    Accept: 'application/json',
  };
  const appel = async (chemin) => {
    const r = await fetch(`${JIRA_BASE_URL}${chemin}`, { headers: entetes });
    if (!r.ok) throw new Error(`HTTP ${r.status} sur ${chemin.split('?')[0]}`);
    return r.json();
  };

  // Un 404 de l'API Jira vient souvent d'un problème d'identité : on vérifie d'abord le compte.
  try {
    await appel('/rest/api/3/myself');
  } catch (e) {
    console.log(
      `::error::Connexion à Jira refusée (${e.message}). Vérifie JIRA_EMAIL et que JIRA_API_TOKEN est un jeton classique (pas « avec périmètres »).`,
    );
    return 1;
  }

  const jql = encodeURIComponent(`project = ${prefixe} AND issuetype = Story`);
  const res = await appel(`/rest/api/3/search/jql?jql=${jql}&fields=description&maxResults=100`);
  const stories = new Map(
    res.issues.map((i) => [i.key, { gherkin: gherkinDeDescription(i.fields.description) }]),
  );

  const features = lireFeatures(dossier, prefixe);
  const { erreurs, avertissements } = comparer(features, stories);

  console.log(`${features.length} fichier(s) .feature, ${stories.size} story(s) ${prefixe}.`);
  for (const a of avertissements) console.log(`::warning::${a}`);
  for (const e of erreurs) console.log(`::error::${e.replace(/\n/g, '%0A')}`);
  if (erreurs.length === 0) console.log('Gherkin identique entre Jira et les fichiers .feature.');
  return erreurs.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().then(
    (code) => process.exit(code),
    (e) => {
      console.log(`::error::${e.message}`);
      process.exit(1);
    },
  );
}
