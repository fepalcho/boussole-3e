import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

/** Routes de l'API qui exigent l'élève connecté. Le jeton n'est envoyé qu'à celles-ci. */
const PROTEGEES = ['/api/moi', '/api/resultats'];

export const authInterceptor: HttpInterceptorFn = (requete, suivant) => {
  if (!PROTEGEES.some((p) => requete.url.startsWith(p))) return suivant(requete);
  return from(inject(AuthService).jeton()).pipe(
    switchMap((jeton) =>
      suivant(
        jeton ? requete.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }) : requete,
      ),
    ),
  );
};
