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
});
