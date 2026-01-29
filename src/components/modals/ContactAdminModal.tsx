import { useState } from 'react';
import { Order } from '../../App';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { MessageCircle, Send, User, DollarSign, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { formatCreatedAt } from '../../utils/dateUtils';

type ContactAdminModalProps = {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
  context: 'payment' | 'general';
};

export function ContactAdminModal({ isOpen, order, onClose, context }: ContactAdminModalProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!order) return null;

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error('Wpisz wiadomość');
      return;
    }

    setIsSending(true);

    // Simulate sending message
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In real app, this would send message to admin via API
    toast.success('Wiadomość wysłana do producenta!', {
      description: 'Producent otrzyma powiadomienie i odpowie najszybciej jak to możliwe.',
    });

    setMessage('');
    setIsSending(false);
    onClose();
  };

  const getContextTitle = () => {
    if (context === 'payment') {
      return 'Zapytaj producenta o płatność';
    }
    return 'Kontakt z producentem';
  };

  const getContextDescription = () => {
    if (context === 'payment') {
      return 'Masz pytania dotyczące płatności za projekt? Napisz bezpośrednio do producenta.';
    }
    return 'Zadaj pytanie bezpośrednio do producenta projektu.';
  };

  const getSuggestedQuestions = () => {
    if (context === 'payment') {
      return [
        'Czy mogę zapłacić w ratach?',
        'Czy mogę przesunąć termin płatności?',
        'Czy mogę uzyskać fakturę proforma?',
        'Potrzebuję więcej czasu na płatność',
      ];
    }
    return [
      'Mam pytanie dotyczące terminu dostawy',
      'Chciałbym wprowadzić zmiany w projekcie',
      'Kiedy otrzymam pierwsze materiały?',
    ];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-indigo-600" />
            {getContextTitle()}
          </DialogTitle>
          <DialogDescription>
            {getContextDescription()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-indigo-300">
                    Projekt
                  </Badge>
                  <h4 className="text-gray-900">{order.packageName}</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {context === 'payment' && order.totalPrice && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span>Do zapłaty: {order.totalPrice.toLocaleString('pl-PL')} {order.currency || 'PLN'}</span>
                    </div>
                  )}
                  
                  {order.createdAt && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>Utworzono: {formatCreatedAt(order.createdAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Producer Info */}
            <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-900">Producent projektu</p>
                <p className="text-xs text-gray-600">Odpowiada zwykle w ciągu 2-4 godzin</p>
              </div>
            </div>
          </div>

          {/* Quick Questions (suggestions) */}
          <div>
            <label className="text-sm text-gray-700 mb-2 block">
              Szybkie pytania (kliknij aby wstawić):
            </label>
            <div className="flex flex-wrap gap-2">
              {getSuggestedQuestions().map((question, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  onClick={() => setMessage(question)}
                  className="text-xs"
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>

          {/* Message Input */}
          <div>
            <label className="text-sm text-gray-700 mb-2 block">
              Twoja wiadomość:
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                context === 'payment'
                  ? 'Np. "Czy mogę przesunąć termin płatności o tydzień? Mam pytanie odnośnie faktury..."'
                  : 'Wpisz swoją wiadomość...'
              }
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Wiadomość trafi bezpośrednio do producenta projektu
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-900">
              💡 <strong>Wskazówka:</strong> Im więcej szczegółów podasz, tym szybciej producent będzie mógł Ci pomóc.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleSend}
              disabled={!message.trim() || isSending}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              <Send className="w-4 h-4 mr-2" />
              {isSending ? 'Wysyłanie...' : 'Wyślij wiadomość'}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSending}
            >
              Anuluj
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}