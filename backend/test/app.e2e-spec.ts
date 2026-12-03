import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { lea } from './../src/orientation/domain/fixtures.js';
import { VERIFICATEUR_JETON } from './../src/auth/verificateur-jeton.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    // Jetons de test : « jeton-lea » → Léa, « jeton-tom » → Tom ; tout le reste est refusé.
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(VERIFICATEUR_JETON)
      .useValue({
        verifier: async (jeton: string) => {
          if (!jeton.startsWith('jeton-')) throw new Error('invalide');
          return { uid: jeton.slice('jeton-'.length) };
        },
        supprimerCompte: async () => undefined,
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('GET /api/health répond ok', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200).expect({ status: 'ok' });
  });

  it('GET /api/orientation/questionnaire sert les questions', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/orientation/questionnaire')
      .expect(200);
    expect(res.body.activites).toHaveLength(24);
  });

  it('POST /api/orientation/classement refuse des réponses incomplètes (400)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orientation/classement')
      .send({ activites: {} })
      .expect(400);
    expect(res.body.message).toContain('activites.A1 doit valoir 1, 2, 3 ou 4');
  });

  it('POST /api/orientation/classement renvoie le top 10', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orientation/classement')
      .send(lea)
      .expect(200);
    expect(res.body.recommandations).toHaveLength(10);
  });

  describe('comptes élèves (BOUS-4)', () => {
    const en = (jeton: string) => ({ Authorization: `Bearer ${jeton}` });

    it('refuse (401) sans jeton ou avec un jeton invalide', async () => {
      await request(app.getHttpServer()).get('/api/moi/resultat').expect(401);
      await request(app.getHttpServer()).get('/api/moi/resultat').set(en('faux')).expect(401);
    });

    it('enregistre, retrouve, protège et efface les résultats', async () => {
      const serveur = app.getHttpServer();
      const { body } = await request(serveur)
        .post('/api/moi/resultat')
        .set(en('jeton-lea'))
        .send(lea)
        .expect(201);
      expect(body.recommandations).toHaveLength(10);

      const dernier = await request(serveur)
        .get('/api/moi/resultat')
        .set(en('jeton-lea'))
        .expect(200);
      expect(dernier.body.id).toBe(body.id);

      await request(serveur).get(`/api/resultats/${body.id}`).set(en('jeton-tom')).expect(403);
      await request(serveur).delete('/api/moi').set(en('jeton-lea')).expect(204);
      await request(serveur).get('/api/moi/resultat').set(en('jeton-lea')).expect(404);
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
