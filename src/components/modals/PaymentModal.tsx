import { useState, useEffect } from 'react';
import { Order } from '../../App';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { useOrders } from '../../contexts/OrderContext';
import { showClientPaymentSuccessToast } from '../../utils/gamificationToasts';
import { Loader2, CheckCircle2, CreditCard, FileText, Building2, Clock } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';

type PaymentModalProps = {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
  onPaymentComplete: (orderId: string, paymentMethod: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => void;
};

export function PaymentModal({ isOpen, order, onClose, onPaymentComplete }: PaymentModalProps) {
  const { updateOrder } = useOrders();
  const { formatCurrency } = useCurrency();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  
  if (!order) return null;

  // Get payment method from order (should be set before opening modal)
  const paymentMethod = order.paymentMethod || 'card';

  // Auto-start payment processing when modal opens
  useEffect(() => {
    if (isOpen && !isProcessing && !isComplete) {
      handlePaymentProcessing();
    }
    
    // Reset state when modal closes
    if (!isOpen) {
      setIsProcessing(false);
      setIsComplete(false);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePaymentProcessing = async () => {
    setIsProcessing(true);

    // Simulate payment processing (2-3 seconds)
    await new Promise(resolve => setTimeout(resolve, 2500));

    setIsProcessing(false);
    setIsComplete(true);

    // Wait a shorter moment before calling completion (payment success screen visible for 1s)
    setTimeout(() => {
      handlePaymentComplete(paymentMethod);
    }, 1000);
  };

  const handlePaymentComplete = (paymentMethod: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    // Update order in OrderContext with payment info
    const updates = {
      paymentStatus: 'PAID' as const,
      paymentMethod: paymentMethod,
      status: order.status === 'pending' ? ('confirmed' as const) : order.status,
      lastModifiedAt: new Date().toISOString(),
      changeLog: [
        ...(order.changeLog || []),
        {
          timestamp: new Date().toISOString(),
          type: 'PAYMENT' as const,
          actor: 'CLIENT',
          actorId: order.clientId,
          actorName: order.clientName || 'Client',
          description: `Payment completed via ${paymentMethod}`,
          reason: `Payment completed via ${paymentMethod}`,
          cost: 0,
          days: 0,
          metadata: {
            paymentMethod: paymentMethod,
            amount: order.totalPrice,
            currency: order.currency || 'PLN',
            timestamp: new Date().toISOString(),
          }
        }
      ]
    };
    
    console.log('💳 PaymentModal: Updating order with payment', { orderId: order.id, updates });
    updateOrder(order.id, updates);
    
    // Show success toast with gamification
    showClientPaymentSuccessToast(order.packageName);
    
    // Call the original callback
    onPaymentComplete(order.id, paymentMethod);
    
    // Reset state for next time
    setIsProcessing(false);
    setIsComplete(false);
    onClose();
  };

  const getPaymentMethodInfo = () => {
    switch (paymentMethod) {
      case 'card':
        return {
          icon: CreditCard,
          title: 'Płatność kartą',
          description: 'Przetwarzanie płatności przez bezpieczny system płatności...'
        };
      case 'invoice':
        return {
          icon: FileText,
          title: 'Płatność fakturą',
          description: 'Generowanie faktury i potwierdzenie zamówienia...'
        };
      case 'transfer':
        return {
          icon: Building2,
          title: 'Przelew bankowy',
          description: 'Przygotowywanie szczegółów przelewu...'
        };
      case 'order_now_pay_later':
        return {
          icon: Clock,
          title: 'Zamów teraz, zapłać później',
          description: 'Potwierdzanie zamówienia z odroczoną płatnością...'
        };
      default:
        return {
          icon: CreditCard,
          title: 'Płatność',
          description: 'Przetwarzanie płatności...'
        };
    }
  };

  const methodInfo = getPaymentMethodInfo();
  const Icon = methodInfo.icon;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isProcessing) {
        onClose();
      }
    }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Finalizacja płatności</DialogTitle>
          <DialogDescription>
            {order.packageName} • {formatCurrency(order.totalPrice || 0)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center py-8 space-y-6">
          {/* Icon */}
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
            isComplete ? 'bg-green-100' : 'bg-blue-100'
          }`}>
            {isProcessing && <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />}
            {isComplete && <CheckCircle2 className="w-10 h-10 text-green-600" />}
            {!isProcessing && !isComplete && <Icon className="w-10 h-10 text-blue-600" />}
          </div>

          {/* Status Text */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-medium text-gray-900">
              {isProcessing && 'Przetwarzanie płatności...'}
              {isComplete && 'Płatność zakończona!'}
              {!isProcessing && !isComplete && methodInfo.title}
            </h3>
            <p className="text-sm text-gray-600">
              {isProcessing && methodInfo.description}
              {isComplete && 'Twoje zamówienie zostało potwierdzone. Za chwilę nastąpi przekierowanie do panelu projektu.'}
              {!isProcessing && !isComplete && methodInfo.description}
            </p>
          </div>

          {/* Progress indicators */}
          {isProcessing && (
            <div className="w-full max-w-xs">
              <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}