import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { TalentApplication, VerificationLevel, RejectionReason } from '../../types/talentApplication';
import { 
  approveApplication, 
  rejectApplication, 
  requestMoreInfo 
} from '../../services/talentApplicationService';
import { 
  CheckCircle, 
  XCircle, 
  Mail,
  AlertTriangle,
  Shield,
  Eye,
  FileText
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';

interface ApplicationDecisionPanelProps {
  application: TalentApplication;
  onDecisionMade: () => void;
}

export function ApplicationDecisionPanel({ application, onDecisionMade }: ApplicationDecisionPanelProps) {
  const { language } = useI18n();
  const { currentUser } = useUser();
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);

  // Approve Modal State
  const [approvalLevel, setApprovalLevel] = useState<VerificationLevel>(1);
  const [reviewedPortfolio, setReviewedPortfolio] = useState(false);
  const [reviewedAvailability, setReviewedAvailability] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');

  // Reject Modal State
  const [rejectionReason, setRejectionReason] = useState<RejectionReason>('insufficient_portfolio');
  const [rejectionReasonOther, setRejectionReasonOther] = useState('');
  const [allowReapply, setAllowReapply] = useState<number | null>(30);
  const [rejectionNotes, setRejectionNotes] = useState('');

  // Request Info Modal State
  const [requestedItems, setRequestedItems] = useState<string[]>([]);
  const [requestMessage, setRequestMessage] = useState('');

  const handleApprove = () => {
    if (!currentUser) return;

    try {
      approveApplication({
        applicationId: application.id,
        approvedBy: currentUser.id,
        approvedByName: currentUser.name,
        approvedAt: new Date().toISOString(),
        approvalLevel: approvalLevel,
        reviewedPortfolio,
        reviewedAvailability,
        internalNotes: approvalNotes,
      });

      toast.success(
        language === 'pl' 
          ? `✓ Aplikacja ${application.firstName} ${application.lastName} została zatwierdzona!`
          : `✓ Application for ${application.firstName} ${application.lastName} approved!`
      );

      setShowApproveModal(false);
      onDecisionMade();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas zatwierdzania aplikacji'
          : 'Error approving application'
      );
    }
  };

  const handleReject = () => {
    if (!currentUser) return;

    try {
      rejectApplication({
        applicationId: application.id,
        rejectedBy: currentUser.id,
        rejectedByName: currentUser.name,
        rejectedAt: new Date().toISOString(),
        reason: rejectionReason,
        reasonOther: rejectionReason === 'other' ? rejectionReasonOther : undefined,
        allowReapplyAfterDays: allowReapply || undefined,
        internalNotes: rejectionNotes,
      });

      toast.success(
        language === 'pl' 
          ? `Aplikacja ${application.firstName} ${application.lastName} została odrzucona`
          : `Application for ${application.firstName} ${application.lastName} rejected`
      );

      setShowRejectModal(false);
      onDecisionMade();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas odrzucania aplikacji'
          : 'Error rejecting application'
      );
    }
  };

  const handleRequestInfo = () => {
    if (!currentUser) return;
    if (requestedItems.length === 0) {
      toast.error(
        language === 'pl' 
          ? 'Wybierz przynajmniej jedną informację do uzupełnienia'
          : 'Select at least one item to request'
      );
      return;
    }

    try {
      requestMoreInfo({
        applicationId: application.id,
        requestedBy: currentUser.id,
        requestedByName: currentUser.name,
        requestedAt: new Date().toISOString(),
        requestedItems,
        message: requestMessage,
      });

      toast.success(
        language === 'pl' 
          ? `✉️ Wysłano prośbę o uzupełnienie informacji do ${application.firstName}`
          : `✉️ Info request sent to ${application.firstName}`
      );

      setShowRequestInfoModal(false);
      onDecisionMade();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas wysyłania prośby'
          : 'Error sending request'
      );
    }
  };

  const getRejectionReasonLabel = (reason: RejectionReason) => {
    const labels = {
      insufficient_portfolio: language === 'pl' ? 'Niewystarczające portfolio' : 'Insufficient portfolio',
      missing_identity: language === 'pl' ? 'Brak weryfikacji tożsamości' : 'Missing identity verification',
      not_matching_standards: language === 'pl' ? 'Nie spełnia standardów HITRO' : 'Not matching HITRO standards',
      suspicious_data: language === 'pl' ? 'Podejrzane/niespójne dane' : 'Suspicious/inconsistent data',
      unrealistic_rate: language === 'pl' ? 'Nierealistyczna stawka' : 'Unrealistic rate',
      other: language === 'pl' ? 'Inne' : 'Other',
    };
    return labels[reason];
  };

  // Pre-fill request message
  const getDefaultRequestMessage = () => {
    if (language === 'pl') {
      return `Cześć ${application.firstName},\n\nDziękujemy za aplikację w HITRO! Aby kontynuować proces weryfikacji, potrzebujemy kilku dodatkowych informacji:\n\n${requestedItems.map(item => `- ${item}`).join('\n')}\n\nProsimy o uzupełnienie tych danych w ciągu 7 dni. Jeśli masz pytania, jesteśmy do dyspozycji.\n\nPozdrawiamy,\nZespół HITRO`;
    } else {
      return `Hi ${application.firstName},\n\nThank you for your HITRO application! To continue the verification process, we need a few additional pieces of information:\n\n${requestedItems.map(item => `- ${item}`).join('\n')}\n\nPlease provide these details within 7 days. If you have any questions, we're here to help.\n\nBest regards,\nHITRO Team`;
    }
  };

  return (
    <>
      {/* Main Decision Panel */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {language === 'pl' ? 'Podejmij decyzję' : 'Make Decision'}
        </h3>

        {/* Profile Completeness */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              {language === 'pl' ? 'Kompletność profilu' : 'Profile Completeness'}
            </span>
            <span className="text-lg font-bold text-gray-900">
              {application.profileCompleteness}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all ${
                application.profileCompleteness >= 80 ? 'bg-green-500' :
                application.profileCompleteness >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${application.profileCompleteness}%` }}
            />
          </div>
        </div>

        {/* Risk Flags */}
        {application.riskFlags.length > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-red-900 mb-2">
                  {language === 'pl' ? 'Flagi ryzyka' : 'Risk Flags'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {application.riskFlags.map(flag => (
                    <Badge key={flag} className="bg-red-100 text-red-700 text-xs">
                      {flag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-900">
              {application.selectedRoles.length}
            </div>
            <div className="text-xs text-purple-700">
              {language === 'pl' ? 'Role' : 'Roles'}
            </div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-900">
              {application.portfolioLinks.length}
            </div>
            <div className="text-xs text-green-700">
              {language === 'pl' ? 'Portfolio' : 'Portfolio'}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4 border-t border-gray-200">
          {/* Approve */}
          <Button
            onClick={() => setShowApproveModal(true)}
            className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {language === 'pl' ? 'Zatwierdź talent' : 'Approve Talent'}
          </Button>

          {/* Request Info */}
          <Button
            onClick={() => {
              setShowRequestInfoModal(true);
              setRequestMessage(getDefaultRequestMessage());
            }}
            variant="outline"
            className="w-full flex items-center justify-center gap-2"
          >
            <Mail className="w-5 h-5" />
            {language === 'pl' ? 'Poproś o informacje' : 'Request More Info'}
          </Button>

          {/* Reject */}
          <Button
            onClick={() => setShowRejectModal(true)}
            variant="outline"
            className="w-full border-red-300 text-red-700 hover:bg-red-50 flex items-center justify-center gap-2"
          >
            <XCircle className="w-5 h-5" />
            {language === 'pl' ? 'Odrzuć' : 'Reject'}
          </Button>
        </div>
      </div>

      {/* APPROVE MODAL */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              {language === 'pl' ? 'Zatwierdź talent' : 'Approve Talent'}
            </h2>

            <div className="space-y-4">
              {/* Approval Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Zatwierdź jako poziom' : 'Approve as level'}
                  <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {[1, 2, 3].map(level => (
                    <label key={level} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        value={level}
                        checked={approvalLevel === level}
                        onChange={() => setApprovalLevel(level as VerificationLevel)}
                        className="w-4 h-4"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Level {level}</div>
                        <div className="text-xs text-gray-600">
                          {level === 1 && (language === 'pl' ? 'Weryfikacja tożsamości' : 'Identity Verified')}
                          {level === 2 && (language === 'pl' ? 'Weryfikacja umiejętności' : 'Skill Verified')}
                          {level === 3 && (language === 'pl' ? 'Certyfikowany HITRO' : 'HITRO Certified')}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reviewedPortfolio}
                    onChange={(e) => setReviewedPortfolio(e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? 'Przejrzałem/am portfolio' : 'I reviewed the portfolio'}
                    </div>
                    <div className="text-xs text-gray-600">
                      {language === 'pl' ? 'Potwierdzam jakość prac' : 'Confirm quality of works'}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reviewedAvailability}
                    onChange={(e) => setReviewedAvailability(e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? 'Sprawdziłem/am dostępność' : 'I checked availability'}
                    </div>
                    <div className="text-xs text-gray-600">
                      {language === 'pl' ? 'Kalendarz i godziny wyglądają OK' : 'Schedule and hours look good'}
                    </div>
                  </div>
                </label>
              </div>

              {/* Internal Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki wewnętrzne (opcjonalne)' : 'Internal notes (optional)'}
                </label>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl' ? 'Dodaj swoje uwagi...' : 'Add your notes...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleApprove}
                  disabled={!reviewedPortfolio || !reviewedAvailability}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  {language === 'pl' ? 'Potwierdź zatwierdzenie' : 'Confirm Approval'}
                </Button>
                <Button
                  onClick={() => setShowApproveModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-600" />
              {language === 'pl' ? 'Odrzuć aplikację' : 'Reject Application'}
            </h2>

            <div className="space-y-4">
              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Powód odrzucenia' : 'Rejection Reason'}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value as RejectionReason)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  {(['insufficient_portfolio', 'missing_identity', 'not_matching_standards', 'suspicious_data', 'unrealistic_rate', 'other'] as RejectionReason[]).map(reason => (
                    <option key={reason} value={reason}>
                      {getRejectionReasonLabel(reason)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Other reason */}
              {rejectionReason === 'other' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'pl' ? 'Podaj powód' : 'Specify reason'}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={rejectionReasonOther}
                    onChange={(e) => setRejectionReasonOther(e.target.value)}
                    rows={3}
                    placeholder={language === 'pl' ? 'Opisz powód odrzucenia...' : 'Describe rejection reason...'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              )}

              {/* Allow reapply */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Ponowna aplikacja' : 'Allow Reapply'}
                </label>
                <div className="space-y-2">
                  {[7, 30, null].map(days => (
                    <label key={days || 'never'} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={allowReapply === days}
                        onChange={() => setAllowReapply(days)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-900">
                        {days === null && (language === 'pl' ? 'Nigdy (block permanentny)' : 'Never (permanent block)')}
                        {days === 7 && (language === 'pl' ? 'Po 7 dniach' : 'After 7 days')}
                        {days === 30 && (language === 'pl' ? 'Po 30 dniach' : 'After 30 days')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Internal Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki wewnętrzne (opcjonalne)' : 'Internal notes (optional)'}
                </label>
                <textarea
                  value={rejectionNotes}
                  onChange={(e) => setRejectionNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl' ? 'Dodaj swoje uwagi...' : 'Add your notes...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleReject}
                  disabled={rejectionReason === 'other' && !rejectionReasonOther}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Rejection'}
                </Button>
                <Button
                  onClick={() => setShowRejectModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST INFO MODAL */}
      {showRequestInfoModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="w-6 h-6 text-blue-600" />
              {language === 'pl' ? 'Poproś o informacje' : 'Request More Info'}
            </h2>

            <div className="space-y-4">
              {/* Checklist */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Czego potrzebujesz?' : 'What do you need?'}
                  <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'portfolio', label: language === 'pl' ? 'Dodaj więcej prac do portfolio' : 'Add more portfolio works' },
                    { id: 'availability', label: language === 'pl' ? 'Uzupełnij dostępność' : 'Complete availability' },
                    { id: 'phone', label: language === 'pl' ? 'Zweryfikuj telefon' : 'Verify phone' },
                    { id: 'email', label: language === 'pl' ? 'Zweryfikuj email' : 'Verify email' },
                    { id: 'certificate', label: language === 'pl' ? 'Dostarcz certyfikat/dowód' : 'Upload certificate/proof' },
                  ].map(item => (
                    <label key={item.id} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requestedItems.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setRequestedItems([...requestedItems, item.id]);
                          } else {
                            setRequestedItems(requestedItems.filter(i => i !== item.id));
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-900">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Wiadomość do talentu' : 'Message to talent'}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  rows={8}
                  placeholder={language === 'pl' ? 'Napisz wiadomość...' : 'Write a message...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'pl' ? '💡 Wiadomość została wstępnie wypełniona w tonie concierge' : '💡 Message pre-filled in concierge tone'}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleRequestInfo}
                  disabled={requestedItems.length === 0 || !requestMessage}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {language === 'pl' ? 'Wyślij prośbę' : 'Send Request'}
                </Button>
                <Button
                  onClick={() => setShowRequestInfoModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
