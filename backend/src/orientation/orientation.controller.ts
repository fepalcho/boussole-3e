import { BadRequestException, Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { carteActivites, catalogue, questions } from './content/contenu.js';
import { classer } from './domain/scoring.js';
import type { Resultat } from './domain/types.js';
import { ReponsesInvalides, validerReponses } from './validation.js';

/** Ordre d'affichage du bloc A : un type après l'autre (A1, A5, A9…), pour que l'élève ne devine pas le type mesuré. */
export function ordreAffichage<T>(activites: T[], parType = 4): T[] {
  const types = activites.length / parType;
  return Array.from(
    { length: activites.length },
    (_, i) => activites[(i % types) * parType + Math.floor(i / types)],
  );
}

@Controller('orientation')
export class OrientationController {
  @Get('questionnaire')
  questionnaire() {
    return {
      echelle: questions.echelle,
      activites: ordreAffichage(questions.activites).map(({ id, texte }) => ({ id, texte })),
      matieres: questions.matieres,
      cadre: questions.cadre,
      etudes: questions.etudes,
      familles: catalogue.familles,
    };
  }

  @Post('classement')
  @HttpCode(200)
  classement(@Body() corps: unknown): Resultat {
    let reponses;
    try {
      reponses = validerReponses(corps);
    } catch (e) {
      throw new BadRequestException((e as ReponsesInvalides).problemes);
    }
    return classer(reponses, catalogue, carteActivites);
  }
}
