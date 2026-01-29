import { createTransactionalOrder } from '../ordersApi';

describe('ordersApi', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn();
  });

  it('throws when apiBase is missing', async () => {
    await expect(createTransactionalOrder('', {})).rejects.toThrow('Missing apiBase');
  });

  it('posts payload and returns json', async () => {
    (global as any).fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });
    const res = await createTransactionalOrder('http://api.test', { id: 'o1' });
    expect(res).toEqual({ success: true });
    expect((global as any).fetch).toHaveBeenCalled();
  });
});
