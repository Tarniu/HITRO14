import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { ApplicationAuditLog } from '../../types/talentApplication';
import { getAuditLogs, loadAllApplications } from '../../services/talentApplicationService';
import { 
  FileText,
  Search,
  Filter,
  ChevronDown,
  CheckCircle,
  XCircle,
  Mail,
  RefreshCw,
  Calendar,
  User,
  Clock,
  AlertCircle,
  Download
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

type AuditAction = 'submitted' | 'approved' | 'rejected' | 'requested_info' | 'resubmitted' | 'status_changed' | 'all';

export function AuditLogPanel() {
  const { language } = useI18n();
  const [logs, setLogs] = useState<ApplicationAuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction>('all');
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const [selectedLog, setSelectedLog] = useState<ApplicationAuditLog | null>(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    const allLogs = getAuditLogs();
    // Sort by timestamp descending (newest first)
    const sorted = allLogs.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setLogs(sorted);
  };

  // Filter logs
  const filteredLogs = useMemo(() => {
    let result = logs;

    // Search by user name or application ID
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(log => 
        log.performedByName.toLowerCase().includes(query) ||
        log.applicationId.toLowerCase().includes(query) ||
        log.userId.toLowerCase().includes(query)
      );
    }

    // Action filter
    if (actionFilter !== 'all') {
      result = result.filter(log => log.action === actionFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const cutoff = new Date();
      
      if (dateFilter === 'today') {
        cutoff.setHours(0, 0, 0, 0);
      } else if (dateFilter === 'week') {
        cutoff.setDate(now.getDate() - 7);
      } else if (dateFilter === 'month') {
        cutoff.setMonth(now.getMonth() - 1);
      }

      result = result.filter(log => new Date(log.timestamp) >= cutoff);
    }

    return result;
  }, [logs, searchQuery, actionFilter, dateFilter]);

  // Stats
  const stats = useMemo(() => {
    const total = logs.length;
    const approved = logs.filter(l => l.action === 'approved').length;
    const rejected = logs.filter(l => l.action === 'rejected').length;
    const requestedInfo = logs.filter(l => l.action === 'requested_info').length;
    const today = logs.filter(l => {
      const logDate = new Date(l.timestamp);
      const today = new Date();
      return logDate.toDateString() === today.toDateString();
    }).length;

    return { total, approved, rejected, requestedInfo, today };
  }, [logs]);

  const getActionBadge = (action: ApplicationAuditLog['action']) => {
    const badges = {
      submitted: { label: language === 'pl' ? 'Wysłano' : 'Submitted', color: 'bg-blue-100 text-blue-700', icon: Mail },
      approved: { label: language === 'pl' ? 'Zatwierdzono' : 'Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle },
      rejected: { label: language === 'pl' ? 'Odrzucono' : 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
      requested_info: { label: language === 'pl' ? 'Poproszono o info' : 'Requested Info', color: 'bg-orange-100 text-orange-700', icon: Mail },
      resubmitted: { label: language === 'pl' ? 'Ponownie wysłano' : 'Resubmitted', color: 'bg-purple-100 text-purple-700', icon: RefreshCw },
      status_changed: { label: language === 'pl' ? 'Zmieniono status' : 'Status Changed', color: 'bg-gray-100 text-gray-700', icon: RefreshCw },
    };
    return badges[action];
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return language === 'pl' ? 'Właśnie teraz' : 'Just now';
    if (diffMins < 60) return `${diffMins} ${language === 'pl' ? 'min temu' : 'min ago'}`;
    if (diffHours < 24) return `${diffHours}h ${language === 'pl' ? 'temu' : 'ago'}`;
    if (diffDays < 7) return `${diffDays}d ${language === 'pl' ? 'temu' : 'ago'}`;
    
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const exportLogs = () => {
    const csv = [
      ['Timestamp', 'Action', 'Performed By', 'Application ID', 'User ID', 'Details'].join(','),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.action,
        log.performedByName,
        log.applicationId,
        log.userId,
        JSON.stringify(log.details).replace(/,/g, ';')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString()}.csv`;
    a.click();
  };

  // Group logs by date
  const groupedLogs = useMemo(() => {
    const groups: Record<string, ApplicationAuditLog[]> = {};
    
    filteredLogs.forEach(log => {
      const date = new Date(log.timestamp).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(log);
    });

    return Object.entries(groups).sort((a, b) => 
      new Date(b[0]).getTime() - new Date(a[0]).getTime()
    );
  }, [filteredLogs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <FileText className="w-8 h-8 text-indigo-600" />
            {language === 'pl' ? 'Logi Audytowe' : 'Audit Logs'}
          </h1>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Pełna historia wszystkich działań na aplikacjach talentów'
              : 'Complete history of all talent application actions'}
          </p>
        </div>
        <Button onClick={exportLogs} variant="outline" className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          {language === 'pl' ? 'Eksportuj CSV' : 'Export CSV'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-medium text-gray-500">
              {language === 'pl' ? 'Wszystkie' : 'Total'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-medium text-blue-700">
              {language === 'pl' ? 'Dziś' : 'Today'}
            </span>
          </div>
          <div className="text-2xl font-bold text-blue-900">{stats.today}</div>
        </div>

        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs font-medium text-green-700">
              {language === 'pl' ? 'Zatwierdzono' : 'Approved'}
            </span>
          </div>
          <div className="text-2xl font-bold text-green-900">{stats.approved}</div>
        </div>

        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-xs font-medium text-red-700">
              {language === 'pl' ? 'Odrzucono' : 'Rejected'}
            </span>
          </div>
          <div className="text-2xl font-bold text-red-900">{stats.rejected}</div>
        </div>

        <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Mail className="w-4 h-4 text-orange-600" />
            <span className="text-xs font-medium text-orange-700">
              {language === 'pl' ? 'Prośby' : 'Requests'}
            </span>
          </div>
          <div className="text-2xl font-bold text-orange-900">{stats.requestedInfo}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="grid md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'pl' ? 'Szukaj...' : 'Search...'}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Action Filter */}
          <div className="relative">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value as AuditAction)}
              className="appearance-none w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            >
              <option value="all">{language === 'pl' ? 'Wszystkie akcje' : 'All actions'}</option>
              <option value="submitted">{language === 'pl' ? 'Wysłano' : 'Submitted'}</option>
              <option value="approved">{language === 'pl' ? 'Zatwierdzono' : 'Approved'}</option>
              <option value="rejected">{language === 'pl' ? 'Odrzucono' : 'Rejected'}</option>
              <option value="requested_info">{language === 'pl' ? 'Poproszono o info' : 'Requested Info'}</option>
              <option value="status_changed">{language === 'pl' ? 'Zmieniono status' : 'Status Changed'}</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="appearance-none w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            >
              <option value="all">{language === 'pl' ? 'Cały czas' : 'All time'}</option>
              <option value="today">{language === 'pl' ? 'Dziś' : 'Today'}</option>
              <option value="week">{language === 'pl' ? 'Ostatnie 7 dni' : 'Last 7 days'}</option>
              <option value="month">{language === 'pl' ? 'Ostatnie 30 dni' : 'Last 30 days'}</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            {language === 'pl' ? 'Timeline' : 'Timeline'}
            <Badge className="ml-2 bg-indigo-100 text-indigo-700">
              {filteredLogs.length} {language === 'pl' ? 'zdarzeń' : 'events'}
            </Badge>
          </h2>

          {filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {language === 'pl' ? 'Brak logów pasujących do filtrów' : 'No logs match your filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedLogs.map(([date, dateLogs]) => (
                <div key={date}>
                  {/* Date header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-sm font-semibold text-gray-900">
                      {new Date(date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>

                  {/* Logs for this date */}
                  <div className="space-y-4 pl-4 border-l-2 border-gray-200">
                    {dateLogs.map((log) => {
                      const actionBadge = getActionBadge(log.action);
                      const IconComponent = actionBadge.icon;

                      return (
                        <div 
                          key={log.id}
                          onClick={() => setSelectedLog(log)}
                          className="relative pl-8 pb-4 cursor-pointer hover:bg-gray-50 -ml-4 p-4 rounded-lg transition-colors"
                        >
                          {/* Timeline dot */}
                          <div className="absolute left-0 top-6 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-2 border-indigo-600" />

                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              {/* Action badge */}
                              <Badge className={`${actionBadge.color} mb-2`}>
                                <IconComponent className="w-3 h-3 mr-1" />
                                {actionBadge.label}
                              </Badge>

                              {/* Details */}
                              <div className="text-sm text-gray-900 mb-1">
                                <span className="font-medium">{log.performedByName}</span>
                                {log.action === 'approved' && (
                                  <span> {language === 'pl' ? 'zatwierdził aplikację' : 'approved application'}</span>
                                )}
                                {log.action === 'rejected' && (
                                  <span> {language === 'pl' ? 'odrzucił aplikację' : 'rejected application'}</span>
                                )}
                                {log.action === 'requested_info' && (
                                  <span> {language === 'pl' ? 'poprosił o dodatkowe informacje' : 'requested more information'}</span>
                                )}
                                {log.action === 'status_changed' && (
                                  <span> {language === 'pl' ? 'zmienił status' : 'changed status'}</span>
                                )}
                              </div>

                              {/* Metadata */}
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  App: {log.applicationId.slice(0, 8)}...
                                </span>
                                {log.details.approvalLevel && (
                                  <span className="flex items-center gap-1">
                                    Level {log.details.approvalLevel}
                                  </span>
                                )}
                                {log.details.rejectionReason && (
                                  <span className="flex items-center gap-1 text-red-600">
                                    {log.details.rejectionReason}
                                  </span>
                                )}
                              </div>

                              {/* Notes preview */}
                              {log.details.notes && (
                                <div className="mt-2 text-xs text-gray-600 bg-gray-50 rounded p-2">
                                  {log.details.notes.slice(0, 100)}
                                  {log.details.notes.length > 100 && '...'}
                                </div>
                              )}
                            </div>

                            {/* Timestamp */}
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTimestamp(log.timestamp)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {language === 'pl' ? 'Szczegóły logu' : 'Log Details'}
              </h2>
              <Button onClick={() => setSelectedLog(null)} variant="ghost" size="sm">
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              {/* Action */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {language === 'pl' ? 'Akcja' : 'Action'}
                </label>
                <Badge className={getActionBadge(selectedLog.action).color}>
                  {getActionBadge(selectedLog.action).label}
                </Badge>
              </div>

              {/* Timestamp */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {language === 'pl' ? 'Data i czas' : 'Timestamp'}
                </label>
                <div className="text-sm text-gray-900">
                  {new Date(selectedLog.timestamp).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
                </div>
              </div>

              {/* Performed by */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {language === 'pl' ? 'Wykonane przez' : 'Performed by'}
                </label>
                <div className="text-sm text-gray-900">{selectedLog.performedByName}</div>
              </div>

              {/* Application ID */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {language === 'pl' ? 'ID aplikacji' : 'Application ID'}
                </label>
                <div className="text-sm text-gray-900 font-mono">{selectedLog.applicationId}</div>
              </div>

              {/* Details */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  {language === 'pl' ? 'Szczegóły' : 'Details'}
                </label>
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="text-xs text-gray-900 whitespace-pre-wrap">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
