/**
 * Quotes List View - Admin view of all quotes
 * Shows list of quotes with status, client, and quick actions
 */

import { Plus, Eye, Edit, Send } from 'lucide-react';
import { MOCK_QUOTES } from '../../data/mockQuotes';
import { Quote } from '../../types/quote';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface QuotesListViewProps {
  onCreateNew: () => void;
  onEditQuote: (quoteId: string) => void;
}

export function QuotesListView({ onCreateNew, onEditQuote }: QuotesListViewProps) {
  const getStatusBadge = (status: Quote['status']) => {
    const config = {
      DRAFT: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Draft' },
      SENT: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Sent' },
      VIEWED: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Viewed' },
      IN_DECISION: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'In Decision' },
      ACCEPTED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Accepted' },
      PAID: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Paid' },
      CONVERTED: { bg: 'bg-teal-100', text: 'text-teal-800', label: 'Converted' },
      EXPIRED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Expired' },
      DECLINED: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Declined' }
    };
    const c = config[status];
    return <Badge className={`${c.bg} ${c.text} text-xs font-semibold`}>{c.label}</Badge>;
  };

  const validDaysLeft = (quote: Quote) => {
    return Math.ceil((new Date(quote.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Quotes</h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage client quotes and proposals
          </p>
        </div>
        <Button
          onClick={onCreateNew}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Create New Quote
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Total Quotes</p>
          <p className="text-2xl font-bold text-gray-900">{MOCK_QUOTES.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Sent</p>
          <p className="text-2xl font-bold text-blue-900">
            {MOCK_QUOTES.filter(q => ['SENT', 'VIEWED'].includes(q.status)).length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Accepted</p>
          <p className="text-2xl font-bold text-green-900">
            {MOCK_QUOTES.filter(q => q.status === 'ACCEPTED').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Total Value</p>
          <p className="text-2xl font-bold text-gray-900">
            {MOCK_QUOTES.reduce((sum, q) => sum + q.pricingSummary.total, 0).toLocaleString()} PLN
          </p>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Project Name</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Client</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">PM</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Status</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Total</th>
              <th className="text-center px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Valid Until</th>
              <th className="text-center px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Views</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {MOCK_QUOTES.map(quote => {
              const daysLeft = validDaysLeft(quote);
              return (
                <tr key={quote.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{quote.projectName}</p>
                    <p className="text-xs text-gray-500">ID: {quote.id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{quote.clientId}</p>
                    {quote.brandId && (
                      <p className="text-xs text-gray-500">{quote.brandId}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{quote.createdByPMName}</p>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(quote.status)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {quote.pricingSummary.total.toLocaleString()} {quote.pricingSummary.currency}
                    </p>
                    <p className="text-xs text-gray-500">
                      {quote.participants.length} {quote.participants.length === 1 ? 'person' : 'people'}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <p className={`text-sm ${daysLeft < 2 ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                      {daysLeft > 0 ? `${daysLeft} days` : 'Expired'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(quote.validUntil).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Eye className="w-4 h-4 text-gray-400" />
                      <p className="text-sm text-gray-900">{quote.viewCount}</p>
                    </div>
                    {quote.viewedAt && (
                      <p className="text-xs text-gray-500">
                        Last: {new Date(quote.viewedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => window.open(quote.publicUrl, '_blank')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => onEditQuote(quote.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      {quote.status === 'DRAFT' && (
                        <button
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Send"
                        >
                          <Send className="w-4 h-4 text-blue-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {MOCK_QUOTES.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 mb-4">No quotes yet</p>
          <Button onClick={onCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Create First Quote
          </Button>
        </div>
      )}
    </div>
  );
}
