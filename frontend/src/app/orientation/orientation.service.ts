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

  classer(reponses: Reponses): Observable<Resultat> {
    return this.http
      .post<Resultat>('/api/orientation/classement', reponses)
      .pipe(tap((r) => this.resultat.set(r)));
  }
}
