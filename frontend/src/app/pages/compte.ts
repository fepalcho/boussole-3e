import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { OrientationService } from '../orientation/orientation.service';

type Etat = 'repos' | 'confirmation' | 'suppression' | 'supprime' | 'erreur';

@Component({
  selector: 'app-compte',
  template: `
    <section class="compte-page">
      <h1>Mon compte</h1>
      @if (etat() === 'supprime') {
        <p role="status" class="succes">Ton compte et tes réponses ont été supprimés.</p>
      } @else if (auth.connecte()) {
        <p>
          Nous gardons seulement ce qu'il faut pour te montrer tes résultats : un identifiant
          technique, tes réponses au questionnaire et tes pistes de métiers. Ni ton nom, ni ton
          adresse e-mail.
        </p>
        <h2>Supprimer mes données</h2>
        <p>Tu peux tout effacer à tout moment. Ce n'est pas réversible.</p>
        @if (etat() === 'confirmation' || etat() === 'suppression') {
          <div class="confirmation" role="group" aria-labelledby="titre-confirmation">
            <p id="titre-confirmation">
              Tout supprimer : ton compte, tes réponses et tes résultats ?
            </p>
            <button
              type="button"
              class="danger"
              [disabled]="etat() === 'suppression'"
              (click)="supprimer()"
            >
              Oui, tout supprimer
            </button>
            <button type="button" class="secondaire" (click)="etat.set('repos')">Annuler</button>
          </div>
        } @else {
          <button type="button" class="secondaire" (click)="etat.set('confirmation')">
            Supprimer mon compte et mes réponses
          </button>
        }
        @if (etat() === 'erreur') {
          <p role="alert" class="alerte">
            La suppression n'a pas abouti. Réessaie dans un instant.
          </p>
        }
      } @else {
        <p>Connecte-toi avec Google (bouton en haut de la page) pour gérer ton compte.</p>
      }
    </section>
  `,
})
export class ComptePage {
  protected readonly auth = inject(AuthService);
  private readonly orientation = inject(OrientationService);
  protected readonly etat = signal<Etat>('repos');

  protected supprimer(): void {
    this.etat.set('suppression');
    this.orientation.supprimerCompte().subscribe({
      next: async () => {
        // Le compte n'existe plus côté serveur : on ferme aussi la session dans le navigateur.
        await this.auth.deconnexion();
        this.etat.set('supprime');
      },
      error: () => this.etat.set('erreur'),
    });
  }
}
