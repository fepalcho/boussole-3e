import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, UtilisateurConnecte } from '../auth/auth.guard.js';
import {
  type Utilisateur,
  VERIFICATEUR_JETON,
  type VerificateurJeton,
} from '../auth/verificateur-jeton.js';
import { carteActivites, catalogue } from '../orientation/content/contenu.js';
import { classer } from '../orientation/domain/scoring.js';
import type { Resultat } from '../orientation/domain/types.js';
import type { ReponsesInvalides } from '../orientation/validation.js';
import { EXPEDITEUR, type Expediteur } from '../courriel/expediteur.js';
import {
  DUREE_ACCORD_JOURS,
  courrielAccord,
  empreinte,
  nouveauJeton,
  validerSauvegarde,
} from './accord.js';
import { DEPOT_DEMANDES, type DepotDemandes } from './demandes-accord.js';
import {
  DEPOT_RESULTATS,
  type DepotResultats,
  type ResultatEnregistre,
} from './depot-resultats.js';

export const URL_APPLI = Symbol('URL_APPLI');

export type ResultatPublic = Resultat & { statut: 'enregistre'; id: string; creeLe: Date };
/** Moins de 15 ans : le résultat est affiché tout de suite mais pas encore conservé. */
export type ResultatEnAttente = Resultat & { statut: 'en_attente' };

/** Ce que l'API renvoie : jamais l'identifiant Firebase ni les réponses brutes. */
const publier = (r: ResultatEnregistre): ResultatPublic => ({
  statut: 'enregistre',
  id: r.id,
  creeLe: r.creeLe,
  ...r.resultat,
});

const JOUR_MS = 24 * 60 * 60 * 1000;

@Controller()
@UseGuards(AuthGuard)
export class ResultatsController {
  constructor(
    @Inject(DEPOT_RESULTATS) private readonly depot: DepotResultats,
    @Inject(VERIFICATEUR_JETON) private readonly verificateur: VerificateurJeton,
    @Inject(DEPOT_DEMANDES) private readonly demandes: DepotDemandes,
    @Inject(EXPEDITEUR) private readonly expediteur: Expediteur,
    @Inject(URL_APPLI) private readonly urlAppli: string,
  ) {}

  /**
   * Calcule le classement. 15 ans ou plus : enregistré tout de suite (201).
   * Moins de 15 ans : mis en attente et e-mail au parent avec un lien d'accord (202).
   */
  @Post('moi/resultat')
  async enregistrer(
    @UtilisateurConnecte() moi: Utilisateur,
    @Body() corps: unknown,
    @Res({ passthrough: true }) reponse: { status(code: number): unknown },
  ): Promise<ResultatPublic | ResultatEnAttente> {
    let demande;
    try {
      demande = validerSauvegarde(corps);
    } catch (e) {
      throw new BadRequestException((e as ReponsesInvalides).problemes);
    }
    const { reponses, emailParent } = demande;
    const resultat = classer(reponses, catalogue, carteActivites);
    const maintenant = new Date();

    if (demande.age === 'moins_de_15') {
      const jeton = nouveauJeton();
      await this.demandes.creer({
        uid: moi.uid,
        reponses,
        resultat,
        empreinte: empreinte(jeton),
        creeLe: maintenant,
        expireLe: new Date(maintenant.getTime() + DUREE_ACCORD_JOURS * JOUR_MS),
      });
      await this.expediteur.envoyer(
        courrielAccord(emailParent!, `${this.urlAppli}/accord/${jeton}`),
      );
      reponse.status(202);
      return { statut: 'en_attente', ...resultat };
    }

    const enregistre = { uid: moi.uid, reponses, resultat, creeLe: maintenant };
    const id = await this.depot.enregistrer(enregistre);
    reponse.status(201);
    return publier({ ...enregistre, id });
  }

  /** Dernier résultat enregistré ; sinon, s'il y en a une, la demande d'accord en attente. */
  @Get('moi/resultat')
  async dernier(
    @UtilisateurConnecte() moi: Utilisateur,
  ): Promise<ResultatPublic | { statut: 'en_attente' }> {
    const r = await this.depot.dernier(moi.uid);
    if (r) return publier(r);
    if (await this.demandes.enAttente(moi.uid, new Date())) return { statut: 'en_attente' };
    throw new NotFoundException('Aucun résultat enregistré');
  }

  /** Un élève ne lit que ses propres résultats : 403 pour ceux d'un autre. */
  @Get('resultats/:id')
  async parId(
    @UtilisateurConnecte() moi: Utilisateur,
    @Param('id') id: string,
  ): Promise<ResultatPublic> {
    const r = await this.depot.parId(id);
    if (!r) throw new NotFoundException();
    if (r.uid !== moi.uid) throw new ForbiddenException();
    return publier(r);
  }

  /** Droit à l'effacement : résultats, réponses et compte Firebase. */
  @Delete('moi')
  @HttpCode(204)
  async supprimer(@UtilisateurConnecte() moi: Utilisateur): Promise<void> {
    await this.depot.supprimerTout(moi.uid);
    await this.demandes.supprimerTout(moi.uid);
    await this.verificateur.supprimerCompte(moi.uid);
  }
}
