import { Upload, FileText, CheckCircle, XCircle, Clock, AlertTriangle, Download } from 'lucide-react';
import { Invoice, BillingProfile } from '../../types/payouts';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface InvoiceUploadCardProps {
  billingProfile: BillingProfile;
  invoice?: Invoice;
  payoutAmount: number;
  currency: 'PLN' | 'USD' | 'EUR';
  onUpload: (file: File) => void;
  onViewInstructions: () => void;
}

export function InvoiceUploadCard({
  billingProfile,
  invoice,
  payoutAmount,
  currency,
  onUpload,
  onViewInstructions
}: InvoiceUploadCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'APPROVED':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'PENDING_REVIEW':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>;
      case 'REJECTED':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'PAID':
        return <Badge className="bg-purple-100 text-purple-800"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800"><Clock className="w-3 h-3 mr-1" />Draft</Badge>;
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  // If invoice not required
  if (!billingProfile.requiresInvoice) {
    return (
      <Card className="p-6 bg-green-50 border-green-200">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-green-900 mb-1">
              No Invoice Required
            </h4>
            <p className="text-xs text-green-800">
              Based on your billing profile settings, you don't need to submit invoices. 
              Payments will be processed automatically.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // If invoice exists
  if (invoice) {
    return (
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-1">Invoice</h4>
            <p className="text-xs text-gray-600">
              {invoice.invoiceNumber}
            </p>
          </div>
          {getStatusBadge(invoice.status)}
        </div>

        <div className="space-y-3">
          {/* Invoice details */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="text-gray-900">
                {new Date(invoice.invoiceDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="text-gray-900 font-medium">
                {formatCurrency(invoice.grossAmount)}
              </span>
            </div>
            {invoice.vatAmount && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">VAT:</span>
                <span className="text-gray-700">
                  {formatCurrency(invoice.vatAmount)}
                </span>
              </div>
            )}
          </div>

          {/* File download */}
          {invoice.uploadedPdfUrl && (
            <Button
              onClick={() => window.open(invoice.uploadedPdfUrl, '_blank')}
              variant="outline"
              className="w-full"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Invoice
            </Button>
          )}

          {/* KSeF status */}
          {billingProfile.ksefEnabled && invoice.ksefStatus && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-900">KSeF e-Invoice</span>
              </div>
              <p className="text-xs text-blue-800">
                Status: {invoice.ksefStatus}
                {invoice.ksefNumber && ` • ${invoice.ksefNumber}`}
              </p>
            </div>
          )}

          {/* Review notes (if rejected) */}
          {invoice.status === 'REJECTED' && invoice.reviewNotes && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-red-900 mb-1">Requires Correction</p>
                  <p className="text-xs text-red-800">{invoice.reviewNotes}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // If invoice needed but not uploaded
  return (
    <Card className="p-6 border-2 border-dashed border-orange-300 bg-orange-50">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-orange-600" />
        </div>
        
        <h4 className="text-sm font-medium text-orange-900 mb-2">
          Invoice Required
        </h4>
        <p className="text-xs text-orange-800 mb-4">
          To process your payout of {formatCurrency(payoutAmount)}, please upload an invoice.
        </p>

        {/* Upload button */}
        <div className="mb-4">
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="sr-only"
            />
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
              <Upload className="w-4 h-4" />
              <span className="text-sm">Upload Invoice PDF</span>
            </div>
          </label>
        </div>

        {/* Instructions */}
        <button
          onClick={onViewInstructions}
          className="text-xs text-orange-700 hover:text-orange-900 underline"
        >
          How to create an invoice? →
        </button>

        {/* Profile info */}
        <div className="mt-4 pt-4 border-t border-orange-200 text-left">
          <p className="text-xs text-orange-800 mb-2">Invoice should include:</p>
          <ul className="text-xs text-orange-700 space-y-1">
            <li>• Your name/company: {billingProfile.companyName || billingProfile.fullName}</li>
            {billingProfile.vatNumber && (
              <li>• VAT/NIP: {billingProfile.vatNumber}</li>
            )}
            <li>• Amount: {formatCurrency(payoutAmount)}</li>
            <li>• Services provided (task descriptions)</li>
          </ul>
        </div>

        {/* KSeF info */}
        {billingProfile.ksefReady && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-medium text-blue-900">
                KSeF e-Invoice supported
              </span>
            </div>
            <p className="text-xs text-blue-800 mt-1">
              You can upload electronic invoices from KSeF system
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
