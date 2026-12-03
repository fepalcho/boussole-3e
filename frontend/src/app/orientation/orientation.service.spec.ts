import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { questionnaire, resultat } from '../../testing/questionnaire.fixture';
import { OrientationService } from './orientation.service';
import type { Reponses } from './orientation.types';

describe('OrientationService', () => {
  let service: OrientationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrientationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge le questionnaire', () => {
    let recu: unknown;
    service.questionnaire().subscribe((q) => (recu = q));
    http.expectOne('/api/orientation/questionnaire').flush(questionnaire);
    expect(recu).toEqual(questionnaire);
  });

  it('envoie les réponses et garde le résultat', () => {
    const reponses = { activites: {}, matieres: {}, cadre: {}, etudes: { exclus: [] } } as Reponses;
    service.classer(reponses).subscribe();
    const req = http.expectOne('/api/orientation/classement');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(reponses);
    req.flush(resultat);
    expect(service.resultat()).toEqual(resultat);
  });

  it('enregistre, recharge et supprime pour l’élève connecté', () => {
    const reponses = { activites: {}, matieres: {}, cadre: {}, etudes: { exclus: [] } } as Reponses;
    service.enregistrer(reponses, '15_ou_plus').subscribe();
    const post = http.expectOne('/api/moi/resultat');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ reponses, age: '15_ou_plus', emailParent: undefined });
    post.flush({ ...resultat, statut: 'enregistre' });
    expect(service.resultat()?.recommandations).toEqual(resultat.recommandations);
    expect(service.enAttente()).toBe(false);

    service.oublier();
    expect(service.resultat()).toBeNull();
    service.dernier().subscribe();
    http.expectOne('/api/moi/resultat').flush({ ...resultat, statut: 'enregistre' });
    expect(service.resultat()?.recommandations).toEqual(resultat.recommandations);

    service.supprimerCompte().subscribe();
    const del = http.expectOne('/api/moi');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
    expect(service.resultat()).toBeNull();
  });

  it('sous 15 ans : résultat affiché mais en attente de l’accord du parent', () => {
    const reponses = { activites: {}, matieres: {}, cadre: {}, etudes: { exclus: [] } } as Reponses;
    service.enregistrer(reponses, 'moins_de_15', 'parent@exemple.fr').subscribe();
    const post = http.expectOne('/api/moi/resultat');
    expect(post.request.body.emailParent).toBe('parent@exemple.fr');
    post.flush({ ...resultat, statut: 'en_attente' });
    expect(service.resultat()).not.toBeNull();
    expect(service.enAttente()).toBe(true);

    service.oublier();
    expect(service.enAttente()).toBe(false);
    service.dernier().subscribe();
    http.expectOne('/api/moi/resultat').flush({ statut: 'en_attente' });
    expect(service.resultat()).toBeNull();
    expect(service.enAttente()).toBe(true);
  });

  it('transmet l’accord du parent avec le jeton du lien', () => {
    service.confirmerAccord('abc_-1').subscribe();
    const req = http.expectOne('/api/accords/abc_-1');
    expect(req.request.method).toBe('POST');
    req.flush({ statut: 'confirme' });
  });
});
