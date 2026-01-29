import { test, expect } from '@playwright/test';

// These E2E tests require a running backend and DB. They are skipped by default unless E2E_API_BASE env is set.
const apiBase = process.env.E2E_API_BASE || '';
if (!apiBase) {
  test.skip();
}

test('server compiles package and materializes tasks (E2E)', async ({ request }) => {
  const orderId = `e2e-${Date.now()}`;
  const payload = {
    id: orderId,
    tenantId: process.env.E2E_TENANT_ID || 'test-tenant',
    clientId: process.env.E2E_CLIENT_ID || 'test-client',
    clientName: 'E2E Client',
    packageId: 'saas-explainer-90s',
    startDate: new Date().toISOString(),
    status: 'accepted'
  };

  const createRes = await request.post(`${apiBase}/admin/orders/transactional`, { data: payload });
  expect(createRes.ok()).toBeTruthy();
  const json = await createRes.json();
  expect(json).toHaveProperty('success', true);

  // Give DB a moment if needed, then ask for integrity report and ensure our order does not appear as missing snapshot
  const reportRes = await request.get(`${apiBase}/admin/tasks/integrity-report`);
  expect(reportRes.ok()).toBeTruthy();
  const report = await reportRes.json();
  const finding = (report.findings || []).find((r: any) => r.orderId === orderId);
  expect(finding).toBeUndefined();
});