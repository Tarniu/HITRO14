import { test, expect, request } from '@playwright/test';

test.describe('DayPlan presets API flow', () => {
  test('generate with preset and answer smart questions', async ({ request: rq }) => {
    const apiRequest = rq;

    // Generate with presetApplied
    const backendBase = process.env.TEST_BACKEND_BASE || 'http://localhost:3002';
    const genRes = await apiRequest.post(`${backendBase}/api/v1/dayplan/generate`, {
      data: {
        projectId: 'playwright-e2e',
        date: new Date().toISOString().split('T')[0],
        sceneTypes: ['PODCAST'],
        intentDescription: 'Playwright E2E',
        participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }],
        presetApplied: true,
        presetKey: 'podcast-2p',
      },
    });

    expect(genRes.ok()).toBeTruthy();
    const genBody = await genRes.json();

    // If smart questions are returned, answer coverage_preference if present
    if (genBody.smartQuestions && genBody.smartQuestions.length > 0) {
      const coverageQ = genBody.smartQuestions.find((q: any) => q.id === 'coverage_preference');
      if (coverageQ) {
        const ansRes = await apiRequest.post(`/api/dayplan/session/${genBody.sessionId}/answer`, { data: { sessionId: genBody.sessionId, answers: { coverage_preference: 'premium' } } });
        expect(ansRes.ok()).toBeTruthy();
        const ansBody = await ansRes.json();
        expect(ansBody.comparisonMatrix).toBeDefined();
      }
    }

    // Ensure prefilledAnswers include camera_count from preset
    if (genBody.prefilledAnswers) {
      expect(genBody.prefilledAnswers['camera_count']).toBeDefined();
    }
  });
});
