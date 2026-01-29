import { Activity, DollarSign, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

type AuditLogEntry = {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details: string;
  category: 'change_order' | 'licensing' | 'payment' | 'refund' | 'gate' | 'system';
};

type BillingAuditTimelineProps = {
  orderId: string;
};

export function BillingAuditTimeline({ orderId }: BillingAuditTimelineProps) {
  // Mock audit log data
  const auditLogs: AuditLogEntry[] = [
    {
      id: '1',
      timestamp: '2025-01-13T14:30:00Z',
      action: 'Change Order Created',
      user: 'PM John',
      details: 'Created CO-003: Premium color grading upgrade • 2000 PLN',
      category: 'change_order'
    },
    {
      id: '2',
      timestamp: '2025-01-12T16:00:00Z',
      action: 'Change Order Accepted',
      user: 'Client Alice',
      details: 'Accepted CO-002: Rush delivery fee • 1500 PLN',
      category: 'change_order'
    },
    {
      id: '3',
      timestamp: '2025-01-10T10:00:00Z',
      action: 'Change Order Sent',
      user: 'PM John',
      details: 'Sent CO-001 to client with 48h deadline • Auto-accept enabled',
      category: 'change_order'
    },
    {
      id: '4',
      timestamp: '2025-01-08T09:00:00Z',
      action: 'Payment Received',
      user: 'System',
      details: 'Base scope payment received • 12000 PLN • Gate cleared',
      category: 'payment'
    },
    {
      id: '5',
      timestamp: '2025-01-07T15:00:00Z',
      action: 'Gate Override',
      user: 'Admin Sarah',
      details: 'Overridden "Outcome Plan Approved" gate • Reason: Client urgency, will complete within 3 days',
      category: 'gate'
    }
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'change_order': return DollarSign;
      case 'licensing': return FileText;
      case 'payment': return CheckCircle;
      case 'refund': return XCircle;
      case 'gate': return Activity;
      case 'system': return Clock;
      default: return Activity;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'change_order': return 'bg-blue-100 text-blue-800';
      case 'licensing': return 'bg-purple-100 text-purple-800';
      case 'payment': return 'bg-green-100 text-green-800';
      case 'refund': return 'bg-red-100 text-red-800';
      case 'gate': return 'bg-amber-100 text-amber-800';
      case 'system': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-5 h-5 text-gray-700" />
        <h2 className="text-lg text-gray-900">Billing Audit Timeline</h2>
        <Badge variant="outline" className="text-xs">
          {auditLogs.length} Events
        </Badge>
      </div>

      <div className="space-y-4">
        {auditLogs.map((log, index) => {
          const Icon = getCategoryIcon(log.category);
          const isLast = index === auditLogs.length - 1;

          return (
            <div key={log.id} className="relative">
              {/* Timeline line */}
              {!isLast && (
                <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-gray-200" />
              )}

              <div className="flex gap-4">
                {/* Icon */}
                <div className={`w-8 h-8 rounded-full ${getCategoryColor(log.category)} flex items-center justify-center flex-shrink-0 relative z-10`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Content */}
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-gray-900">{log.action}</h4>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">{log.details}</p>
                  <p className="text-xs text-gray-500">by {log.user}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          📋 All billing actions are automatically logged for compliance and transparency.
          Export full audit report anytime.
        </p>
      </div>
    </Card>
  );
}
