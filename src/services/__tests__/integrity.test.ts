import { createOrder, getOrder, runDataIntegrityCheck } from '../unifiedProjectService';
import { packages } from '../../data/packages';

describe('data integrity checks', () => {
  it('reports package orders without compile snapshot', () => {
    // Create order then artificially remove snapshot to simulate broken migration
    const now = new Date().toISOString();
    const order = createOrder({ clientId: 'c1', clientName: 'Test', packageId: packages[0].id, packageName: packages[0].name, startDate: now });
    const saved = getOrder(order.id)!;

    // Force-remove snapshot
    saved.packageCompileSnapshot = undefined as any;
    const report = runDataIntegrityCheck();
    const hasIssue = report.findings.find((r: any) => r.orderId === order.id && r.issue === 'PACKAGE_MISSING_COMPILE_SNAPSHOT');
    expect(hasIssue).toBeDefined();
  });
});
