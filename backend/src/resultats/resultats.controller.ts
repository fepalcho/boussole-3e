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
import { type ReponsesInvalides, validerReponses } from '../orientation/validation.js';
import {
  DEPOT_RESULTATS,
  type DepotResultats,
  type ResultatEnregistre,
} from './depot-resultats.js';

export type ResultatPublic = Resultat & { id: string; creeLe: Date };

/** Ce que l'API renvoie : jamais l'identifiant Firebase ni les réponses brutes. */
const publier = (r: ResultatEnregistre): ResultatPublic => ({
  id: r.id,
  creeLe: r.creeLe,
  ...r.resultat,
});

@Controller()
@UseGuards(AuthGuard)
export class ResultatsController {
  constructor(
    @Inject(DEPOT_RESULTATS) private readonly depot: DepotResultats,
    @Inject(VERIFICATEUR_JETON) private readonly verificateur: VerificateurJeton,
  ) {}

  /** Calcule le classement et l'enregistre pour l'élève connecté. */
  @Post('moi/resultat')
  @HttpCode(201)
  async enregistrer(
    @UtilisateurConnecte() moi: Utilisateur,
    @Body() corps: unknown,
  ): Promise<ResultatPublic> {
    let reponses;
    try {
      reponses = validerReponses(corps);
    } catch (e) {
      throw new BadRequestException((e as ReponsesInvalides).problemes);
    }
    const enregistre = {
      uid: moi.uid,
      reponses,
      resultat: classer(reponses, catalogue, carteActivites),
      creeLe: new Date(),
    };
    const id = await this.depot.enregistrer(enregistre);
    return publier({ ...enregistre, id });
  }

  @Get('moi/resultat')
  async dernier(@UtilisateurConnecte() moi: Utilisateur): Promise<ResultatPublic> {
    const r = await this.depot.dernier(moi.uid);
    if (!r) throw new NotFoundException('Aucun résultat enregistré');
    return publier(r);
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
    await this.verificateur.supprimerCompte(moi.uid);
  }
}
