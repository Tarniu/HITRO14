/**
 * EXPENSE APPROVAL DASHBOARD
 * 
 * Dashboard for PM/Admin to review and approve expenses
 * Features:
 * - Pending expenses list
 * - Filtering and search
 * - Bulk approval
 * - Receipt preview
 * - Approval/rejection workflow
 * - Change Order creation
 */

import React, { useState, useEffect } from 'react';
import {
  Check,
  X,
  Eye,
  AlertCircle,
  Filter,
  Search,
  Download,
  DollarSign,
  Clock,
  CheckCircle,
  FileText,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { useI18n } from '../../contexts/I18nContext';
import {
  ExpenseItem,
  ExpenseStatus,
  ExpenseCategory,
  ExpenseFilters,
} from '../../types/expense';
import {
  getExpenses,
  reviewExpense,
  getCategoryLabel,
  getCategoryIcon,
  getStatusLabel,
  getExpenseSummaryForOrder,
} from '../../services/expenseService';

interface ExpenseApprovalDashboardProps {
  orderId?: string;
  adminId: string;
  adminName: string;
}

export function ExpenseApprovalDashboard({
  orderId,
  adminId,
  adminName,
}: ExpenseApprovalDashboardProps) {
  const { locale } = useI18n();
  
  // Data state
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Filter state
  const [filters, setFilters] = useState<ExpenseFilters>({
    orderId,
    status: ['SUBMITTED', 'UNDER_REVIEW'],
  });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [createChangeOrder, setCreateChangeOrder] = useState(true);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    loadExpenses();
  }, [filters]);

  async function loadExpenses() {
    setLoading(true);
    try {
      const result = await getExpenses(filters);
      setExpenses(result);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleReview() {
    if (!selectedExpense) return;
    
    setReviewing(true);
    try {
      await reviewExpense({
        expenseId: selectedExpense.id,
        action: reviewAction,
        reviewerId: adminId,
        reviewerName: adminName,
        notes: reviewNotes,
        rejectionReason: reviewAction === 'REJECT' ? rejectionReason : undefined,
        createChangeOrder: reviewAction === 'APPROVE' ? createChangeOrder : false,
      });
      
      // Reload expenses
      await loadExpenses();
      
      // Close modal
      setShowReviewModal(false);
      setSelectedExpense(null);
      setReviewNotes('');
      setRejectionReason('');
      
      alert(locale === 'pl'
        ? `Wydatek ${reviewAction === 'APPROVE' ? 'zatwierdzony' : 'odrzucony'}!`
        : `Expense ${reviewAction === 'APPROVE' ? 'approved' : 'rejected'}!`
      );
    } catch (error: any) {
      alert(error.message);
    } finally {
      setReviewing(false);
    }
  }

  async function handleBulkApprove() {
    if (selectedIds.size === 0) return;
    
    const confirmed = confirm(
      locale === 'pl'
        ? `Czy na pewno chcesz zatwierdzić ${selectedIds.size} wydatków?`
        : `Are you sure you want to approve ${selectedIds.size} expenses?`
    );
    
    if (!confirmed) return;
    
    for (const id of Array.from(selectedIds)) {
      try {
        await reviewExpense({
          expenseId: id,
          action: 'APPROVE',
          reviewerId: adminId,
          reviewerName: adminName,
          createChangeOrder: true,
        });
      } catch (error) {
        console.error(`Failed to approve ${id}:`, error);
      }
    }
    
    setSelectedIds(new Set());
    await loadExpenses();
    
    alert(locale === 'pl' ? 'Wydatki zatwierdzone!' : 'Expenses approved!');
  }

  function toggleSelection(id: string) {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  }

  function openReviewModal(expense: ExpenseItem, action: 'APPROVE' | 'REJECT') {
    setSelectedExpense(expense);
    setReviewAction(action);
    setShowReviewModal(true);
  }

  const pendingCount = expenses.filter(e => ['SUBMITTED', 'UNDER_REVIEW'].includes(e.status)).length;
  const pendingTotal = expenses
    .filter(e => ['SUBMITTED', 'UNDER_REVIEW'].includes(e.status))
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {locale === 'pl' ? 'Zatwierdzanie wydatków' : 'Expense Approval'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-amber-50 border-amber-200">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-amber-600" />
              <div>
                <p className="text-sm text-amber-800">
                  {locale === 'pl' ? 'Oczekujące' : 'Pending'}
                </p>
                <p className="text-2xl font-bold text-amber-900">{pendingCount}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-4 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-blue-800">
                  {locale === 'pl' ? 'Do zatwierdzenia' : 'To Approve'}
                </p>
                <p className="text-2xl font-bold text-blue-900">
                  {pendingTotal.toFixed(0)} PLN
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-green-800">
                  {locale === 'pl' ? 'Zaznaczone' : 'Selected'}
                </p>
                <p className="text-2xl font-bold text-green-900">{selectedIds.size}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Filters & Actions */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFilters({ ...filters, searchQuery: e.target.value });
                }}
                placeholder={locale === 'pl' ? 'Szukaj...' : 'Search...'}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select
            value={filters.status?.[0] || 'ALL'}
            onValueChange={(v) => {
              if (v === 'ALL') {
                setFilters({ ...filters, status: undefined });
              } else {
                setFilters({ ...filters, status: [v as ExpenseStatus] });
              }
            }}
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">
                {locale === 'pl' ? 'Wszystkie statusy' : 'All Statuses'}
              </SelectItem>
              <SelectItem value="SUBMITTED">
                {getStatusLabel('SUBMITTED', locale)}
              </SelectItem>
              <SelectItem value="UNDER_REVIEW">
                {getStatusLabel('UNDER_REVIEW', locale)}
              </SelectItem>
              <SelectItem value="APPROVED">
                {getStatusLabel('APPROVED', locale)}
              </SelectItem>
              <SelectItem value="REJECTED">
                {getStatusLabel('REJECTED', locale)}
              </SelectItem>
            </SelectContent>
          </Select>
          
          {selectedIds.size > 0 && (
            <Button onClick={handleBulkApprove}>
              <Check className="h-4 w-4 mr-2" />
              {locale === 'pl' 
                ? `Zatwierdź (${selectedIds.size})`
                : `Approve (${selectedIds.size})`}
            </Button>
          )}
        </div>
      </Card>

      {/* Expenses List */}
      {loading ? (
        <Card className="p-8 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">
            {locale === 'pl' ? 'Ładowanie...' : 'Loading...'}
          </p>
        </Card>
      ) : expenses.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            {locale === 'pl' ? 'Brak wydatków do zatwierdzenia' : 'No expenses to review'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              locale={locale}
              isSelected={selectedIds.has(expense.id)}
              onToggleSelect={() => toggleSelection(expense.id)}
              onApprove={() => openReviewModal(expense, 'APPROVE')}
              onReject={() => openReviewModal(expense, 'REJECT')}
              onView={() => setSelectedExpense(expense)}
            />
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewAction === 'APPROVE'
                ? (locale === 'pl' ? 'Zatwierdź wydatek' : 'Approve Expense')
                : (locale === 'pl' ? 'Odrzuć wydatek' : 'Reject Expense')}
            </DialogTitle>
            <DialogDescription>
              {selectedExpense && (
                <div className="text-sm">
                  <p className="font-semibold">{selectedExpense.description}</p>
                  <p className="text-gray-600">{selectedExpense.amount} PLN</p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {reviewAction === 'APPROVE' && (
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="create-co"
                  checked={createChangeOrder}
                  onChange={(e) => setCreateChangeOrder(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 rounded"
                />
                <label htmlFor="create-co" className="text-sm cursor-pointer">
                  {locale === 'pl'
                    ? 'Utwórz Change Order dla klienta'
                    : 'Create Change Order for client'}
                </label>
              </div>
            )}

            {reviewAction === 'REJECT' && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  {locale === 'pl' ? 'Powód odrzucenia' : 'Rejection Reason'}
                </label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder={locale === 'pl'
                    ? 'Wyjaśnij powód odrzucenia...'
                    : 'Explain rejection reason...'}
                  rows={3}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                {locale === 'pl' ? 'Uwagi (opcjonalne)' : 'Notes (optional)'}
              </label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder={locale === 'pl'
                  ? 'Dodatkowe uwagi...'
                  : 'Additional notes...'}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowReviewModal(false)}
              disabled={reviewing}
            >
              {locale === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            <Button
              onClick={handleReview}
              disabled={reviewing || (reviewAction === 'REJECT' && !rejectionReason)}
              variant={reviewAction === 'APPROVE' ? 'default' : 'destructive'}
            >
              {reviewing ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  {locale === 'pl' ? 'Przetwarzanie...' : 'Processing...'}
                </>
              ) : (
                <>
                  {reviewAction === 'APPROVE' ? <Check className="h-4 w-4 mr-2" /> : <X className="h-4 w-4 mr-2" />}
                  {reviewAction === 'APPROVE'
                    ? (locale === 'pl' ? 'Zatwierdź' : 'Approve')
                    : (locale === 'pl' ? 'Odrzuć' : 'Reject')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================================
// EXPENSE CARD COMPONENT
// ============================================================================

interface ExpenseCardProps {
  expense: ExpenseItem;
  locale: string;
  isSelected: boolean;
  onToggleSelect: () => void;
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}

function ExpenseCard({
  expense,
  locale,
  isSelected,
  onToggleSelect,
  onApprove,
  onReject,
  onView,
}: ExpenseCardProps) {
  const statusColor = 
    expense.status === 'APPROVED' ? 'green' :
    expense.status === 'REJECTED' ? 'red' :
    expense.status === 'UNDER_REVIEW' ? 'yellow' :
    'blue';

  const canApprove = ['SUBMITTED', 'UNDER_REVIEW'].includes(expense.status);

  return (
    <Card className={`p-4 transition-all ${isSelected ? 'ring-2 ring-indigo-500' : ''}`}>
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        {canApprove && (
          <div className="pt-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              className="h-4 w-4 text-indigo-600 rounded"
            />
          </div>
        )}

        {/* Icon */}
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">
            {getCategoryIcon(expense.category)}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">
                {expense.description}
              </h3>
              <p className="text-sm text-gray-600">
                {expense.talentName} • {getCategoryLabel(expense.category, locale)}
              </p>
            </div>
            <div className="text-right ml-4">
              <p className="text-xl font-bold text-gray-900">
                {expense.amount} PLN
              </p>
              <Badge
                variant="secondary"
                className={
                  statusColor === 'green' ? 'bg-green-100 text-green-800' :
                  statusColor === 'red' ? 'bg-red-100 text-red-800' :
                  statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }
              >
                {getStatusLabel(expense.status, locale)}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
            <span>📅 {expense.expenseDate}</span>
            <span>#{expense.id}</span>
            {expense.receiptUrl && <span>📎 {locale === 'pl' ? 'Paragon' : 'Receipt'}</span>}
          </div>

          {/* Actions */}
          {canApprove && (
            <div className="flex gap-2">
              <Button size="sm" onClick={onApprove}>
                <Check className="h-4 w-4 mr-1" />
                {locale === 'pl' ? 'Zatwierdź' : 'Approve'}
              </Button>
              <Button size="sm" variant="destructive" onClick={onReject}>
                <X className="h-4 w-4 mr-1" />
                {locale === 'pl' ? 'Odrzuć' : 'Reject'}
              </Button>
              <Button size="sm" variant="outline" onClick={onView}>
                <Eye className="h-4 w-4 mr-1" />
                {locale === 'pl' ? 'Szczegóły' : 'Details'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
