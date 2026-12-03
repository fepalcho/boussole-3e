import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants.js';
import { AuthGuard, UtilisateurConnecte } from './auth.guard.js';
import type { VerificateurJeton } from './verificateur-jeton.js';

const verifyIdToken = vi.fn();
const deleteUser = vi.fn();
vi.mock('firebase-admin/app', () => ({ getApps: () => [], initializeApp: vi.fn(() => ({})) }));
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ verifyIdToken, deleteUser }) }));

const contexte = (requete: object) =>
  ({ switchToHttp: () => ({ getRequest: () => requete }) }) as unknown as ExecutionContext;

const verificateur: VerificateurJeton = {
  verifier: async (jeton) => {
    if (jeton !== 'bon') throw new Error('jeton invalide');
    return { uid: 'lea' };
  },
  supprimerCompte: async () => undefined,
};

describe('AuthGuard', () => {
  const garde = new AuthGuard(verificateur);

  it('dépose l’élève sur la requête quand le jeton est valide', async () => {
    const requete: { headers: object; utilisateur?: object } = {
      headers: { authorization: 'Bearer bon' },
    };
    await expect(garde.canActivate(contexte(requete))).resolves.toBe(true);
    expect(requete.utilisateur).toEqual({ uid: 'lea' });
  });

  it.each([
    ['sans en-tête', {}],
    ['avec un autre schéma', { authorization: 'Basic bon' }],
    ['sans jeton', { authorization: 'Bearer' }],
    ['avec un jeton invalide', { authorization: 'Bearer mauvais' }],
  ])('refuse (401) %s', async (_, headers) => {
    await expect(garde.canActivate(contexte({ headers }))).rejects.toThrow(UnauthorizedException);
  });
});

describe('UtilisateurConnecte', () => {
  it('lit l’élève déposé par la garde', () => {
    class Hote {
      route(@UtilisateurConnecte() _u: unknown) {}
    }
    const meta = Reflect.getMetadata(ROUTE_ARGS_METADATA, Hote, 'route') as Record<
      string,
      { factory: (d: unknown, c: ExecutionContext) => unknown }
    >;
    const { factory } = Object.values(meta)[0];
    expect(factory(undefined, contexte({ utilisateur: { uid: 'tom' } }))).toEqual({ uid: 'tom' });
  });
});

describe('FirebaseVerificateur', () => {
  it('vérifie le jeton et supprime le compte via firebase-admin', async () => {
    const { FirebaseVerificateur } = await import('./firebase-verificateur.js');
    const v = new FirebaseVerificateur();
    verifyIdToken.mockResolvedValue({ uid: 'lea', email: 'lea@exemple.test' });
    await expect(v.verifier('jeton')).resolves.toEqual({ uid: 'lea' });
    await v.supprimerCompte('lea');
    expect(deleteUser).toHaveBeenCalledWith('lea');
  });
});
