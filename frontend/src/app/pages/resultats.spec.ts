import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { resultat } from '../../testing/questionnaire.fixture';
import { OrientationService } from '../orientation/orientation.service';
import { ResultatsPage } from './resultats';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fauxAuth } from '../../testing/auth.fake';
import { AuthService } from '../auth/auth.service';

async function afficher(avecResultat: boolean, connecte = false) {
  await TestBed.configureTestingModule({
    imports: [ResultatsPage],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: AuthService, useValue: fauxAuth(connecte) },
    ],
  }).compileComponents();
  if (avecResultat) TestBed.inject(OrientationService).resultat.set(resultat);
  fixture = TestBed.createComponent(ResultatsPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

let fixture: ComponentFixture<ResultatsPage>;
const rendu = async () => {
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe('ResultatsPage', () => {
  it('affiche les métiers avec leur explication', async () => {
    const el = await afficher(true);
    expect(el.querySelector('h1')?.textContent).toBe('Tes 10 pistes de métiers');
    expect(el.textContent).toContain('Social · Artistique · Investigateur');
    const carte = el.querySelector('ol[aria-label="Métiers proposés"] > li')!;
    expect(carte.querySelector('h2')?.textContent).toBe('Auxiliaire de puériculture');
    expect(carte.textContent).toContain('Très proche de toi · code S-A-C');
    expect(carte.textContent).toContain('Pourquoi ce métier pour toi ?');
    expect(carte.querySelectorAll('.a-savoir li')).toHaveLength(1);
  });

  it('renvoie vers le questionnaire quand il n’y a pas encore de résultat', async () => {
    const el = await afficher(false);
    expect(el.querySelector('h1')?.textContent).toBe('Pas encore de résultats');
  });

  it('propose de se connecter pour retrouver ses résultats', async () => {
    const el = await afficher(true);
    expect(el.textContent).toContain('pour retrouver tes résultats plus tard');
  });

  it('recharge le dernier résultat de l’élève connecté', async () => {
    const el = await afficher(false, true);
    expect(el.textContent).toContain('Chargement de tes résultats…');
    TestBed.inject(HttpTestingController).expectOne('/api/moi/resultat').flush(resultat);
    expect((await rendu()).querySelector('h1')?.textContent).toBe('Tes 10 pistes de métiers');
  });

  it('affiche « pas encore de résultats » si l’élève connecté n’en a aucun', async () => {
    await afficher(false, true);
    TestBed.inject(HttpTestingController)
      .expectOne('/api/moi/resultat')
      .flush('Aucun', { status: 404, statusText: 'Not Found' });
    expect((await rendu()).querySelector('h1')?.textContent).toBe('Pas encore de résultats');
  });

  it('signale la sauvegarde en attente juste après le questionnaire', async () => {
    const el = await afficher(true, true);
    TestBed.inject(OrientationService).enAttente.set(true);
    expect((await rendu()).textContent).toContain('Un e-mail a été envoyé à ton parent.');
    expect(el.querySelector('h1')?.textContent).toBe('Tes 10 pistes de métiers');
  });

  it('indique à l’élève qui revient que l’accord de son parent est attendu', async () => {
    await afficher(false, true);
    TestBed.inject(HttpTestingController)
      .expectOne('/api/moi/resultat')
      .flush({ statut: 'en_attente' });
    expect((await rendu()).querySelector('h1')?.textContent).toBe(
      'En attente de l’accord de ton parent',
    );
  });
});
