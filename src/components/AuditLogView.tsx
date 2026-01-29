import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  FileText, 
  Search, 
  Filter,
  Download,
  Eye,
  User,
  Shield,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Calendar,
  Clock
} from 'lucide-react';

// Local type definition for audit logs (simplified)
type AuditLogEntry = {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: 'client' | 'talent' | 'admin';
  action: string;
  resourceType: string;
  resourceId: string;
  severity: 'info' | 'warning' | 'critical';
  ipAddress: string;
  userAgent: string;
  metadata?: Record<string, any>;
};

type AuditLogViewProps = {
  logs?: AuditLogEntry[];
  title?: string;
  canExport?: boolean;
};

// Mock audit logs - w rzeczywistości z API/database
const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'log_1',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    userId: 'client1',
    userEmail: 'tarnowski.kamil95@gmail.com',
    userName: 'Kamil Tarnowski',
    userRole: 'client',
    action: 'ORDER_CREATED',
    resourceType: 'order',
    resourceId: 'o1',
    severity: 'info',
    ipAddress: '83.238.xxx.xxx',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    metadata: {
      orderId: 'o1',
      packageId: 'saas-explainer-90s',
      totalPrice: 8500
    }
  },
  {
    id: 'log_2',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    userId: 'talent1',
    userEmail: 'tarniu95@gmail.com',
    userName: 'Alex Kowalski',
    userRole: 'talent',
    action: 'TASK_COMPLETED',
    resourceType: 'task',
    resourceId: 'task_o2_3',
    severity: 'info',
    ipAddress: '195.149.xxx.xxx',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
    metadata: {
      taskId: 'task_o2_3',
      orderId: 'o2',
      taskName: 'Montaż'
    }
  },
  {
    id: 'log_3',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    userId: 'admin1',
    userEmail: 'hitro.polska@gmail.com',
    userName: 'Anna Nowak',
    userRole: 'admin',
    action: 'USER_ACCESSED',
    resourceType: 'user',
    resourceId: 'client1',
    severity: 'warning',
    ipAddress: '83.238.xxx.xxx',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    metadata: {
      accessedUserId: 'client1',
      reason: 'Support request review'
    }
  },
  {
    id: 'log_4',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    userId: 'talent1',
    userEmail: 'tarniu95@gmail.com',
    userName: 'Alex Kowalski',
    userRole: 'talent',
    action: 'LOGIN_FAILED',
    resourceType: 'auth',
    resourceId: 'talent1',
    severity: 'warning',
    ipAddress: '195.149.xxx.xxx',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
    metadata: {
      reason: 'Invalid password',
      attemptCount: 1
    }
  },
  {
    id: 'log_5',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    userId: 'admin1',
    userEmail: 'hitro.polska@gmail.com',
    userName: 'Anna Nowak',
    userRole: 'admin',
    action: 'DATA_EXPORTED',
    resourceType: 'order',
    resourceId: 'export_123',
    severity: 'warning',
    ipAddress: '83.238.xxx.xxx',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    metadata: {
      exportType: 'orders',
      recordCount: 150,
      dateRange: '2025-11-01 to 2025-12-01'
    }
  },
  {
    id: 'log_6',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    userId: 'client1',
    userEmail: 'tarnowski.kamil95@gmail.com',
    userName: 'Kamil Tarnowski',
    userRole: 'client',
    action: 'LOGIN_SUCCESS',
    resourceType: 'auth',
    resourceId: 'client1',
    severity: 'info',
    ipAddress: '83.238.xxx.xxx',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    metadata: {
      loginMethod: '2FA',
      deviceType: 'desktop'
    }
  },
  {
    id: 'log_7',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    userId: 'admin1',
    userEmail: 'hitro.polska@gmail.com',
    userName: 'Anna Nowak',
    userRole: 'admin',
    action: 'PERMISSION_CHANGED',
    resourceType: 'user',
    resourceId: 'talent1',
    severity: 'critical',
    ipAddress: '83.238.xxx.xxx',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    metadata: {
      userId: 'talent1',
      previousRole: 'talent',
      newRole: 'talent',
      permissionsAdded: ['can_view_analytics']
    }
  }
];

export function AuditLogView({ 
  logs = mockAuditLogs, 
  title = 'Audit Logs',
  canExport = true 
}: AuditLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  // Extract unique actions for filter
  const uniqueActions = useMemo(() => {
    const actions = new Set(logs.map(log => log.action));
    return Array.from(actions).sort();
  }, [logs]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        searchQuery === '' ||
        log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.resourceType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSeverity = 
        selectedSeverity === 'all' || log.severity === selectedSeverity;

      const matchesAction = 
        selectedAction === 'all' || log.action === selectedAction;

      return matchesSearch && matchesSeverity && matchesAction;
    });
  }, [logs, searchQuery, selectedSeverity, selectedAction]);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-600" />;
      default:
        return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      critical: { className: 'bg-red-100 text-red-800 border-red-200', label: 'Critical' },
      warning: { className: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Warning' },
      info: { className: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Info' }
    };
    const config = variants[severity] || variants.info;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getActionLabel = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleExport = () => {
    const csvContent = [
      ['Timestamp', 'User', 'Email', 'Role', 'Action', 'Resource Type', 'Resource ID', 'Severity', 'IP Address'].join(','),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.userName,
        log.userEmail,
        log.userRole,
        log.action,
        log.resourceType,
        log.resourceId,
        log.severity,
        log.ipAddress
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600">
              {filteredLogs.length} of {logs.length} events
            </p>
          </div>
        </div>
        {canExport && (
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Severity Filter */}
          <div>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>

          {/* Action Filter */}
          <div>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Actions</option>
              {uniqueActions.map(action => (
                <option key={action} value={action}>
                  {getActionLabel(action)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Logs List */}
      <div className="space-y-2">
        {filteredLogs.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No audit logs found</p>
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your filters
            </p>
          </Card>
        ) : (
          filteredLogs.map((log) => (
            <Card key={log.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="pt-1">
                  {getSeverityIcon(log.severity)}
                </div>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-gray-900">
                          {getActionLabel(log.action)}
                        </span>
                        {getSeverityBadge(log.severity)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <User className="w-3 h-3" />
                        <span>{log.userName}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">{log.userEmail}</span>
                        <span className="text-gray-400">•</span>
                        <Badge variant="secondary" className="text-xs">
                          {log.userRole}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-right text-sm text-gray-500 flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      {formatTimestamp(log.timestamp)}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      IP: {log.ipAddress}
                    </span>
                    <span>
                      Resource: {log.resourceType}/{log.resourceId}
                    </span>
                  </div>

                  {/* Metadata (expandable) */}
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-3">
                      <button
                        onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <Eye className="w-3 h-3" />
                        {expandedLog === log.id ? 'Hide' : 'Show'} Details
                      </button>
                      
                      {expandedLog === log.id && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-600 mb-2">Metadata:</p>
                          <pre className="text-xs text-gray-800 overflow-x-auto">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                          <p className="text-xs text-gray-600 mt-2">User Agent:</p>
                          <p className="text-xs text-gray-800 break-all">{log.userAgent}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}