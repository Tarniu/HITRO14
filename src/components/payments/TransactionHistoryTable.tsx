import { useState } from 'react';
import { Download, Filter, Search, DollarSign, RefreshCw, FileText, Users } from 'lucide-react';
import { PaymentTransaction, PaymentsTabFilter, TransactionType, TransactionStatus } from '../../types/payments';

type TransactionHistoryTableProps = {
  transactions: PaymentTransaction[];
  onExportPDF: () => void;
};

export function TransactionHistoryTable({ transactions, onExportPDF }: TransactionHistoryTableProps) {
  const [filter, setFilter] = useState<PaymentsTabFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const getTypeIcon = (type: TransactionType) => {
    switch (type) {
      case 'BASE_PAYMENT':
        return <DollarSign className="w-4 h-4" />;
      case 'CHANGE_ORDER':
        return <FileText className="w-4 h-4" />;
      case 'LICENSING_FEE':
        return <Users className="w-4 h-4" />;
      case 'REFUND':
      case 'PARTIAL_PAYMENT':
        return <RefreshCw className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: TransactionType) => {
    switch (type) {
      case 'BASE_PAYMENT':
        return 'Wynagrodzenie podstawowe';
      case 'CHANGE_ORDER':
        return 'Change Order';
      case 'LICENSING_FEE':
        return 'Licencja';
      case 'REFUND':
        return 'Zwrot';
      case 'PARTIAL_PAYMENT':
        return 'Płatność częściowa';
    }
  };

  const getStatusBadge = (status: TransactionStatus) => {
    switch (status) {
      case 'INITIATED':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">Zainicjowane</span>;
      case 'PENDING':
        return <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">Oczekuje</span>;
      case 'SUCCEEDED':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">Opłacone</span>;
      case 'FAILED':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">Błąd</span>;
      case 'REFUNDED':
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">Zwrócone</span>;
    }
  };

  const filteredTransactions = transactions.filter(t => {
    // Filter by type
    if (filter === 'PAYMENTS' && (t.type === 'REFUND')) return false;
    if (filter === 'REFUNDS' && t.type !== 'REFUND') return false;
    if (filter === 'PENDING_APPROVAL' && t.status !== 'PENDING') return false;
    if (filter === 'PENDING_PAYMENT' && !['INITIATED', 'PENDING'].includes(t.status)) return false;

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        t.description.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query) ||
        t.paymentReference?.toLowerCase().includes(query)
      );
    }

    return true;
  });

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Historia transakcji</h3>
          <button
            onClick={onExportPDF}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Pobierz zestawienie PDF
          </button>
        </div>

        {/* Filters & Search */}
        <div className="flex items-center gap-4">
          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <div className="flex gap-2">
              {(['ALL', 'PAYMENTS', 'REFUNDS', 'PENDING_APPROVAL', 'PENDING_PAYMENT'] as PaymentsTabFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filter === f
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {f === 'ALL' && 'Wszystkie'}
                  {f === 'PAYMENTS' && 'Płatności'}
                  {f === 'REFUNDS' && 'Zwroty'}
                  {f === 'PENDING_APPROVAL' && 'Do akceptacji'}
                  {f === 'PENDING_PAYMENT' && 'Do opłacenia'}
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj po opisie, ID, referencji..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Data
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Typ
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Opis
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Kwota
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Metoda
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Faktura
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <p className="text-gray-500">Brak transakcji spełniających kryteria</p>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm text-gray-900">
                      {new Date(transaction.timestamp).toLocaleDateString('pl-PL')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.timestamp).toLocaleTimeString('pl-PL', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        {getTypeIcon(transaction.type)}
                      </div>
                      <span className="text-sm text-gray-900">{getTypeLabel(transaction.type)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{transaction.description}</p>
                    {transaction.paymentReference && (
                      <p className="text-xs text-gray-500 font-mono mt-1">
                        Ref: {transaction.paymentReference}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className={`text-sm font-semibold ${
                      transaction.type === 'REFUND' ? 'text-green-600' : 'text-gray-900'
                    }`}>
                      {transaction.type === 'REFUND' ? '+' : ''}
                      {transaction.amount.toLocaleString('pl-PL')} {transaction.currency}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(transaction.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">
                      {transaction.method === 'CARD' && 'Karta'}
                      {transaction.method === 'TRANSFER' && 'Przelew'}
                      {transaction.method === 'INVOICE_14_DAYS' && 'Faktura 14 dni'}
                      {!transaction.method && '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {transaction.invoiceUrl ? (
                      <a
                        href={transaction.invoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                      >
                        Pobierz
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
        <p className="text-sm text-gray-600">
          Pokazano {filteredTransactions.length} z {transactions.length} transakcji
        </p>
      </div>
    </div>
  );
}
