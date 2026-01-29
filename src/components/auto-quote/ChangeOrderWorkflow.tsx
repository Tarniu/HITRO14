/**
 * CHANGE ORDER WORKFLOW
 * 
 * Complete flow for handling scope changes and additional charges.
 * PM creates change order → Client reviews → Accept/Reject → Update quote.
 */

import { useState, useCallback } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  X,
  TrendingUp,
  TrendingDown,
  FileText,
  ArrowRight,
  Loader2,
  Info,
  Plus,
  Minus,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

// ============================================================================
// TYPES
// ============================================================================

export type ChangeOrderStatus = 
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'cancelled';

export type ChangeType = 
  | 'scope_increase'
  | 'scope_decrease'
  | 'timeline_change'
  | 'resource_change'
  | 'client_request'
  | 'unforeseen';

export interface LineItemChange {
  id: string;
  description: string;
  originalQuantity?: number;
  newQuantity: number;
  originalRate?: number;
  newRate: number;
  unit: string;
  isNew: boolean;
  isRemoved: boolean;
}

export interface ChangeOrder {
  id: string;
  quoteId: string;
  projectId?: string;
  orderNumber: string;
  status: ChangeOrderStatus;
  type: ChangeType;
  title: string;
  description: string;
  reason: string;
  
  originalAmount: number;
  newAmount: number;
  difference: number;
  
  lineItemChanges: LineItemChange[];
  
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  
  clientResponse?: {
    decision: 'approved' | 'rejected';
    respondedAt: Date;
    respondedBy: string;
    notes?: string;
  };
  
  pmNotes?: string;
  attachments?: { name: string; url: string }[];
}

// ============================================================================
// CHANGE ORDER SERVICE
// ============================================================================

class ChangeOrderService {
  private baseUrl: string;
  
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  }
  
  async createChangeOrder(data: Partial<ChangeOrder>): Promise<ChangeOrder | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/change-orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Create change order error:', error);
      return null;
    }
  }
  
  async getChangeOrder(id: string): Promise<ChangeOrder | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/change-orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
      });
      
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Get change order error:', error);
      return null;
    }
  }
  
  async updateChangeOrder(id: string, data: Partial<ChangeOrder>): Promise<ChangeOrder | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/change-orders/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Update change order error:', error);
      return null;
    }
  }
  
  async submitForApproval(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/change-orders/${id}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
      });
      
      return response.ok;
    } catch (error) {
      console.error('Submit change order error:', error);
      return false;
    }
  }
  
  async respondToChangeOrder(
    id: string,
    decision: 'approved' | 'rejected',
    notes?: string
  ): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/change-orders/${id}/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({ decision, notes }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Respond to change order error:', error);
      return false;
    }
  }
  
  async getChangeOrdersForQuote(quoteId: string): Promise<ChangeOrder[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/quotes/${quoteId}/change-orders`, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
      });
      
      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.error('Get change orders error:', error);
      return [];
    }
  }
  
  private getAuthToken(): string {
    return localStorage.getItem('authToken') || '';
  }
}

export const changeOrderService = new ChangeOrderService();

// ============================================================================
// REACT HOOK
// ============================================================================

export function useChangeOrder(changeOrderId?: string) {
  const [changeOrder, setChangeOrder] = useState<ChangeOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const load = useCallback(async (id?: string) => {
    const orderId = id || changeOrderId;
    if (!orderId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await changeOrderService.getChangeOrder(orderId);
      setChangeOrder(result);
    } catch (e) {
      setError('Nie udało się załadować zlecenia zmiany');
    } finally {
      setLoading(false);
    }
  }, [changeOrderId]);
  
  const create = useCallback(async (data: Partial<ChangeOrder>) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await changeOrderService.createChangeOrder(data);
      if (result) {
        setChangeOrder(result);
      }
      return result;
    } catch (e) {
      setError('Nie udało się utworzyć zlecenia zmiany');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  const update = useCallback(async (data: Partial<ChangeOrder>) => {
    if (!changeOrder) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await changeOrderService.updateChangeOrder(changeOrder.id, data);
      if (result) {
        setChangeOrder(result);
      }
      return result;
    } catch (e) {
      setError('Nie udało się zaktualizować');
      return null;
    } finally {
      setLoading(false);
    }
  }, [changeOrder]);
  
  const submitForApproval = useCallback(async () => {
    if (!changeOrder) return false;
    
    setLoading(true);
    
    try {
      const success = await changeOrderService.submitForApproval(changeOrder.id);
      if (success) {
        setChangeOrder(prev => prev ? { ...prev, status: 'pending_approval' } : null);
      }
      return success;
    } finally {
      setLoading(false);
    }
  }, [changeOrder]);
  
  const respond = useCallback(async (decision: 'approved' | 'rejected', notes?: string) => {
    if (!changeOrder) return false;
    
    setLoading(true);
    
    try {
      const success = await changeOrderService.respondToChangeOrder(changeOrder.id, decision, notes);
      if (success) {
        await load();
      }
      return success;
    } finally {
      setLoading(false);
    }
  }, [changeOrder, load]);
  
  return {
    changeOrder,
    loading,
    error,
    load,
    create,
    update,
    submitForApproval,
    respond,
  };
}

// ============================================================================
// PM CHANGE ORDER CREATOR COMPONENT
// ============================================================================

interface ChangeOrderCreatorProps {
  quoteId: string;
  originalAmount: number;
  originalLineItems: LineItemChange[];
  onCreated: (changeOrder: ChangeOrder) => void;
  onCancel: () => void;
}

export function ChangeOrderCreator({
  quoteId,
  originalAmount,
  originalLineItems,
  onCreated,
  onCancel,
}: ChangeOrderCreatorProps) {
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ChangeType>('client_request');
  const [lineItems, setLineItems] = useState<LineItemChange[]>(
    originalLineItems.map(li => ({ ...li, isNew: false, isRemoved: false }))
  );
  const [pmNotes, setPmNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const calculateTotal = () => {
    return lineItems
      .filter(li => !li.isRemoved)
      .reduce((sum, li) => sum + li.newQuantity * li.newRate, 0);
  };
  
  const newAmount = calculateTotal();
  const difference = newAmount - originalAmount;
  
  const handleUpdateLineItem = (id: string, field: keyof LineItemChange, value: number | boolean) => {
    setLineItems(prev => prev.map(li => 
      li.id === id ? { ...li, [field]: value } : li
    ));
  };
  
  const handleAddLineItem = () => {
    setLineItems(prev => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        description: '',
        newQuantity: 1,
        newRate: 0,
        unit: 'szt',
        isNew: true,
        isRemoved: false,
      },
    ]);
  };
  
  const handleRemoveLineItem = (id: string) => {
    setLineItems(prev => prev.map(li => 
      li.id === id ? { ...li, isRemoved: true } : li
    ));
  };
  
  const handleSubmit = async () => {
    if (!title || !reason) {
      setError('Wypełnij tytuł i powód zmiany');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const changeOrder = await changeOrderService.createChangeOrder({
        quoteId,
        title,
        reason,
        description,
        type,
        status: 'draft',
        originalAmount,
        newAmount,
        difference,
        lineItemChanges: lineItems,
        pmNotes,
      });
      
      if (changeOrder) {
        onCreated(changeOrder);
      } else {
        setError('Nie udało się utworzyć zlecenia zmiany');
      }
    } catch (e) {
      setError('Wystąpił błąd');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-amber-600" />
            <h2 className="text-xl font-bold text-gray-900">Nowe zlecenie zmiany</h2>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>
      
      {/* Form */}
      <div className="p-6 space-y-6">
        {/* Basic info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tytuł zmiany *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Np. Dodatkowy dzień nagrań"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Typ zmiany
            </label>
            <select
              value={type}
              onChange={e => setType(e.target.value as ChangeType)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="client_request">Na prośbę klienta</option>
              <option value="scope_increase">Zwiększenie zakresu</option>
              <option value="scope_decrease">Zmniejszenie zakresu</option>
              <option value="timeline_change">Zmiana terminu</option>
              <option value="resource_change">Zmiana zasobów</option>
              <option value="unforeseen">Nieprzewidziane</option>
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Powód zmiany *
          </label>
          <input
            type="text"
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Krótki opis powodu"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Szczegółowy opis (widoczny dla klienta)
          </label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Opis zmian, które zobaczý klient..."
            className="w-full h-24 px-4 py-2.5 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        
        {/* Line items */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Pozycje kosztowe
            </label>
            <button
              onClick={handleAddLineItem}
              className="text-sm text-purple-600 font-medium hover:text-purple-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Dodaj pozycję
            </button>
          </div>
          
          <div className="space-y-2">
            {lineItems.map(li => (
              <div
                key={li.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  li.isRemoved
                    ? 'bg-red-50 border-red-200 opacity-60'
                    : li.isNew
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <input
                  type="text"
                  value={li.description}
                  onChange={e => handleUpdateLineItem(li.id, 'description', e.target.value as unknown as number)}
                  placeholder="Opis"
                  className="flex-1 px-3 py-1.5 border border-gray-200 rounded text-sm"
                  disabled={li.isRemoved}
                />
                <input
                  type="number"
                  value={li.newQuantity}
                  onChange={e => handleUpdateLineItem(li.id, 'newQuantity', parseFloat(e.target.value))}
                  className="w-20 px-3 py-1.5 border border-gray-200 rounded text-sm text-right"
                  disabled={li.isRemoved}
                />
                <span className="text-sm text-gray-500">{li.unit}</span>
                <span className="text-sm text-gray-400">×</span>
                <input
                  type="number"
                  value={li.newRate}
                  onChange={e => handleUpdateLineItem(li.id, 'newRate', parseFloat(e.target.value))}
                  className="w-24 px-3 py-1.5 border border-gray-200 rounded text-sm text-right"
                  disabled={li.isRemoved}
                />
                <span className="text-sm text-gray-500">zł</span>
                <span className="text-sm font-medium text-gray-900 w-24 text-right">
                  = {(li.newQuantity * li.newRate).toLocaleString()} zł
                </span>
                <button
                  onClick={() => li.isRemoved 
                    ? handleUpdateLineItem(li.id, 'isRemoved', false)
                    : handleRemoveLineItem(li.id)
                  }
                  className={`p-1 rounded ${
                    li.isRemoved
                      ? 'text-green-600 hover:bg-green-100'
                      : 'text-red-600 hover:bg-red-100'
                  }`}
                >
                  {li.isRemoved ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Summary */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Poprzednia kwota</span>
            <span className="font-medium">{originalAmount.toLocaleString()} zł</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Nowa kwota</span>
            <span className="font-medium">{newAmount.toLocaleString()} zł</span>
          </div>
          <div className={`flex justify-between pt-3 border-t border-gray-200 ${
            difference > 0 ? 'text-amber-600' : difference < 0 ? 'text-green-600' : 'text-gray-600'
          }`}>
            <span className="font-medium">Różnica</span>
            <span className="font-bold flex items-center gap-1">
              {difference > 0 ? <TrendingUp className="w-4 h-4" /> : difference < 0 ? <TrendingDown className="w-4 h-4" /> : null}
              {difference > 0 ? '+' : ''}{difference.toLocaleString()} zł
            </span>
          </div>
        </div>
        
        {/* PM Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notatka wewnętrzna (tylko PM)
          </label>
          <textarea
            value={pmNotes}
            onChange={e => setPmNotes(e.target.value)}
            placeholder="Notatki widoczne tylko dla zespołu..."
            className="w-full h-20 px-4 py-2.5 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        
        {/* Error */}
        {error && (
          <div className="bg-red-50 rounded-lg p-3 flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}
      </div>
      
      {/* Actions */}
      <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Anuluj
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <FileText className="w-4 h-4 mr-2" />
              Utwórz zlecenie zmiany
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// CLIENT CHANGE ORDER REVIEW COMPONENT
// ============================================================================

interface ClientChangeOrderReviewProps {
  changeOrder: ChangeOrder;
  onApprove: () => void;
  onReject: (notes: string) => void;
}

export function ClientChangeOrderReview({
  changeOrder,
  onApprove,
  onReject,
}: ClientChangeOrderReviewProps) {
  const [rejectNotes, setRejectNotes] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const handleApprove = async () => {
    setLoading(true);
    await onApprove();
    setLoading(false);
  };
  
  const handleReject = async () => {
    if (!rejectNotes.trim()) return;
    setLoading(true);
    await onReject(rejectNotes);
    setLoading(false);
  };
  
  const isIncrease = changeOrder.difference > 0;
  
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-amber-200 overflow-hidden">
      {/* Header */}
      <div className="bg-amber-50 p-6 border-b border-amber-200">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Zmiana zakresu projektu</h2>
            <p className="text-sm text-gray-600">Wymaga Twojej akceptacji</p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6 space-y-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">{changeOrder.title}</h3>
          <p className="text-gray-600">{changeOrder.description || changeOrder.reason}</p>
        </div>
        
        {/* Price comparison */}
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Poprzednia kwota</p>
              <p className="text-lg font-medium text-gray-900">
                {changeOrder.originalAmount.toLocaleString()} zł
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400" />
            <div className="text-right">
              <p className="text-sm text-gray-500">Nowa kwota</p>
              <p className="text-lg font-semibold text-gray-900">
                {changeOrder.newAmount.toLocaleString()} zł
              </p>
            </div>
          </div>
          
          <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${
            isIncrease ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
          }`}>
            {isIncrease ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="font-medium">
              {isIncrease ? '+' : ''}{changeOrder.difference.toLocaleString()} zł
            </span>
          </div>
        </div>
        
        {/* Changed items */}
        {changeOrder.lineItemChanges.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Zmienione pozycje:</h4>
            <div className="space-y-2">
              {changeOrder.lineItemChanges
                .filter(li => li.isNew || li.isRemoved || li.newQuantity !== li.originalQuantity || li.newRate !== li.originalRate)
                .map(li => (
                  <div
                    key={li.id}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      li.isNew
                        ? 'bg-green-50 border border-green-200'
                        : li.isRemoved
                        ? 'bg-red-50 border border-red-200'
                        : 'bg-amber-50 border border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {li.isNew ? (
                        <Badge className="bg-green-100 text-green-700 text-xs">Nowe</Badge>
                      ) : li.isRemoved ? (
                        <Badge className="bg-red-100 text-red-700 text-xs">Usunięte</Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-700 text-xs">Zmienione</Badge>
                      )}
                      <span className="text-sm text-gray-700">{li.description}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {(li.newQuantity * li.newRate).toLocaleString()} zł
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
        
        {/* Policy notice */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 mt-0.5" />
            <p className="text-sm text-blue-800">
              Każda zmiana kosztów wymaga Twojej akceptacji. Bez Twojej zgody nic nie zostanie dodane do zamówienia.
            </p>
          </div>
        </div>
      </div>
      
      {/* Actions */}
      <div className="p-6 border-t border-gray-200 space-y-4">
        {showRejectForm ? (
          <div className="space-y-3">
            <textarea
              value={rejectNotes}
              onChange={e => setRejectNotes(e.target.value)}
              placeholder="Podaj powód odrzucenia..."
              className="w-full h-24 px-4 py-2.5 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowRejectForm(false)}
              >
                Anuluj
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={handleReject}
                disabled={loading || !rejectNotes.trim()}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Odrzuć'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowRejectForm(true)}
            >
              <X className="w-4 h-4 mr-2" />
              Odrzuć
            </Button>
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={handleApprove}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Akceptuję
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default {
  ChangeOrderCreator,
  ClientChangeOrderReview,
  changeOrderService,
  useChangeOrder,
};
