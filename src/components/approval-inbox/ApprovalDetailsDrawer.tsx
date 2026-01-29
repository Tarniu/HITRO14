import { useState } from 'react';
import { X, CheckCircle, XCircle, Send, UserPlus, MessageCircle, DollarSign, Clock, AlertTriangle, FileText, ExternalLink } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ApprovalItem, getApprovalItemBadgeColor, getApprovalItemTypeLabel, getPriorityIcon } from '../../types/approvalInbox';
import { ApproveAndPayModal } from './ApproveAndPayModal';
import { DelegateDecisionModal } from './DelegateDecisionModal';
import { useI18n } from '../../contexts/I18nContext';

type ApprovalDetailsDrawerProps = {
  item: ApprovalItem;
  currentUserId: string;
  currentUserRole: string;
  onClose: () => void;
  onApprove: (itemId: string, optionId?: string, comment?: string) => void;
  onReject: (itemId: string, reason: string) => void;
  onApproveAndPay: (itemId: string, optionId: string | undefined, paymentMethod: string) => void;
  onDelegate: (itemId: string, toUserId: string, keepAsObserver: boolean, comment?: string) => void;
  onAskPM: (itemId: string, question: string) => void;
  onSendReminder: (itemId: string, toUserId: string) => void;
};

export function ApprovalDetailsDrawer({
  item,
  currentUserId,
  currentUserRole,
  onClose,
  onApprove,
  onReject,
  onApproveAndPay,
  onDelegate,
  onAskPM,
  onSendReminder
}: ApprovalDetailsDrawerProps) {
  const { language } = useI18n();
  const [showPayModal, setShowPayModal] = useState(false);
  const [showDelegateModal, setShowDelegateModal] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showAskPM, setShowAskPM] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | undefined>(
    item.options?.find(o => o.recommended)?.id || item.options?.[0]?.id
  );
  const [comment, setComment] = useState('');
  const [askQuestion, setAskQuestion] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const isMyAction = !item.currentApprover || item.currentApprover.userId === currentUserId;
  const isCompleted = item.status === 'approved' || item.status === 'paid' || item.status === 'rejected';

  const handleApprove = () => {
    if (item.requiresPayment) {
      setShowPayModal(true);
    } else {
      onApprove(item.id, selectedOptionId, comment || undefined);
      onClose();
    }
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      alert(language === 'pl' ? 'Wprowadź powód odrzucenia' : 'Enter rejection reason');
      return;
    }
    onReject(item.id, rejectReason);
    onClose();
  };

  const handleAskPM = () => {
    if (!askQuestion.trim()) {
      alert(language === 'pl' ? 'Wprowadź pytanie' : 'Enter your question');
      return;
    }
    onAskPM(item.id, askQuestion);
    setShowAskPM(false);
    setAskQuestion('');
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-2xl">{getPriorityIcon(item.priority)}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl text-gray-900 truncate">{item.title}</h2>
                <Badge className={getApprovalItemBadgeColor(item.type)}>
                  {getApprovalItemTypeLabel(item.type, language)}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{item.projectName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Banner (if completed) */}
          {isCompleted && (
            <div className={`p-4 rounded-lg border-2 ${
              item.status === 'approved' || item.status === 'paid'
                ? 'bg-green-50 border-green-300'
                : 'bg-red-50 border-red-300'
            }`}>
              <div className="flex items-center gap-2">
                {(item.status === 'approved' || item.status === 'paid') ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
                <span className={`text-sm font-medium ${
                  item.status === 'approved' || item.status === 'paid'
                    ? 'text-green-900'
                    : 'text-red-900'
                }`}>
                  {item.status === 'approved' && (language === 'pl' ? 'Zatwierdzone' : 'Approved')}
                  {item.status === 'paid' && (language === 'pl' ? 'Opłacone' : 'Paid')}
                  {item.status === 'rejected' && (language === 'pl' ? 'Odrzucone' : 'Rejected')}
                </span>
              </div>
            </div>
          )}

          {/* Waiting on Others Banner */}
          {!isMyAction && !isCompleted && item.currentApprover && (
            <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-lg">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-amber-900 mb-1">
                    ⏳ {language === 'pl' ? 'Czekamy na decyzję' : 'Waiting for Decision'}
                  </h4>
                  <p className="text-sm text-amber-800">
                    {item.currentApprover.name} ({item.currentApprover.role}) {language === 'pl' ? 'musi zatwierdzić tę zmianę' : 'needs to approve this change'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onSendReminder(item.id, item.currentApprover!.userId)}
                  className="flex-shrink-0"
                >
                  {language === 'pl' ? 'Przypomnij' : 'Remind'}
                </Button>
              </div>
            </div>
          )}

          {/* A) Summary */}
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Podsumowanie' : 'Summary'}
            </h3>
            <p className="text-sm text-gray-700 mb-4">{item.reason}</p>

            {/* Impact */}
            <div className="grid grid-cols-2 gap-3">
              {item.impact.cost && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-700 font-medium">
                      {language === 'pl' ? 'Koszt' : 'Cost'}
                    </span>
                  </div>
                  <p className="text-lg font-medium text-green-900">
                    {item.impact.cost.amount.toLocaleString()} {item.impact.cost.currency}
                  </p>
                  {item.impact.cost.breakdown && item.impact.cost.breakdown.length > 0 && (
                    <ul className="text-xs text-green-700 mt-2 space-y-1">
                      {item.impact.cost.breakdown.map((line, idx) => (
                        <li key={idx}>• {line.label}: {line.amount.toLocaleString()}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {item.impact.time && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-xs text-blue-700 font-medium">
                      {language === 'pl' ? 'Czas' : 'Time Impact'}
                    </span>
                  </div>
                  <p className="text-lg font-medium text-blue-900">
                    +{item.impact.time.days} {language === 'pl' ? 'dni' : 'days'}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">{item.impact.time.description}</p>
                </div>
              )}

              {item.impact.blocksStart && (
                <div className="col-span-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-medium text-red-900">
                      {language === 'pl' 
                        ? '🚨 Blokuje start projektu - wymaga natychmiastowej decyzji' 
                        : '🚨 Blocks project start - needs immediate decision'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Due By */}
            {item.dueBy && (
              <div className="mt-3 p-2 bg-gray-100 rounded text-xs text-gray-700">
                ⏰ {language === 'pl' ? 'Decyzja potrzebna do:' : 'Decision needed by:'}{' '}
                <strong>{new Date(item.dueBy).toLocaleString()}</strong>
              </div>
            )}
          </Card>

          {/* B) What Changes */}
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Co się zmienia w projekcie' : 'What Changes in the Project'}
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              {item.impact.affectedScenes && item.impact.affectedScenes.length > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  <span>
                    {language === 'pl' ? 'Dotyczy scen:' : 'Affects scenes:'}{' '}
                    <strong>{item.impact.affectedScenes.join(', ')}</strong>
                  </span>
                </li>
              )}
              {item.impact.affectedTalents && item.impact.affectedTalents.length > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  <span>
                    {language === 'pl' ? 'Dotyczy wykonawców:' : 'Affects talents:'}{' '}
                    <strong>{item.impact.affectedTalents.join(', ')}</strong>
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <span className="text-green-600">•</span>
                <span>{language === 'pl' ? 'Timeline pozostaje bez zmian' : 'Timeline remains unchanged'}</span>
              </li>
            </ul>
          </Card>

          {/* C) Options (if available) */}
          {item.options && item.options.length > 0 && (
            <Card className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">
                {language === 'pl' ? 'Wybierz opcję' : 'Choose Option'}
              </h3>
              <div className="space-y-2">
                {item.options.map((option) => (
                  <label
                    key={option.id}
                    className={`flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      selectedOptionId === option.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="option"
                      value={option.id}
                      checked={selectedOptionId === option.id}
                      onChange={() => setSelectedOptionId(option.id)}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">{option.label}</span>
                        {option.recommended && (
                          <Badge className="bg-blue-600 text-white text-xs">
                            {language === 'pl' ? 'Zalecane' : 'Recommended'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{option.description}</p>
                      <div className="flex gap-2">
                        {option.cost && (
                          <span className="text-xs text-green-700 font-medium">
                            {option.cost.toLocaleString()} {option.currency}
                          </span>
                        )}
                        {option.timeImpact && (
                          <span className="text-xs text-blue-700">{option.timeImpact}</span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </Card>
          )}

          {/* D) Attachments */}
          {item.attachments && item.attachments.length > 0 && (
            <Card className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">
                {language === 'pl' ? 'Załączniki' : 'Attachments'}
              </h3>
              <div className="space-y-2">
                {item.attachments.map((attachment) => (
                  <a
                    key={attachment.id}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-900 flex-1">{attachment.name}</span>
                    <ExternalLink className="w-4 h-4 text-gray-400" />
                  </a>
                ))}
              </div>
            </Card>
          )}

          {/* E) Conversation Preview */}
          {item.conversationPreview && (
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-medium text-blue-900">
                  {language === 'pl' ? 'Rozmowa o decyzji' : 'Decision Conversation'}
                </h3>
                {item.conversationPreview.unreadCount > 0 && (
                  <Badge className="bg-blue-600 text-white text-xs">
                    {item.conversationPreview.unreadCount} new
                  </Badge>
                )}
              </div>
              <p className="text-xs text-blue-800 mb-2">
                <strong>{item.conversationPreview.lastMessageBy}:</strong> {item.conversationPreview.lastMessage}
              </p>
              <Button variant="outline" size="sm" className="w-full">
                {language === 'pl' ? 'Zobacz pełną rozmowę' : 'View Full Conversation'}
              </Button>
            </Card>
          )}

          {/* Comment Box (for approve/reject) */}
          {!isCompleted && (
            <Card className="p-4">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                {language === 'pl' ? 'Twój komentarz (opcjonalnie)' : 'Your Comment (Optional)'}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={language === 'pl' 
                  ? 'Dodaj komentarz do swojej decyzji...' 
                  : 'Add a comment to your decision...'}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              />
            </Card>
          )}
        </div>

        {/* Footer Actions */}
        {!isCompleted && isMyAction && (
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
            <div className="space-y-3">
              {/* Primary Actions */}
              <div className="flex gap-2">
                {item.requiresPayment ? (
                  <Button
                    onClick={handleApprove}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2"
                  >
                    <DollarSign className="w-4 h-4" />
                    {language === 'pl' ? 'Zatwierdź i opłać' : 'Approve & Pay'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleApprove}
                    className="flex-1 bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {language === 'pl' ? 'Zatwierdź' : 'Approve'}
                  </Button>
                )}

                {!showRejectConfirm ? (
                  <Button
                    onClick={() => setShowRejectConfirm(true)}
                    variant="outline"
                    className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    {language === 'pl' ? 'Odrzuć' : 'Reject'}
                  </Button>
                ) : (
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder={language === 'pl' ? 'Powód odrzucenia...' : 'Rejection reason...'}
                      className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm"
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleReject} className="flex-1 bg-red-600 hover:bg-red-700" size="sm">
                        {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Reject'}
                      </Button>
                      <Button onClick={() => setShowRejectConfirm(false)} variant="outline" size="sm">
                        {language === 'pl' ? 'Anuluj' : 'Cancel'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Secondary Actions */}
              <div className="flex gap-2">
                {!showAskPM ? (
                  <Button
                    onClick={() => setShowAskPM(true)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {language === 'pl' ? 'Zapytaj opiekuna' : 'Ask PM'}
                  </Button>
                ) : (
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={askQuestion}
                      onChange={(e) => setAskQuestion(e.target.value)}
                      placeholder={language === 'pl' ? 'Twoje pytanie...' : 'Your question...'}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleAskPM} size="sm" className="flex-1">
                        <Send className="w-3 h-3 mr-1" />
                        {language === 'pl' ? 'Wyślij' : 'Send'}
                      </Button>
                      <Button onClick={() => setShowAskPM(false)} variant="outline" size="sm">
                        {language === 'pl' ? 'Anuluj' : 'Cancel'}
                      </Button>
                    </div>
                  </div>
                )}

                <Button
                  onClick={() => setShowDelegateModal(true)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  {language === 'pl' ? 'Deleguj' : 'Delegate'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showPayModal && (
        <ApproveAndPayModal
          item={item}
          selectedOptionId={selectedOptionId}
          onClose={() => setShowPayModal(false)}
          onConfirm={(paymentMethod) => {
            onApproveAndPay(item.id, selectedOptionId, paymentMethod);
            setShowPayModal(false);
            onClose();
          }}
        />
      )}

      {showDelegateModal && (
        <DelegateDecisionModal
          item={item}
          onClose={() => setShowDelegateModal(false)}
          onConfirm={(toUserId, keepAsObserver, delegateComment) => {
            onDelegate(item.id, toUserId, keepAsObserver, delegateComment);
            setShowDelegateModal(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
