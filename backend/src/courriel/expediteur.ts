import { Logger } from '@nestjs/common';
import { createTransport, type Transporter } from 'nodemailer';

export interface Courriel {
  a: string;
  sujet: string;
  texte: string;
  html: string;
}

/** Envoi d'e-mails. Le reste de l'API ne dépend que de cette interface : on peut la remplacer en test. */
export interface Expediteur {
  envoyer(courriel: Courriel): Promise<void>;
}

export const EXPEDITEUR = Symbol('EXPEDITEUR');

/**
 * SMTP : relais Brevo en production (identifiants dans Secret Manager), Mailpit en CI et en local.
 * Rien n'est journalisé du contenu : ni adresse, ni lien (le lien contient un jeton).
 */
export class ExpediteurSmtp implements Expediteur {
  constructor(
    private readonly transport: Pick<Transporter, 'sendMail'>,
    private readonly de: string,
  ) {}

  async envoyer({ a, sujet, texte, html }: Courriel): Promise<void> {
    await this.transport.sendMail({ from: this.de, to: a, subject: sujet, text: texte, html });
  }
}

/** Sans SMTP_HOST (API lancée en local sans Mailpit) : l'e-mail n'est pas envoyé, on prévient. */
export class ExpediteurAbsent implements Expediteur {
  private readonly journal = new Logger('Courriel');

  envoyer(): Promise<void> {
    this.journal.warn('SMTP_HOST absent : e-mail non envoyé.');
    return Promise.resolve();
  }
}

export function creerExpediteur(env: NodeJS.ProcessEnv): Expediteur {
  if (!env.SMTP_HOST) return new ExpediteurAbsent();
  const port = Number(env.SMTP_PORT ?? 587);
  const transport = createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: env.SMTP_UTILISATEUR
      ? { user: env.SMTP_UTILISATEUR, pass: env.SMTP_MOT_DE_PASSE }
      : undefined,
  });
  return new ExpediteurSmtp(
    transport,
    env.COURRIEL_EXPEDITEUR ?? 'Boussole 3e <ne-pas-repondre@boussole-3e.fr>',
  );
}
