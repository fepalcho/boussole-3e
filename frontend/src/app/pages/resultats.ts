import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { OrientationService } from '../orientation/orientation.service';
import type { Jauge } from '../orientation/orientation.types';

const LIBELLE_JAUGE: Record<Jauge, string> = {
  tres_proche: 'Très proche de toi',
  proche: 'Proche de toi',
  a_explorer: 'À explorer',
};

const NOM_TYPE: Record<string, string> = {
  R: 'Réaliste',
  I: 'Investigateur',
  A: 'Artistique',
  S: 'Social',
  E: 'Entreprenant',
  C: 'Conventionnel',
};

@Component({
  selector: 'app-resultats',
  imports: [RouterLink],
  templateUrl: './resultats.html',
})
export class ResultatsPage {
  private readonly service = inject(OrientationService);
  protected readonly auth = inject(AuthService);
  protected readonly resultat = this.service.resultat;
  protected readonly enAttente = this.service.enAttente;
  protected readonly chargement = signal(false);
  /** Une seule tentative par affichage : un 404 ne doit pas relancer l'appel en boucle. */
  private tentee = false;

  constructor() {
    // Élève connecté qui revient plus tard : on recharge son dernier résultat enregistré.
    effect(() => {
      if (this.tentee || !this.auth.pret() || !this.auth.connecte() || this.resultat()) return;
      this.tentee = true;
      this.chargement.set(true);
      this.service.dernier().subscribe({
        next: () => this.chargement.set(false),
        error: () => this.chargement.set(false),
      });
    });
  }

  protected readonly jauge = (j: Jauge) => LIBELLE_JAUGE[j];
  protected readonly profil = (code: string[]) => code.map((t) => NOM_TYPE[t]).join(' · ');
}
