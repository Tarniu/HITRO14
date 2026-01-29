import { useState } from 'react';
import { CreditCard, Building2, CheckCircle, Lock, AlertCircle, Info, Wallet, Clock, CalendarCheck, ShieldCheck } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useCurrency } from '../../contexts/CurrencyContext';
import { toast } from 'sonner';

type PaymentStepProps = {
  totalAmount: number;
  packageName: string;
  language: 'pl' | 'en';
  onPaymentComplete: (paymentMethod: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => void;
  agreementAccepted?: boolean; // From parent
  onAgreementChange?: (accepted: boolean) => void; // Controlled by parent
};

export function PaymentStep({ totalAmount, packageName, language, onPaymentComplete, agreementAccepted: externalAgreementAccepted, onAgreementChange }: PaymentStepProps) {
  const { currency, formatCurrency } = useCurrency();
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'invoice' | 'transfer' | 'order_now_pay_later' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [internalAgreementAccepted, setInternalAgreementAccepted] = useState(false);
  
  // Use external state if provided, otherwise use internal state
  const agreementAccepted = externalAgreementAccepted !== undefined ? externalAgreementAccepted : internalAgreementAccepted;
  const setAgreementAccepted = onAgreementChange || setInternalAgreementAccepted;

  const texts = {
    pl: {
      title: 'Płatność',
      subtitle: 'Wybierz metodę płatności dla swojego zamówienia',
      package: 'Pakiet',
      total: 'Suma całkowita',
      includesVAT: 'W tym VAT 23%',
      methods: {
        card: {
          title: 'Karta kredytowa/debetowa',
          description: 'Zapłać natychmiast kartą – realizacja rozpoczyna się od razu',
          badge: 'Natychmiastowe'
        },
        invoice: {
          title: 'Faktura (płatność odroczona)',
          description: 'Dla firm – 14 dni na płatność po wystawieniu faktury',
          badge: 'Dla firm'
        },
        transfer: {
          title: 'Przelew tradycyjny',
          description: 'Dokonaj przelewu na nasze konto – realizacja po zaksięgowaniu',
          badge: 'Darmowe'
        },
        order_now_pay_later: {
          title: 'Zamów teraz, zapłać później',
          description: 'Zamów teraz i zapłać przed rozpoczęciem projektu',
          badge: 'Zapłać później'
        }
      },
      agreement: 'Akceptuję regulamin i politykę prywatności',
      securePayment: 'Bezpieczna płatność',
      secureInfo: 'Wszystkie transakcje są szyfrowane i zabezpieczone',
      proceed: 'Przejdź do płatności',
      processing: 'Przetwarzanie...',
      selectMethod: 'Wybierz metodę płatności',
      acceptAgreement: 'Zaakceptuj regulamin'
    },
    en: {
      title: 'Payment',
      subtitle: 'Choose a payment method for your order',
      package: 'Package',
      total: 'Total amount',
      includesVAT: 'Includes 23% VAT',
      methods: {
        card: {
          title: 'Credit/Debit Card',
          description: 'Pay instantly by card – production starts immediately',
          badge: 'Instant'
        },
        invoice: {
          title: 'Invoice (deferred payment)',
          description: 'For businesses – 14 days to pay after invoice issued',
          badge: 'For business'
        },
        transfer: {
          title: 'Bank transfer',
          description: 'Make a transfer to our account – production starts after confirmation',
          badge: 'Free'
        },
        order_now_pay_later: {
          title: 'Order now, pay later',
          description: 'Order now and pay before project starts',
          badge: 'Pay later'
        }
      },
      agreement: 'I accept the terms and conditions and privacy policy',
      securePayment: 'Secure payment',
      secureInfo: 'All transactions are encrypted and secure',
      proceed: 'Proceed to payment',
      processing: 'Processing...',
      selectMethod: 'Please select a payment method',
      acceptAgreement: 'Please accept the terms and conditions'
    }
  };

  const t = texts[language];

  const netAmount = totalAmount / 1.23;
  const vatAmount = totalAmount - netAmount;

  const handleProceed = async () => {
    if (!selectedMethod) {
      toast.error(t.selectMethod);
      return;
    }

    if (!agreementAccepted) {
      toast.error(t.acceptAgreement);
      return;
    }

    // Open payment modal instead of processing here
    // The modal will handle the actual payment processing
    onPaymentComplete(selectedMethod);
  };

  const paymentMethods = [
    {
      id: 'card' as const,
      icon: CreditCard,
      title: t.methods.card.title,
      description: t.methods.card.description,
      badge: t.methods.card.badge,
      color: 'bg-blue-50 border-blue-200 text-blue-700',
      iconColor: 'text-blue-600',
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: 'invoice' as const,
      icon: Building2,
      title: t.methods.invoice.title,
      description: t.methods.invoice.description,
      badge: t.methods.invoice.badge,
      color: 'bg-purple-50 border-purple-200 text-purple-700',
      iconColor: 'text-purple-600',
      badgeColor: 'bg-purple-100 text-purple-700'
    },
    {
      id: 'transfer' as const,
      icon: Wallet,
      title: t.methods.transfer.title,
      description: t.methods.transfer.description,
      badge: t.methods.transfer.badge,
      color: 'bg-green-50 border-green-200 text-green-700',
      iconColor: 'text-green-600',
      badgeColor: 'bg-green-100 text-green-700'
    },
    {
      id: 'order_now_pay_later' as const,
      icon: CalendarCheck,
      title: t.methods.order_now_pay_later.title,
      description: t.methods.order_now_pay_later.description,
      badge: t.methods.order_now_pay_later.badge,
      color: 'bg-gray-50 border-gray-200 text-gray-700',
      iconColor: 'text-gray-600',
      badgeColor: 'bg-gray-100 text-gray-700'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <CreditCard className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-2xl text-gray-900 mb-2">{t.title}</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          {t.subtitle}
        </p>
      </div>

      {/* Order Summary */}
      <Card className="p-6 bg-gray-50">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t.package}</span>
            <span className="text-gray-900">{packageName}</span>
          </div>
          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-900">Netto</span>
              <span className="text-gray-900">{formatCurrency(netAmount)}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">VAT 23%</span>
              <span className="text-sm text-gray-600">{formatCurrency(vatAmount)}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-gray-300">
              <span className="text-gray-900">{t.total}</span>
              <span className="text-xl text-gray-900">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Payment Methods */}
      <div className="space-y-3">
        <h4 className="text-gray-900 mb-3">Metoda płatności</h4>
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          
          return (
            <button
              key={method.id}
              onClick={() => setSelectedMethod(method.id)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                isSelected
                  ? `${method.color} border-current shadow-sm`
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                  isSelected ? 'bg-white' : 'bg-gray-100'
                }`}>
                  <Icon className={`w-6 h-6 ${isSelected ? method.iconColor : 'text-gray-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className={isSelected ? method.iconColor : 'text-gray-900'}>
                      {method.title}
                    </h5>
                    <Badge className={`${method.badgeColor} border-0`}>
                      {method.badge}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {method.description}
                  </p>
                </div>
                {isSelected && (
                  <CheckCircle className={`w-6 h-6 flex-shrink-0 ${method.iconColor}`} />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* "ORDER NOW PAY LATER" - DETAILED INFO PANEL */}
      {selectedMethod === 'order_now_pay_later' && (
        <Card className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-300">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg text-gray-900 mb-3">
                {language === 'pl' 
                  ? '🎬 Jak działa: Zamów teraz, zapłać później?' 
                  : '🎬 How it works: Order now, pay later?'}
              </h3>
              
              <div className="bg-white rounded-lg p-4 mb-4 border border-orange-200">
                <p className="text-sm text-gray-900 mb-3">
                  <strong>
                    {language === 'pl' 
                      ? 'Maksymalne bezpieczeństwo dla Ciebie:' 
                      : 'Maximum security for you:'}
                  </strong>
                </p>
                
                <ul className="space-y-2.5 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5 flex-shrink-0">1.</span>
                    <span>
                      <strong>
                        {language === 'pl' 
                          ? 'Składasz zamówienie teraz, ale nie pobieramy płatności od razu' 
                          : 'You place an order now, but we don\'t charge you immediately'}
                      </strong>
                      {language === 'pl' 
                        ? ' – projekt otrzymuje status "Oczekuje na potwierdzenie startu".' 
                        : ' – the project gets status "Awaiting start confirmation".'}
                    </span>
                  </li>
                  
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5 flex-shrink-0">2.</span>
                    <span>
                      {language === 'pl' 
                        ? 'Możesz w tym czasie ' 
                        : 'During this time you can '}
                      <strong>
                        {language === 'pl' 
                          ? 'doprecyzować z nami szczegóły' 
                          : 'clarify details with us'}
                      </strong>
                      {language === 'pl' 
                        ? ' (brief, scenariusz, zakres) – wszystko przed startem produkcji.' 
                        : ' (brief, script, scope) – everything before production starts.'}
                    </span>
                  </li>
                  
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5 flex-shrink-0">3.</span>
                    <span>
                      <strong>
                        {language === 'pl' 
                          ? 'Do momentu, aż nie rozpoczniemy pierwszego taska, możesz odstąpić od umowy bez żadnych kosztów' 
                          : 'Until we start the first task, you can cancel the contract without any costs'}
                      </strong>
                      {language === 'pl' 
                        ? ' – zero ryzyka po Twojej stronie.' 
                        : ' – zero risk on your side.'}
                    </span>
                  </li>
                  
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5 flex-shrink-0">4.</span>
                    <span>
                      {language === 'pl' 
                        ? 'Kiedy oficjalnie potwierdzisz start (przycisk "Potwierdzam start projektu"), ' 
                        : 'When you officially confirm the start (button "Confirm project start"), '}
                      <strong>
                        {language === 'pl' 
                          ? 'projekt przechodzi w produkcję' 
                          : 'the project goes into production'}
                      </strong>
                      {language === 'pl' 
                        ? ' – od tego momentu możesz przerwać projekt w dowolnym momencie.' 
                        : ' – from this moment you can stop the project at any time.'}
                    </span>
                  </li>
                  
                  <li className="flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5 flex-shrink-0">5.</span>
                    <span>
                      {language === 'pl' 
                        ? 'Jeśli przerwiesz projekt po starcie, ' 
                        : 'If you stop the project after start, '}
                      <strong>
                        {language === 'pl' 
                          ? 'płacisz tylko za zadania, które zostały faktycznie wykonane' 
                          : 'you only pay for tasks that were actually completed'}
                      </strong>
                      {language === 'pl' 
                        ? ' (widoczne w zakładce Financials/Tasks).' 
                        : ' (visible in Financials/Tasks tab).'}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h4 className="text-gray-900">
                    {language === 'pl' 
                      ? 'Kluczowe informacje:' 
                      : 'Key information:'}
                  </h4>
                </div>
                
                <ul className="space-y-1.5 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>
                        {language === 'pl' 
                          ? 'Projekt NIE ruszy, dopóki nie potwierdzisz startu' 
                          : 'Project WILL NOT start until you confirm the start'}
                      </strong>
                      {language === 'pl' 
                        ? ' – masz pełną kontrolę.' 
                        : ' – you have full control.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      {language === 'pl' 
                        ? 'Możesz w dowolnym momencie przerwać projekt i ' 
                        : 'You can stop the project at any time and '}
                      <strong>
                        {language === 'pl' 
                          ? 'zapłacić tylko za wykonane zadania' 
                          : 'pay only for completed tasks'}
                      </strong>
                      {language === 'pl' ? '.' : '.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      {language === 'pl' 
                        ? 'Masz codziennie pełny ' 
                        : 'You have daily full '}
                      <strong>
                        {language === 'pl' 
                          ? 'podgląd postępów i statusu każdego zadania' 
                          : 'insight into progress and status of each task'}
                      </strong>
                      {language === 'pl' ? '.' : '.'}
                    </span>
                  </li>
                </ul>
              </div>

              <p className="text-xs text-gray-600 mt-3">
                {language === 'pl' 
                  ? '💡 Ta opcja daje Ci maksymalną elastyczność i bezpieczeństwo – zamawiasz bez ryzyka, a płacisz tylko za to, co zostało zrobione.' 
                  : '💡 This option gives you maximum flexibility and security – you order without risk and only pay for what was done.'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Agreement Checkbox */}
      <Card className="p-4 bg-gray-50">
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={agreementAccepted}
            onChange={(e) => setAgreementAccepted(e.target.checked)}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700 group-hover:text-gray-900">
            {t.agreement}
          </span>
        </label>
      </Card>

      {/* Security Info */}
      <Card className="p-4 bg-green-50 border-2 border-green-200">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <h5 className="text-green-900 mb-1">{t.securePayment}</h5>
            <p className="text-sm text-green-800">
              {t.secureInfo}
            </p>
          </div>
        </div>
      </Card>

      {/* Proceed Button */}
      <div className="pt-4">
        <Button
          onClick={handleProceed}
          disabled={!selectedMethod || !agreementAccepted || isProcessing}
          className="w-full h-12 text-base"
        >
          {isProcessing ? (
            <>
              <Clock className="w-5 h-5 mr-2 animate-spin" />
              {t.processing}
            </>
          ) : (
            <>
              <CreditCard className="w-5 h-5 mr-2" />
              {t.proceed}
            </>
          )}
        </Button>
      </div>

      {/* Additional Info */}
      <Card className="p-4 bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            {language === 'pl' ? (
              <p>
                W przypadku wybrania płatności kartą, zostaniesz przekierowany do bezpiecznego formularza płatności. 
                Dla faktur i przelewów, otrzymasz szczegóły na podany adres email.
              </p>
            ) : (
              <p>
                If you choose card payment, you will be redirected to a secure payment form. 
                For invoices and transfers, you will receive details at the provided email address.
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}