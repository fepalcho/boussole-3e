import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  template: `
    <section class="accueil">
      <h1>Boussole 3e</h1>
      <p class="chapo">
        40 questions sur tes goûts, environ 15 minutes, et 10 métiers à découvrir, chacun avec une
        explication de ce qui te correspond.
      </p>
      <a class="bouton" routerLink="/questionnaire">Commencer le questionnaire</a>
      <aside class="avertissement">
        <h2>Avant de commencer</h2>
        <p>
          Ce test ne te dit pas quoi faire. Il te propose des métiers à découvrir à partir de tes
          goûts d'aujourd'hui, qui peuvent changer. Parles-en avec ton professeur principal, le ou
          la psychologue de l'Éducation nationale (psy-EN) de ton collège et ta famille.
        </p>
        <p>Il n'y a pas de bonne ou de mauvaise réponse : réponds selon ce qui te plaît.</p>
      </aside>
    </section>
  `,
})
export class Accueil {}
