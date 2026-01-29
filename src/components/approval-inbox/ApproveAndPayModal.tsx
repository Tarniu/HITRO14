import { useState } from 'react';
import { X, CreditCard, Building2, FileText, DollarSign, CheckCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ApprovalItem, PaymentMethod } from '../../types/approvalInbox';
import { useI18n } from '../../contexts/I18nContext';

type ApproveAndPayModalProps = {
  item: ApprovalItem;
  selectedOptionId?: string;
  onClose: () => void;
  onConfirm: (paymentMethod: PaymentMethod) => void;
};

export function ApproveAndPayModal({
  item,
  selectedOptionId,
  onClose,
  onConfirm
}: ApproveAndPayModalProps) {
  const { language } = useI18n();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const selectedOption = item.options?.find(o => o.id === selectedOptionId);
  const finalAmount = selectedOption?.cost || item.paymentAmount || 0;
  const currency = selectedOption?.currency || item.paymentCurrency || 'PLN';

  const paymentMethods: { id: PaymentMethod; label: string; description: string; icon: any; processing: string }[] = [
    {
      id: 'card',
      label: language === 'pl' ? 'Karta płatnicza' : 'Credit/Debit Card',
      description: language === 'pl' ? 'Natychmiastowa płatność' : 'Instant payment',
      icon: CreditCard,
      processing: language === 'pl' ? 'Natychmiast' : 'Instant'
    },
    {
      id: 'debit',
      label: language === 'pl' ? 'Przelew natychmiastowy' : 'Instant Transfer',
      description: language === 'pl' ? 'Bezpieczny przelew przez PayU/Przelewy24' : 'Secure transfer via PayU/Przelewy24',
      icon: Building2,
      processing: language === 'pl' ? '1-2 min' : '1-2 min'
    },
    {
      id: 'invoice_14',
      label: language === 'pl' ? 'Faktura 14 dni' : 'Invoice 14 days',
      description: language === 'pl' ? 'Wyślemy fakturę, termin płatności 14 dni' : 'We'll send invoice, payment due in 14 days',
      icon: FileText,
      processing: language === 'pl' ? 'Do 14 dni' : 'Up to 14 days'
    },
    {
      id: 'transfer',
      label: language === 'pl' ? 'Przelew tradycyjny' : 'Bank Transfer',
      description: language === 'pl' ? 'Dane do przelewu zostaną wysłane mailem' : 'Transfer details will be sent by email',
      icon: DollarSign,
      processing: language === 'pl' ? '1-3 dni' : '1-3 days'
    }
  ];

  const handleConfirm = () => {
    if (!agreedToTerms) {
      alert(language === 'pl' ? 'Musisz zaakceptować warunki' : 'You must accept the terms');
      return;
    }
    onConfirm(paymentMethod);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl text-gray-900">
              {language === 'pl' ? 'Zatwierdź i opłać' : 'Approve & Pay'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'pl' ? '1 klik i po sprawie - wybierz metodę płatności' : '1 click and done - select payment method'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">{item.title}</h3>
                {selectedOption && (
                  <Badge className="bg-blue-600 text-white text-xs mb-2">
                    {selectedOption.label}
                  </Badge>
                )}
                <p className="text-xs text-gray-600">{item.reason}</p>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-3 border-t border-blue-200">
              <span className="text-sm text-gray-700">
                {language === 'pl' ? 'Do zapłaty:' : 'Amount to pay:'}
              </span>
              <span className="text-2xl font-medium text-gray-900">
                {finalAmount.toLocaleString()} {currency}
              </span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Wybierz metodę płatności' : 'Select Payment Method'}
            </h3>
            <div className="space-y-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <label
                    key={method.id}
                    className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === method.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="w-4 h-4"
                    />
                    <div className="w-10 h-10 rounded-lg bg-white border border-gray-300 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-gray-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">{method.label}</span>
                        <Badge variant="outline" className="text-xs">
                          {method.processing}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{method.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* What happens next */}
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="text-sm font-medium text-green-900 mb-2">
              ✅ {language === 'pl' ? 'Co się stanie po zatwierdzeniu?' : 'What happens after approval?'}
            </h4>
            <ul className="text-xs text-green-800 space-y-1.5">
              <li>
                • {language === 'pl' 
                  ? 'Zmiana zostanie natychmiast potwierdzona' 
                  : 'Change will be immediately confirmed'}
              </li>
              {item.impact.blocksStart && (
                <li>
                  • {language === 'pl' 
                    ? 'Projekt zostanie odblokowany i może ruszyć' 
                    : 'Project will be unblocked and can start'}
                </li>
              )}
              <li>
                • {language === 'pl' 
                  ? 'Otrzymasz potwierdzenie na email' 
                  : 'You'll receive confirmation via email'}
              </li>
              <li>
                • {language === 'pl' 
                  ? 'Opiekun produkcji zostanie powiadomiony' 
                  : 'Production manager will be notified'}
              </li>
              {paymentMethod === 'invoice_14' && (
                <li>
                  • {language === 'pl' 
                    ? 'Faktura zostanie wysłana w ciągu 24h' 
                    : 'Invoice will be sent within 24h'}
                </li>
              )}
            </ul>
          </div>

          {/* Terms Agreement */}
          <label className="flex items-start gap-3 p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 flex-shrink-0"
            />
            <span className="text-xs text-gray-700">
              {language === 'pl' 
                ? 'Akceptuję warunki płatności i potwierdzam, że zapoznałem się z zakresem zmian. Rozumiem, że po zatwierdzeniu płatność zostanie przetworzona zgodnie z wybraną metodą.' 
                : 'I accept the payment terms and confirm that I have reviewed the scope of changes. I understand that after approval, payment will be processed according to the selected method.'}
            </span>
          </label>

          {/* Security Note */}
          <div className="p-3 bg-gray-100 border border-gray-300 rounded text-xs text-gray-700">
            🔒 {language === 'pl' 
              ? 'Wszystkie płatności są szyfrowane i przetwarzane w bezpieczny sposób. Nie przechowujemy Twoich danych karty.' 
              : 'All payments are encrypted and processed securely. We do not store your card details.'}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-between">
          <Button variant="outline" onClick={onClose}>
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!agreedToTerms}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="w-4 h-4" />
            {language === 'pl' ? 'Zatwierdź i opłać' : 'Approve & Pay'} • {finalAmount.toLocaleString()} {currency}
          </Button>
        </div>
      </Card>
    </div>
  );
}
