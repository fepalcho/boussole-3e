import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { resultat } from '../../testing/questionnaire.fixture';
import { OrientationService } from '../orientation/orientation.service';
import { ResultatsPage } from './resultats';
import { provideHttpClient } from '@angular/common/http';

async function afficher(avecResultat: boolean) {
  await TestBed.configureTestingModule({
    imports: [ResultatsPage],
    providers: [provideRouter([]), provideHttpClient()],
  }).compileComponents();
  if (avecResultat) TestBed.inject(OrientationService).resultat.set(resultat);
  const fixture = TestBed.createComponent(ResultatsPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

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
});
