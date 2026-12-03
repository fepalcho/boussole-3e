import { defineConfig } from 'cypress';
import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';
import { MongoClient } from 'mongodb';

// Environnement de test : base jetable et émulateur Firebase Auth (projet « demo- », hors ligne).
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017';
const MONGODB_DB = process.env.MONGODB_DB ?? 'boussole_test';
const EMULATEUR = process.env.FIREBASE_AUTH_EMULATOR_URL ?? 'http://localhost:9099';
const PROJET = process.env.FIREBASE_PROJECT_ID ?? 'demo-boussole';
// Mailpit capture les e-mails envoyés par l'API (serveur SMTP de test, rien ne sort).
const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8025';

interface ResumeCourriel {
  ID: string;
}

const mailpit = async <T>(chemin: string, init?: RequestInit): Promise<T> => {
  const r = await fetch(`${MAILPIT}/api/v1/${chemin}`, init);
  if (!r.ok) throw new Error(`Mailpit : HTTP ${r.status}`);
  return (r.headers.get('content-type')?.includes('json') ? r.json() : null) as T;
};

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.feature',
    video: false,
    screenshotOnRunFailure: true,
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on('file:preprocessor', createBundler({ plugins: [createEsbuildPlugin(config)] }));
      on('task', {
        /** Vide la base de test et supprime les comptes de l'émulateur. */
        async reinitialiser() {
          const client = await MongoClient.connect(MONGODB_URI);
          try {
            await client.db(MONGODB_DB).dropDatabase();
          } finally {
            await client.close();
          }
          const r = await fetch(`${EMULATEUR}/emulator/v1/projects/${PROJET}/accounts`, {
            method: 'DELETE',
          });
          if (!r.ok) throw new Error(`Émulateur Auth : HTTP ${r.status}`);
          await mailpit('messages', { method: 'DELETE' });
          return null;
        },
        /** Nombre d'e-mails capturés par Mailpit. */
        async compterCourriels() {
          return (await mailpit<{ total: number }>('messages')).total;
        },
        /** Texte du dernier e-mail reçu par un destinataire (attend jusqu'à 10 s). */
        async dernierCourriel(destinataire: string) {
          for (let essai = 0; essai < 20; essai++) {
            const { messages } = await mailpit<{ messages: ResumeCourriel[] }>(
              `search?query=${encodeURIComponent(`to:"${destinataire}"`)}&limit=1`,
            );
            if (messages.length) {
              return (await mailpit<{ Text: string }>(`message/${messages[0].ID}`)).Text;
            }
            await new Promise((ok) => setTimeout(ok, 500));
          }
          throw new Error(`Aucun e-mail reçu par ${destinataire}`);
        },
        /** Nombre de résultats enregistrés dans la base de test. */
        async compterResultats() {
          const client = await MongoClient.connect(MONGODB_URI);
          try {
            return await client.db(MONGODB_DB).collection('resultats').countDocuments();
          } finally {
            await client.close();
          }
        },
        /** Jeton d'identité d'un élève connecté « avec Google » dans l'émulateur. */
        async jetonGoogle(eleve: { sub: string; email: string; nom: string }) {
          const idToken = JSON.stringify({
            sub: eleve.sub,
            email: eleve.email,
            email_verified: true,
            name: eleve.nom,
          });
          const r = await fetch(
            `${EMULATEUR}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo-cle`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                postBody: `id_token=${encodeURIComponent(idToken)}&providerId=google.com`,
                requestUri: 'http://localhost',
                returnSecureToken: true,
              }),
            },
          );
          if (!r.ok) throw new Error(`Émulateur Auth : HTTP ${r.status}`);
          return ((await r.json()) as { idToken: string }).idToken;
        },
      });
      return config;
    },
  },
});
