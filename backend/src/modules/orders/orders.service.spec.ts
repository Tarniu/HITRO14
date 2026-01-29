import { OrdersService } from './orders.service';

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

const mockPool = {
  connect: jest.fn(() => Promise.resolve(mockClient)),
};

describe('OrdersService', () => {
  let svc: OrdersService;

  beforeEach(() => {
    mockClient.query.mockReset();
    mockClient.release.mockReset();
    mockPool.connect.mockReset();
    mockPool.connect.mockResolvedValue(mockClient as any);
    svc = new OrdersService((mockPool as unknown) as any);
  });

  it('creates order transactionally', async () => {
    mockClient.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // insert order
      .mockResolvedValueOnce({}) // insert tasks
      .mockResolvedValueOnce({}) // insert event
      .mockResolvedValueOnce({}); // COMMIT

    // Also ensure compile path works when packageId provided (no tasks initially) - stub compile
    jest.mock('./package-compiler', () => ({ compilePackageServer: (pkgId: string, sd: string) => ({ id: 'compile-' + pkgId, packageId: pkgId, tasks: [{ packageTaskId: 't1', name: 'T1' }] }) }));

    const payload = {
      id: 'o1',
      tenantId: 't1',
      clientId: 'c1',
      clientName: 'Client 1',
      packageId: 'pkg1',
      packageCompileId: 'compile-1',
      packageCompileSnapshot: { id: 'compile-1', tasks: [] },
      tasks: [{ id: 'task-1', title: 'T1', status: 'not_started', template_id: 'tmp1' }]
    };

    const res = await svc.createOrderTransactional(payload as any);
    expect(res.success).toBe(true);
    expect(mockPool.connect).toHaveBeenCalled();
    expect(mockClient.query).toHaveBeenCalled();

    // Now simulate payload with packageId but without tasks -> service should compile and insert
    mockClient.query.mockReset();
    mockClient.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // insert order
      .mockResolvedValueOnce({}) // insert tasks
      .mockResolvedValueOnce({}) // insert event
      .mockResolvedValueOnce({}); // COMMIT

    const payload2 = {
      id: 'o2',
      tenantId: 't1',
      clientId: 'c1',
      clientName: 'Client 1',
      packageId: 'pkg-photo-basic',
      startDate: '2026-02-01T00:00:00.000Z'
    };

    const res2 = await svc.createOrderTransactional(payload2 as any);
    expect(res2.success).toBe(true);
    expect(mockClient.query).toHaveBeenCalled();

  });

  it('uses compiled snapshot tasks to create order transactionally (full flow)', async () => {
    // Ensure mock client will respond for the transaction
    mockClient.query.mockReset();
    mockClient.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // insert order
      .mockResolvedValueOnce({}) // insert tasks
      .mockResolvedValueOnce({}) // insert event
      .mockResolvedValueOnce({}); // COMMIT

    // Use real compilePackageServer to create snapshot (no external dependencies)
    const { compilePackageServer } = require('./package-compiler');
    const compiled = compilePackageServer('saas-product-demo-2min', '2026-02-01T00:00:00.000Z', { locationId: 'l1' });

    // Construct payload using compiled snapshot
    const payload3 = {
      id: 'o3',
      tenantId: 't1',
      clientId: 'c1',
      clientName: 'Client 1',
      packageId: 'saas-product-demo-2min',
      packageCompileId: compiled.id,
      packageCompileSnapshot: compiled,
      tasks: compiled.tasks.map((t: any) => ({ id: `task_${t.packageTaskId}`, template_id: t.packageTaskId, title: t.name, status: 'not_started' }))
    };

    const res3 = await svc.createOrderTransactional(payload3 as any);
    expect(res3.success).toBe(true);
    expect(mockClient.query).toHaveBeenCalled();
  });
});