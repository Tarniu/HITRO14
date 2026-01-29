import { createOrder, getOrder, generateTasksFromPackage } from '../unifiedProjectService';
import { packages } from '../../data/packages';

describe('unifiedProjectService - package materialization', () => {
  it('generateTasksFromPackage produces tasks with expected fields', () => {
    const pkg = packages[0];
    const tasks = generateTasksFromPackage('order_test_1', pkg, new Date().toISOString());
    expect(tasks.length).toBeGreaterThan(0);
    const t = tasks[0] as any;
    expect(t.name).toBeDefined();
    expect(t.scheduledStart).toBeDefined();
    expect(t.scheduledEnd).toBeDefined();
    expect(t.packageTaskId).toBeDefined();
    expect(t.source).toBe('package');
  });

  it('createOrder materializes package tasks when package selected', () => {
    const now = new Date().toISOString();
    const order = createOrder({ clientId: 'c1', clientName: 'Test Client', packageId: packages[0].id, packageName: packages[0].name, startDate: now });
    const saved = getOrder(order.id);
    expect(saved).not.toBeNull();
    expect(saved!.tasks.length).toBeGreaterThan(0);

    const found = saved!.activityLog.find(a => a.action === 'tasks_materialized');
    expect(found).toBeDefined();

    // Snapshot stored
    expect(saved!.packageCompileId).toBeDefined();
    expect(saved!.packageCompileSnapshot).toBeDefined();
    expect(saved!.packageCompileSnapshot.id).toBe(saved!.packageCompileId);
  });
});
