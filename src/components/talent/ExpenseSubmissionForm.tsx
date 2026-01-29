/**
 * EXPENSE SUBMISSION FORM
 * 
 * Main form for talents to submit expenses
 * Features:
 * - Category selection
 * - Travel calculator integration
 * - Receipt upload
 * - Real-time validation
 * - Draft saving
 * - Bulk submission
 */

import React, { useState } from 'react';
import { 
  Plus,
  Save,
  Send,
  Trash2,
  AlertCircle,
  Check,
  Calculator,
  Upload,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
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
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { useI18n } from '../../contexts/I18nContext';
import { ReceiptUpload } from './ReceiptUpload';
import { TravelCostCalculator } from './TravelCostCalculator';
import {
  ExpenseItem,
  ExpenseCategory,
  ReceiptStatus,
  TravelExpenseDetails,
} from '../../types/expense';
import {
  createExpense,
  submitExpense,
  updateExpense,
  validateExpense,
  getCategoryLabel,
  getCategoryIcon,
} from '../../services/expenseService';

interface ExpenseSubmissionFormProps {
  orderId: string;
  talentId: string;
  talentName: string;
  talentRole: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ExpenseSubmissionForm({
  orderId,
  talentId,
  talentName,
  talentRole,
  onSuccess,
  onCancel,
}: ExpenseSubmissionFormProps) {
  const { locale } = useI18n();
  
  // Form state
  const [category, setCategory] = useState<ExpenseCategory>('TRAVEL_MILEAGE');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | undefined>();
  const [travelDetails, setTravelDetails] = useState<TravelExpenseDetails | undefined>();
  
  // UI state
  const [showTravelCalculator, setShowTravelCalculator] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Reset form
  function resetForm() {
    setCategory('TRAVEL_MILEAGE');
    setDescription('');
    setAmount(0);
    setExpenseDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setReceiptFile(null);
    setReceiptPreview(undefined);
    setTravelDetails(undefined);
    setErrors([]);
    setWarnings([]);
  }

  // Validate form
  async function validateForm(): Promise<boolean> {
    const tempExpense: any = {
      category,
      description,
      amount,
      expenseDate,
      notes,
      receiptUrl: receiptPreview,
      receiptStatus: receiptFile ? 'UPLOADED' : 'MISSING',
      travelDetails,
    };
    
    const validation = await validateExpense(tempExpense);
    
    setErrors(validation.errors);
    setWarnings(validation.warnings);
    
    return validation.isValid;
  }

  // Save as draft
  async function handleSaveDraft() {
    setSaving(true);
    try {
      const isValid = await validateForm();
      
      if (!isValid && errors.length > 0) {
        // Allow saving drafts with warnings, but not with errors
        return;
      }
      
      const expense = await createExpense({
        orderId,
        talentId,
        talentName,
        talentRole,
        category,
        description,
        notes,
        amount,
        currency: 'PLN',
        expenseDate,
        receiptUrl: receiptPreview,
        receiptStatus: receiptFile ? 'UPLOADED' : 'MISSING',
        travelDetails,
      });
      
      // TODO: Upload receipt file to storage
      
      alert(locale === 'pl' ? 'Szkic zapisany!' : 'Draft saved!');
      resetForm();
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Submit expense
  async function handleSubmit() {
    setSubmitting(true);
    try {
      // Validate first
      const isValid = await validateForm();
      
      if (!isValid) {
        alert(locale === 'pl' 
          ? `Formularz zawiera błędy:\n${errors.join('\n')}`
          : `Form has errors:\n${errors.join('\n')}`
        );
        return;
      }
      
      // Create expense
      const expense = await createExpense({
        orderId,
        talentId,
        talentName,
        talentRole,
        category,
        description,
        notes,
        amount,
        currency: 'PLN',
        expenseDate,
        receiptUrl: receiptPreview,
        receiptStatus: receiptFile ? 'UPLOADED' : 'MISSING',
        travelDetails,
      });
      
      // Submit for approval
      await submitExpense(expense.id);
      
      alert(locale === 'pl' 
        ? 'Wydatek wysłany do zatwierdzenia!'
        : 'Expense submitted for approval!'
      );
      
      resetForm();
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Handle travel calculator
  function handleTravelCalculate(calculatedAmount: number, details: TravelExpenseDetails) {
    setAmount(calculatedAmount);
    setTravelDetails(details);
    setShowTravelCalculator(false);
    
    // Auto-generate description
    if (category === 'TRAVEL_MILEAGE' && details.fromAddress && details.toAddress) {
      setDescription(`${details.fromAddress} → ${details.toAddress} (${details.distanceKm} km)`);
    } else if (category === 'MEALS_PER_DIEM') {
      setDescription(`Per diem for ${details.daysCount} days`);
    }
  }

  const isTravelCategory = category === 'TRAVEL_MILEAGE' || category === 'MEALS_PER_DIEM';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {locale === 'pl' ? 'Zgłoś wydatek' : 'Submit Expense'}
        </h2>
        <p className="text-gray-600">
          {locale === 'pl' 
            ? 'Wypełnij formularz, aby zgłosić zwrot kosztów'
            : 'Fill out the form to submit a cost reimbursement'}
        </p>
      </div>

      {/* Order Info */}
      <Card className="p-4 bg-gray-50 border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">{locale === 'pl' ? 'Zamówienie:' : 'Order:'}</p>
            <p className="font-semibold text-gray-900">{orderId}</p>
          </div>
          <div>
            <p className="text-gray-600">{locale === 'pl' ? 'Talent:' : 'Talent:'}</p>
            <p className="font-semibold text-gray-900">{talentName} ({talentRole})</p>
          </div>
        </div>
      </Card>

      {/* Category */}
      <div>
        <Label htmlFor="category">
          {locale === 'pl' ? 'Kategoria wydatku' : 'Expense Category'}
        </Label>
        <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
          <SelectTrigger id="category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TRAVEL_MILEAGE">
              {getCategoryIcon('TRAVEL_MILEAGE')} {getCategoryLabel('TRAVEL_MILEAGE', locale)}
            </SelectItem>
            <SelectItem value="TRAVEL_PUBLIC">
              {getCategoryIcon('TRAVEL_PUBLIC')} {getCategoryLabel('TRAVEL_PUBLIC', locale)}
            </SelectItem>
            <SelectItem value="TRAVEL_TAXI">
              {getCategoryIcon('TRAVEL_TAXI')} {getCategoryLabel('TRAVEL_TAXI', locale)}
            </SelectItem>
            <SelectItem value="ACCOMMODATION">
              {getCategoryIcon('ACCOMMODATION')} {getCategoryLabel('ACCOMMODATION', locale)}
            </SelectItem>
            <SelectItem value="MEALS_PER_DIEM">
              {getCategoryIcon('MEALS_PER_DIEM')} {getCategoryLabel('MEALS_PER_DIEM', locale)}
            </SelectItem>
            <SelectItem value="MEALS_ACTUAL">
              {getCategoryIcon('MEALS_ACTUAL')} {getCategoryLabel('MEALS_ACTUAL', locale)}
            </SelectItem>
            <SelectItem value="EQUIPMENT_RENTAL">
              {getCategoryIcon('EQUIPMENT_RENTAL')} {getCategoryLabel('EQUIPMENT_RENTAL', locale)}
            </SelectItem>
            <SelectItem value="EQUIPMENT_PURCHASE">
              {getCategoryIcon('EQUIPMENT_PURCHASE')} {getCategoryLabel('EQUIPMENT_PURCHASE', locale)}
            </SelectItem>
            <SelectItem value="MATERIALS">
              {getCategoryIcon('MATERIALS')} {getCategoryLabel('MATERIALS', locale)}
            </SelectItem>
            <SelectItem value="PARKING">
              {getCategoryIcon('PARKING')} {getCategoryLabel('PARKING', locale)}
            </SelectItem>
            <SelectItem value="TOLLS">
              {getCategoryIcon('TOLLS')} {getCategoryLabel('TOLLS', locale)}
            </SelectItem>
            <SelectItem value="OTHER">
              {getCategoryIcon('OTHER')} {getCategoryLabel('OTHER', locale)}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Travel Calculator Button (for travel categories) */}
      {isTravelCategory && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => setShowTravelCalculator(true)}
        >
          <Calculator className="h-4 w-4 mr-2" />
          {locale === 'pl' ? 'Użyj kalkulatora podróży' : 'Use Travel Calculator'}
        </Button>
      )}

      {/* Description */}
      <div>
        <Label htmlFor="description">
          {locale === 'pl' ? 'Opis' : 'Description'}
        </Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={locale === 'pl' 
            ? 'Opisz wydatek...'
            : 'Describe the expense...'}
          rows={3}
        />
      </div>

      {/* Amount & Date */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="amount">
            {locale === 'pl' ? 'Kwota (PLN)' : 'Amount (PLN)'}
          </Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            min="0"
            step="0.01"
          />
        </div>
        <div>
          <Label htmlFor="expense-date">
            {locale === 'pl' ? 'Data wydatku' : 'Expense Date'}
          </Label>
          <Input
            id="expense-date"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* Receipt Upload */}
      <div>
        <Label>
          {locale === 'pl' ? 'Paragon/Faktura' : 'Receipt/Invoice'}
        </Label>
        <ReceiptUpload
          onUpload={(file, preview) => {
            setReceiptFile(file);
            setReceiptPreview(preview);
          }}
          existingUrl={receiptPreview}
          onRemove={() => {
            setReceiptFile(null);
            setReceiptPreview(undefined);
          }}
        />
      </div>

      {/* Notes */}
      <div>
        <Label htmlFor="notes">
          {locale === 'pl' ? 'Uwagi (opcjonalne)' : 'Notes (optional)'}
        </Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={locale === 'pl' 
            ? 'Dodatkowe informacje...'
            : 'Additional information...'}
          rows={2}
        />
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-red-900 mb-2">
                {locale === 'pl' ? 'Błędy:' : 'Errors:'}
              </p>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, idx) => (
                  <li key={idx} className="text-sm text-red-800">{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Validation Warnings */}
      {warnings.length > 0 && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-amber-900 mb-2">
                {locale === 'pl' ? 'Ostrzeżenia:' : 'Warnings:'}
              </p>
              <ul className="list-disc list-inside space-y-1">
                {warnings.map((warning, idx) => (
                  <li key={idx} className="text-sm text-amber-800">{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={saving || submitting}
          >
            {locale === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
        )}
        
        <Button
          type="button"
          variant="outline"
          onClick={handleSaveDraft}
          disabled={saving || submitting}
          className="flex-1"
        >
          {saving ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-gray-600 border-t-transparent rounded-full mr-2" />
              {locale === 'pl' ? 'Zapisuję...' : 'Saving...'}
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Zapisz szkic' : 'Save Draft'}
            </>
          )}
        </Button>
        
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={saving || submitting || errors.length > 0}
          className="flex-1"
        >
          {submitting ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              {locale === 'pl' ? 'Wysyłam...' : 'Submitting...'}
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Wyślij do zatwierdzenia' : 'Submit for Approval'}
            </>
          )}
        </Button>
      </div>

      {/* Travel Calculator Modal */}
      <Dialog open={showTravelCalculator} onOpenChange={setShowTravelCalculator}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {locale === 'pl' ? 'Kalkulator kosztów podróży' : 'Travel Cost Calculator'}
            </DialogTitle>
            <DialogDescription>
              {locale === 'pl'
                ? 'Automatycznie oblicz kilometrówkę i dietę zgodnie z obowiązującymi stawkami'
                : 'Automatically calculate mileage and per diem according to current rates'}
            </DialogDescription>
          </DialogHeader>
          
          <TravelCostCalculator
            onCalculate={handleTravelCalculate}
            initialDetails={travelDetails}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
