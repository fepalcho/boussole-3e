import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';
import { OrientationService } from './orientation/orientation.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly orientation = inject(OrientationService);
  private readonly router = inject(Router);
  protected readonly erreur = signal('');

  protected async connexion(): Promise<void> {
    try {
      await this.auth.connexionGoogle();
      this.erreur.set('');
    } catch {
      this.erreur.set('La connexion n’a pas abouti. Réessaie.');
    }
  }

  protected async deconnexion(): Promise<void> {
    await this.auth.deconnexion();
    this.orientation.oublier();
    await this.router.navigate(['/']);
  }
}
