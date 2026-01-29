/**
 * AUDIT TRAIL VIEWER
 * 
 * Timeline view of all actions performed on an expense
 */

import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  User,
  FileText,
  DollarSign,
  Shield,
  Activity,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../contexts/I18nContext';
import { AuditTrail, AuditEntry, AuditEventType } from '../../types/audit';
import { getAuditTrail } from '../../services/auditService';

interface AuditTrailViewerProps {
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT';
  entityId: string;
}

export function AuditTrailViewer({ entityType, entityId }: AuditTrailViewerProps) {
  const { locale } = useI18n();
  const [trail, setTrail] = useState<AuditTrail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAuditTrail();
  }, [entityType, entityId]);

  async function loadAuditTrail() {
    setLoading(true);
    try {
      const data = await getAuditTrail(entityType, entityId);
      setTrail(data);
    } catch (error) {
      console.error('Failed to load audit trail:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      </Card>
    );
  }

  if (!trail || trail.entries.length === 0) {
    return (
      <Card className="p-6">
        <p className="text-center text-gray-500">
          {locale === 'pl' ? 'Brak historii zmian' : 'No audit history'}
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {locale === 'pl' ? 'Historia zmian' : 'Audit Trail'}
          </h3>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>
            {locale === 'pl' ? 'Utworzone przez:' : 'Created by:'}{' '}
            <span className="font-medium text-gray-900">{trail.createdBy}</span>
          </span>
          <span>•</span>
          <span>
            {locale === 'pl' ? 'Ostatnia zmiana:' : 'Last modified:'}{' '}
            <span className="font-medium text-gray-900">{trail.lastModifiedBy}</span>
          </span>
          <span>•</span>
          <span>
            {trail.totalEntries} {locale === 'pl' ? 'zdarzeń' : 'events'}
          </span>
        </div>
      </div>

      {/* Timeline */}
      <ScrollArea className="h-[600px]">
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

          {/* Entries */}
          <div className="space-y-6">
            {trail.entries.map((entry, idx) => (
              <AuditEntryItem
                key={entry.id}
                entry={entry}
                isFirst={idx === 0}
                isLast={idx === trail.entries.length - 1}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
}

// ============================================================================
// AUDIT ENTRY ITEM
// ============================================================================

interface AuditEntryItemProps {
  entry: AuditEntry;
  isFirst: boolean;
  isLast: boolean;
  locale: string;
}

function AuditEntryItem({ entry, isFirst, isLast, locale }: AuditEntryItemProps) {
  const { icon: Icon, color, bgColor } = getEventStyle(entry.eventType);

  return (
    <div className="relative pl-16">
      {/* Icon */}
      <div className={`absolute left-0 w-12 h-12 rounded-full ${bgColor} flex items-center justify-center z-10`}>
        <Icon className={`h-6 w-6 ${color}`} />
      </div>

      {/* Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">
              {locale === 'pl' ? entry.action : entry.actionEn}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {entry.eventType}
              </Badge>
              {entry.actorType === 'SYSTEM' && (
                <Badge className="bg-purple-100 text-purple-800 text-xs">
                  {locale === 'pl' ? 'Automatyczne' : 'Automatic'}
                </Badge>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">
              {formatDateTime(entry.timestamp, locale)}
            </p>
          </div>
        </div>

        {/* Actor */}
        <div className="flex items-center gap-2 text-sm text-gray-700 mb-3">
          <User className="h-4 w-4" />
          <span>{entry.actorName}</span>
          {entry.actorRole && (
            <>
              <span className="text-gray-400">•</span>
              <span className="text-gray-500">{entry.actorRole}</span>
            </>
          )}
        </div>

        {/* Changes */}
        {entry.changes && entry.changes.length > 0 && (
          <div className="bg-gray-50 rounded p-3 mb-3">
            <p className="text-xs font-semibold text-gray-700 mb-2">
              {locale === 'pl' ? 'Zmiany:' : 'Changes:'}
            </p>
            <div className="space-y-1">
              {entry.changes.map((change, idx) => (
                <div key={idx} className="text-xs">
                  <span className="font-medium text-gray-900">{change.field}:</span>{' '}
                  <span className="text-red-600 line-through">{formatValue(change.oldValue)}</span>
                  {' → '}
                  <span className="text-green-600 font-medium">{formatValue(change.newValue)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reason */}
        {entry.reason && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mb-3">
            <p className="text-xs font-semibold text-blue-900 mb-1">
              {locale === 'pl' ? 'Powód:' : 'Reason:'}
            </p>
            <p className="text-sm text-blue-800">{entry.reason}</p>
          </div>
        )}

        {/* Policy Violations */}
        {entry.policyViolations && entry.policyViolations.length > 0 && (
          <div className="bg-red-50 border-l-4 border-red-400 p-3 mb-3">
            <p className="text-xs font-semibold text-red-900 mb-1">
              {locale === 'pl' ? 'Naruszenia:' : 'Violations:'}
            </p>
            <ul className="space-y-1">
              {entry.policyViolations.map((violation, idx) => (
                <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{violation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Compliance Notes */}
        {entry.complianceNotes && entry.complianceNotes.length > 0 && (
          <div className="bg-green-50 border-l-4 border-green-400 p-3">
            <p className="text-xs font-semibold text-green-900 mb-1">
              {locale === 'pl' ? 'Zgodność:' : 'Compliance:'}
            </p>
            <ul className="space-y-1">
              {entry.complianceNotes.map((note, idx) => (
                <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Metadata */}
        {entry.metadata && Object.keys(entry.metadata).length > 0 && (
          <details className="mt-3">
            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
              {locale === 'pl' ? 'Szczegóły techniczne' : 'Technical Details'}
            </summary>
            <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(entry.metadata, null, 2)}
            </pre>
          </details>
        )}

        {/* IP Address */}
        {entry.ipAddress && (
          <p className="text-xs text-gray-400 mt-2">
            IP: {entry.ipAddress}
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getEventStyle(eventType: AuditEventType) {
  const styles: Record<string, { icon: any; color: string; bgColor: string }> = {
    EXPENSE_CREATED: { icon: FileText, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    EXPENSE_SUBMITTED: { icon: FileText, color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
    EXPENSE_APPROVED: { icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-100' },
    EXPENSE_REJECTED: { icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-100' },
    EXPENSE_PAID: { icon: DollarSign, color: 'text-green-600', bgColor: 'bg-green-100' },
    RECEIPT_UPLOADED: { icon: FileText, color: 'text-purple-600', bgColor: 'bg-purple-100' },
    POLICY_VIOLATION_DETECTED: { icon: AlertTriangle, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    COMPLIANCE_CHECK_PASSED: { icon: Shield, color: 'text-green-600', bgColor: 'bg-green-100' },
    PAYMENT_SCHEDULED: { icon: Clock, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    PAYMENT_PROCESSED: { icon: DollarSign, color: 'text-green-600', bgColor: 'bg-green-100' },
  };

  return styles[eventType] || { icon: Activity, color: 'text-gray-600', bgColor: 'bg-gray-100' };
}

function formatDateTime(timestamp: string, locale: string): string {
  const date = new Date(timestamp);
  return date.toLocaleString(locale === 'pl' ? 'pl-PL' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatValue(value: any): string {
  if (value === null || value === undefined) {
    return '—';
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}
