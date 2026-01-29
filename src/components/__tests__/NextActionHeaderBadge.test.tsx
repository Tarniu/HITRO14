import React from 'react';
import { render, screen } from '@testing-library/react';
import { NextActionHeaderBadge } from '../NextActionHeaderBadge';

const orderNoAction = {
  id: 'o-empty',
  orderNumber: 'E1',
  packageName: 'P',
  clientName: 'C',
  createdAt: new Date().toISOString(),
  status: 'in-progress',
  tasks: [],
  financials: { baseCompensation: { amount: 100, currency: 'PLN', paid: true }, additionalFees: []},
  brief: { completenessScore: 100 }
};

test('Header badge shows no actions when none', () => {
  render(<NextActionHeaderBadge order={orderNoAction} viewMode={'client'} userId={'client-1'} />);
  expect(screen.getByText(/Brak akcji|Brak pilnych zadań/)).toBeInTheDocument();
});
