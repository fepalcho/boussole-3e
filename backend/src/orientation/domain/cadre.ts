import type { Metier, Reponses } from './types.js';

/** Compatibilité de chaque critère du bloc C : 1 compatible, 0,5 partiel, 0 opposé. */
export function criteresCadre(reponses: Reponses, metier: Metier) {
  const pref = reponses.cadre;
  const c = metier.cadre;
  const lieu =
    pref.lieu === 'peu_importe'
      ? 1
      : pref.lieu === 'les_deux'
        ? c.lieu === 'mixte'
          ? 1
          : 0.5
        : c.lieu === pref.lieu
          ? 1
          : c.lieu === 'mixte'
            ? 0.5
            : 0;
  const equipe = pref.equipe === 'peu_importe' || pref.equipe === c.equipe ? 1 : 0;
  const echelle = (choix: 'oui' | 'un_peu' | 'non', niveau: 0 | 1 | 2) => {
    if (choix === 'un_peu') return niveau === 1 ? 1 : 0.5;
    const voulu = choix === 'oui' ? 2 : 0;
    return 1 - Math.abs(voulu - niveau) / 2;
  };
  const physique = echelle(pref.physique, ({ faible: 0, modere: 1, fort: 2 } as const)[c.physique]);
  const contact = echelle(pref.public, ({ faible: 0, un_peu: 1, fort: 2 } as const)[c.public]);
  const valeur = metier.valeurs.includes(pref.valeur) ? 1 : 0;
  return { lieu, equipe, physique, public: contact, valeur };
}
