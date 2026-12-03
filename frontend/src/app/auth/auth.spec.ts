import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { fauxAuth } from '../../testing/auth.fake';
import { authInterceptor } from './auth.interceptor';
import { AuthService, type CrochetTest } from './auth.service';
import { PASSERELLE_FIREBASE, type PasserelleFirebase } from './passerelle-firebase';

describe('AuthService', () => {
  let rappel: (u: { displayName: string | null } | null) => void;
  const passerelle: PasserelleFirebase = {
    observer: (r) => {
      rappel = r;
    },
    connexionGoogle: vi.fn(async () => undefined),
    connexionJetonGoogle: vi.fn(async () => undefined),
    deconnexion: vi.fn(async () => undefined),
    jeton: vi.fn(async () => 'jeton-lea'),
  };
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: PASSERELLE_FIREBASE, useValue: passerelle }],
    });
    service = TestBed.inject(AuthService);
  });

  it('suit l’état de connexion restauré par Firebase', () => {
    expect(service.pret()).toBe(false);
    rappel({ displayName: 'Léa Martin' });
    expect([service.pret(), service.connecte(), service.prenom()]).toEqual([true, true, 'Léa']);
    rappel({ displayName: null });
    expect(service.prenom()).toBe('');
    rappel(null);
    expect([service.pret(), service.connecte(), service.prenom()]).toEqual([true, false, null]);
  });

  it('délègue connexion, déconnexion et jeton à Firebase', async () => {
    await service.connexionGoogle();
    await service.deconnexion();
    expect(await service.jeton()).toBe('jeton-lea');
    expect(passerelle.connexionGoogle).toHaveBeenCalled();
    expect(passerelle.deconnexion).toHaveBeenCalled();
  });

  it('expose un crochet de connexion pour les tests e2e avec l’émulateur', async () => {
    const crochet = (window as unknown as { __boussoleTest: CrochetTest }).__boussoleTest;
    await crochet.connexion('eleve-lea', 'lea@exemple.test', 'Léa');
    expect(passerelle.connexionJetonGoogle).toHaveBeenCalledWith(
      JSON.stringify({
        sub: 'eleve-lea',
        email: 'lea@exemple.test',
        email_verified: true,
        name: 'Léa',
      }),
    );
  });
});

describe('authInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  const auth = fauxAuth(true);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controle.verify());

  it('joint le jeton aux routes protégées seulement', async () => {
    http.get('/api/moi/resultat').subscribe();
    http.get('/api/orientation/questionnaire').subscribe();
    await Promise.resolve();
    await Promise.resolve();
    expect(controle.expectOne('/api/moi/resultat').request.headers.get('Authorization')).toBe(
      'Bearer jeton-lea',
    );
    expect(
      controle.expectOne('/api/orientation/questionnaire').request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('n’ajoute rien quand personne n’est connecté', async () => {
    auth.etat.set(false);
    http.delete('/api/moi').subscribe();
    await Promise.resolve();
    await Promise.resolve();
    expect(controle.expectOne('/api/moi').request.headers.has('Authorization')).toBe(false);
    auth.etat.set(true);
  });
});
