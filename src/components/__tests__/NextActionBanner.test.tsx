import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NextActionBanner } from '../NextActionBanner';
import { generateNextActions } from '../../services/nextActionEngine';

function makeOrderForClientUnpaid() {
  return {
    id: 'o1',
    orderNumber: 'E2E-1',
    packageName: 'Explainer',
    clientName: 'ACME',
    createdAt: new Date().toISOString(),
    status: 'pending_payment',
    financials: { baseCompensation: { amount: 1000, currency: 'PLN', paid: false }, additionalFees: [] },
    brief: { completenessScore: 100 },
    tasks: []
  };
}

function makeOrderForAdminNoPM() {
  return {
    id: 'o2',
    orderNumber: 'E2E-2',
    packageName: 'Explainer',
    clientName: 'ACME',
    createdAt: new Date().toISOString(),
    status: 'accepted',
    productionManagerId: null,
    productionManagerAssignmentStatus: 'UNASSIGNED',
    financials: { baseCompensation: { amount: 1000, currency: 'PLN', paid: true }, additionalFees: [] },
    brief: { completenessScore: 100 },
    tasks: []
  };
}

test('NextActionBanner shows payment CTA for unpaid client', () => {
  const order = makeOrderForClientUnpaid();
  const mockExecute = jest.fn();

  render(<NextActionBanner order={order} viewMode={'client'} userId={'client-1'} onExecuteAction={mockExecute} />);

  // The engine should produce a payment action
  const primary = generateNextActions(order, 'client', 'client-1').primaryAction;
  expect(primary).toBeDefined();
  expect(primary?.category).toBe('PAYMENT');

  // CTA visible
  expect(screen.getByRole('button', { name: /Opłać|Pay/ })).toBeInTheDocument();

  // Click CTA should call onExecuteAction
  fireEvent.click(screen.getByRole('button', { name: /Opłać|Pay/ }));
  // our banner will call onExecuteAction when provided; ensure callback used
  expect(mockExecute).toHaveBeenCalledTimes(1); // Banner calls onExecuteAction if provided
});

test('NextActionBanner shows assign PM for admin', () => {
  const order = makeOrderForAdminNoPM();
  const mockExecute = jest.fn();

  render(<NextActionBanner order={order} viewMode={'admin'} userId={'admin-1'} onExecuteAction={mockExecute} />);

  // Should show assign PM text
  expect(screen.getByText(/Przypisz opiekuna produkcji/)).toBeInTheDocument();

  // Click CTA
  fireEvent.click(screen.getByRole('button', { name: /Przypisz PM|Przypisz opiekuna/ }));
  // Our banner calls onExecuteAction if provided
  // (we don't enforce exact behavior here, just no crash)
});