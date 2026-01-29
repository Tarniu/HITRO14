import { useState } from 'react';
import { 
  Bell, 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  MessageSquare,
  ArrowRight,
  History
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';
import { ConsultationStatus } from '../../types/userProfile';
import { toast } from 'sonner';

type ConsultationChange = {
  id: string;
  consultationId: string;
  brandId: string;
  brandName: string;
  clientId: string;
  clientName: string;
  talentId: string;
  talentName: string;
  changeType: 'RESCHEDULE_PROPOSAL' | 'CANCELLATION_REQUEST' | 'TIME_CHANGE' | 'TALENT_CHANGE';
  status: 'PENDING_CLIENT_APPROVAL' | 'PENDING_TALENT_APPROVAL' | 'PENDING_ADMIN_APPROVAL' | 'ACCEPTED' | 'REJECTED';
  proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT';
  proposedByUserId: string;
  proposedByUserName: string;
  currentDate?: string;
  currentTime?: string;
  proposedDate?: string;
  proposedTime?: string;
  reason?: string;
  proposedAt: string;
  respondedAt?: string;
  respondedBy?: string;
  responseNote?: string;
};

type ConsultationChangesPanelProps = {
  userType: 'admin' | 'client' | 'talent';
  userId: string;
  consultations: Array<ConsultationStatus & { brandId: string; brandName: string; clientId: string; talentId?: string }>;
  onApproveChange: (changeId: string, consultationId: string) => void;
  onRejectChange: (changeId: string, consultationId: string, reason: string) => void;
  onProposeChange: (consultationId: string, changeData: Partial<ConsultationChange>) => void;
};

export function ConsultationChangesPanel({
  userType,
  userId,
  consultations,
  onApproveChange,
  onRejectChange,
  onProposeChange
}: ConsultationChangesPanelProps) {
  const { language } = useI18n();
  const [selectedChange, setSelectedChange] = useState<ConsultationChange | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Extract all pending changes from consultations
  const pendingChanges: ConsultationChange[] = consultations
    .filter(c => c.rescheduleProposal)
    .map(c => ({
      id: `${c.brandId}-${c.rescheduleProposal!.proposedAt}`,
      consultationId: c.brandId,
      brandId: c.brandId,
      brandName: c.brandName || 'Unknown Brand',
      clientId: c.clientId || '',
      clientName: '', // Would come from user data
      talentId: c.specialistId || '',
      talentName: c.specialistName || 'Unknown Specialist',
      changeType: 'RESCHEDULE_PROPOSAL' as const,
      status: c.rescheduleProposal!.status,
      proposedBy: c.rescheduleProposal!.proposedBy,
      proposedByUserId: c.rescheduleProposal!.proposedByUserId || '',
      proposedByUserName: c.rescheduleProposal!.proposedByUserName || '',
      currentDate: c.scheduledDate,
      currentTime: c.scheduledTime,
      proposedDate: c.rescheduleProposal!.proposedDate,
      proposedTime: c.rescheduleProposal!.proposedTime,
      reason: c.rescheduleProposal!.reason,
      proposedAt: c.rescheduleProposal!.proposedAt,
      respondedAt: c.rescheduleProposal!.respondedAt,
      respondedBy: c.rescheduleProposal!.respondedBy
    }));

  // Filter changes based on user type and approval needs
  const myPendingChanges = pendingChanges.filter(change => {
    if (userType === 'admin') {
      // Admin sees all pending changes that need admin approval
      return change.status === 'PENDING_ADMIN_APPROVAL' || 
             (change.proposedBy !== 'ADMIN' && ['PENDING_CLIENT_APPROVAL', 'PENDING_TALENT_APPROVAL'].includes(change.status));
    } else if (userType === 'client') {
      // Client sees changes that need their approval
      return change.status === 'PENDING_CLIENT_APPROVAL' && change.clientId === userId;
    } else if (userType === 'talent') {
      // Talent sees changes that need their approval
      return change.status === 'PENDING_TALENT_APPROVAL' && change.talentId === userId;
    }
    return false;
  });

  // Changes proposed by me (any status)
  const myProposedChanges = pendingChanges.filter(change => {
    return change.proposedByUserId === userId;
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: ConsultationChange['status']) => {
    const badges: Record<typeof status, { label: { pl: string; en: string }; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      PENDING_CLIENT_APPROVAL: {
        label: { pl: 'Oczekuje na klienta', en: 'Awaiting client' },
        variant: 'secondary'
      },
      PENDING_TALENT_APPROVAL: {
        label: { pl: 'Oczekuje na talent', en: 'Awaiting talent' },
        variant: 'secondary'
      },
      PENDING_ADMIN_APPROVAL: {
        label: { pl: 'Oczekuje na admin', en: 'Awaiting admin' },
        variant: 'secondary'
      },
      ACCEPTED: {
        label: { pl: 'Zaakceptowano', en: 'Accepted' },
        variant: 'default'
      },
      REJECTED: {
        label: { pl: 'Odrzucono', en: 'Rejected' },
        variant: 'destructive'
      }
    };

    const badgeData = badges[status];
    return (
      <Badge variant={badgeData.variant}>
        {badgeData.label[language]}
      </Badge>
    );
  };

  const getProposerLabel = (proposedBy: ConsultationChange['proposedBy']) => {
    const labels = {
      ADMIN: { pl: 'Admin', en: 'Admin' },
      CLIENT: { pl: 'Klient', en: 'Client' },
      TALENT: { pl: 'Talent', en: 'Talent' }
    };
    return labels[proposedBy][language];
  };

  const renderChangeCard = (change: ConsultationChange, isPending: boolean) => {
    const canApprove = isPending && (
      (userType === 'admin' && change.status === 'PENDING_ADMIN_APPROVAL') ||
      (userType === 'admin' && change.proposedBy !== 'ADMIN') || // Admin can approve any non-admin proposal
      (userType === 'client' && change.status === 'PENDING_CLIENT_APPROVAL') ||
      (userType === 'talent' && change.status === 'PENDING_TALENT_APPROVAL')
    );

    const isMyProposal = change.proposedByUserId === userId;

    return (
      <Card key={change.id} className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-gray-900">{change.brandName}</h4>
                {getStatusBadge(change.status)}
              </div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Zaproponowano przez:' : 'Proposed by:'}{' '}
                <span className="font-medium">{change.proposedByUserName}</span>
                {' '}({getProposerLabel(change.proposedBy)})
              </p>
            </div>
            
            {isMyProposal && (
              <Badge variant="outline">
                {language === 'pl' ? 'Moja propozycja' : 'My proposal'}
              </Badge>
            )}
          </div>

          {/* Change Details */}
          <div className="grid grid-cols-2 gap-4">
            {/* Current */}
            <div className="space-y-2">
              <p className="text-xs text-gray-500 uppercase">
                {language === 'pl' ? 'Aktualny termin' : 'Current date'}
              </p>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{formatDate(change.currentDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{change.currentTime}</span>
              </div>
            </div>

            {/* Proposed */}
            <div className="space-y-2">
              <p className="text-xs text-green-600 uppercase font-medium">
                {language === 'pl' ? 'Proponowany termin' : 'Proposed date'}
              </p>
              <div className="flex items-center gap-2 text-sm text-green-700">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">{formatDate(change.proposedDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-700">
                <Clock className="w-4 h-4" />
                <span className="font-medium">{change.proposedTime}</span>
              </div>
            </div>
          </div>

          {/* Reason */}
          {change.reason && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500 uppercase mb-1">
                {language === 'pl' ? 'Powód' : 'Reason'}
              </p>
              <p className="text-sm text-gray-700">{change.reason}</p>
            </div>
          )}

          {/* Participants */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{language === 'pl' ? 'Klient:' : 'Client:'} {change.clientName || 'Unknown'}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{language === 'pl' ? 'Talent:' : 'Talent:'} {change.talentName}</span>
            </div>
          </div>

          {/* Timestamp */}
          <p className="text-xs text-gray-500">
            {language === 'pl' ? 'Zaproponowano:' : 'Proposed:'}{' '}
            {new Date(change.proposedAt).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
          </p>

          {/* Actions */}
          {canApprove && (
            <div className="flex gap-2 pt-2 border-t">
              <Button
                onClick={() => {
                  onApproveChange(change.id, change.consultationId);
                  toast.success(
                    language === 'pl' 
                      ? '✅ Zmiana została zaakceptowana' 
                      : '✅ Change approved'
                  );
                }}
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Zatwierdź' : 'Approve'}
              </Button>
              <Button
                onClick={() => {
                  setSelectedChange(change);
                  setShowRejectModal(true);
                }}
                size="sm"
                variant="outline"
                className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
              >
                <XCircle className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Odrzuć' : 'Reject'}
              </Button>
            </div>
          )}

          {/* Response Info */}
          {change.respondedAt && (
            <div className={`p-3 rounded-lg ${change.status === 'ACCEPTED' ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className="text-sm">
                <span className="font-medium">
                  {change.status === 'ACCEPTED' 
                    ? (language === 'pl' ? 'Zaakceptowano przez:' : 'Accepted by:')
                    : (language === 'pl' ? 'Odrzucono przez:' : 'Rejected by:')
                  }
                </span>{' '}
                {change.respondedBy} •{' '}
                {new Date(change.respondedAt).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
              </p>
              {change.responseNote && (
                <p className="text-sm mt-1 text-gray-700">{change.responseNote}</p>
              )}
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Pending Changes Section */}
      {myPendingChanges.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-orange-500" />
            <h3 className="text-lg font-semibold text-gray-900">
              {language === 'pl' ? 'Wymagają akcji' : 'Require action'}
            </h3>
            <Badge variant="destructive">{myPendingChanges.length}</Badge>
          </div>
          
          <div className="space-y-4">
            {myPendingChanges.map(change => renderChangeCard(change, true))}
          </div>
        </div>
      )}

      {/* My Proposed Changes */}
      {myProposedChanges.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-900">
              {language === 'pl' ? 'Moje propozycje' : 'My proposals'}
            </h3>
            <Badge>{myProposedChanges.length}</Badge>
          </div>
          
          <div className="space-y-4">
            {myProposedChanges.map(change => renderChangeCard(change, false))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {myPendingChanges.length === 0 && myProposedChanges.length === 0 && (
        <Card className="p-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">
              {language === 'pl' ? 'Brak oczekujących zmian' : 'No pending changes'}
            </h3>
            <p className="text-gray-600">
              {language === 'pl' 
                ? 'Wszystkie propozycje zmian konsultacji zostały rozpatrzone.'
                : 'All consultation change proposals have been reviewed.'}
            </p>
          </div>
        </Card>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold">
                  {language === 'pl' ? 'Odrzuć propozycję' : 'Reject proposal'}
                </h3>
              </div>

              <p className="text-sm text-gray-600">
                {language === 'pl'
                  ? 'Podaj powód odrzucenia propozycji zmiany terminu.'
                  : 'Provide a reason for rejecting this reschedule proposal.'}
              </p>

              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={language === 'pl' ? 'Powód odrzucenia...' : 'Rejection reason...'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                rows={3}
              />

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    if (!rejectReason.trim()) {
                      toast.error(
                        language === 'pl'
                          ? 'Podaj powód odrzucenia'
                          : 'Provide a rejection reason'
                      );
                      return;
                    }
                    onRejectChange(selectedChange.id, selectedChange.consultationId, rejectReason);
                    setShowRejectModal(false);
                    setRejectReason('');
                    setSelectedChange(null);
                    toast.info(
                      language === 'pl'
                        ? 'Propozycja została odrzucona'
                        : 'Proposal rejected'
                    );
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  {language === 'pl' ? 'Odrzuć' : 'Reject'}
                </Button>
                <Button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectReason('');
                    setSelectedChange(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
