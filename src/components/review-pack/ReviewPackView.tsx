/**
 * REVIEW PACK VIEW - Główny widok Review Pack
 * 
 * Pokazuje:
 * - Player/preview materiału
 * - Timeline z SLA
 * - Przyciski akcji (Approve, Request Changes, Need More Time)
 * - Listę reviewerów i ich status
 * - Komentarze
 * - Decision history (audit trail)
 */

import { useState } from 'react';
import { ReviewPack, User } from '../../types/core';
import { 
  X, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  MessageSquare,
  Users,
  FileVideo,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  History,
  Calendar
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  checkReviewPackSLA, 
  formatTimeRemaining,
  approveReviewPack,
  requestChanges,
  requestReviewExtension
} from '../../services/reviewPackService';
import { toast } from 'sonner';

type ReviewPackViewProps = {
  reviewPack: ReviewPack;
  currentUser: User;
  onClose: () => void;
  onUpdate?: (updatedPack: ReviewPack) => void;
};

export function ReviewPackView({ reviewPack, currentUser, onClose, onUpdate }: ReviewPackViewProps) {
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showChangesForm, setShowChangesForm] = useState(false);
  const [showExtensionForm, setShowExtensionForm] = useState(false);
  const [changesText, setChangesText] = useState('');
  const [extensionReason, setExtensionReason] = useState('');
  const [extensionDays, setExtensionDays] = useState(2);

  const sla = checkReviewPackSLA(reviewPack);
  const isApprovalOwner = currentUser.id === reviewPack.approvalOwnerId;
  const isReviewer = reviewPack.reviewers.some(r => r.userId === currentUser.id);
  const canTakeAction = isApprovalOwner && (reviewPack.status === 'SENT' || reviewPack.status === 'IN_REVIEW');

  // File type icon
  const getFileIcon = () => {
    switch (reviewPack.fileType) {
      case 'VIDEO':
        return <FileVideo className="w-6 h-6" />;
      case 'IMAGE':
        return <ImageIcon className="w-6 h-6" />;
      case 'PDF':
        return <FileText className="w-6 h-6" />;
      case 'LINK':
        return <LinkIcon className="w-6 h-6" />;
      default:
        return <FileText className="w-6 h-6" />;
    }
  };

  // SLA status color
  const getSLAColor = () => {
    switch (sla.status) {
      case 'ON_TIME':
        return 'text-green-600 bg-green-100';
      case 'DUE_SOON':
        return 'text-orange-600 bg-orange-100';
      case 'OVERDUE':
      case 'EXPIRED':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const handleApprove = () => {
    if (!isApprovalOwner) return;
    
    const updated = approveReviewPack(
      reviewPack,
      currentUser.id,
      currentUser.name,
      'Zatwierdzam - wszystko wygląda świetnie!'
    );
    
    toast.success('✅ Review zatwierdzony!', {
      description: 'PM został powiadomiony. Projekt będzie kontynuowany.',
    });
    
    onUpdate?.(updated);
    onClose();
  };

  const handleRequestChanges = () => {
    if (!isApprovalOwner || !changesText.trim()) return;
    
    const updated = requestChanges(
      reviewPack,
      currentUser.id,
      currentUser.name,
      changesText
    );
    
    toast.success('🔄 Wysłano prośbę o poprawki', {
      description: 'PM i talent zostaną powiadomieni.',
    });
    
    onUpdate?.(updated);
    setShowChangesForm(false);
    onClose();
  };

  const handleRequestExtension = () => {
    if (!isApprovalOwner || !extensionReason.trim()) return;
    
    const newDueAt = new Date(Date.now() + extensionDays * 24 * 60 * 60 * 1000).toISOString();
    
    const updated = requestReviewExtension(
      reviewPack,
      extensionReason,
      newDueAt
    );
    
    toast.success('⏱️ Prośba o więcej czasu wysłana', {
      description: 'PM podejmie decyzję o przedłużeniu terminu.',
    });
    
    onUpdate?.(updated);
    setShowExtensionForm(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  {getFileIcon()}
                </div>
                <div>
                  <h2 className="text-xl text-gray-900">{reviewPack.title}</h2>
                  {reviewPack.versionId && (
                    <Badge variant="outline" className="mt-1">
                      {reviewPack.versionId}
                    </Badge>
                  )}
                </div>
              </div>
              {reviewPack.description && (
                <p className="text-sm text-gray-600 mt-2">{reviewPack.description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* SLA Timeline */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600">
                  SLA: {reviewPack.slaHours}h
                </span>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSLAColor()}`}>
                {sla.status === 'OVERDUE' ? (
                  <span>⚠️ Przekroczono o {formatTimeRemaining(sla.hoursRemaining)}</span>
                ) : sla.status === 'DUE_SOON' ? (
                  <span>⏰ Pozostało {formatTimeRemaining(sla.hoursRemaining)}</span>
                ) : sla.status === 'ON_TIME' ? (
                  <span>✓ Pozostało {formatTimeRemaining(sla.hoursRemaining)}</span>
                ) : (
                  <span>❌ Wygasłe</span>
                )}
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-full transition-all ${
                  sla.status === 'OVERDUE' || sla.status === 'EXPIRED' 
                    ? 'bg-red-600' 
                    : sla.status === 'DUE_SOON'
                    ? 'bg-orange-600'
                    : 'bg-green-600'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, sla.percentage))}%` }}
              />
            </div>
          </div>

          {/* Extension Request Info */}
          {reviewPack.extensionRequested && reviewPack.extensionStatus === 'PENDING' && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-yellow-900">
                    Prośba o przedłużenie terminu (oczekuje na PM)
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">
                    {reviewPack.extensionReason}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* File Preview */}
          {reviewPack.fileUrl && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">Materiał do review</h3>
                <a
                  href={reviewPack.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                >
                  Otwórz w nowej karcie →
                </a>
              </div>
              
              {reviewPack.fileType === 'VIDEO' && (
                <div className="bg-black rounded-lg aspect-video flex items-center justify-center">
                  <p className="text-white text-sm">Video Player Placeholder</p>
                  {/* TODO: Integrate actual video player */}
                </div>
              )}
              
              {reviewPack.fileType === 'IMAGE' && reviewPack.thumbnailUrl && (
                <img 
                  src={reviewPack.thumbnailUrl} 
                  alt="Preview" 
                  className="w-full rounded-lg"
                />
              )}
              
              {reviewPack.fileType === 'PDF' && (
                <div className="bg-white rounded-lg p-8 border border-gray-200 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">PDF Document</p>
                  <p className="text-xs text-gray-500 mt-1">Kliknij "Otwórz w nowej karcie" aby zobaczyć plik</p>
                </div>
              )}
            </div>
          )}

          {/* Reviewers Status */}
          {reviewPack.reviewers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-gray-600" />
                <h3 className="text-sm font-medium text-gray-900">Dodatkowi reviewerzy</h3>
              </div>
              <div className="space-y-2">
                {reviewPack.reviewers.map((reviewer) => (
                  <div 
                    key={reviewer.userId}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {reviewer.userAvatar && (
                        <img 
                          src={reviewer.userAvatar} 
                          alt={reviewer.userName}
                          className="w-8 h-8 rounded-full"
                        />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{reviewer.userName}</p>
                        <p className="text-xs text-gray-500">{reviewer.role}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={
                        reviewer.status === 'APPROVED' ? 'default' :
                        reviewer.status === 'CHANGES' ? 'destructive' :
                        'secondary'
                      }
                    >
                      {reviewer.status === 'APPROVED' && '✓ Zatwierdził'}
                      {reviewer.status === 'CHANGES' && '🔄 Prosi o zmiany'}
                      {reviewer.status === 'PENDING' && '⏳ Czeka'}
                      {reviewer.status === 'SKIPPED' && '⊘ Pominął'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          {reviewPack.comments.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-5 h-5 text-gray-600" />
                <h3 className="text-sm font-medium text-gray-900">Komentarze ({reviewPack.comments.length})</h3>
              </div>
              <div className="space-y-3">
                {reviewPack.comments.map((comment) => (
                  <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      {comment.authorAvatar && (
                        <img 
                          src={comment.authorAvatar} 
                          alt={comment.authorName}
                          className="w-8 h-8 rounded-full"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-gray-900">{comment.authorName}</p>
                          {comment.timecode && (
                            <Badge variant="outline" className="text-xs">
                              {comment.timecode}
                            </Badge>
                          )}
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString('pl-PL')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Decision History */}
          {reviewPack.decisionHistory.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <History className="w-5 h-5 text-gray-600" />
                <h3 className="text-sm font-medium text-gray-900">Historia decyzji (Audit Trail)</h3>
              </div>
              <div className="space-y-2">
                {reviewPack.decisionHistory.map((decision) => (
                  <div key={decision.id} className="p-3 bg-gray-50 rounded-lg border-l-4 border-purple-600">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={
                            decision.decision === 'APPROVED' ? 'default' :
                            decision.decision === 'CHANGES_REQUESTED' ? 'destructive' :
                            'secondary'
                          }>
                            {decision.decision === 'APPROVED' && '✓ Zatwierdzono'}
                            {decision.decision === 'CHANGES_REQUESTED' && '🔄 Zmiany'}
                            {decision.decision === 'CONTINUE_WITHOUT_FULL_FEEDBACK' && '⚡ Kontynuacja'}
                            {decision.decision === 'EXTEND_DEADLINE' && '⏱️ Przedłużono'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(decision.timestamp).toLocaleString('pl-PL')}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 mb-1">{decision.decidedByName}</p>
                        {decision.notes && (
                          <p className="text-sm text-gray-700">{decision.notes}</p>
                        )}
                        {decision.assumptions && (
                          <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                            <p className="text-xs font-medium text-yellow-900 mb-1">Założenia PM:</p>
                            <p className="text-xs text-yellow-800">{decision.assumptions}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer - Action Buttons */}
        {canTakeAction && !showChangesForm && !showExtensionForm && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-gray-600">
                {isApprovalOwner ? 'Jesteś właścicielem decyzji' : 'Możesz dodać opinię'}
              </p>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowExtensionForm(true)}
                  className="flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  Potrzebuję więcej czasu
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowChangesForm(true)}
                  className="flex items-center gap-2 text-orange-600 border-orange-300 hover:bg-orange-50"
                >
                  <XCircle className="w-4 h-4" />
                  Poproś o zmiany
                </Button>
                <Button
                  onClick={() => setShowApproveConfirm(true)}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4" />
                  Zatwierdź
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Approve Confirm */}
        {showApproveConfirm && (
          <div className="p-6 border-t border-gray-200 bg-green-50">
            <div className="flex items-start gap-3 mb-4">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-green-900 mb-1">
                  Czy na pewno chcesz zatwierdzić?
                </h3>
                <p className="text-sm text-green-700">
                  Po zatwierdzeniu PM będzie kontynuował produkcję. Nie będzie możliwości cofnięcia.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setShowApproveConfirm(false)}
              >
                Anuluj
              </Button>
              <Button
                onClick={handleApprove}
                className="bg-green-600 hover:bg-green-700"
              >
                Tak, zatwierdzam
              </Button>
            </div>
          </div>
        )}

        {/* Changes Form */}
        {showChangesForm && (
          <div className="p-6 border-t border-gray-200 bg-orange-50">
            <div className="mb-4">
              <h3 className="text-sm font-medium text-orange-900 mb-2">
                Jakie zmiany są potrzebne?
              </h3>
              <textarea
                value={changesText}
                onChange={(e) => setChangesText(e.target.value)}
                placeholder="Opisz dokładnie jakie poprawki są potrzebne..."
                className="w-full p-3 border border-orange-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                rows={4}
              />
              <p className="text-xs text-orange-700 mt-2">
                💡 Im bardziej szczegółowo opiszesz zmiany, tym szybciej talent będzie mógł je wprowadzić.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setShowChangesForm(false)}
              >
                Anuluj
              </Button>
              <Button
                onClick={handleRequestChanges}
                disabled={!changesText.trim()}
                className="bg-orange-600 hover:bg-orange-700"
              >
                Wyślij prośbę o zmiany
              </Button>
            </div>
          </div>
        )}

        {/* Extension Form */}
        {showExtensionForm && (
          <div className="p-6 border-t border-gray-200 bg-blue-50">
            <div className="mb-4">
              <h3 className="text-sm font-medium text-blue-900 mb-2">
                Ile dodatkowego czasu potrzebujesz?
              </h3>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <label className="text-xs text-blue-700 mb-1 block">Dni</label>
                  <input
                    type="number"
                    value={extensionDays}
                    onChange={(e) => setExtensionDays(Number(e.target.value))}
                    min={1}
                    max={7}
                    className="w-full p-2 border border-blue-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-blue-700 mb-1 block">Nowy termin</label>
                  <div className="p-2 bg-white rounded-lg border border-blue-300">
                    <p className="text-sm text-gray-900">
                      {new Date(Date.now() + extensionDays * 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL')}
                    </p>
                  </div>
                </div>
              </div>
              <textarea
                value={extensionReason}
                onChange={(e) => setExtensionReason(e.target.value)}
                placeholder="Dlaczego potrzebujesz więcej czasu? (np. czekam na feedback od klientów występujących w filmie)"
                className="w-full p-3 border border-blue-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setShowExtensionForm(false)}
              >
                Anuluj
              </Button>
              <Button
                onClick={handleRequestExtension}
                disabled={!extensionReason.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Wyślij prośbę o więcej czasu
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
