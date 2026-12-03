import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { OrientationService } from '../orientation/orientation.service';

type Etat = 'repos' | 'envoi' | 'confirme' | 'invalide' | 'erreur';

/** Page ouverte par le parent depuis l'e-mail : l'accord n'est donné qu'au clic sur le bouton. */
@Component({
  selector: 'app-accord',
  template: `
    <section class="accord-page">
      <h1>Accord parental</h1>
      @if (etat() === 'confirme') {
        <p role="status" class="succes">
          Merci, votre accord est enregistré. Les résultats de votre enfant sont sauvegardés sur son
          compte.
        </p>
      } @else {
        <p>
          Votre enfant a répondu au questionnaire d’orientation Boussole 3e. Comme il ou elle a
          moins de 15 ans, la sauvegarde de ses résultats demande votre accord (article 45 de la loi
          Informatique et Libertés).
        </p>
        <p>
          Seront conservés : ses réponses au questionnaire et ses 10 pistes de métiers, rattachées à
          son compte Google, sans nom, e-mail ni photo. Votre enfant peut tout supprimer à tout
          moment depuis « Mon compte ».
        </p>
        <button type="button" class="bouton" [disabled]="etat() === 'envoi'" (click)="confirmer()">
          Je donne mon accord
        </button>
        <p class="petit">
          Si vous ne souhaitez pas donner votre accord, fermez simplement cette page.
        </p>
        @if (etat() === 'invalide') {
          <p role="alert" class="alerte">
            Ce lien n’est pas ou plus valable. Votre enfant peut refaire une demande depuis Boussole
            3e.
          </p>
        } @else if (etat() === 'erreur') {
          <p role="alert" class="alerte">
            L’enregistrement n’a pas abouti. Réessayez dans un instant.
          </p>
        }
      }
    </section>
  `,
})
export class AccordPage {
  private readonly service = inject(OrientationService);
  /** Jeton du lien, lu dans l'URL /accord/:jeton (liaison des paramètres de route). */
  readonly jeton = input.required<string>();
  protected readonly etat = signal<Etat>('repos');

  protected confirmer(): void {
    this.etat.set('envoi');
    this.service.confirmerAccord(this.jeton()).subscribe({
      next: () => this.etat.set('confirme'),
      error: (e: HttpErrorResponse) => this.etat.set(e.status === 404 ? 'invalide' : 'erreur'),
    });
  }
}
