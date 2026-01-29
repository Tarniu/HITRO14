import { useState } from 'react';
import { X, UserPlus, AlertTriangle, Send } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ApprovalItem } from '../../types/approvalInbox';
import { useI18n } from '../../contexts/I18nContext';

type DelegateDecisionModalProps = {
  item: ApprovalItem;
  onClose: () => void;
  onConfirm: (toUserId: string, keepAsObserver: boolean, comment?: string) => void;
};

// Mock team members - in real app, this would come from team permissions context
const mockTeamMembers = [
  { id: 'tm1', name: 'Jan Kowalski', role: 'billing_approver', email: 'jan.kowalski@firma.pl' },
  { id: 'tm2', name: 'Anna Nowak', role: 'final_decision_maker', email: 'anna.nowak@firma.pl' },
  { id: 'tm3', name: 'Piotr Wiśniewski', role: 'approver', email: 'piotr.wisniewski@firma.pl' }
];

export function DelegateDecisionModal({ item, onClose, onConfirm }: DelegateDecisionModalProps) {
  const { language } = useI18n();
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [keepAsObserver, setKeepAsObserver] = useState(true);
  const [comment, setComment] = useState('');

  const handleConfirm = () => {
    if (!selectedUserId) {
      alert(language === 'pl' ? 'Wybierz osobę' : 'Select a person');
      return;
    }
    onConfirm(selectedUserId, keepAsObserver, comment || undefined);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
      <Card className="w-full max-w-xl">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl text-gray-900">
              {language === 'pl' ? 'Deleguj decyzję' : 'Delegate Decision'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'pl' 
                ? 'Przekaż uprawnienie do zatwierdzenia komuś z zespołu' 
                : 'Pass approval authority to a team member'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Item Summary */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-medium text-blue-900 mb-1">{item.title}</p>
            <p className="text-xs text-blue-800">{item.reason}</p>
          </div>

          {/* Select Person */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Wybierz osobę z zespołu' : 'Select Team Member'} <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {mockTeamMembers.map((member) => (
                <label
                  key={member.id}
                  className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    selectedUserId === member.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="delegate-to"
                    value={member.id}
                    checked={selectedUserId === member.id}
                    onChange={() => setSelectedUserId(member.id)}
                    className="w-4 h-4"
                  />
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-gray-900">{member.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {member.role.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600">{member.email}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={keepAsObserver}
                onChange={(e) => setKeepAsObserver(e.target.checked)}
                className="w-4 h-4 mt-0.5 flex-shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Zachowaj mnie jako obserwatora' : 'Keep me as observer'}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {language === 'pl' 
                    ? 'Będziesz otrzymywać powiadomienia o decyzji, ale nie będziesz mógł jej zmienić' 
                    : 'You'll receive notifications about the decision, but won't be able to change it'}
                </p>
              </div>
            </label>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Dodaj komentarz dla osoby' : 'Add Comment for Person'}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={language === 'pl' 
                ? 'Opcjonalnie: wyjaśnij kontekst lub dodaj wskazówki...' 
                : 'Optional: explain context or add guidance...'}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
            />
          </div>

          {/* Warning */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <p className="font-medium mb-1">
                {language === 'pl' ? '⚠️ Ważne' : '⚠️ Important'}
              </p>
              <p>
                {language === 'pl' 
                  ? 'Delegowanie nie zmienia terminów. Osoba musi zaakceptować przejęcie decyzji. Jeśli nie zaakceptuje w ciągu 24h, decyzja wróci do Ciebie.' 
                  : 'Delegating doesn't change deadlines. Person must accept the transfer. If they don't accept within 24h, decision returns to you.'}
              </p>
            </div>
          </div>

          {/* What happens */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
            💡 <strong>{language === 'pl' ? 'Co się stanie:' : 'What happens:'}</strong><br />
            1. Osoba otrzyma powiadomienie email i push<br />
            2. Będzie mogła zaakceptować lub odrzucić delegację<br />
            3. Po akceptacji będzie mogła podjąć decyzję<br />
            4. {keepAsObserver 
              ? (language === 'pl' ? 'Otrzymasz powiadomienie o ostatecznej decyzji' : 'You'll receive notification about final decision')
              : (language === 'pl' ? 'Nie otrzymasz powiadomień (chyba że osoba Cię zaangażuje)' : 'You won't receive notifications (unless person involves you)')}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex justify-between">
          <Button variant="outline" onClick={onClose}>
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedUserId}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
            {language === 'pl' ? 'Deleguj decyzję' : 'Delegate Decision'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
