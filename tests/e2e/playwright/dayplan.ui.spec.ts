import { test, expect } from '@playwright/test';

const TEST_TOKEN = process.env.TEST_ADMIN_TOKEN || 'TEST_ADMIN_TOKEN';

test.describe('DayPlan UI (preset) flow', () => {
  test('select preset and auto-generate suppresses low-impact questions', async ({ page, request }) => {
    // Create a test preset via API (auth with TEST_ADMIN_TOKEN)
    const payload = {
      key: `e2e-preset-${Date.now()}`,
      name: 'E2E UI Preset',
      description: 'Created by Playwright UI test',
      scene_types: ['PODCAST'],
      default_values: { participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }], estimatedPeopleOnSet: 8, preferredCameraCount: 2 },
    };

    const backendBase = process.env.TEST_BACKEND_BASE || 'http://localhost:3002';
    const createRes = await request.post(`${backendBase}/api/v1/dayplan/presets`, {
      data: payload,
      headers: { Authorization: `Bearer ${TEST_TOKEN}` },
    });
    expect(createRes.ok()).toBeTruthy();
    const created = await createRes.json();

    // Visit the E2E-only generator page
    await page.goto('/__e2e/dayplan');

    // Wait for presets select to populate
    await page.waitForSelector('select');

    // Select newly created preset
    await page.selectOption('select', created.key || created.id || payload.key);

    // Click Auto-generate (preset)
    await page.click('text=Auto-generate (preset)');

    // Wait for results area
    await page.waitForSelector('.dp-results', { timeout: 10000 });

    // Ensure smart questions panel is suppressed for small preset
    const sq = await page.$('.dp-smart-questions');
    expect(sq).toBeNull();

    // Cleanup: delete created preset
    await request.delete(`${backendBase}/api/v1/dayplan/presets/${created.id}`, { headers: { Authorization: `Bearer ${TEST_TOKEN}` } });
  });
});
