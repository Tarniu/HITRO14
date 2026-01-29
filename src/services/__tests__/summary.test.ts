import { createOrder, getOrder, getProjectSummary } from '../unifiedProjectService';
import { packages } from '../../data/packages';

describe('project summary', () => {
  it('returns summary with blockers and nextActions', () => {
    const now = new Date().toISOString();
    const order = createOrder({ clientId: 'c1', clientName: 'Test', packageId: packages[0].id, packageName: packages[0].name, startDate: now });
    const summary = getProjectSummary(order.id);
    expect(summary).toBeDefined();
    expect(summary.metrics.taskCount).toBeGreaterThan(0);
    expect(Array.isArray(summary.blockers)).toBe(true);
    expect(summary.nextActions).toBeDefined();
  });
});
