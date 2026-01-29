import { useState } from 'react';
import { X, Mail, Shield, Send, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { TeamMember, rolePermissions } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type InviteMemberModalProps = {
  onClose: () => void;
  onInvite: (email: string, role: TeamMember['role'], canInviteOthers: boolean, canSeeLegalDocs: boolean, message?: string) => void;
};

export function InviteMemberModal({ onClose, onInvite }: InviteMemberModalProps) {
  const { language } = useI18n();
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<TeamMember['role']>('commenter');
  const [canInviteOthers, setCanInviteOthers] = useState(false);
  const [canSeeLegalDocs, setCanSeeLegalDocs] = useState(false);
  const [message, setMessage] = useState('');
  const [requireVerification, setRequireVerification] = useState(true);

  const handleInvite = () => {
    if (!email.trim()) {
      alert(language === 'pl' ? 'Wprowadź email' : 'Enter email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert(language === 'pl' ? 'Nieprawidłowy format email' : 'Invalid email format');
      return;
    }

    onInvite(email, selectedRole, canInviteOthers, canSeeLegalDocs, message || undefined);
    onClose();
  };

  const roleInfo = rolePermissions[selectedRole];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl text-gray-900">
              {language === 'pl' ? 'Zaproś członka zespołu' : 'Invite Team Member'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'pl' 
                ? 'Dodaj współpracownika do projektu z odpowiednimi uprawnieniami' 
                : 'Add a colleague to the project with appropriate permissions'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Adres email' : 'Email Address'} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === 'pl' ? 'jan.kowalski@firma.pl' : 'john.doe@company.com'}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Wybierz rolę' : 'Select Role'} <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(rolePermissions).map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => setSelectedRole(key as TeamMember['role'])}
                  className={`p-3 text-left border rounded-lg transition-colors ${
                    selectedRole === key
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{info.name}</span>
                    {selectedRole === key && (
                      <Badge className="bg-blue-600 text-white text-xs">Selected</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">{info.description}</p>
                </button>
              ))}
            </div>

            {/* Role Details */}
            <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-xs font-medium text-gray-900 mb-2">
                {roleInfo.name} {language === 'pl' ? 'może:' : 'can:'}
              </h4>
              <ul className="text-xs text-gray-700 space-y-1">
                {roleInfo.canView && <li>✓ {language === 'pl' ? 'Przeglądać projekt' : 'View project'}</li>}
                {roleInfo.canComment && <li>✓ {language === 'pl' ? 'Dodawać komentarze' : 'Add comments'}</li>}
                {roleInfo.canEdit && <li>✓ {language === 'pl' ? 'Edytować brief i dodawać pliki' : 'Edit brief and add assets'}</li>}
                {roleInfo.canApprove && <li>✓ {language === 'pl' ? 'Zatwierdzać Outcome Plan i Brief' : 'Approve Outcome Plan and Brief'}</li>}
                {roleInfo.canApproveBilling && <li>✓ {language === 'pl' ? 'Zatwierdzać płatności i change orders' : 'Approve payments and change orders'}</li>}
                {roleInfo.canFinalDecision && <li>✓ {language === 'pl' ? 'Podejmować ostateczne decyzje' : 'Make final decisions'}</li>}
              </ul>
            </div>
          </div>

          {/* Additional Permissions */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Dodatkowe uprawnienia' : 'Additional Permissions'}
            </label>
            
            <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 mb-2">
              <input
                type="checkbox"
                checked={canInviteOthers}
                onChange={(e) => setCanInviteOthers(e.target.checked)}
                className="w-4 h-4 mt-0.5"
                disabled={selectedRole === 'viewer' || selectedRole === 'commenter'}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Może zapraszać innych' : 'Can invite others'}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {language === 'pl' 
                    ? 'Ta osoba będzie mogła zapraszać kolejnych członków zespołu' 
                    : 'This person will be able to invite additional team members'}
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={canSeeLegalDocs}
                onChange={(e) => setCanSeeLegalDocs(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Dostęp do dokumentów prawnych' : 'Access to legal documents'}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {language === 'pl' 
                    ? 'Wymagane dla osób podpisujących umowy i NDA' 
                    : 'Required for people signing contracts and NDAs'}
                </p>
              </div>
            </label>
          </div>

          {/* Personal Message */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Wiadomość (opcjonalne)' : 'Personal Message (Optional)'}
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={language === 'pl' 
                ? 'Dodaj osobistą wiadomość do zaproszenia...' 
                : 'Add a personal message to the invitation...'}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
            />
          </div>

          {/* Email Verification Toggle */}
          <label className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={requireVerification}
              onChange={(e) => setRequireVerification(e.target.checked)}
              className="w-4 h-4 mt-0.5"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900">
                {language === 'pl' ? 'Wymagaj weryfikacji email' : 'Require email verification'}
              </p>
              <p className="text-xs text-blue-800 mt-1">
                {language === 'pl' 
                  ? 'Zalecane dla bezpieczeństwa. Osoba musi potwierdzić email przed uzyskaniem dostępu.' 
                  : 'Recommended for security. Person must verify email before gaining access.'}
              </p>
            </div>
          </label>

          {/* Warning for Billing Approver */}
          {(selectedRole === 'billing_approver' || selectedRole === 'final_decision_maker') && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900">
                <p className="font-medium mb-1">
                  {language === 'pl' ? 'Ważne uprawnienia finansowe' : 'Important Financial Permissions'}
                </p>
                <p>
                  {language === 'pl' 
                    ? 'Ta rola może zatwierdzać płatności i zmiany budżetu. Upewnij się, że zaufasz tej osobie.' 
                    : 'This role can approve payments and budget changes. Make sure you trust this person.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-between">
          <Button variant="outline" onClick={onClose}>
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
          <Button
            onClick={handleInvite}
            disabled={!email.trim()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
            {language === 'pl' ? 'Wyślij zaproszenie' : 'Send Invitation'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
