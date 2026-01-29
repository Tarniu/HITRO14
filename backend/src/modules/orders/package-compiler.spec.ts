import { compilePackageServer } from './package-compiler';

describe('package-compiler (server)', () => {
  it('compiles a package into tasks', () => {
    const plan = compilePackageServer('saas-explainer-90s', '2026-02-01T00:00:00.000Z');
    expect(plan).toBeDefined();
    expect(plan.tasks.length).toBeGreaterThan(0);
    expect(plan.id).toContain('compile_saas-explainer-90s');
    const t = plan.tasks[0];
    expect(t.packageTaskId).toBeDefined();
    expect(new Date(t.scheduledStart).toString()).not.toBe('Invalid Date');
  });
});