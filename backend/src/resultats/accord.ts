import { createHash, randomBytes } from 'node:crypto';
import type { Courriel } from '../courriel/expediteur.js';
import type { Reponses } from '../orientation/domain/types.js';
import { ReponsesInvalides, validerReponses } from '../orientation/validation.js';

/** Durée de validité du lien envoyé au parent ; au-delà, la demande est supprimée. */
export const DUREE_ACCORD_JOURS = 7;

export type TrancheAge = '15_ou_plus' | 'moins_de_15';

export interface DemandeSauvegarde {
  reponses: Reponses;
  age: TrancheAge;
  emailParent?: string;
}

// Volontairement simple : l'adresse est vérifiée par l'envoi lui-même.
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

/** Valide le corps de POST /api/moi/resultat ; lève ReponsesInvalides avec la liste des problèmes. */
export function validerSauvegarde(corps: unknown): DemandeSauvegarde {
  const c = (typeof corps === 'object' && corps !== null ? corps : {}) as Record<string, unknown>;
  const problemes: string[] = [];
  let reponses: Reponses | undefined;
  if (c.reponses === undefined) problemes.push('reponses manquant');
  else {
    try {
      reponses = validerReponses(c.reponses);
    } catch (e) {
      problemes.push(...(e as ReponsesInvalides).problemes);
    }
  }
  if (c.age !== '15_ou_plus' && c.age !== 'moins_de_15') {
    problemes.push('age doit valoir 15_ou_plus ou moins_de_15');
  }
  const emailParent = typeof c.emailParent === 'string' ? c.emailParent.trim() : undefined;
  if (
    c.age === 'moins_de_15' &&
    (!emailParent || emailParent.length > 254 || !EMAIL.test(emailParent))
  ) {
    problemes.push('emailParent doit être une adresse e-mail valide');
  }
  if (problemes.length) throw new ReponsesInvalides(problemes);
  return {
    reponses: reponses!,
    age: c.age as TrancheAge,
    emailParent: c.age === 'moins_de_15' ? emailParent : undefined,
  };
}

/** Jeton du lien (256 bits aléatoires) ; seule son empreinte est stockée. */
export const nouveauJeton = (): string => randomBytes(32).toString('base64url');
export const empreinte = (jeton: string): string =>
  createHash('sha256').update(jeton).digest('hex');

export function courrielAccord(a: string, lien: string): Courriel {
  const texte = [
    'Bonjour,',
    '',
    'Votre enfant a répondu au questionnaire d’orientation Boussole 3e et souhaite sauvegarder ses résultats sur son compte.',
    'Comme il ou elle a moins de 15 ans, la loi demande l’accord d’un parent (article 45 de la loi Informatique et Libertés).',
    '',
    'Ce qui serait conservé : ses réponses au questionnaire et ses 10 pistes de métiers, rattachées à son compte Google (ni nom, ni e-mail, ni photo).',
    'Votre enfant peut tout supprimer à tout moment depuis la page « Mon compte ».',
    '',
    `Pour donner votre accord, ouvrez ce lien (valable ${DUREE_ACCORD_JOURS} jours) puis cliquez sur « Je donne mon accord » :`,
    lien,
    '',
    'Sans accord, rien n’est conservé : la demande est supprimée automatiquement.',
    'Si vous n’êtes pas concerné(e), ignorez simplement cet e-mail.',
    '',
    'Boussole 3e',
  ].join('\n');
  const html = texte
    .split('\n')
    .map((l) =>
      l === lien ? `<p><a href="${lien}">Ouvrir la page d’accord</a></p>` : l ? `<p>${l}</p>` : '',
    )
    .join('\n');
  return {
    a,
    sujet: 'Boussole 3e : votre accord pour sauvegarder les résultats de votre enfant',
    texte,
    html,
  };
}
