import { WizardService } from './wizard.service';

// Minimal unit tests using a mocked pool
const mockClient = {
  query: jest.fn(),
  release: jest.fn()
};

const mockPool: any = { connect: jest.fn(() => mockClient) };

describe('WizardService', () => {
  let svc: WizardService;

  beforeEach(() => {
    jest.clearAllMocks();
    svc = new WizardService(mockPool);
  });

  it('inserts compiled snapshot when no idempotency key exists', async () => {
    mockClient.query.mockResolvedValueOnce({ rows: [] }); // idempotency check
    mockClient.query.mockResolvedValueOnce({ rows: [{ id: 'snap_1', package_id: 'p1', package_compile_id: 'c1', compiled_snapshot: { tasks: [] }, idempotency_key: null }] });

    const res = await svc.persistCompiledSnapshot({
      id: 'snap_1',
      packageId: 'p1',
      packageCompileId: 'c1',
      compiledSnapshot: { tasks: [] }
    });

    expect(res.id).toBe('snap_1');
    expect(mockClient.query).toHaveBeenCalledTimes(2);
  });

  it('returns existing snapshot when idempotency key found', async () => {
    mockClient.query.mockResolvedValueOnce({ rows: [{ id: 'snap_existing', package_id: 'p1', package_compile_id: 'c1', compiled_snapshot: { tasks: [] }, idempotency_key: 'key1' }] });

    const res = await svc.persistCompiledSnapshot({
      id: 'snap_x',
      packageId: 'p1',
      packageCompileId: 'c1',
      compiledSnapshot: { tasks: [] },
      idempotencyKey: 'key1'
    });

    expect(res.id).toBe('snap_existing');
    expect(mockClient.query).toHaveBeenCalledTimes(1);
  });
});
