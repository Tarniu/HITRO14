import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { NotificationsModule } from './notifications.module';
import { AdminContactsController } from './admin-contacts.controller';
import { SUPABASE_CLIENT } from '../core/database/database.module';

jest.mock('./email.service', () => ({
  EmailService: class {
    async sendInvite() {
      return { success: true };
    }
  },
}));

describe('AdminContactsController (e2e)', () => {
  let app: INestApplication;
  const ORIGINAL_DEFAULT_TENANT = process.env.DEFAULT_TENANT_ID;

  beforeAll(() => {
    process.env.DEFAULT_TENANT_ID = process.env.DEFAULT_TENANT_ID || '00000000-0000-0000-0000-000000000000';
  });

  afterAll(() => {
    process.env.DEFAULT_TENANT_ID = ORIGINAL_DEFAULT_TENANT;
  });

  const inserted = { id: 'notif1' };

  const fromMock: any = {
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    maybeSingle: jest.fn().mockResolvedValue({ data: null }),
    or: jest.fn().mockReturnThis(),
    filter: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue({ data: [{ id: 'n1', subject: 'Test', created_at: new Date().toISOString() }] }),
    insert: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: inserted }),
    }),
    update: jest.fn().mockReturnValue({ eq: jest.fn().mockResolvedValue({}) }),
  };

  const mockSupabase: any = {
    from: jest.fn((table: string) => fromMock),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AdminContactsController],
      providers: [
        {
          provide: SUPABASE_CLIENT,
          useValue: mockSupabase,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('GET /api/v1/admin/contacts/history?email=... returns notifications', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/admin/contacts/history').query({ email: 'test@example.com' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('notifications');
    expect(Array.isArray(res.body.notifications)).toBe(true);
  });

  test('POST /api/v1/admin/contacts/resend inserts notification and returns success', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/admin/contacts/resend')
      .send({ email: 'user@example.com' })
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(201);
    expect(res.body).toEqual(expect.objectContaining({ success: true }));
    expect(mockSupabase.from).toHaveBeenCalledWith('notifications');
    expect(fromMock.insert).toHaveBeenCalled();
    expect(fromMock.insert).toHaveBeenCalledWith(expect.objectContaining({ recipient_email: 'user@example.com' }));
  });
});
