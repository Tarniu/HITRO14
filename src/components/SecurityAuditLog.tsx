/**
 * 🔒 SECURITY AUDIT LOG COMPONENT
 * 
 * Displays security-related events and access logs for administrators.
 * Part of HITRO's security monitoring system.
 * 
 * GDPR Compliance: Article 32 (Security of Processing)
 * Shows: login attempts, data exports, access denials, permission changes
 */

import { useState } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Download,
  Eye,
  Lock,
  Unlock,
  User,
  Search,
  Filter,
  Calendar
} from 'lucide-react';

type AuditEvent = {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: 'client' | 'talent' | 'admin';
  action: 'LOGIN' | 'LOGOUT' | 'VIEW_ORDER' | 'EXPORT_DATA' | 'DELETE_ACCOUNT' | 'ACCESS_DENIED' | 'PERMISSION_CHANGE';
  resource: string;
  resourceId: string;
  allowed: boolean;
  ipAddress: string;
  userAgent: string;
  reason?: string;
};

// Mock audit events - in production this comes from database
const mockAuditEvents: AuditEvent[] = [
  {
    id: 'evt_1',
    timestamp: '2025-12-11T14:30:00Z',
    userId: 'user_admin_1',
    userName: 'Admin User',
    userRole: 'admin',
    action: 'VIEW_ORDER',
    resource: 'ORDER',
    resourceId: 'order_1',
    allowed: true,
    ipAddress: '192.168.1.100',
    userAgent: 'Chrome 120 / macOS',
  },
  {
    id: 'evt_2',
    timestamp: '2025-12-11T14:25:00Z',
    userId: 'user_talent_5',
    userName: 'John Doe',
    userRole: 'talent',
    action: 'ACCESS_DENIED',
    resource: 'ORDER',
    resourceId: 'order_2',
    allowed: false,
    ipAddress: '192.168.1.101',
    userAgent: 'Safari 17 / iOS',
    reason: 'User not assigned to this order',
  },
  {
    id: 'evt_3',
    timestamp: '2025-12-11T14:20:00Z',
    userId: 'user_client_3',
    userName: 'Jane Smith',
    userRole: 'client',
    action: 'EXPORT_DATA',
    resource: 'USER_DATA',
    resourceId: 'user_client_3',
    allowed: true,
    ipAddress: '192.168.1.102',
    userAgent: 'Firefox 121 / Windows',
  },
  {
    id: 'evt_4',
    timestamp: '2025-12-11T13:15:00Z',
    userId: 'user_client_7',
    userName: 'Deleted User #abc12345',
    userRole: 'client',
    action: 'DELETE_ACCOUNT',
    resource: 'USER',
    resourceId: 'user_client_7',
    allowed: true,
    ipAddress: '192.168.1.103',
    userAgent: 'Chrome 120 / Windows',
  },
  {
    id: 'evt_5',
    timestamp: '2025-12-11T12:00:00Z',
    userId: 'user_talent_2',
    userName: 'Bob Johnson',
    userRole: 'talent',
    action: 'LOGIN',
    resource: 'AUTH',
    resourceId: 'session_123',
    allowed: true,
    ipAddress: '192.168.1.104',
    userAgent: 'Chrome 120 / Android',
  },
];

export function SecurityAuditLog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterAllowed, setFilterAllowed] = useState<string>('all');

  // Filter events
  const filteredEvents = mockAuditEvents.filter(event => {
    const matchesSearch = searchQuery === '' || 
      event.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.resourceId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesAction = filterAction === 'all' || event.action === filterAction;
    const matchesAllowed = filterAllowed === 'all' || 
      (filterAllowed === 'allowed' && event.allowed) ||
      (filterAllowed === 'denied' && !event.allowed);

    return matchesSearch && matchesAction && matchesAllowed;
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'LOGIN': return <Unlock className="w-4 h-4" />;
      case 'LOGOUT': return <Lock className="w-4 h-4" />;
      case 'VIEW_ORDER': return <Eye className="w-4 h-4" />;
      case 'EXPORT_DATA': return <Download className="w-4 h-4" />;
      case 'DELETE_ACCOUNT': return <XCircle className="w-4 h-4" />;
      case 'ACCESS_DENIED': return <AlertTriangle className="w-4 h-4" />;
      case 'PERMISSION_CHANGE': return <Shield className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getActionColor = (action: string, allowed: boolean) => {
    if (!allowed) return 'text-red-600 bg-red-50 border-red-200';
    
    switch (action) {
      case 'DELETE_ACCOUNT': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'EXPORT_DATA': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'ACCESS_DENIED': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            Security Audit Log
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Monitor access attempts, data exports, and security events
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Last 24 hours
        </Badge>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by user, action, resource..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Action filter */}
          <div>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Actions</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
              <option value="VIEW_ORDER">View Order</option>
              <option value="EXPORT_DATA">Export Data</option>
              <option value="DELETE_ACCOUNT">Delete Account</option>
              <option value="ACCESS_DENIED">Access Denied</option>
            </select>
          </div>

          {/* Allowed/Denied filter */}
          <div>
            <select
              value={filterAllowed}
              onChange={(e) => setFilterAllowed(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="allowed">✅ Allowed</option>
              <option value="denied">❌ Denied</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Event List */}
      <div className="space-y-2">
        {filteredEvents.length === 0 ? (
          <Card className="p-8 text-center">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No events found matching your filters</p>
          </Card>
        ) : (
          filteredEvents.map(event => (
            <Card key={event.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-4">
                {/* Status indicator */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border ${getActionColor(event.action, event.allowed)}`}>
                  {event.allowed ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>

                {/* Event details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-900">{event.userName}</span>
                    <Badge variant="secondary" className="text-xs">
                      {event.userRole}
                    </Badge>
                    <Badge className={`text-xs flex items-center gap-1 ${getActionColor(event.action, event.allowed)}`}>
                      {getActionIcon(event.action)}
                      {event.action.replace('_', ' ')}
                    </Badge>
                  </div>

                  <p className="text-sm text-gray-600">
                    {event.allowed ? '✅ Accessed' : '❌ Denied access to'} {event.resource} <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">{event.resourceId}</code>
                  </p>

                  {event.reason && (
                    <p className="text-xs text-red-600 mt-1 italic">
                      Reason: {event.reason}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>🕒 {formatTimestamp(event.timestamp)}</span>
                    <span>🌐 {event.ipAddress}</span>
                    <span>💻 {event.userAgent}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Summary Stats */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Summary (Last 24h)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl text-green-600">
              {mockAuditEvents.filter(e => e.allowed).length}
            </div>
            <div className="text-sm text-green-700 mt-1">Allowed</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-2xl text-red-600">
              {mockAuditEvents.filter(e => !e.allowed).length}
            </div>
            <div className="text-sm text-red-700 mt-1">Denied</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl text-purple-600">
              {mockAuditEvents.filter(e => e.action === 'EXPORT_DATA').length}
            </div>
            <div className="text-sm text-purple-700 mt-1">Data Exports</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl text-orange-600">
              {mockAuditEvents.filter(e => e.action === 'DELETE_ACCOUNT').length}
            </div>
            <div className="text-sm text-orange-700 mt-1">Deletions</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
