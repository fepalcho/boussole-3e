import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { fauxAuth } from '../../testing/auth.fake';
import { AuthService } from '../auth/auth.service';
import { OrientationService } from '../orientation/orientation.service';
import { ComptePage } from './compte';

describe('ComptePage', () => {
  let suppression: Subject<void>;
  let auth: ReturnType<typeof fauxAuth>;

  async function afficher(connecte: boolean) {
    suppression = new Subject<void>();
    auth = fauxAuth(connecte);
    await TestBed.configureTestingModule({
      imports: [ComptePage],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: OrientationService, useValue: { supprimerCompte: () => suppression } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ComptePage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const bouton = (t: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === t)!;
    const rendre = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { el, bouton, rendre };
  }

  it('invite à se connecter quand personne ne l’est', async () => {
    const { el } = await afficher(false);
    expect(el.textContent).toContain('Connecte-toi avec Google');
  });

  it('demande confirmation, permet d’annuler, puis supprime et déconnecte', async () => {
    const { el, bouton, rendre } = await afficher(true);
    expect(el.textContent).toContain('Ni ton nom, ni ton adresse e-mail.');

    bouton('Supprimer mon compte et mes réponses').click();
    await rendre();
    bouton('Annuler').click();
    await rendre();
    bouton('Supprimer mon compte et mes réponses').click();
    await rendre();
    bouton('Oui, tout supprimer').click();
    await rendre();
    expect(bouton('Oui, tout supprimer').disabled).toBe(true);

    suppression.next();
    await new Promise((r) => setTimeout(r));
    await rendre();
    expect(auth.deconnexion).toHaveBeenCalled();
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'Ton compte et tes réponses ont été supprimés.',
    );
  });

  it('prévient si la suppression échoue', async () => {
    const { el, bouton, rendre } = await afficher(true);
    bouton('Supprimer mon compte et mes réponses').click();
    await rendre();
    bouton('Oui, tout supprimer').click();
    suppression.error(new Error('500'));
    await rendre();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('La suppression n');
  });
});
