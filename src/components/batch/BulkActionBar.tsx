/**
 * BULK ACTION BAR
 * 
 * Floating toolbar for performing batch operations on selected items
 */

import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  DollarSign,
  Download,
  Trash2,
  Tag,
  UserPlus,
  Mail,
  X,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { useI18n } from '../../contexts/I18nContext';
import { BulkSelection, BatchOperationType } from '../../types/batch';
import { executeBatchOperation, validateBatchOperation } from '../../services/batchService';

interface BulkActionBarProps {
  selection: BulkSelection;
  onClearSelection: () => void;
  onOperationStarted: (operationId: string) => void;
}

export function BulkActionBar({ selection, onClearSelection, onOperationStarted }: BulkActionBarProps) {
  const { locale } = useI18n();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState<BatchOperationType | null>(null);
  const [actionParams, setActionParams] = useState<Record<string, any>>({});
  const [validationResult, setValidationResult] = useState<any>(null);

  if (selection.selectedCount === 0) {
    return null;
  }

  const actions = getAvailableActions(selection.entityType, locale);

  async function handleActionClick(actionType: BatchOperationType) {
    setSelectedAction(actionType);
    
    // Validate
    const validation = await validateBatchOperation({
      type: actionType,
      selection,
    });
    
    setValidationResult(validation);
    setShowConfirmDialog(true);
  }

  async function handleConfirmAction() {
    if (!selectedAction) return;

    try {
      const operation = await executeBatchOperation({
        type: selectedAction,
        entityType: selection.entityType,
        selection,
        parameters: actionParams,
        userId: 'USER-001',
        userName: 'Current User',
      });

      onOperationStarted(operation.id);
      setShowConfirmDialog(false);
      setSelectedAction(null);
      setActionParams({});
      
    } catch (error) {
      console.error('Failed to execute batch operation:', error);
      alert(locale === 'pl' ? 'Błąd wykonania operacji' : 'Failed to execute operation');
    }
  }

  return (
    <>
      {/* Floating Action Bar */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-white rounded-lg shadow-2xl border-2 border-indigo-500 p-4">
          <div className="flex items-center gap-4">
            {/* Selection Count */}
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-600 text-white text-base px-3 py-1">
                {selection.selectedCount} {locale === 'pl' ? 'wybranych' : 'selected'}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearSelection}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="h-8 w-px bg-gray-300" />

            {/* Actions */}
            <div className="flex items-center gap-2">
              {actions.map((action) => (
                <Button
                  key={action.type}
                  variant="outline"
                  size="sm"
                  onClick={() => handleActionClick(action.type)}
                  className="flex items-center gap-2"
                >
                  <action.icon className="h-4 w-4" />
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {locale === 'pl' ? 'Potwierdź operację masową' : 'Confirm Bulk Operation'}
            </DialogTitle>
            <DialogDescription>
              {locale === 'pl'
                ? `Wykonujesz operację na ${selection.selectedCount} elementach`
                : `You are performing an operation on ${selection.selectedCount} items`}
            </DialogDescription>
          </DialogHeader>

          {validationResult && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700 mb-1">
                    {locale === 'pl' ? 'Poprawne' : 'Valid'}
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    {validationResult.validItems.length}
                  </p>
                </div>
                
                <div className="p-3 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-700 mb-1">
                    {locale === 'pl' ? 'Błędne' : 'Invalid'}
                  </p>
                  <p className="text-2xl font-bold text-red-900">
                    {validationResult.invalidItems.length}
                  </p>
                </div>
              </div>

              {/* Estimated Duration */}
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700 mb-1">
                  {locale === 'pl' ? 'Szacowany czas:' : 'Estimated duration:'}
                </p>
                <p className="text-lg font-semibold text-blue-900">
                  {formatDuration(validationResult.estimatedDuration, locale)}
                </p>
              </div>

              {/* Warnings */}
              {validationResult.warnings.length > 0 && (
                <div className="space-y-2">
                  {validationResult.warnings.map((warning: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-yellow-800">
                        {locale === 'pl' ? warning.message : warning.messageEn}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Invalid Items */}
              {validationResult.invalidItems.length > 0 && (
                <div className="max-h-48 overflow-y-auto">
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    {locale === 'pl' ? 'Elementy, które zostaną pominięte:' : 'Items that will be skipped:'}
                  </p>
                  <div className="space-y-1">
                    {validationResult.invalidItems.slice(0, 10).map((item: any, idx: number) => (
                      <div key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium">{item.entityId}:</span>{' '}
                          <span>{locale === 'pl' ? item.reason : item.reasonEn}</span>
                        </div>
                      </div>
                    ))}
                    {validationResult.invalidItems.length > 10 && (
                      <p className="text-xs text-gray-500 mt-2">
                        +{validationResult.invalidItems.length - 10} {locale === 'pl' ? 'więcej' : 'more'}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Parameters */}
              {selectedAction === 'BULK_REJECT_EXPENSES' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {locale === 'pl' ? 'Powód odrzucenia' : 'Rejection Reason'}
                  </label>
                  <Textarea
                    placeholder={locale === 'pl' ? 'Podaj powód...' : 'Enter reason...'}
                    value={actionParams.reason || ''}
                    onChange={(e) => setActionParams({ ...actionParams, reason: e.target.value })}
                  />
                </div>
              )}

              {selectedAction === 'BULK_CATEGORIZE_EXPENSES' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {locale === 'pl' ? 'Kategoria' : 'Category'}
                  </label>
                  <Select
                    value={actionParams.category}
                    onValueChange={(value) => setActionParams({ ...actionParams, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={locale === 'pl' ? 'Wybierz kategorię' : 'Select category'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRAVEL_MILEAGE">
                        {locale === 'pl' ? 'Przejazd' : 'Travel/Mileage'}
                      </SelectItem>
                      <SelectItem value="MEALS_PER_DIEM">
                        {locale === 'pl' ? 'Wyżywienie' : 'Meals/Per Diem'}
                      </SelectItem>
                      <SelectItem value="ACCOMMODATION">
                        {locale === 'pl' ? 'Zakwaterowanie' : 'Accommodation'}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              {locale === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={!validationResult || validationResult.validItems.length === 0}
            >
              {locale === 'pl' ? 'Wykonaj' : 'Execute'}{' '}
              ({validationResult?.validItems.length || 0} {locale === 'pl' ? 'elementów' : 'items'})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getAvailableActions(
  entityType: string,
  locale: string
): { type: BatchOperationType; label: string; icon: any }[] {
  const actions = [];

  if (entityType === 'EXPENSE') {
    actions.push(
      { type: 'BULK_APPROVE_EXPENSES' as BatchOperationType, label: locale === 'pl' ? 'Zatwierdź' : 'Approve', icon: CheckCircle },
      { type: 'BULK_REJECT_EXPENSES' as BatchOperationType, label: locale === 'pl' ? 'Odrzuć' : 'Reject', icon: XCircle },
      { type: 'BULK_PAY_EXPENSES' as BatchOperationType, label: locale === 'pl' ? 'Wypłać' : 'Pay', icon: DollarSign },
      { type: 'BULK_CATEGORIZE_EXPENSES' as BatchOperationType, label: locale === 'pl' ? 'Kategoryzuj' : 'Categorize', icon: Tag },
      { type: 'BULK_EXPORT_EXPENSES' as BatchOperationType, label: locale === 'pl' ? 'Eksportuj' : 'Export', icon: Download },
    );
  }

  return actions;
}

function formatDuration(seconds: number, locale: string): string {
  if (seconds < 60) {
    return `${seconds} ${locale === 'pl' ? 'sekund' : 'seconds'}`;
  } else if (seconds < 3600) {
    const minutes = Math.ceil(seconds / 60);
    return `${minutes} ${locale === 'pl' ? 'minut' : 'minutes'}`;
  } else {
    const hours = Math.ceil(seconds / 3600);
    return `${hours} ${locale === 'pl' ? 'godzin' : 'hours'}`;
  }
}
