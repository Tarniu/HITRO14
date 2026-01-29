import { useI18n } from '../../contexts/I18nContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Save } from 'lucide-react';

interface ExitResumeModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ExitResumeModal({ open, onClose, onConfirm }: ExitResumeModalProps) {
  const { language } = useI18n();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Save className="w-6 h-6 text-blue-600" />
          </div>
          <DialogTitle className="text-center">
            {language === 'pl' ? 'Wrócisz tu później — nic nie stracisz' : 'You can come back later — nothing lost'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {language === 'pl'
              ? 'Zapisujemy postęp automatycznie. Możesz dokończyć onboarding w dowolnym momencie.'
              : 'We save your progress automatically. You can complete onboarding anytime.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            {language === 'pl' ? 'Kontynuuj setup' : 'Continue setup'}
          </Button>
          <Button onClick={onConfirm} className="w-full sm:w-auto">
            {language === 'pl' ? 'Wyjdź na razie' : 'Exit for now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}