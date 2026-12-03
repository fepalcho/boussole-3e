import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import type { Questionnaire, Reponses, Resultat } from './orientation.types';

@Injectable({ providedIn: 'root' })
export class OrientationService {
  private readonly http = inject(HttpClient);

  /** Dernier résultat calculé, affiché par la page des résultats. */
  readonly resultat = signal<Resultat | null>(null);

  questionnaire(): Observable<Questionnaire> {
    return this.http.get<Questionnaire>('/api/orientation/questionnaire');
  }

  /** Classement sans compte : rien n'est enregistré. */
  classer(reponses: Reponses): Observable<Resultat> {
    return this.http
      .post<Resultat>('/api/orientation/classement', reponses)
      .pipe(tap((r) => this.resultat.set(r)));
  }

  /** Classement de l'élève connecté : enregistré pour qu'il le retrouve plus tard. */
  enregistrer(reponses: Reponses): Observable<Resultat> {
    return this.http
      .post<Resultat>('/api/moi/resultat', reponses)
      .pipe(tap((r) => this.resultat.set(r)));
  }

  /** Dernier résultat enregistré de l'élève connecté (404 s'il n'en a pas). */
  dernier(): Observable<Resultat> {
    return this.http.get<Resultat>('/api/moi/resultat').pipe(tap((r) => this.resultat.set(r)));
  }

  /** Droit à l'effacement : réponses, résultats et compte. */
  supprimerCompte(): Observable<void> {
    return this.http.delete<void>('/api/moi').pipe(tap(() => this.oublier()));
  }

  /** Efface le résultat affiché (déconnexion sur un ordinateur partagé). */
  oublier(): void {
    this.resultat.set(null);
  }
}
