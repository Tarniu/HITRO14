import { compilePackage } from '../packageCompiler';
import { packages } from '../../data/packages';

describe('packageCompiler', () => {
  it('compiles package into a plan with tasks', () => {
    const pkg = packages[0];
    const plan = compilePackage(pkg, new Date().toISOString());
    expect(plan).toBeDefined();
    expect(plan.tasks.length).toBeGreaterThan(0);
    const t = plan.tasks[0];
    expect(t.packageTaskId).toBeDefined();
    expect(new Date(t.scheduledStart).toString()).not.toBe('Invalid Date');
  });
});
