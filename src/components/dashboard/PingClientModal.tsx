import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Order } from '../../App';
import { MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';

interface PingClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  reason: string;
  onSend: (message: string) => void;
}

export function PingClientModal({ isOpen, onClose, order, reason, onSend }: PingClientModalProps) {
  const { language } = useI18n();
  
  // Generate template based on reason
  const getTemplate = () => {
    if (!order) return '';
    
    if (reason.toLowerCase().includes('payment') || reason.toLowerCase().includes('płatność')) {
      return language === 'pl' 
        ? `Cześć! Chciałbym rozpocząć pracę nad projektem "${order.packageName}", ale system pokazuje status oczekiwania na płatność. Czy moglibyście to sprawdzić? Pozdrawiam!`
        : `Hi! I'd like to start working on "${order.packageName}", but the system shows payment pending status. Could you please check this? Best regards!`;
    }
    
    if (reason.toLowerCase().includes('brief')) {
      return language === 'pl' 
        ? `Cześć! Jestem gotowy do pracy nad "${order.packageName}", ale brakuje mi briefu/wytycznych. Czy możecie je dosłać? Dzięki!`
        : `Hi! I'm ready to work on "${order.packageName}", but I'm missing the brief/guidelines. Could you send them over? Thanks!`;
    }

    return language === 'pl'
      ? `Cześć! Piszę w sprawie projektu "${order.packageName}". Czekam na [${reason}], aby móc ruszyć z pracą. Dajcie znać, kiedy będzie gotowe. Dzięki!`
      : `Hi! Writing regarding "${order.packageName}". I'm waiting for [${reason}] to proceed. Let me know when it's ready. Thanks!`;
  };

  const [message, setMessage] = useState(getTemplate());

  // Update message when order/reason changes
  // Note: In a real app we might want to use useEffect to reset message when order/reason changes, 
  // but for simplicity we rely on the component remounting or user editing.
  
  const handleSend = () => {
    onSend(message);
    onClose();
    toast.success(language === 'pl' ? 'Wiadomość wysłana!' : 'Message sent!');
  };

  if (!order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            {language === 'pl' ? 'Przypomnij klientowi' : 'Ping Client'}
          </DialogTitle>
          <DialogDescription>
             {language === 'pl' 
               ? `Wyślij wiadomość do ${order.clientName} w sprawie blokady.` 
               : `Send a message to ${order.clientName} regarding the blocker.`}
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            {language === 'pl' ? 'Treść wiadomości' : 'Message content'}
          </label>
          <Textarea 
            value={message} 
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[120px]"
          />
          <p className="text-xs text-gray-400 mt-2">
            {language === 'pl' 
              ? 'Wiadomość zostanie wysłana na czacie projektu oraz e-mailem.' 
              : 'Message will be sent via project chat and email.'}
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
          <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            <Send className="w-4 h-4" />
            {language === 'pl' ? 'Wyślij' : 'Send'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}