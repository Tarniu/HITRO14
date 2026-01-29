/**
 * PAYOUT MANAGEMENT
 * 
 * Admin panel for managing payouts:
 * - View pending payouts (PM + Talents)
 * - Bulk approve/reject
 * - Payment timeline
 * - Export payout reports
 */

import { useState, useMemo } from 'react';
import {
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Filter,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';
import { Order } from '../../types/core';

type PayoutStatus = 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';

type PayoutItem = {
  id: string;
  orderId: string;
  orderNumber: string;
  recipientId: string;
  recipientName: string;
  recipientType: 'PM' | 'TALENT';
  role?: string;
  amount: number;
  basePay: number;
  successFees: number;
  currency: string;
  status: PayoutStatus;
  projectCompletedAt?: string;
  dueDate?: string;
  approvedAt?: string;
  paidAt?: string;
};

type PayoutManagementProps = {
  orders: Order[];
  language: 'pl' | 'en';
  onApprovePayout?: (payoutIds: string[]) => void;
  onRejectPayout?: (payoutIds: string[], reason: string) => void;
  onMarkAsPaid?: (payoutIds: string[]) => void;
};

export function PayoutManagement({
  orders,
  language,
  onApprovePayout,
  onRejectPayout,
  onMarkAsPaid
}: PayoutManagementProps) {
  const [statusFilter, setStatusFilter] = useState<PayoutStatus | 'ALL'>('PENDING');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'PM' | 'TALENT'>('ALL');
  const [selectedPayouts, setSelectedPayouts] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  // Generate payout items from orders (mock data)
  const payouts = useMemo<PayoutItem[]>(() => {
    const items: PayoutItem[] = [];

    orders.forEach(order => {
      if (order.status !== 'completed') return;

      // PM payout
      if (order.productionManagerId && order.productionManagerCompensationComplete) {
        const comp = order.productionManagerCompensationComplete;
        items.push({
          id: `pm-${order.id}`,
          orderId: order.id,
          orderNumber: order.orderNumber || order.id,
          recipientId: order.productionManagerId,
          recipientName: order.productionManagerName || 'PM',
          recipientType: 'PM',
          amount: comp.totalCompensation,
          basePay: comp.baseFee.amount,
          successFees: comp.totalSuccessFees,
          currency: comp.baseFee.currency,
          status: comp.status === 'APPROVED' ? 'APPROVED' : comp.status === 'PAID' ? 'PAID' : 'PENDING',
          projectCompletedAt: order.completedAt,
          dueDate: order.completedAt ? new Date(new Date(order.completedAt).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString() : undefined,
          paidAt: comp.paidAt
        });
      }

      // Talent payouts
      order.selectedTalents?.forEach(talent => {
        if (talent.compensation) {
          items.push({
            id: `talent-${order.id}-${talent.talentId}`,
            orderId: order.id,
            orderNumber: order.orderNumber || order.id,
            recipientId: talent.talentId,
            recipientName: talent.talentId,
            recipientType: 'TALENT',
            role: talent.role,
            amount: talent.compensation.totalCompensation,
            basePay: talent.compensation.baseRate.amount,
            successFees: talent.compensation.totalSuccessFees,
            currency: talent.compensation.baseRate.currency,
            status: talent.compensation.status === 'APPROVED' ? 'APPROVED' : talent.compensation.status === 'PAID' ? 'PAID' : 'PENDING',
            projectCompletedAt: order.completedAt,
            dueDate: order.completedAt ? new Date(new Date(order.completedAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString() : undefined,
            paidAt: talent.compensation.paidAt
          });
        }
      });
    });

    return items;
  }, [orders]);

  // Filter payouts
  const filteredPayouts = useMemo(() => {
    let filtered = payouts;

    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    if (typeFilter !== 'ALL') {
      filtered = filtered.filter(p => p.recipientType === typeFilter);
    }

    // Sort
    if (sortBy === 'date') {
      filtered = filtered.sort((a, b) => {
        const dateA = a.projectCompletedAt ? new Date(a.projectCompletedAt).getTime() : 0;
        const dateB = b.projectCompletedAt ? new Date(b.projectCompletedAt).getTime() : 0;
        return dateB - dateA;
      });
    } else {
      filtered = filtered.sort((a, b) => b.amount - a.amount);
    }

    return filtered;
  }, [payouts, statusFilter, typeFilter, sortBy]);

  // Summary stats
  const summary = useMemo(() => {
    const pending = payouts.filter(p => p.status === 'PENDING');
    const approved = payouts.filter(p => p.status === 'APPROVED');
    const paid = payouts.filter(p => p.status === 'PAID');

    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, p) => sum + p.amount, 0),
      approvedCount: approved.length,
      approvedAmount: approved.reduce((sum, p) => sum + p.amount, 0),
      paidCount: paid.length,
      paidAmount: paid.reduce((sum, p) => sum + p.amount, 0),
      currency: payouts[0]?.currency || 'PLN'
    };
  }, [payouts]);

  const toggleSelection = (payoutId: string) => {
    setSelectedPayouts(prev => {
      const next = new Set(prev);
      if (next.has(payoutId)) {
        next.delete(payoutId);
      } else {
        next.add(payoutId);
      }
      return next;
    });
  };

  const selectAll = () => {
    setSelectedPayouts(new Set(filteredPayouts.map(p => p.id)));
  };

  const deselectAll = () => {
    setSelectedPayouts(new Set());
  };

  const handleBulkApprove = () => {
    if (selectedPayouts.size === 0) return;
    
    if (confirm(language === 'pl'
      ? `Zatwierdzić ${selectedPayouts.size} wypłat?`
      : `Approve ${selectedPayouts.size} payouts?`)) {
      if (onApprovePayout) {
        onApprovePayout(Array.from(selectedPayouts));
      }
      deselectAll();
    }
  };

  const handleBulkReject = () => {
    if (selectedPayouts.size === 0) return;
    
    const reason = prompt(language === 'pl'
      ? 'Podaj powód odrzucenia:'
      : 'Enter rejection reason:');
    
    if (reason && onRejectPayout) {
      onRejectPayout(Array.from(selectedPayouts), reason);
      deselectAll();
    }
  };

  const handleBulkMarkPaid = () => {
    if (selectedPayouts.size === 0) return;
    
    if (confirm(language === 'pl'
      ? `Oznaczyć ${selectedPayouts.size} wypłat jako opłacone?`
      : `Mark ${selectedPayouts.size} payouts as paid?`)) {
      if (onMarkAsPaid) {
        onMarkAsPaid(Array.from(selectedPayouts));
      }
      deselectAll();
    }
  };

  const exportToCSV = () => {
    const headers = ['Order', 'Recipient', 'Type', 'Role', 'Base Pay', 'Success Fees', 'Total', 'Status', 'Due Date'];
    const rows = filteredPayouts.map(p => [
      p.orderNumber,
      p.recipientName,
      p.recipientType,
      p.role || 'PM',
      p.basePay,
      p.successFees,
      p.amount,
      p.status,
      p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'N/A'
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payouts-${statusFilter.toLowerCase()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <DollarSign className="w-8 h-8 text-green-600" />
            {language === 'pl' ? 'Zarządzanie Wypłatami' : 'Payout Management'}
          </h1>
          <p className="text-gray-600 mt-1">
            {language === 'pl' 
              ? 'Zatwierdzaj i zarządzaj wypłatami dla PM i talentów'
              : 'Approve and manage payouts for PM and talents'}
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm">{language === 'pl' ? 'Export CSV' : 'Export CSV'}</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pending */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-yellow-600 flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Oczekujące' : 'Pending'}
            </div>
          </div>
          <div className="text-3xl font-bold text-yellow-700">
            {summary.pendingAmount.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {summary.pendingCount} {language === 'pl' ? 'wypłat' : 'payouts'}
          </div>
        </div>

        {/* Approved */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Zatwierdzone' : 'Approved'}
            </div>
          </div>
          <div className="text-3xl font-bold text-blue-700">
            {summary.approvedAmount.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {summary.approvedCount} {language === 'pl' ? 'wypłat' : 'payouts'}
          </div>
        </div>

        {/* Paid */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Opłacone' : 'Paid'}
            </div>
          </div>
          <div className="text-3xl font-bold text-green-700">
            {summary.paidAmount.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {summary.currency} • {summary.paidCount} {language === 'pl' ? 'wypłat' : 'payouts'}
          </div>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Filters */}
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            
            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PayoutStatus | 'ALL')}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="ALL">{language === 'pl' ? 'Wszystkie statusy' : 'All statuses'}</option>
              <option value="PENDING">{language === 'pl' ? 'Oczekujące' : 'Pending'}</option>
              <option value="APPROVED">{language === 'pl' ? 'Zatwierdzone' : 'Approved'}</option>
              <option value="PAID">{language === 'pl' ? 'Opłacone' : 'Paid'}</option>
            </select>

            {/* Type filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | 'PM' | 'TALENT')}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="ALL">{language === 'pl' ? 'Wszyscy' : 'All'}</option>
              <option value="PM">PM</option>
              <option value="TALENT">Talents</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="date">{language === 'pl' ? 'Sortuj: Data' : 'Sort: Date'}</option>
              <option value="amount">{language === 'pl' ? 'Sortuj: Kwota' : 'Sort: Amount'}</option>
            </select>
          </div>

          {/* Bulk actions */}
          {selectedPayouts.size > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                {selectedPayouts.size} {language === 'pl' ? 'zaznaczonych' : 'selected'}
              </span>
              
              <button
                onClick={handleBulkApprove}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                {language === 'pl' ? 'Zatwierdź' : 'Approve'}
              </button>

              <button
                onClick={handleBulkMarkPaid}
                className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm flex items-center gap-2"
              >
                <DollarSign className="w-4 h-4" />
                {language === 'pl' ? 'Opłacono' : 'Mark Paid'}
              </button>

              <button
                onClick={handleBulkReject}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                {language === 'pl' ? 'Odrzuć' : 'Reject'}
              </button>

              <button
                onClick={deselectAll}
                className="px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-sm"
              >
                {language === 'pl' ? 'Wyczyść' : 'Clear'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payouts Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedPayouts.size === filteredPayouts.length && filteredPayouts.length > 0}
                    onChange={(e) => e.target.checked ? selectAll() : deselectAll()}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Order</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Recipient</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Type</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Base Pay</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Success Fees</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Total</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayouts.map(payout => {
                const isOverdue = payout.dueDate && new Date(payout.dueDate) < new Date() && payout.status === 'PENDING';
                
                return (
                  <tr 
                    key={payout.id} 
                    className={`hover:bg-gray-50 ${isOverdue ? 'bg-red-50' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedPayouts.has(payout.id)}
                        onChange={() => toggleSelection(payout.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {payout.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{payout.recipientName}</div>
                      {payout.role && <div className="text-xs text-gray-500">{payout.role}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        payout.recipientType === 'PM' 
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {payout.recipientType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-900">
                      {payout.basePay.toLocaleString()} {payout.currency}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-green-600 font-medium">
                      +{payout.successFees.toLocaleString()} {payout.currency}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                      {payout.amount.toLocaleString()} {payout.currency}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        payout.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        payout.status === 'APPROVED' ? 'bg-blue-100 text-blue-700' :
                        payout.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {payout.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {payout.dueDate ? (
                        <div className={isOverdue ? 'text-red-600 font-medium' : ''}>
                          {new Date(payout.dueDate).toLocaleDateString()}
                          {isOverdue && <div className="text-xs">⚠️ Overdue</div>}
                        </div>
                      ) : 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPayouts.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            {language === 'pl' 
              ? 'Brak wypłat do wyświetlenia'
              : 'No payouts to display'}
          </div>
        )}
      </div>
    </div>
  );
}
