import { generateNextActions } from '../nextActionEngine';

describe('generateNextActions engine', () => {
  test('client unpaid suggests payment', () => {
    const order: any = {
      id: 'o-pay',
      orderNumber: 'E2E-1',
      status: 'pending_payment',
      financials: { baseCompensation: { amount: 1000, currency: 'PLN', paid: false }, additionalFees: [] },
      brief: { completenessScore: 100 },
      tasks: []
    };
    const res = generateNextActions(order, 'client', 'client-1');
    expect(res.primaryAction).toBeDefined();
    expect(res.primaryAction?.category).toBe('PAYMENT');
  });

  test('admin with no PM suggests assign PM', () => {
    const order: any = {
      id: 'o-admin',
      orderNumber: 'E2E-2',
      status: 'accepted',
      productionManagerId: null,
      productionManagerAssignmentStatus: 'UNASSIGNED',
      financials: { baseCompensation: { amount: 1000, currency: 'PLN', paid: true }, additionalFees: [] },
      tasks: []
    };
    const res = generateNextActions(order, 'admin', 'admin-1');
    expect(res.primaryAction).toBeDefined();
    expect(res.primaryAction?.title).toContain('Przypisz opiekuna produkcji');
  });

  test('talent with ready task suggests start task', () => {
    const now = new Date().toISOString();
    const order: any = {
      id: 'o-talent',
      orderNumber: 'E2E-3',
      status: 'in-progress',
      tasks: [ { id: 't1', name: 'Edit video', ownerUserId: 'talent-1', ownerType: 'TALENT', status: 'pending', expectedEndDate: null } ],
      financials: { baseCompensation: { amount: 1000, currency: 'PLN', paid: true }, additionalFees: [] },
    };
    const res = generateNextActions(order, 'talent', 'talent-1');
    expect(res.primaryAction).toBeDefined();
    expect(res.primaryAction?.category).toBe('TASK');
  });
});
