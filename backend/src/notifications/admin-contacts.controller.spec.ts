import { AdminContactsController } from './admin-contacts.controller';

describe('AdminContactsController', () => {
  const ORIGINAL_DEFAULT_TENANT = process.env.DEFAULT_TENANT_ID;
  beforeAll(() => {
    process.env.DEFAULT_TENANT_ID = process.env.DEFAULT_TENANT_ID || '00000000-0000-0000-0000-000000000000';
  });
  afterAll(() => {
    process.env.DEFAULT_TENANT_ID = ORIGINAL_DEFAULT_TENANT;
  });
  test('history returns notifications and audit logs', async () => {
    const fromMock = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue({ data: [{ id: 'n1', subject: 'Test', created_at: new Date().toISOString() }] }),
      filter: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
    };

    const mockSupabase: any = {
      from: jest.fn(() => fromMock)
    };

    const controller = new AdminContactsController(mockSupabase as any);

    const res = await controller.history('test@example.com');
    expect(res).toHaveProperty('notifications');
    expect(Array.isArray(res.notifications)).toBe(true);
  });

  test('resendInvite inserts notification and audit', async () => {
    const inserted = { id: 'notif1' };

    const fromMock = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null }),
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: inserted }),
      }),
      update: jest.fn().mockReturnValue({ eq: jest.fn().mockResolvedValue({}) })
    };

    const mockSupabase: any = {
      from: jest.fn((table) => fromMock)
    };

    jest.mock('./email.service', () => ({
      EmailService: class {
        async sendInvite() {
          return { success: true };
        }
      }
    }));

    const controller = new AdminContactsController(mockSupabase as any);
    const res = await controller.resendInvite({ email: 'user@example.com' });
    expect(res).toEqual(expect.objectContaining({ success: true }));
    expect(mockSupabase.from).toHaveBeenCalledWith('notifications');
    expect(fromMock.insert).toHaveBeenCalled();
    // ensure we recorded recipient_email for unregistered emails
    expect(fromMock.insert).toHaveBeenCalledWith(expect.objectContaining({ recipient_email: 'user@example.com' }));
  });
});
