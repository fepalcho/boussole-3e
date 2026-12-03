import { lea } from '../orientation/domain/fixtures.js';
import { ReponsesInvalides } from '../orientation/validation.js';
import { courrielAccord, empreinte, nouveauJeton, validerSauvegarde } from './accord.js';

describe('validerSauvegarde', () => {
  it('accepte 15 ans ou plus sans e-mail de parent', () => {
    expect(validerSauvegarde({ reponses: lea, age: '15_ou_plus', emailParent: 'x@y.fr' })).toEqual({
      reponses: lea,
      age: '15_ou_plus',
      emailParent: undefined,
    });
  });

  it('exige un e-mail de parent valide sous 15 ans', () => {
    expect(
      validerSauvegarde({ reponses: lea, age: 'moins_de_15', emailParent: ' parent@exemple.fr ' })
        .emailParent,
    ).toBe('parent@exemple.fr');
    for (const emailParent of [undefined, 'parent', 'a@b', `${'x'.repeat(250)}@exemple.fr`]) {
      expect(() => validerSauvegarde({ reponses: lea, age: 'moins_de_15', emailParent })).toThrow(
        'emailParent doit être une adresse e-mail valide',
      );
    }
  });

  it('liste tous les problèmes', () => {
    const probleme = (corps: unknown) => {
      try {
        validerSauvegarde(corps);
      } catch (e) {
        return (e as ReponsesInvalides).problemes;
      }
      return [];
    };
    expect(probleme(null)).toEqual([
      'reponses manquant',
      'age doit valoir 15_ou_plus ou moins_de_15',
    ]);
    expect(probleme({ reponses: {}, age: '15_ou_plus' })).toContain('activites manquant');
  });
});

describe('jeton du lien', () => {
  it('est aléatoire, long, et seule son empreinte SHA-256 est stockée', () => {
    const a = nouveauJeton();
    expect(a).toMatch(/^[\w-]{43}$/);
    expect(nouveauJeton()).not.toBe(a);
    expect(empreinte(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(empreinte(a)).toBe(empreinte(a));
  });
});

describe('courrielAccord', () => {
  it('explique ce qui est conservé et donne le lien', () => {
    const c = courrielAccord('parent@exemple.fr', 'https://boussole.test/accord/abc');
    expect(c.a).toBe('parent@exemple.fr');
    expect(c.sujet).toContain('votre accord');
    expect(c.texte).toContain('https://boussole.test/accord/abc');
    expect(c.texte).toContain('article 45');
    expect(c.texte).toContain('valable 7 jours');
    expect(c.html).toContain('<a href="https://boussole.test/accord/abc">');
  });
});
