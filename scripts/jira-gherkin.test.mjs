import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  cleDuFeature,
  comparer,
  gherkinDeDescription,
  normaliser,
  premiereDifference,
} from './jira-gherkin.mjs';

const feature = '# language: fr\n@BOUS-2\nFonctionnalité: Test\n  Scénario: A\n    Soit x\n';
const adf = (texte, langage = 'gherkin') => ({
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Critères :' }] },
    { type: 'codeBlock', attrs: { language: langage }, content: [{ type: 'text', text: texte }] },
  ],
});

describe('normaliser', () => {
  it('ignore les fins de ligne Windows, les espaces finaux et les lignes vides aux bords', () => {
    assert.equal(normaliser('\r\n  a  \r\nb\t\n\n'), 'a\nb');
  });
});

describe('gherkinDeDescription', () => {
  it('extrait le bloc gherkin, sinon le premier bloc de code', () => {
    assert.equal(gherkinDeDescription(adf('X')), 'X');
    assert.equal(gherkinDeDescription(adf('Y', 'text')), 'Y');
  });
  it('renvoie null sans bloc de code ou sans description', () => {
    assert.equal(gherkinDeDescription({ type: 'doc', content: [] }), null);
    assert.equal(gherkinDeDescription(null), null);
  });
});

describe('cleDuFeature', () => {
  it('lit le tag de la story', () => {
    assert.equal(cleDuFeature(feature, 'BOUS'), 'BOUS-2');
    assert.equal(cleDuFeature('Fonctionnalité: sans tag', 'BOUS'), null);
  });
});

describe('premiereDifference', () => {
  it('donne la ligne et les deux versions', () => {
    assert.deepEqual(premiereDifference('a\nb', 'a\nc'), { ligne: 2, jira: 'b', feature: 'c' });
    assert.deepEqual(premiereDifference('a', 'a\nb'), { ligne: 2, jira: '(rien)', feature: 'b' });
    assert.equal(premiereDifference('a', 'a'), null);
  });
});

describe('comparer', () => {
  const f = (contenu, chemin = 'x.feature') => ({
    chemin,
    contenu,
    cle: cleDuFeature(contenu, 'BOUS'),
  });

  it('accepte un Gherkin identique', () => {
    const r = comparer([f(feature)], new Map([['BOUS-2', { gherkin: feature.trim() }]]));
    assert.deepEqual(r, { erreurs: [], avertissements: [] });
  });

  it('signale une différence en erreur, avec la ligne', () => {
    const r = comparer([f(feature)], new Map([['BOUS-2', { gherkin: feature.replace('x', 'y') }]]));
    assert.equal(r.erreurs.length, 1);
    assert.match(r.erreurs[0], /diffère de BOUS-2 \(ligne 5\)/);
  });

  it('signale une story Gherkin non automatisée en avertissement', () => {
    const r = comparer(
      [],
      new Map([
        ['BOUS-4', { gherkin: 'G' }],
        ['BOUS-9', { gherkin: null }],
      ]),
    );
    assert.deepEqual(r.avertissements, [
      'BOUS-4 contient des scénarios Gherkin qui ne sont pas encore automatisés',
    ]);
  });

  it('refuse un .feature sans tag, une story absente ou sans Gherkin', () => {
    const r = comparer(
      [
        f('Fonctionnalité: x', 'a.feature'),
        f('@BOUS-7\nF', 'b.feature'),
        f('@BOUS-9\nF', 'c.feature'),
      ],
      new Map([['BOUS-9', { gherkin: null }]]),
    );
    assert.deepEqual(r.erreurs, [
      'a.feature : aucun tag @CLE-n en tête de fichier',
      'b.feature : la story BOUS-7 est introuvable dans Jira',
      'c.feature : la story BOUS-9 ne contient pas de bloc Gherkin',
    ]);
  });
});
