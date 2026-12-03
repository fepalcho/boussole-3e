import { Controller, HttpCode, Inject, NotFoundException, Param, Post } from '@nestjs/common';
import { empreinte } from './accord.js';
import { DEPOT_DEMANDES, type DepotDemandes } from './demandes-accord.js';
import { DEPOT_RESULTATS, type DepotResultats } from './depot-resultats.js';

/**
 * Accord du parent, sans compte : le jeton du lien reçu par e-mail fait foi.
 * POST et non GET : les antivirus de messagerie ouvrent les liens tout seuls.
 */
@Controller('accords')
export class AccordsController {
  constructor(
    @Inject(DEPOT_DEMANDES) private readonly demandes: DepotDemandes,
    @Inject(DEPOT_RESULTATS) private readonly resultats: DepotResultats,
  ) {}

  @Post(':jeton')
  @HttpCode(200)
  async confirmer(@Param('jeton') jeton: string): Promise<{ statut: 'confirme' }> {
    const demande = await this.demandes.confirmer(empreinte(jeton), new Date());
    // Même réponse pour un lien inconnu, déjà utilisé ou expiré : rien à deviner.
    if (!demande) throw new NotFoundException('Ce lien n’est pas ou plus valable.');
    const { uid, reponses, resultat } = demande;
    await this.resultats.enregistrer({ uid, reponses, resultat, creeLe: new Date() });
    return { statut: 'confirme' };
  }
}
