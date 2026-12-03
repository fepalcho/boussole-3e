import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { fauxAuth } from '../testing/auth.fake';
import { App } from './app';
import { AuthService } from './auth/auth.service';
import { OrientationService } from './orientation/orientation.service';

describe('App', () => {
  async function afficher(connecte: boolean) {
    const auth = fauxAuth(connecte);
    const oublier = vi.fn();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: OrientationService, useValue: { oublier } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const rendre = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    const bouton = (t: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === t);
    return { auth, oublier, el, rendre, bouton };
  }

  it('affiche la marque et un lien d’évitement vers le contenu', async () => {
    const { el } = await afficher(false);
    expect(el.querySelector('.marque')?.textContent).toContain('Boussole 3e');
    expect(el.querySelector('a.evitement')?.getAttribute('href')).toBe('#contenu');
  });

  it('connecte avec Google, ou prévient si la connexion échoue', async () => {
    const { auth, el, rendre, bouton } = await afficher(false);
    auth.connexionGoogle.mockRejectedValueOnce(new Error('popup fermée'));
    bouton('Se connecter avec Google')!.click();
    await new Promise((r) => setTimeout(r));
    await rendre();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'La connexion n’a pas abouti',
    );
    bouton('Se connecter avec Google')!.click();
    await new Promise((r) => setTimeout(r));
    await rendre();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(el.textContent).toContain('Mes derniers résultats');
  });

  it('déconnecte, oublie le résultat affiché et revient à l’accueil', async () => {
    const { auth, oublier, rendre, bouton } = await afficher(true);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    bouton('Se déconnecter')!.click();
    await new Promise((r) => setTimeout(r));
    await rendre();
    expect(auth.deconnexion).toHaveBeenCalled();
    expect(oublier).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/']);
  });
});
