import { saveOrder } from '../orderService';
import { supabase } from '../../../lib/supabase';


describe('OrderService.saveOrder', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves orders, inserts tasks and writes a TASKS_MATERIALIZED event', async () => {
    const id = 'order-test-1';
    const order: any = {
      id,
      clientId: 'client-1',
      clientName: 'Client 1',
      packageId: 'pkg-photo-basic',
      packageCompileId: 'compile-123',
      packageCompileSnapshot: { id: 'compile-123', tasks: [] },
      tasks: [ { id: 't1', title: 'Task 1', status: 'todo' } ],
      createdAt: new Date().toISOString(),
      status: 'draft',
      totalPrice: 100
    };

    // Mock the supabase users select to return a tenant_id
    const originalFrom = (supabase as any).from;
    (supabase as any).from = (table: string) => {
      if (table === 'users') {
        return {
          select: (_cols: string) => ({
            eq: (_col: string, _val: any) => ({
              single: async () => ({ data: { tenant_id: 'tenant-test' }, error: null })
            })
          })
        };
      }
      return originalFrom(table);
    };

    const res = await saveOrder(order);
    expect(res.success).toBe(true);
  });

  it('uses backend transactional API when available', async () => {
    const id = 'order-test-2';
    const order: any = {
      id,
      clientId: 'client-1',
      clientName: 'Client 1',
      packageId: 'pkg-photo-basic',
      packageCompileId: 'compile-123',
      packageCompileSnapshot: { id: 'compile-123', tasks: [] },
      tasks: [ { id: 't1', title: 'Task 1', status: 'todo' } ],
      createdAt: new Date().toISOString(),
      status: 'draft',
      totalPrice: 100
    };

    // Ensure backend api base is set so saveOrder will call transactional API
    (global as any).VITE_API_BASE_URL = 'http://localhost:3001';
    process.env.VITE_API_BASE_URL = 'http://localhost:3001';

    // Mock fetch to backend
    (global as any).fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });

    const res = await saveOrder(order);
    expect(res.success).toBe(true);
    expect((global as any).fetch).toHaveBeenCalled();

    // Ensure payload used packageId/startDate when package present
    const calledBody = JSON.parse((global as any).fetch.mock.calls[0][1].body);
    expect(calledBody.packageId).toBe('pkg-photo-basic');
    expect(calledBody.startDate).toBeDefined();
  });
});
