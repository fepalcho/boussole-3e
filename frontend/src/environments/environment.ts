/**
 * Développement et tests (local, CI) : projet Firebase « demo- » et émulateur Auth hors ligne.
 * Aucune clé réelle : les valeurs de production arrivent avec le déploiement (BOUS-3).
 */
export const environment = {
  firebase: {
    apiKey: 'demo-cle',
    authDomain: 'demo-boussole.firebaseapp.com',
    projectId: 'demo-boussole',
  },
  emulateurAuth: 'http://127.0.0.1:9099' as string | null,
};
