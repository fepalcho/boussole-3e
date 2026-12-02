import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { lea } from './../src/orientation/domain/fixtures.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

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

  afterEach(async () => {
    await app.close();
  });
});
