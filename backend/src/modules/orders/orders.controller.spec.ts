import { OrdersController } from './orders.controller';

const mockSvc = {
  createOrderTransactional: jest.fn().mockResolvedValue({ success: true, orderId: 'o1' }),
};

describe('OrdersController', () => {
  let controller: OrdersController;
  beforeEach(() => {
    controller = new OrdersController((mockSvc as unknown) as any);
  });

  it('delegates createTransactional to service', async () => {
    const body = { id: 'o1' };
    const res = await controller.createTransactional(body);
    expect(res).toEqual({ success: true, orderId: 'o1' });
    expect(mockSvc.createOrderTransactional).toHaveBeenCalledWith(body);
  });
});