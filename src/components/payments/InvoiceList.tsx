import { FileText, Download, Mail, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Invoice } from '../../types/payments';

type InvoiceListProps = {
  invoices: Invoice[];
  onDownload: (invoiceId: string) => void;
  onSendEmail: (invoiceId: string, email: string) => void;
};

export function InvoiceList({ invoices, onDownload, onSendEmail }: InvoiceListProps) {
  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">Szkic</span>;
      case 'ISSUED':
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">Wystawiona</span>;
      case 'PAID':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Opłacona
        </span>;
      case 'OVERDUE':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          Po terminie
        </span>;
      case 'CANCELLED':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">Anulowana</span>;
    }
  };

  if (invoices.length === 0) {
    return (
      <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Tu pojawią się Twoje faktury</p>
        <p className="text-sm text-gray-400 mt-1">Wystawimy fakturę automatycznie po akceptacji i/lub płatności</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Faktury</h3>
            <p className="text-sm text-gray-600 mt-0.5">Dokumenty rozliczeniowe dla księgowości</p>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-200">
        {invoices.map((invoice) => {
          const isOverdue = invoice.status === 'OVERDUE';
          const isPaid = invoice.status === 'PAID';

          return (
            <div key={invoice.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold text-gray-900">{invoice.number}</h4>
                    {getStatusBadge(invoice.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                    <div className="text-gray-600">
                      Data wystawienia: <span className="text-gray-900 font-medium">
                        {new Date(invoice.issueDate).toLocaleDateString('pl-PL')}
                      </span>
                    </div>
                    <div className={isOverdue ? 'text-red-600' : 'text-gray-600'}>
                      Termin płatności: <span className={`font-medium ${isOverdue ? 'text-red-900' : 'text-gray-900'}`}>
                        {new Date(invoice.dueDate).toLocaleDateString('pl-PL')}
                      </span>
                      {isOverdue && (
                        <span className="ml-2 text-xs">(po terminie)</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className={`text-2xl font-bold ${isPaid ? 'text-green-600' : 'text-gray-900'}`}>
                    {invoice.amount.toLocaleString('pl-PL')} {invoice.currency}
                  </p>
                </div>
              </div>

              {/* Items preview */}
              {invoice.items.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  <p className="text-xs text-gray-600 mb-2">Pozycje:</p>
                  <div className="space-y-1">
                    {invoice.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">
                          {item.description} {item.quantity > 1 && `(${item.quantity}x)`}
                        </span>
                        <span className="text-gray-900 font-medium">
                          {item.totalPrice.toLocaleString('pl-PL')} {invoice.currency}
                        </span>
                      </div>
                    ))}
                    {invoice.items.length > 3 && (
                      <p className="text-xs text-gray-500 italic">
                        +{invoice.items.length - 3} więcej...
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3">
                {invoice.pdfUrl && (
                  <button
                    onClick={() => onDownload(invoice.id)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Pobierz PDF
                  </button>
                )}
                <button
                  onClick={() => {
                    const email = prompt('Podaj adres email:');
                    if (email) onSendEmail(invoice.id, email);
                  }}
                  className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Wyślij na email
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
