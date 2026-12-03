import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { OrientationService } from '../orientation/orientation.service';
import type {
  Questionnaire as Contenu,
  Reponses,
  TrancheAge,
} from '../orientation/orientation.types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Bloc = 'activites' | 'matieres' | 'cadre' | 'etudes';

export interface Question {
  id: string;
  bloc: Bloc;
  champ: string;
  texte: string;
  options: { valeur: string | number; libelle: string }[];
  multiple: boolean;
}

export interface Etape {
  titre: string;
  intro: string;
  questions: Question[];
}

/** Transforme le contenu servi par l'API en 4 étapes, une par bloc. */
export function construireEtapes(c: Contenu): Etape[] {
  const echelle = c.echelle;
  const choix = (bloc: Bloc, q: Contenu['cadre'][number]): Question => ({
    id: q.id,
    bloc,
    champ: q.champ,
    texte: q.texte,
    options:
      q.options === 'familles'
        ? c.familles.map((f) => ({ valeur: f.id, libelle: f.libelle }))
        : q.options,
    multiple: q.multiple === true,
  });
  return [
    {
      titre: 'Est-ce que tu aimerais…',
      intro: 'Pour chaque activité, dis si elle te plairait.',
      questions: c.activites.map((a) => ({
        id: a.id,
        bloc: 'activites',
        champ: a.id,
        texte: a.texte,
        options: echelle,
        multiple: false,
      })),
    },
    {
      titre: 'Est-ce que tu aimes cette matière ?',
      intro: 'On parle de goût, pas de notes : tu peux aimer une matière sans y briller.',
      questions: c.matieres.map((m) => ({
        id: m.id,
        bloc: 'matieres',
        champ: m.matiere,
        texte: m.libelle,
        options: echelle,
        multiple: false,
      })),
    },
    {
      titre: 'Ton cadre de travail',
      intro: 'Imagine-toi dans quelques années, au travail.',
      questions: c.cadre.map((q) => choix('cadre', q)),
    },
    {
      titre: 'Tes études',
      intro: 'Tu peux changer d’avis plus tard : réponds selon ce que tu penses aujourd’hui.',
      questions: c.etudes.map((q) => choix('etudes', q)),
    },
  ];
}

@Component({
  selector: 'app-questionnaire',
  templateUrl: './questionnaire.html',
})
export class QuestionnairePage {
  private readonly service = inject(OrientationService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly titre = viewChild<ElementRef<HTMLElement>>('titre');

  protected readonly etapes = signal<Etape[]>([]);
  protected readonly index = signal(0);
  protected readonly reponses = signal<Record<string, string | number>>({});
  protected readonly exclus = signal<string[]>([]);
  protected readonly alerte = signal<string | null>(null);
  protected readonly manquantes = signal<Set<string>>(new Set());
  protected readonly envoi = signal(false);
  protected readonly erreurChargement = signal(false);
  /** Élève connecté : tranche d'âge et e-mail du parent, demandés à la dernière étape. */
  protected readonly age = signal<TrancheAge | null>(null);
  protected readonly emailParent = signal('');

  protected readonly etape = computed(() => this.etapes()[this.index()]);
  protected readonly derniere = computed(() => this.index() === this.etapes().length - 1);

  constructor() {
    this.service.questionnaire().subscribe({
      next: (c) => this.etapes.set(construireEtapes(c)),
      error: () => this.erreurChargement.set(true),
    });
  }

  protected choisir(q: Question, valeur: string | number): void {
    this.reponses.update((r) => ({ ...r, [q.id]: valeur }));
    this.manquantes.update((m) => {
      const n = new Set(m);
      n.delete(q.id);
      return n;
    });
  }

  protected choisirAge(age: TrancheAge): void {
    this.age.set(age);
    this.manquantes.update((m) => new Set([...m].filter((id) => id !== 'age')));
  }

  protected basculer(famille: string, coche: boolean): void {
    this.exclus.update((e) => (coche ? [...e, famille] : e.filter((f) => f !== famille)));
  }

  protected estChoisi(q: Question, valeur: string | number): boolean {
    return this.reponses()[q.id] === valeur;
  }

  protected precedente(): void {
    this.alerte.set(null);
    this.aller(this.index() - 1);
  }

  protected suivante(): void {
    const sansReponse = this.etape()
      .questions.filter((q) => !q.multiple && this.reponses()[q.id] === undefined)
      .map((q) => q.id);
    if (this.derniere() && this.auth.connecte()) sansReponse.push(...this.sauvegardeIncomplete());
    this.manquantes.set(new Set(sansReponse));
    if (sansReponse.length > 0) {
      const n = sansReponse.length;
      this.alerte.set(`Il reste ${n} question${n > 1 ? 's' : ''} sans réponse.`);
      queueMicrotask(() =>
        document
          .querySelector<HTMLInputElement>(
            `input[name="${sansReponse[0]}"], input#${sansReponse[0]}`,
          )
          ?.focus(),
      );
      return;
    }
    this.alerte.set(null);
    if (this.derniere()) this.envoyer();
    else this.aller(this.index() + 1);
  }

  /** Champs de sauvegarde manquants ou invalides (identifiants des champs du formulaire). */
  private sauvegardeIncomplete(): string[] {
    if (this.age() === null) return ['age'];
    if (this.age() === 'moins_de_15' && !EMAIL.test(this.emailParent().trim())) {
      return ['email-parent'];
    }
    return [];
  }

  private aller(i: number): void {
    this.index.set(i);
    document.documentElement.scrollTop = 0;
    queueMicrotask(() => this.titre()?.nativeElement.focus());
  }

  private envoyer(): void {
    const r = this.reponses();
    const toutes = this.etapes().flatMap((e) => e.questions);
    const bloc = (b: Bloc) =>
      Object.fromEntries(
        toutes.filter((q) => q.bloc === b && !q.multiple).map((q) => [q.champ, r[q.id]]),
      );
    const reponses: Reponses = {
      activites: bloc('activites') as Record<string, number>,
      matieres: bloc('matieres') as Record<string, number>,
      cadre: bloc('cadre') as Record<string, string>,
      etudes: { ...(bloc('etudes') as Record<string, string>), exclus: this.exclus() },
    };
    this.envoi.set(true);
    const age = this.age();
    const envoi =
      this.auth.connecte() && age
        ? this.service.enregistrer(
            reponses,
            age,
            age === 'moins_de_15' ? this.emailParent().trim() : undefined,
          )
        : this.service.classer(reponses);
    envoi.subscribe({
      next: () => this.router.navigate(['/resultats']),
      error: () => {
        this.envoi.set(false);
        this.alerte.set('Le calcul n’a pas abouti. Réessaie dans un instant.');
      },
    });
  }
}
