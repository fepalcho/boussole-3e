import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  it('affiche la marque et un lien d’évitement vers le contenu', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.marque')?.textContent).toContain('Boussole 3e');
    expect(el.querySelector('a.evitement')?.getAttribute('href')).toBe('#contenu');
  });
});
