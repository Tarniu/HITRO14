import { useState } from 'react';
import { X, CreditCard, FileText, Building2, Clock, CheckCircle, AlertCircle, Receipt, Calendar, Package } from 'lucide-react';
import { Order, User } from '../App';
import { useOrders } from '../contexts/OrderContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { toast } from 'sonner';

type PaymentViewProps = {
  order: Order;
  user: User;
  onClose: () => void;
  onPaymentSuccess: () => void;
};

type PaymentMethod = 'card' | 'invoice' | 'transfer' | 'order_now_pay_later';

export function PaymentView({ order, user, onClose, onPaymentSuccess }: PaymentViewProps) {
  console.log('💳 PaymentView RENDERED:', { orderId: order.id, paymentStatus: order.paymentStatus });
  
  const { updateOrder } = useOrders();
  const { currencySymbol: currentCurrencySymbol } = useCurrency();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Calculate prices - use values from order directly
  const orderCurrency = order.currency || 'PLN';
  const netPrice = order.netPrice || order.totalPrice / 1.23; // fallback
  const vatRate = order.vatRate || 23;
  const vatAmount = order.vatAmount || (netPrice * vatRate / 100);
  const totalPrice = order.totalPrice;

  // Get currency symbol for this order
  const currencySymbol = orderCurrency === 'PLN' ? 'zł' : orderCurrency === 'EUR' ? '€' : '$';

  const handlePayment = async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    // Simulate payment processing (2 seconds)
    setTimeout(() => {
      // Create payment log entry
      const paymentLogEntry = {
        id: `payment-${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: user.id,
        userName: user.name || `${user.firstName} ${user.lastName}`,
        action: 'PAYMENT_COMPLETED',
        field: 'paymentStatus',
        oldValue: 'PENDING',
        newValue: 'PAID',
        reason: `Test payment completed via ${selectedMethod}`,
        cost: 0,
        days: 0,
        metadata: {
          paymentMethod: selectedMethod,
          amount: totalPrice,
          currency: orderCurrency,
          timestamp: new Date().toISOString(),
        }
      };

      const existingChangeLog = order.changeLog || [];
      
      // Update order with only the changes we need
      // Change status from 'pending', 'pending_payment', 'auto_matching', or 'awaiting_start_confirmation' to 'confirmed'
      const needsStatusChange = ['pending', 'pending_payment', 'auto_matching', 'awaiting_start_confirmation'].includes(order.status);
      const updates = {
        paymentStatus: 'PAID' as const,
        paymentMethod: selectedMethod,
        status: needsStatusChange ? ('confirmed' as const) : order.status,
        lastModifiedAt: new Date().toISOString(),
        lastModifiedBy: user.id,
        changeLog: [...existingChangeLog, paymentLogEntry]
      };

      console.log('💳 PaymentView: Updating order with payment', { orderId: order.id, updates });
      updateOrder(order.id, updates);

      setIsProcessing(false);
      setShowSuccess(true);

      toast.success('Płatność przyjęta!', {
        description: `Zamówienie ${order.id} zostało opłacone.`
      });

      // Auto-close success screen after 3 seconds
      setTimeout(() => {
        onPaymentSuccess();
        onClose();
      }, 3000);
    }, 2000);
  };

  // Success screen
  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-lg w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h2 className="text-2xl text-gray-900 mb-3">Płatność przyjęta!</h2>
          
          <p className="text-gray-600 mb-6">
            Dziękujemy! Twoje zamówienie <span className="font-mono font-bold">#{order.id}</span> zostało opłacone.
          </p>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-green-800">
              Od teraz zespół może rozpocząć realizację zgodnie z harmonogramem.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                onPaymentSuccess();
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Przejdź do podglądu projektu
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Zamknij
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main payment screen
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full my-8">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl text-gray-900 mb-2">Opłać projekt</h2>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-gray-400" />
                  <span className="font-mono text-gray-900">Zamówienie #{order.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">
                    Utworzono: {new Date(order.createdAt).toLocaleDateString('pl-PL')}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Alert */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-orange-900 font-medium mb-1">
                  Środowisko testowe
                </p>
                <p className="text-sm text-orange-800">
                  Płatność nie jest faktycznie przetwarzana, ale zmieni status projektu na opłacony.
                  To pozwoli zespołowi rozpocząć pracę nad projektem.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Order Summary */}
            <div>
              <h3 className="text-lg text-gray-900 mb-4">Podsumowanie zamówienia</h3>
              
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                {/* Package info */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600">Pakiet</p>
                    <p className="text-gray-900 font-medium">{order.packageName}</p>
                    {order.packageType && (
                      <span className="inline-block mt-1 px-2 py-0.5 bg-gray-200 text-gray-700 text-xs rounded">
                        {order.packageType}
                      </span>
                    )}
                  </div>
                </div>

                {/* Location & Date */}
                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Lokalizacja:</span>
                    <span className="text-gray-900">{order.locationName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Data zdjęć:</span>
                    <span className="text-gray-900">{order.date}</span>
                  </div>
                  {order.expectedDeliveryDate && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Planowana dostawa:</span>
                      <span className="text-gray-900">
                        {new Date(order.expectedDeliveryDate).toLocaleDateString('pl-PL', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  )}
                </div>

                {/* Price breakdown */}
                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cena netto:</span>
                    <span className="text-gray-900">
                      {netPrice.toFixed(2)} {currencySymbol}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">VAT ({vatRate}%):</span>
                    <span className="text-gray-900">
                      {vatAmount.toFixed(2)} {currencySymbol}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-300">
                    <span className="text-gray-900 font-medium">Cena brutto:</span>
                    <span className="text-gray-900 font-bold text-lg">
                      {totalPrice.toFixed(2)} {currencySymbol}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-600">
                    Opłata jest wymagana, aby rozpocząć realizację projektu. 
                    Po opłaceniu zespół otrzyma dostęp do zadań i harmonogramu.
                  </p>
                </div>
              </div>

              {/* Status info */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Status płatności:</span>
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                    Nieopłacone
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Status projektu:</span>
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                    Oczekuje na opłacenie
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Payment Method */}
            <div>
              <h3 className="text-lg text-gray-900 mb-4">Metoda płatności</h3>

              <div className="space-y-3">
                {/* Card payment */}
                <button
                  onClick={() => setSelectedMethod('card')}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedMethod === 'card'
                      ? 'border-red-600 bg-red-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedMethod === 'card' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <CreditCard className={`w-5 h-5 ${
                        selectedMethod === 'card' ? 'text-red-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">Karta płatnicza</p>
                      <p className="text-sm text-gray-600">Natychmiastowa płatność</p>
                    </div>
                    {selectedMethod === 'card' && (
                      <CheckCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </button>

                {/* Invoice */}
                <button
                  onClick={() => setSelectedMethod('invoice')}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedMethod === 'invoice'
                      ? 'border-red-600 bg-red-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedMethod === 'invoice' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <FileText className={`w-5 h-5 ${
                        selectedMethod === 'invoice' ? 'text-red-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">Faktura VAT</p>
                      <p className="text-sm text-gray-600">Termin 14 dni</p>
                    </div>
                    {selectedMethod === 'invoice' && (
                      <CheckCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </button>

                {/* Bank transfer */}
                <button
                  onClick={() => setSelectedMethod('transfer')}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedMethod === 'transfer'
                      ? 'border-red-600 bg-red-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedMethod === 'transfer' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <Building2 className={`w-5 h-5 ${
                        selectedMethod === 'transfer' ? 'text-red-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">Przelew bankowy</p>
                      <p className="text-sm text-gray-600">1-2 dni robocze</p>
                    </div>
                    {selectedMethod === 'transfer' && (
                      <CheckCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </button>

                {/* Pay later */}
                <button
                  onClick={() => setSelectedMethod('order_now_pay_later')}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedMethod === 'order_now_pay_later'
                      ? 'border-red-600 bg-red-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedMethod === 'order_now_pay_later' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <Clock className={`w-5 h-5 ${
                        selectedMethod === 'order_now_pay_later' ? 'text-red-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">Zamów teraz, zapłać później</p>
                      <p className="text-sm text-gray-600">Odroczona płatność</p>
                    </div>
                    {selectedMethod === 'order_now_pay_later' && (
                      <CheckCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </button>
              </div>

              {/* Payment button */}
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full mt-6 px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Przetwarzanie...
                  </span>
                ) : (
                  `Opłać teraz (TEST) - ${totalPrice.toFixed(2)} ${currencySymbol}`
                )}
              </button>

              <p className="mt-3 text-xs text-center text-gray-500">
                Klikając "Opłać teraz", akceptujesz warunki płatności testowej.
                <br />
                Status zamówienia zostanie zmieniony na "Opłacone".
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}