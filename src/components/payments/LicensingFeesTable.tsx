import { useState } from 'react';
import { Users, CheckCircle, Clock, XCircle, AlertTriangle, X, MessageCircle } from 'lucide-react';
import { LicensingFee } from '../../types/payments';

type LicensingFeesTableProps = {
  fees: LicensingFee[];
  onAccept: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onPay: (id: string) => void;
  onAskPM: (id: string) => void;
  userRole: 'client' | 'pm' | 'admin';
};

export function LicensingFeesTable({
  fees,
  onAccept,
  onReject,
  onPay,
  onAskPM,
  userRole
}: LicensingFeesTableProps) {
  const [selectedFee, setSelectedFee] = useState<LicensingFee | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingFeeId, setRejectingFeeId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const getStatusBadge = (status: LicensingFee['status']) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">Do akceptacji</span>;
      case 'ACCEPTED':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">Zaakceptowane</span>;
      case 'PAID':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Opłacone
        </span>;
      case 'REJECTED':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">Odrzucone</span>;
      case 'ON_HOLD':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">Wstrzymane</span>;
    }
  };

  const handleReject = () => {
    if (!rejectingFeeId) return;
    if (rejectReason.trim().length < 10) {
      alert('Podaj powód odrzucenia (min. 10 znaków)');
      return;
    }
    onReject(rejectingFeeId, rejectReason);
    setShowRejectModal(false);
    setRejectingFeeId(null);
    setRejectReason('');
  };

  if (fees.length === 0) {
    return (
      <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Brak licencji do akceptacji</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
        {/* Intro */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Licencje</h3>
              <p className="text-sm text-gray-600 mt-0.5">
                Wymagane, żeby legalnie używać filmu (wizerunek/głos/muzyka)
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Wykonawca
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Zakres
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Media
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Terytorium
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Czas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Koszt
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Akcje
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {fees.map((fee) => (
                <tr
                  key={fee.id}
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedFee(fee)}
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{fee.performerName}</p>
                      <p className="text-sm text-gray-500">{fee.performerRole}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">
                      {fee.scope.slice(0, 2).join(', ')}
                      {fee.scope.length > 2 && ` +${fee.scope.length - 2}`}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">
                      {fee.media.slice(0, 2).join(', ')}
                      {fee.media.length > 2 && ` +${fee.media.length - 2}`}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{fee.territory}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{fee.duration}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">
                      {fee.cost.toLocaleString('pl-PL')} {fee.currency}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(fee.status)}
                  </td>
                  <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                    {fee.status === 'PENDING_APPROVAL' && userRole === 'client' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onAccept(fee.id)}
                          className="px-3 py-1.5 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
                        >
                          Akceptuj
                        </button>
                        <button
                          onClick={() => {
                            setRejectingFeeId(fee.id);
                            setShowRejectModal(true);
                          }}
                          className="px-3 py-1.5 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 transition-colors"
                        >
                          Odrzuć
                        </button>
                      </div>
                    )}
                    {fee.status === 'ACCEPTED' && userRole === 'client' && (
                      <button
                        onClick={() => onPay(fee.id)}
                        className="px-3 py-1.5 bg-purple-600 text-white rounded text-xs hover:bg-purple-700 transition-colors"
                      >
                        Opłać
                      </button>
                    )}
                    {fee.status === 'PAID' && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Warning */}
        <div className="bg-orange-50 border-t border-orange-200 px-6 py-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-800">
              Licencje wymagają akceptacji w ciągu <strong>2 dni roboczych</strong>. 
              Bez licencji film nie powinien być używany w określonych kanałach.
            </p>
          </div>
        </div>
      </div>

      {/* Detail Drawer */}
      {selectedFee && (
        <div className="fixed inset-0 z-50 flex items-end justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedFee(null)}
          />

          {/* Drawer */}
          <div className="relative bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
              <div className="text-white">
                <h2 className="text-xl font-semibold">{selectedFee.performerName}</h2>
                <p className="text-blue-100 text-sm mt-1">{selectedFee.performerRole}</p>
              </div>
              <button
                onClick={() => setSelectedFee(null)}
                className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Status */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Status</p>
                {getStatusBadge(selectedFee.status)}
              </div>

              {/* Cost */}
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-700 mb-1">Koszt licencji</p>
                <p className="text-3xl font-bold text-purple-900">
                  {selectedFee.cost.toLocaleString('pl-PL')} {selectedFee.currency}
                </p>
              </div>

              {/* Scope */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Zakres licencji (pola eksploatacji)</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <ul className="space-y-2">
                    {selectedFee.scope.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Media */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Media / kampanie</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedFee.media.map((item, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Territory */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Terytorium</h3>
                <p className="text-gray-700">{selectedFee.territory}</p>
              </div>

              {/* Duration */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Czas trwania licencji</h3>
                <p className="text-gray-700">{selectedFee.duration}</p>
              </div>

              {/* Warning */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-900 mb-1">Uwaga prawna</p>
                    <p className="text-sm text-red-700">
                      Bez tej licencji film <strong>nie powinien być używany</strong> w wymienionych kanałach. 
                      Publikacja bez licencji może skutkować roszczeniami prawnymi.
                    </p>
                  </div>
                </div>
              </div>

              {/* Blocking tasks */}
              {selectedFee.blockingTasks && selectedFee.blockingTasks.length > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <h4 className="font-medium text-orange-900 mb-2">Blokowane zadania</h4>
                  <p className="text-sm text-orange-700 mb-2">
                    Ta licencja blokuje start następujących zadań:
                  </p>
                  <ul className="space-y-1">
                    {selectedFee.blockingTasks.map((taskId, index) => (
                      <li key={index} className="text-sm text-orange-800 font-mono">
                        • Task #{taskId}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Notes */}
              {selectedFee.notes && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Notatki PM</h4>
                  <p className="text-sm text-gray-700">{selectedFee.notes}</p>
                </div>
              )}

              {/* Actions */}
              {selectedFee.status === 'PENDING_APPROVAL' && userRole === 'client' && (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      onAccept(selectedFee.id);
                      setSelectedFee(null);
                    }}
                    className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Akceptuj i przejdź do płatności
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setRejectingFeeId(selectedFee.id);
                        setShowRejectModal(true);
                        setSelectedFee(null);
                      }}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Odrzuć
                    </button>
                    <button
                      onClick={() => {
                        onAskPM(selectedFee.id);
                        setSelectedFee(null);
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Zapytaj PM
                    </button>
                  </div>
                </div>
              )}

              {selectedFee.status === 'ACCEPTED' && userRole === 'client' && (
                <button
                  onClick={() => {
                    onPay(selectedFee.id);
                    setSelectedFee(null);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
                >
                  Opłać licencję ({selectedFee.cost.toLocaleString('pl-PL')} {selectedFee.currency})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="bg-red-50 border-b border-red-200 px-6 py-4 rounded-t-2xl">
              <h3 className="text-lg font-semibold text-red-900">Odrzuć licencję</h3>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-700 mb-4">
                Podaj powód odrzucenia (min. 10 znaków). PM dostanie powiadomienie i zaproponuje alternatywę.
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="np. Koszt przekracza budżet, potrzebujemy innego zakresu licencji..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">{rejectReason.length} / min. 10 znaków</p>
            </div>
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectingFeeId(null);
                  setRejectReason('');
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Anuluj
              </button>
              <button
                onClick={handleReject}
                disabled={rejectReason.trim().length < 10}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  rejectReason.trim().length >= 10
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Odrzuć licencję
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
