import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { questionnaire, resultat } from '../../testing/questionnaire.fixture';
import { OrientationService } from '../orientation/orientation.service';
import type { Reponses } from '../orientation/orientation.types';
import { QuestionnairePage, construireEtapes } from './questionnaire';
import { fauxAuth } from '../../testing/auth.fake';
import { AuthService } from '../auth/auth.service';

describe('construireEtapes', () => {
  it('fait une étape par bloc et remplace « familles » par les 12 familles', () => {
    const etapes = construireEtapes(questionnaire);
    expect(etapes.map((e) => e.questions.length)).toEqual([2, 1, 1, 2]);
    expect(etapes[0].questions[0]).toMatchObject({ id: 'A1', bloc: 'activites', champ: 'A1' });
    expect(etapes[1].questions[0]).toMatchObject({ id: 'B1', champ: 'maths' });
    const d3 = etapes[3].questions[1];
    expect(d3.multiple).toBe(true);
    expect(d3.options).toEqual([
      { valeur: 'sante', libelle: 'Santé' },
      { valeur: 'btp', libelle: 'Bâtiment et travaux publics' },
    ]);
  });
});

describe('QuestionnairePage', () => {
  let fixture: ComponentFixture<QuestionnairePage>;
  let el: HTMLElement;
  let envoye: Reponses | undefined;
  let reponseApi: Observable<typeof resultat>;
  const navigate = vi.fn();

  let route: string | undefined;
  async function monter(
    chargement: Observable<typeof questionnaire> = of(questionnaire),
    connecte = false,
  ) {
    route = undefined;
    envoye = undefined;
    reponseApi = of(resultat);
    navigate.mockReset();
    await TestBed.configureTestingModule({
      imports: [QuestionnairePage],
      providers: [
        {
          provide: OrientationService,
          useValue: {
            questionnaire: () => chargement,
            classer: (r: Reponses) => {
              envoye = r;
              route = 'classer';
              return reponseApi;
            },
            enregistrer: (r: Reponses) => {
              envoye = r;
              route = 'enregistrer';
              return reponseApi;
            },
          },
        },
        { provide: Router, useValue: { navigate } },
        { provide: AuthService, useValue: fauxAuth(connecte) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(QuestionnairePage);
    await fixture.whenStable();
    el = fixture.nativeElement as HTMLElement;
  }

  const rendu = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const cocher = (question: string, libelle: string) => {
    const groupe = [...el.querySelectorAll('fieldset')].find(
      (f) => f.querySelector('legend')?.textContent === question,
    )!;
    const option = [...groupe.querySelectorAll('label')].find((l) =>
      l.textContent?.includes(libelle),
    )!;
    option.querySelector('input')!.click();
  };
  const bouton = (texte: string) =>
    [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === texte)!;
  const alerte = () => el.querySelector('[role="alert"]')?.textContent?.trim();

  it('bloque l’étape tant qu’il manque des réponses, au singulier comme au pluriel', async () => {
    await monter();
    expect(el.querySelector('h1')?.textContent).toBe('Est-ce que tu aimerais…');
    bouton('Étape suivante').click();
    await rendu();
    expect(alerte()).toBe('Il reste 2 questions sans réponse.');
    expect(el.querySelectorAll('fieldset.manquante')).toHaveLength(2);

    cocher('Réparer un vélo', 'Beaucoup');
    bouton('Étape suivante').click();
    await rendu();
    expect(alerte()).toBe('Il reste 1 question sans réponse.');
    expect(el.querySelectorAll('fieldset.manquante')).toHaveLength(1);
  });

  it('parcourt les 4 étapes, revient en arrière et envoie les réponses', async () => {
    await monter();
    cocher('Réparer un vélo', 'Beaucoup');
    cocher('Faire une expérience', 'Pas du tout');
    bouton('Étape suivante').click();
    await rendu();

    expect(el.querySelector('h1')?.textContent).toBe('Est-ce que tu aimes cette matière ?');
    bouton('Étape précédente').click();
    await rendu();
    expect(el.querySelector('h1')?.textContent).toBe('Est-ce que tu aimerais…');
    const coche = el.querySelector<HTMLInputElement>('input[name="A1"][value="3"]')!;
    expect(coche.checked).toBe(true);
    bouton('Étape suivante').click();
    await rendu();

    cocher('Mathématiques', 'Un peu');
    bouton('Étape suivante').click();
    await rendu();
    cocher('Où aimerais-tu travailler ?', 'Plutôt dehors');
    bouton('Étape suivante').click();
    await rendu();

    cocher('Combien de temps d’études ?', 'Court');
    cocher('Des domaines qui ne t’intéressent pas ?', 'Santé');
    cocher('Des domaines qui ne t’intéressent pas ?', 'Bâtiment');
    cocher('Des domaines qui ne t’intéressent pas ?', 'Santé'); // décoche
    await rendu();
    bouton('Voir mes métiers').click();
    await rendu();

    expect(envoye).toEqual({
      activites: { A1: 3, A5: 1 },
      matieres: { maths: 2 },
      cadre: { lieu: 'exterieur' },
      etudes: { duree: 'court', exclus: ['btp'] },
    });
    expect(navigate).toHaveBeenCalledWith(['/resultats']);
  });

  it('prévient si le calcul échoue', async () => {
    await monter();
    reponseApi = throwError(() => new Error('500'));
    const page = fixture.componentInstance as unknown as {
      index: { set(i: number): void };
      reponses: { set(r: Record<string, string>): void };
    };
    page.reponses.set({ D1: 'court' });
    page.index.set(3);
    await rendu();
    bouton('Voir mes métiers').click();
    await rendu();
    expect(alerte()).toBe('Le calcul n’a pas abouti. Réessaie dans un instant.');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('prévient si le questionnaire ne se charge pas', async () => {
    await monter(throwError(() => new Error('réseau')));
    expect(alerte()).toBe('Le questionnaire n’a pas pu être chargé. Recharge la page.');
  });

  it('affiche un message de chargement en attendant l’API', async () => {
    await monter(new Observable());
    expect(el.textContent).toContain('Chargement du questionnaire…');
  });

  it('enregistre le résultat quand l’élève est connecté', async () => {
    await monter(of(questionnaire), true);
    const page = fixture.componentInstance as unknown as {
      index: { set(i: number): void };
      reponses: { set(r: Record<string, string>): void };
    };
    page.reponses.set({ D1: 'court' });
    page.index.set(3);
    await rendu();
    bouton('Voir mes métiers').click();
    await rendu();
    expect(route).toBe('enregistrer');
    expect(navigate).toHaveBeenCalledWith(['/resultats']);
  });
});
