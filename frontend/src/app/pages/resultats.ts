import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  protected readonly resultat = inject(OrientationService).resultat;
  protected readonly jauge = (j: Jauge) => LIBELLE_JAUGE[j];
  protected readonly profil = (code: string[]) => code.map((t) => NOM_TYPE[t]).join(' · ');
}
