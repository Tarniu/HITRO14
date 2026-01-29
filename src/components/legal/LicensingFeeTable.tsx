import { Clock, CheckCircle, XCircle, Send, DollarSign, AlertTriangle } from 'lucide-react';
import { LicensingFee } from '../../types/legal';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface LicensingFeeTableProps {
  fees: LicensingFee[];
  currency: 'PLN' | 'USD' | 'EUR';
  viewMode: 'client' | 'admin';
  onSendToClient?: () => void;
  onApprove?: (feeId: string) => void;
  onDecline?: (feeId: string) => void;
  onMarkPaid?: (feeId: string) => void;
}

export function LicensingFeeTable({
  fees,
  currency,
  viewMode,
  onSendToClient,
  onApprove,
  onDecline,
  onMarkPaid
}: LicensingFeeTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const getStatusBadge = (fee: LicensingFee) => {
    switch (fee.status) {
      case 'PAID':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>;
      case 'ACCEPTED':
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
      case 'AUTO_ACCEPTED':
        return <Badge className="bg-purple-100 text-purple-800"><Clock className="w-3 h-3 mr-1" />Auto-Accepted</Badge>;
      case 'AWAITING_CLIENT_DECISION':
        return <Badge className="bg-orange-100 text-orange-800"><Clock className="w-3 h-3 mr-1" />Awaiting Decision</Badge>;
      case 'DECLINED':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Declined</Badge>;
      case 'INVOICED':
        return <Badge className="bg-blue-100 text-blue-800">Invoiced</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Proposed</Badge>;
    }
  };

  const getRoleLabel = (role: LicensingFee['performerRole']) => {
    return role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);
  const paidAmount = fees.filter(f => f.status === 'PAID').reduce((sum, fee) => sum + fee.amount, 0);
  const pendingAmount = fees.filter(f => ['PROPOSED', 'AWAITING_CLIENT_DECISION', 'ACCEPTED', 'AUTO_ACCEPTED', 'INVOICED'].includes(f.status)).reduce((sum, fee) => sum + fee.amount, 0);

  const canSendToClient = viewMode === 'admin' && fees.some(f => f.status === 'PROPOSED');
  const hasAwaitingDecision = fees.some(f => f.status === 'AWAITING_CLIENT_DECISION');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Licensing Fees</h3>
          <p className="text-sm text-gray-600 mt-1">
            {viewMode === 'client' 
              ? 'Talent licensing and usage rights'
              : 'Talent compensation for image/voice usage rights'
            }
          </p>
        </div>
        {canSendToClient && onSendToClient && (
          <Button
            onClick={onSendToClient}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Send className="w-4 h-4 mr-2" />
            Send to Client
          </Button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-xs text-blue-700 mb-1">Total Licensing Cost</p>
          <p className="text-2xl font-medium text-blue-900">{formatCurrency(totalAmount)}</p>
        </Card>
        <Card className="p-4 bg-green-50 border-green-200">
          <p className="text-xs text-green-700 mb-1">Paid</p>
          <p className="text-2xl font-medium text-green-900">{formatCurrency(paidAmount)}</p>
        </Card>
        <Card className="p-4 bg-orange-50 border-orange-200">
          <p className="text-xs text-orange-700 mb-1">Pending Payment</p>
          <p className="text-2xl font-medium text-orange-900">{formatCurrency(pendingAmount)}</p>
        </Card>
      </div>

      {/* Auto-accept explanation (if awaiting decision) */}
      {hasAwaitingDecision && viewMode === 'client' && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Clock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">2-Day Decision Window</p>
              <p className="text-xs text-blue-800">
                Licensing fees will be automatically accepted if no response is received within 2 days. 
                This ensures production timelines stay on track.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fees table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Performer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Scope</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-700">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-700">Status</th>
                {viewMode === 'client' && hasAwaitingDecision && (
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700">Deadline</th>
                )}
                {viewMode === 'client' && (onApprove || onDecline) && (
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-700">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {fees.map((fee) => {
                const timeRemaining = fee.decisionDeadline 
                  ? Math.max(0, Math.ceil((new Date(fee.decisionDeadline).getTime() - Date.now()) / (1000 * 60 * 60)))
                  : null;

                return (
                  <tr key={fee.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {fee.performerName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {getRoleLabel(fee.performerRole)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs">
                      <div className="line-clamp-2">
                        {fee.scopeSummary}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                      {formatCurrency(fee.amount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(fee)}
                    </td>
                    {viewMode === 'client' && hasAwaitingDecision && (
                      <td className="px-4 py-3 text-center">
                        {fee.status === 'AWAITING_CLIENT_DECISION' && timeRemaining !== null && (
                          <div className="text-xs">
                            <span className={timeRemaining <= 12 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                              {timeRemaining}h
                            </span>
                          </div>
                        )}
                      </td>
                    )}
                    {viewMode === 'client' && (onApprove || onDecline) && (
                      <td className="px-4 py-3 text-right">
                        {fee.status === 'AWAITING_CLIENT_DECISION' && (
                          <div className="flex gap-1 justify-end">
                            {onApprove && (
                              <Button
                                onClick={() => onApprove(fee.id)}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
                              >
                                Approve
                              </Button>
                            )}
                            {onDecline && (
                              <Button
                                onClick={() => onDecline(fee.id)}
                                variant="outline"
                                className="text-xs px-3 py-1"
                              >
                                Decline
                              </Button>
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Production gating warning */}
      {fees.some(f => f.status !== 'PAID' && f.blocksStartOf.length > 0) && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-900 mb-1">Production Blocked</p>
              <p className="text-xs text-red-800 mb-2">
                Some tasks cannot start until licensing fees are paid:
              </p>
              <ul className="text-xs text-red-800 space-y-1">
                {fees
                  .filter(f => f.status !== 'PAID' && f.blocksStartOf.length > 0)
                  .flatMap(f => f.blocksStartOf)
                  .map((block, index) => (
                    <li key={index}>• {block.name}</li>
                  ))}
              </ul>
              {viewMode === 'client' && (
                <p className="text-xs text-red-900 mt-3 font-medium">
                  Please approve and pay licensing fees to unblock production.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {fees.length === 0 && (
        <div className="text-center py-12">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h4 className="text-sm font-medium text-gray-900 mb-1">
            No Licensing Fees
          </h4>
          <p className="text-xs text-gray-600">
            {viewMode === 'client' 
              ? 'No licensing fees required for this project'
              : 'Add licensing fees for performers with image/voice usage'
            }
          </p>
        </div>
      )}
    </div>
  );
}
