import { Play, CheckCircle, AlertTriangle, Download, XCircle, Clock } from 'lucide-react';
import { PayrollRun } from '../../types/payouts';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PayrollRunCardProps {
  payrollRun: PayrollRun;
  onExecute?: () => void;
  onCancel?: () => void;
  onExport?: () => void;
  onViewExceptions?: () => void;
}

export function PayrollRunCard({
  payrollRun,
  onExecute,
  onCancel,
  onExport,
  onViewExceptions
}: PayrollRunCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: payrollRun.currency
    }).format(amount);
  };

  const getStatusBadge = (status: PayrollRun['status']) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'PROCESSING':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>;
      case 'PREVIEW':
        return <Badge className="bg-purple-100 text-purple-800">Preview</Badge>;
      case 'FAILED':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      case 'CANCELLED':
        return <Badge className="bg-gray-100 text-gray-800"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Draft</Badge>;
    }
  };

  const canExecute = payrollRun.status === 'PREVIEW' || payrollRun.status === 'DRAFT';
  const canCancel = payrollRun.status === 'PREVIEW' || payrollRun.status === 'DRAFT';
  const canExport = payrollRun.status === 'COMPLETED';

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-medium text-gray-900">
              Payroll Run
            </h3>
            {getStatusBadge(payrollRun.status)}
          </div>
          <p className="text-sm text-gray-600">
            Scheduled: {new Date(payrollRun.scheduledDate).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </p>
          {payrollRun.executedAt && (
            <p className="text-xs text-gray-500 mt-1">
              Executed: {new Date(payrollRun.executedAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-2xl font-medium text-blue-900">
            {payrollRun.totalTalents}
          </p>
          <p className="text-xs text-blue-700 mt-1">Talents</p>
        </div>

        <div className="p-4 bg-green-50 rounded-lg">
          <p className="text-2xl font-medium text-green-900">
            {payrollRun.successCount}
          </p>
          <p className="text-xs text-green-700 mt-1">Successful</p>
        </div>

        <div className="p-4 bg-orange-50 rounded-lg">
          <p className="text-2xl font-medium text-orange-900">
            {payrollRun.blockedCount}
          </p>
          <p className="text-xs text-orange-700 mt-1">Blocked</p>
        </div>

        <div className="p-4 bg-red-50 rounded-lg">
          <p className="text-2xl font-medium text-red-900">
            {payrollRun.failureCount}
          </p>
          <p className="text-xs text-red-700 mt-1">Failed</p>
        </div>
      </div>

      {/* Total Amount */}
      <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-purple-700 mb-1">Total Payout Amount</p>
            <p className="text-3xl font-medium text-gray-900">
              {formatCurrency(payrollRun.totalAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Exceptions */}
      {payrollRun.exceptions.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-orange-900">
                  {payrollRun.exceptions.length} Exception{payrollRun.exceptions.length > 1 ? 's' : ''} Detected
                </p>
                <p className="text-xs text-orange-800 mt-0.5">
                  Review and resolve before executing
                </p>
              </div>
            </div>
            {onViewExceptions && (
              <Button
                onClick={onViewExceptions}
                className="bg-orange-600 hover:bg-orange-700 text-white text-xs"
              >
                View All
              </Button>
            )}
          </div>

          {/* Show first 3 exceptions */}
          <div className="space-y-2">
            {payrollRun.exceptions.slice(0, 3).map((exception, index) => (
              <div key={index} className="p-3 bg-white rounded-lg">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-gray-900">
                      {exception.talentName}
                    </p>
                    <p className="text-xs text-gray-700 mt-0.5">
                      {exception.reason}
                    </p>
                  </div>
                  <Badge className={`flex-shrink-0 text-xs ${
                    exception.severity === 'ERROR' ? 'bg-red-100 text-red-800' :
                    exception.severity === 'WARNING' ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {exception.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {payrollRun.exceptions.length > 3 && (
            <p className="text-xs text-orange-700 mt-2">
              +{payrollRun.exceptions.length - 3} more exception{payrollRun.exceptions.length - 3 > 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {canExecute && onExecute && (
          <Button
            onClick={onExecute}
            disabled={payrollRun.blockedCount > 0}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 mr-2" />
            Execute Payroll Run
          </Button>
        )}

        {canExport && onExport && (
          <Button
            onClick={onExport}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Export to CSV
          </Button>
        )}

        {canCancel && onCancel && (
          <Button
            onClick={onCancel}
            variant="outline"
            className="border-gray-300"
          >
            Cancel
          </Button>
        )}
      </div>

      {/* Warning if blocked */}
      {payrollRun.blockedCount > 0 && canExecute && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs text-yellow-900">
            <strong>Cannot execute:</strong> {payrollRun.blockedCount} payout{payrollRun.blockedCount > 1 ? 's are' : ' is'} blocked. 
            Resolve exceptions first or remove blocked payouts from this run.
          </p>
        </div>
      )}

      {/* Export info */}
      {payrollRun.exportedAt && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <div>
              <p className="text-xs font-medium text-green-900">
                Exported on {new Date(payrollRun.exportedAt).toLocaleDateString()}
              </p>
              {payrollRun.exportUrl && (
                <a
                  href={payrollRun.exportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-green-700 hover:text-green-900 underline"
                >
                  Download export file →
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
