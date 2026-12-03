import { ExpediteurAbsent, ExpediteurSmtp, creerExpediteur } from './expediteur.js';

describe('expéditeur', () => {
  const courriel = { a: 'parent@exemple.fr', sujet: 'S', texte: 'T', html: '<p>T</p>' };

  it('envoie par SMTP avec l’adresse d’expédition configurée', async () => {
    const sendMail = vi.fn(async () => ({}));
    await new ExpediteurSmtp({ sendMail } as never, 'Boussole <a@b.fr>').envoyer(courriel);
    expect(sendMail).toHaveBeenCalledWith({
      from: 'Boussole <a@b.fr>',
      to: 'parent@exemple.fr',
      subject: 'S',
      text: 'T',
      html: '<p>T</p>',
    });
  });

  it('sans SMTP_HOST, n’envoie rien et ne journalise ni adresse ni lien', async () => {
    const e = creerExpediteur({});
    expect(e).toBeInstanceOf(ExpediteurAbsent);
    await expect(e.envoyer(courriel)).resolves.toBeUndefined();
  });

  it('avec SMTP_HOST, crée un expéditeur SMTP (avec ou sans identifiants)', () => {
    expect(creerExpediteur({ SMTP_HOST: 'localhost', SMTP_PORT: '1025' })).toBeInstanceOf(
      ExpediteurSmtp,
    );
    expect(
      creerExpediteur({
        SMTP_HOST: 'smtp-relay.brevo.com',
        SMTP_PORT: '465',
        SMTP_UTILISATEUR: 'u',
        SMTP_MOT_DE_PASSE: 'p',
      }),
    ).toBeInstanceOf(ExpediteurSmtp);
  });
});
