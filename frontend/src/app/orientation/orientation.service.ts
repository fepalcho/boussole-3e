import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import type {
  DernierResultat,
  Questionnaire,
  Reponses,
  Resultat,
  ResultatSauvegarde,
  TrancheAge,
} from './orientation.types';

@Injectable({ providedIn: 'root' })
export class OrientationService {
  private readonly http = inject(HttpClient);

  /** Dernier résultat calculé, affiché par la page des résultats. */
  readonly resultat = signal<Resultat | null>(null);
  /** Vrai si la sauvegarde attend l'accord d'un parent (élève de moins de 15 ans). */
  readonly enAttente = signal(false);

  questionnaire(): Observable<Questionnaire> {
    return this.http.get<Questionnaire>('/api/orientation/questionnaire');
  }

  /** Classement sans compte : rien n'est enregistré. */
  classer(reponses: Reponses): Observable<Resultat> {
    return this.http
      .post<Resultat>('/api/orientation/classement', reponses)
      .pipe(tap((r) => this.resultat.set(r)));
  }

  /**
   * Classement de l'élève connecté, sauvegardé pour qu'il le retrouve plus tard ; sous 15 ans, la
   * sauvegarde attend l'accord du parent dont l'e-mail est fourni.
   */
  enregistrer(
    reponses: Reponses,
    age: TrancheAge,
    emailParent?: string,
  ): Observable<ResultatSauvegarde> {
    return this.http
      .post<ResultatSauvegarde>('/api/moi/resultat', { reponses, age, emailParent })
      .pipe(
        tap((r) => {
          this.resultat.set(r);
          this.enAttente.set(r.statut === 'en_attente');
        }),
      );
  }

  /** Dernier résultat enregistré de l'élève connecté (404 s'il n'a ni résultat ni demande). */
  dernier(): Observable<DernierResultat> {
    return this.http.get<DernierResultat>('/api/moi/resultat').pipe(
      tap((r) => {
        this.resultat.set('recommandations' in r ? r : null);
        this.enAttente.set(r.statut === 'en_attente');
      }),
    );
  }

  /** Accord du parent, depuis le lien reçu par e-mail (sans compte). */
  confirmerAccord(jeton: string): Observable<unknown> {
    return this.http.post(`/api/accords/${encodeURIComponent(jeton)}`, {});
  }

  /** Droit à l'effacement : réponses, résultats et compte. */
  supprimerCompte(): Observable<void> {
    return this.http.delete<void>('/api/moi').pipe(tap(() => this.oublier()));
  }

  /** Efface le résultat affiché (déconnexion sur un ordinateur partagé). */
  oublier(): void {
    this.resultat.set(null);
    this.enAttente.set(false);
  }
}
