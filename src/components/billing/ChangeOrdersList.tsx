import { useState } from 'react';
import { Plus, Clock, CheckCircle, XCircle, DollarSign, Calendar, Edit, Trash2, Send, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ChangeOrderBuilder } from './ChangeOrderBuilder';

type ChangeOrder = {
  id: string;
  title: string;
  category: 'scope_increase' | 'client_delay' | 'external_cost' | 'quality_upgrade' | 'rush';
  cost: number;
  currency: string;
  status: 'draft' | 'pending' | 'accepted' | 'rejected' | 'auto_accepted' | 'payment_pending' | 'paid';
  deadline: string;
  autoAcceptEnabled: boolean;
  termImpact: string;
  createdAt: string;
  createdBy: string;
};

type ChangeOrdersListProps = {
  orderId: string;
  onCreateNew: () => void;
};

export function ChangeOrdersList({ orderId, onCreateNew }: ChangeOrdersListProps) {
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ChangeOrder | null>(null);

  // Mock data - replace with real data
  const mockChangeOrders: ChangeOrder[] = [
    {
      id: 'CO-001',
      title: 'Additional shooting day for outdoor scenes',
      category: 'scope_increase',
      cost: 3500,
      currency: 'PLN',
      status: 'pending',
      deadline: '2025-01-15T12:00:00Z',
      autoAcceptEnabled: true,
      termImpact: '+2 days',
      createdAt: '2025-01-10T10:00:00Z',
      createdBy: 'PM John'
    },
    {
      id: 'CO-002',
      title: 'Rush delivery fee',
      category: 'rush',
      cost: 1500,
      currency: 'PLN',
      status: 'accepted',
      deadline: '2025-01-12T12:00:00Z',
      autoAcceptEnabled: false,
      termImpact: 'no change',
      createdAt: '2025-01-08T14:00:00Z',
      createdBy: 'PM John'
    },
    {
      id: 'CO-003',
      title: 'Premium color grading upgrade',
      category: 'quality_upgrade',
      cost: 2000,
      currency: 'PLN',
      status: 'draft',
      deadline: '2025-01-20T12:00:00Z',
      autoAcceptEnabled: true,
      termImpact: '+1 day',
      createdAt: '2025-01-13T09:00:00Z',
      createdBy: 'PM John'
    }
  ];

  const [changeOrders] = useState<ChangeOrder[]>(mockChangeOrders);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'scope_increase': return 'bg-blue-100 text-blue-800';
      case 'client_delay': return 'bg-yellow-100 text-yellow-800';
      case 'external_cost': return 'bg-purple-100 text-purple-800';
      case 'quality_upgrade': return 'bg-green-100 text-green-800';
      case 'rush': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'auto_accepted': return 'bg-green-100 text-green-800';
      case 'payment_pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeRemaining = (deadline: string) => {
    const now = new Date();
    const end = new Date(deadline);
    const diff = end.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 0) return 'Expired';
    if (hours < 24) return `${hours}h remaining`;
    return `${Math.floor(hours / 24)}d remaining`;
  };

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <DollarSign className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg text-gray-900">Change Orders</h2>
            <Badge variant="outline" className="text-xs">
              {changeOrders.length} Total
            </Badge>
          </div>
          <Button
            onClick={() => setShowBuilder(true)}
            className="flex items-center gap-2"
            size="sm"
          >
            <Plus className="w-4 h-4" />
            New Change Order
          </Button>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Draft</p>
            <p className="text-xl font-medium text-gray-900">
              {changeOrders.filter(o => o.status === 'draft').length}
            </p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-600 mb-1">Pending</p>
            <p className="text-xl font-medium text-amber-900">
              {changeOrders.filter(o => o.status === 'pending').length}
            </p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-xs text-green-600 mb-1">Accepted</p>
            <p className="text-xl font-medium text-green-900">
              {changeOrders.filter(o => o.status === 'accepted' || o.status === 'auto_accepted').length}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
            <p className="text-xs text-emerald-600 mb-1">Paid</p>
            <p className="text-xl font-medium text-emerald-900">
              {changeOrders.filter(o => o.status === 'paid').length}
            </p>
          </div>
        </div>

        {/* Change Orders List */}
        {changeOrders.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-900 mb-1">No Change Orders Yet</h3>
            <p className="text-xs text-gray-600 mb-4">
              Create change orders for scope changes, delays, or additional services
            </p>
            <Button onClick={() => setShowBuilder(true)} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Create First Change Order
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {changeOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">{order.title}</span>
                      <Badge className={`${getCategoryColor(order.category)} text-xs`}>
                        {order.category.replace(/_/g, ' ')}
                      </Badge>
                      <Badge className={`${getStatusColor(order.status)} text-xs`}>
                        {order.status.replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        {order.cost.toLocaleString()} {order.currency}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {order.termImpact}
                      </span>
                      {order.status === 'pending' && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <Clock className="w-3 h-3" />
                          {getTimeRemaining(order.deadline)}
                        </span>
                      )}
                      {order.autoAcceptEnabled && order.status === 'pending' && (
                        <span className="flex items-center gap-1 text-blue-600">
                          <AlertCircle className="w-3 h-3" />
                          Auto-accept enabled
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {order.status === 'draft' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingOrder(order);
                            setShowBuilder(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            // TODO: Send to client
                            console.log('Send CO to client:', order.id);
                          }}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            // TODO: Delete draft
                            console.log('Delete CO:', order.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {order.status === 'pending' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // TODO: Extend timer
                          console.log('Extend timer for CO:', order.id);
                        }}
                        className="text-xs"
                      >
                        Extend Timer
                      </Button>
                    )}
                    {(order.status === 'accepted' || order.status === 'auto_accepted') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // TODO: Convert to invoice
                          console.log('Convert to invoice:', order.id);
                        }}
                        className="text-xs"
                      >
                        → Invoice
                      </Button>
                    )}
                  </div>
                </div>

                {/* Auto-accept warning */}
                {order.status === 'pending' && order.autoAcceptEnabled && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
                    ⏰ Will auto-accept after deadline if client doesn't respond (fair default)
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Change Order Builder Modal */}
      {showBuilder && (
        <ChangeOrderBuilder
          orderId={orderId}
          existingOrder={editingOrder}
          onClose={() => {
            setShowBuilder(false);
            setEditingOrder(null);
          }}
          onSave={(order) => {
            console.log('Save change order:', order);
            setShowBuilder(false);
            setEditingOrder(null);
          }}
        />
      )}
    </>
  );
}
