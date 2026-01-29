import * as request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../../src/app.module';

describe('DayPlan Presets e2e', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /dayplan/presets should return list', async () => {
    const res = await request(app.getHttpServer()).get('/dayplan/presets');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /dayplan/generate with presetApplied should include prefilledAnswers or no smartQuestions for small preset', async () => {
    // Use seeded preset 'podcast-2p'
    const body = {
      projectId: 'proj-e2e',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST'],
      intentDescription: 'E2E test',
      participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }],
      presetApplied: true,
      presetKey: 'podcast-2p',
    };

    const res = await request(app.getHttpServer()).post('/dayplan/generate').send(body);
    expect(res.status).toBe(200);
    // Either no smartQuestions OR prefilledAnswers should be present
    const hasQuestions = Array.isArray(res.body.smartQuestions) && res.body.smartQuestions.length > 0;
    const hasPrefills = res.body.prefilledAnswers && Object.keys(res.body.prefilledAnswers).length > 0;
    expect(hasQuestions ? hasPrefills : true).toBeTruthy();

    // If prefilledAnswers are present, ensure camera_count is mapped from preset (podcast-2p recommends 2)
    if (res.body.prefilledAnswers) {
      expect(res.body.prefilledAnswers['camera_count']).toBe('2');
    }
  });

  it('POST /dayplan/presets should be forbidden without admin header and allowed with admin header', async () => {
    const payload = {
      key: 'e2e-test-preset',
      name: 'E2E Test Preset',
      description: 'Created by e2e test',
      scene_types: ['PODCAST'],
      default_values: { participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }], estimatedPeopleOnSet: 5 }
    };

    // Without token -> forbidden
    const res1 = await request(app.getHttpServer()).post('/dayplan/presets').send(payload);
    expect(res1.status).toBe(403);

    // Mock a supabase auth token by inserting a user row and using a fake token that our middleware will accept via mock
    // For e2e, we'll simulate by directly creating a preset via service-backed DB and then using the same id - but here we simply
    // call with a fake Bearer token and rely on Test Supabase client mocking in AuthMiddleware tests in unit scope.

    const res2 = await request(app.getHttpServer()).post('/dayplan/presets').set('Authorization', 'Bearer TEST_ADMIN_TOKEN').send(payload);
    // Our test middleware accepts TEST_ADMIN_TOKEN as admin; creation should succeed
    expect(res2.status).toBe(201);

    // Cleanup if created
    if (res2.status === 201 && res2.body && res2.body.id) {
      await request(app.getHttpServer()).delete(`/dayplan/presets/${res2.body.id}`).set('Authorization', 'Bearer TEST_ADMIN_TOKEN');
    }
  });

  it('answers smart questions via session answer endpoint and regenerates options', async () => {
    // Trigger generation with big-day to ensure smart questions are present
    const body = {
      projectId: 'proj-e2e-answers',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST', 'PODCAST', 'SOLO_QA', 'SOLO_QA'],
      intentDescription: 'E2E answer flow',
      participants: new Array(4).fill(0).map((_, i) => ({ name: `P${i}`, role: 'GUEST', isOnCamera: true })),
    };

    const gen = await request(app.getHttpServer()).post('/dayplan/generate').send(body);
    expect(gen.status).toBe(200);
    expect(gen.body.smartQuestions && gen.body.smartQuestions.length).toBeGreaterThan(0);

    // Find coverage_preference question (if present) and answer it with premium
    const coverageQ = (gen.body.smartQuestions || []).find((q: any) => q.id === 'coverage_preference');
    if (!coverageQ) return; // skip if not present

    const ans = { sessionId: gen.body.sessionId, answers: { coverage_preference: 'premium' } };
    const answered = await request(app.getHttpServer()).post(`/dayplan/session/${gen.body.sessionId}/answer`).send(ans);
    expect(answered.status).toBe(200);
    // After applying premium, camera count in comparison matrix should be >= previous
    const beforeCamera = gen.body.comparisonMatrix.variants[0].cameraCount;
    const afterCamera = answered.body.comparisonMatrix.variants[0].cameraCount;
    expect(afterCamera).toBeGreaterThanOrEqual(beforeCamera);
  });
});
