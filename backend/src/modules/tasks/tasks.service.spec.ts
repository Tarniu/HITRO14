import { TasksService } from './tasks.service';

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

const mockPool = {
  connect: jest.fn(() => Promise.resolve(mockClient)),
};

describe('TasksService', () => {
  let svc: TasksService;

  beforeEach(() => {
    mockClient.query.mockReset();
    mockClient.release.mockReset();
    mockPool.connect.mockReset();
    mockPool.connect.mockResolvedValue(mockClient as any);
    svc = new TasksService((mockPool as unknown) as any);
  });

  it('addTaskEvent inserts a row', async () => {
    const fakeRow = { id: 'abc', event_type: 'TASKS_MATERIALIZED' };
    mockClient.query.mockResolvedValue({ rows: [fakeRow] });

    const result = await svc.addTaskEvent({ orderId: 'o1', eventType: 'TASKS_MATERIALIZED', payload: { count: 3 } });

    expect(mockPool.connect).toHaveBeenCalled();
    expect(mockClient.query).toHaveBeenCalled();
    expect(result).toEqual(fakeRow);
  });

  it('runIntegrityReport returns findings array', async () => {
    // minimal mocking for the queries used in runIntegrityReport
    mockClient.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const res = await svc.runIntegrityReport();
    expect(res).toHaveProperty('findings');
    expect(Array.isArray(res.findings)).toBe(true);
  });
});
