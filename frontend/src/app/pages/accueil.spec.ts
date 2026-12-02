import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Accueil } from './accueil';

describe('Accueil', () => {
  it('invite à commencer et rappelle que le test ne décide pas', async () => {
    await TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Accueil);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('Boussole 3e');
    expect(el.querySelector('a.bouton')?.textContent).toContain('Commencer le questionnaire');
    expect(el.textContent).toContain('Ce test ne te dit pas quoi faire.');
  });
});
