import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccordPage } from './accord';

describe('AccordPage', () => {
  let fixture: ComponentFixture<AccordPage>;
  let http: HttpTestingController;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccordPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(AccordPage);
    fixture.componentRef.setInput('jeton', 'jeton-du-lien');
    await fixture.whenStable();
    http = TestBed.inject(HttpTestingController);
    el = fixture.nativeElement as HTMLElement;
  });

  const confirmer = async (statut: number) => {
    el.querySelector('button')!.click();
    const req = http.expectOne('/api/accords/jeton-du-lien');
    expect(req.request.method).toBe('POST');
    if (statut === 200) req.flush({ statut: 'confirme' });
    else req.flush('', { status: statut, statusText: 'Erreur' });
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('n’envoie rien tant que le parent n’a pas cliqué', () => {
    expect(el.querySelector('h1')?.textContent).toBe('Accord parental');
    expect(el.textContent).toContain('article 45');
    http.expectNone('/api/accords/jeton-du-lien');
  });

  it('confirme l’accord', async () => {
    await confirmer(200);
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'Merci, votre accord est enregistré.',
    );
    expect(el.querySelector('button')).toBeNull();
  });

  it('signale un lien inconnu, utilisé ou expiré', async () => {
    await confirmer(404);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Ce lien n’est pas ou plus valable.',
    );
  });

  it('signale une autre erreur', async () => {
    await confirmer(503);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'L’enregistrement n’a pas abouti.',
    );
  });
});
