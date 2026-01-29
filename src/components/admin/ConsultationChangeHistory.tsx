import { useState } from 'react';
import { 
  History, 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  MessageSquare,
  AlertCircle,
  ArrowRight,
  Filter
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useI18n } from '../../contexts/I18nContext';

type ChangeHistoryEntry = {
  id: string;
  consultationId: string;
  brandName: string;
  changeType: 'RESCHEDULE' | 'CANCELLATION' | 'TALENT_CHANGE' | 'DETAILS_UPDATE';
  status: 'PROPOSED' | 'ACCEPTED' | 'REJECTED' | 'SUPERSEDED';
  proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT';
  proposedByName: string;
  oldDate?: string;
  oldTime?: string;
  newDate?: string;
  newTime?: string;
  reason?: string;
  proposedAt: string;
  respondedBy?: string;
  respondedByName?: string;
  respondedAt?: string;
  responseNote?: string;
};

type ConsultationChangeHistoryProps = {
  consultationId: string;
  brandName: string;
  changes: ChangeHistoryEntry[];
  onClose?: () => void;
};

export function ConsultationChangeHistory({
  consultationId,
  brandName,
  changes,
  onClose
}: ConsultationChangeHistoryProps) {
  const { language } = useI18n();
  const [filterType, setFilterType] = useState<'all' | 'reschedule' | 'cancellation' | 'talent' | 'details'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'proposed' | 'accepted' | 'rejected'>('all');

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChangeTypeIcon = (type: ChangeHistoryEntry['changeType']) => {
    switch (type) {
      case 'RESCHEDULE':
        return <RefreshCw className="w-4 h-4" />;
      case 'CANCELLATION':
        return <XCircle className="w-4 h-4" />;
      case 'TALENT_CHANGE':
        return <User className="w-4 h-4" />;
      case 'DETAILS_UPDATE':
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getChangeTypeLabel = (type: ChangeHistoryEntry['changeType']) => {
    const labels = {
      RESCHEDULE: { pl: 'Zmiana terminu', en: 'Reschedule' },
      CANCELLATION: { pl: 'Anulowanie', en: 'Cancellation' },
      TALENT_CHANGE: { pl: 'Zmiana talentu', en: 'Talent change' },
      DETAILS_UPDATE: { pl: 'Aktualizacja szczegółów', en: 'Details update' }
    };
    return labels[type][language];
  };

  const getStatusBadge = (status: ChangeHistoryEntry['status']) => {
    const badges: Record<typeof status, { label: { pl: string; en: string }; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      PROPOSED: {
        label: { pl: 'Zaproponowano', en: 'Proposed' },
        variant: 'secondary'
      },
      ACCEPTED: {
        label: { pl: 'Zaakceptowano', en: 'Accepted' },
        variant: 'default'
      },
      REJECTED: {
        label: { pl: 'Odrzucono', en: 'Rejected' },
        variant: 'destructive'
      },
      SUPERSEDED: {
        label: { pl: 'Zastąpiono', en: 'Superseded' },
        variant: 'outline'
      }
    };

    const badgeData = badges[status];
    return (
      <Badge variant={badgeData.variant}>
        {badgeData.label[language]}
      </Badge>
    );
  };

  const getProposerBadge = (proposedBy: ChangeHistoryEntry['proposedBy']) => {
    const badges = {
      ADMIN: { label: { pl: 'Admin', en: 'Admin' }, color: 'bg-purple-100 text-purple-700' },
      CLIENT: { label: { pl: 'Klient', en: 'Client' }, color: 'bg-blue-100 text-blue-700' },
      TALENT: { label: { pl: 'Talent', en: 'Talent' }, color: 'bg-green-100 text-green-700' }
    };
    const badge = badges[proposedBy];
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs ${badge.color}`}>
        {badge.label[language]}
      </span>
    );
  };

  // Filter changes
  const filteredChanges = changes.filter(change => {
    if (filterType !== 'all') {
      const typeMap = {
        reschedule: 'RESCHEDULE',
        cancellation: 'CANCELLATION',
        talent: 'TALENT_CHANGE',
        details: 'DETAILS_UPDATE'
      };
      if (change.changeType !== typeMap[filterType]) return false;
    }

    if (filterStatus !== 'all') {
      if (change.status.toLowerCase() !== filterStatus) return false;
    }

    return true;
  });

  // Sort by date (newest first)
  const sortedChanges = [...filteredChanges].sort((a, b) => {
    return new Date(b.proposedAt).getTime() - new Date(a.proposedAt).getTime();
  });

  return (
    <div className="bg-white rounded-lg">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <History className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {language === 'pl' ? 'Historia zmian konsultacji' : 'Consultation change history'}
            </h2>
            <p className="text-sm text-gray-600">{brandName}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">{language === 'pl' ? 'Wszystkie typy' : 'All types'}</option>
              <option value="reschedule">{language === 'pl' ? 'Zmiana terminu' : 'Reschedule'}</option>
              <option value="cancellation">{language === 'pl' ? 'Anulowanie' : 'Cancellation'}</option>
              <option value="talent">{language === 'pl' ? 'Zmiana talentu' : 'Talent change'}</option>
              <option value="details">{language === 'pl' ? 'Szczegóły' : 'Details'}</option>
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">{language === 'pl' ? 'Wszystkie statusy' : 'All statuses'}</option>
            <option value="proposed">{language === 'pl' ? 'Zaproponowano' : 'Proposed'}</option>
            <option value="accepted">{language === 'pl' ? 'Zaakceptowano' : 'Accepted'}</option>
            <option value="rejected">{language === 'pl' ? 'Odrzucono' : 'Rejected'}</option>
          </select>

          {/* Count */}
          <div className="flex-1" />
          <Badge variant="outline">
            {sortedChanges.length} {language === 'pl' ? 'zmian' : 'changes'}
          </Badge>
        </div>
      </div>

      {/* Timeline */}
      <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
        {sortedChanges.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <History className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">
              {language === 'pl' ? 'Brak zmian spełniających kryteria' : 'No changes matching criteria'}
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />

            {/* Timeline items */}
            <div className="space-y-6">
              {sortedChanges.map((change, index) => (
                <div key={change.id} className="relative pl-12">
                  {/* Timeline dot */}
                  <div className={`absolute left-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    change.status === 'ACCEPTED' ? 'bg-green-100' :
                    change.status === 'REJECTED' ? 'bg-red-100' :
                    change.status === 'SUPERSEDED' ? 'bg-gray-100' :
                    'bg-blue-100'
                  }`}>
                    {change.status === 'ACCEPTED' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : change.status === 'REJECTED' ? (
                      <XCircle className="w-5 h-5 text-red-600" />
                    ) : change.status === 'SUPERSEDED' ? (
                      <AlertCircle className="w-5 h-5 text-gray-600" />
                    ) : (
                      getChangeTypeIcon(change.changeType)
                    )}
                  </div>

                  {/* Content */}
                  <Card className={`p-4 ${index === 0 ? 'border-2 border-blue-200' : ''}`}>
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              {getChangeTypeLabel(change.changeType)}
                            </span>
                            {getStatusBadge(change.status)}
                          </div>
                          <p className="text-sm text-gray-600">
                            {language === 'pl' ? 'przez' : 'by'}{' '}
                            <span className="font-medium">{change.proposedByName}</span>{' '}
                            {getProposerBadge(change.proposedBy)}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500">
                          {formatDateTime(change.proposedAt)}
                        </p>
                      </div>

                      {/* Change details */}
                      {change.changeType === 'RESCHEDULE' && (
                        <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg">
                          <div className="flex-1 space-y-1">
                            <p className="text-xs text-gray-500 uppercase">
                              {language === 'pl' ? 'Z' : 'From'}
                            </p>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-3.5 h-3.5 text-gray-400" />
                              <span>{formatDate(change.oldDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="w-3.5 h-3.5 text-gray-400" />
                              <span>{change.oldTime}</span>
                            </div>
                          </div>
                          
                          <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          
                          <div className="flex-1 space-y-1">
                            <p className="text-xs text-green-600 uppercase font-medium">
                              {language === 'pl' ? 'Na' : 'To'}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-green-700">
                              <Calendar className="w-3.5 h-3.5" />
                              <span className="font-medium">{formatDate(change.newDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-green-700">
                              <Clock className="w-3.5 h-3.5" />
                              <span className="font-medium">{change.newTime}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Reason */}
                      {change.reason && (
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 uppercase mb-1">
                            {language === 'pl' ? 'Powód' : 'Reason'}
                          </p>
                          <p className="text-sm text-gray-700">{change.reason}</p>
                        </div>
                      )}

                      {/* Response */}
                      {change.respondedAt && (
                        <div className={`p-3 rounded-lg ${
                          change.status === 'ACCEPTED' ? 'bg-green-50' : 'bg-red-50'
                        }`}>
                          <p className="text-sm">
                            <span className="font-medium">
                              {change.status === 'ACCEPTED'
                                ? (language === 'pl' ? 'Zaakceptowano' : 'Accepted')
                                : (language === 'pl' ? 'Odrzucono' : 'Rejected')
                              }
                            </span>
                            {' '}
                            {language === 'pl' ? 'przez' : 'by'} {change.respondedByName} •{' '}
                            {formatDateTime(change.respondedAt)}
                          </p>
                          {change.responseNote && (
                            <p className="text-sm mt-1 text-gray-700">{change.responseNote}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      {onClose && (
        <div className="p-4 border-t border-gray-200">
          <Button onClick={onClose} variant="outline" className="w-full">
            {language === 'pl' ? 'Zamknij' : 'Close'}
          </Button>
        </div>
      )}
    </div>
  );
}
