import { AdminGuard } from './admin.guard';

describe('AdminGuard', () => {
  it('allows when req.user.type === admin', async () => {
    const guard = new AdminGuard({} as any);
    const ctx: any = {
      switchToHttp: () => ({ getRequest: () => ({ user: { type: 'admin' } }) }),
    };

    const res = await guard.canActivate(ctx as any);
    expect(res).toBe(true);
  });

  it('no longer allows x-user-type header as fallback', async () => {
    const guard = new AdminGuard({} as any);
    const ctx: any = {
      switchToHttp: () => ({ getRequest: () => ({ headers: { 'x-user-type': 'admin' } }) }),
    };

    await expect(guard.canActivate(ctx as any)).rejects.toThrow('Admin access required');
  });

  it('uses supabase auth to verify bearer token and checks users table', async () => {
    const mockSupabase: any = {
      auth: {
        getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'u-1' } }, error: null }),
      },
      from: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), eq: jest.fn().mockResolvedValue({ data: { id: 'u-1', type: 'admin' }, error: null }) }),
    };

    const guard = new AdminGuard(mockSupabase as any);
    const ctx: any = {
      switchToHttp: () => ({ getRequest: () => ({ headers: { authorization: 'Bearer TOKEN' } }) }),
    };

    const res = await guard.canActivate(ctx as any);
    expect(mockSupabase.auth.getUser).toHaveBeenCalled();
    expect(mockSupabase.from).toHaveBeenCalledWith('users');
    expect(res).toBe(true);
  });

  it('denies when not admin', async () => {
    const mockSupabase: any = {
      auth: {
        getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'u-2' } }, error: null }),
      },
      from: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), eq: jest.fn().mockResolvedValue({ data: { id: 'u-2', type: 'client' }, error: null }) }),
    };

    const guard = new AdminGuard(mockSupabase as any);
    const ctx: any = {
      switchToHttp: () => ({ getRequest: () => ({ headers: { authorization: 'Bearer TOKEN2' } }) }),
    };

    await expect(guard.canActivate(ctx as any)).rejects.toThrow('Admin access required');
  });
});
