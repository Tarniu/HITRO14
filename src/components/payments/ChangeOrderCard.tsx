import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, XCircle, AlertTriangle, MessageCircle, Calendar } from 'lucide-react';
import { ChangeOrder } from '../../types/payments';

type ChangeOrderCardProps = {
  changeOrder: ChangeOrder;
  onAccept: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onRequestMoreTime: (id: string) => void;
  onAskPM: (id: string) => void;
  onPay: (id: string) => void;
  userRole: 'client' | 'pm' | 'admin';
};

export function ChangeOrderCard({
  changeOrder,
  onAccept,
  onReject,
  onRequestMoreTime,
  onAskPM,
  onPay,
  userRole
}: ChangeOrderCardProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Calculate time remaining for approval
  useEffect(() => {
    if (changeOrder.status !== 'PENDING_APPROVAL' || !changeOrder.approvalDeadline) {
      return;
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const deadline = new Date(changeOrder.approvalDeadline!).getTime();
      const diff = deadline - now;

      if (diff <= 0) {
        setTimeRemaining('Czas minął');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (hours > 24) {
        const days = Math.floor(hours / 24);
        setTimeRemaining(`${days}d ${hours % 24}h`);
      } else {
        setTimeRemaining(`${hours}h ${minutes}m`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [changeOrder.status, changeOrder.approvalDeadline]);

  const getStatusBadge = () => {
    switch (changeOrder.status) {
      case 'DRAFT':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">Draft</span>;
      case 'PENDING_APPROVAL':
        return <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">Czeka na decyzję</span>;
      case 'ACCEPTED':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">Zaakceptowane</span>;
      case 'REJECTED':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">Odrzucone</span>;
      case 'AUTO_ACCEPTED':
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">Auto-zaakceptowane</span>;
      case 'PAID':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Opłacone
        </span>;
    }
  };

  const getReasonBadge = () => {
    const colors = {
      SCOPE_CHANGE: 'bg-purple-100 text-purple-800',
      CLIENT_DELAY: 'bg-blue-100 text-blue-800',
      EXTERNAL_COSTS: 'bg-orange-100 text-orange-800',
      FORCE_MAJEURE: 'bg-red-100 text-red-800'
    };

    return (
      <span className={`px-2 py-1 ${colors[changeOrder.reason]} rounded text-xs font-medium`}>
        {changeOrder.reasonLabel}
      </span>
    );
  };

  const handleReject = () => {
    if (rejectReason.trim().length < 10) {
      alert('Podaj powód odrzucenia (min. 10 znaków)');
      return;
    }
    onReject(changeOrder.id, rejectReason);
    setShowRejectModal(false);
    setRejectReason('');
  };

  return (
    <>
      <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden hover:border-purple-200 transition-colors">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{changeOrder.title}</h4>
                <p className="text-sm text-gray-600 mt-0.5">{changeOrder.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge()}
              {getReasonBadge()}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Cost & Timeline Impact */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-xs text-purple-700 mb-1">Koszt</p>
              <p className="text-2xl font-bold text-purple-900">
                {changeOrder.cost.toLocaleString('pl-PL')} {changeOrder.currency}
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-xs text-blue-700 mb-1">Wpływ na termin</p>
              <p className="text-lg font-semibold text-blue-900">{changeOrder.timelineImpact}</p>
            </div>
          </div>

          {/* "Why" - Reason explanation */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-xs text-gray-600 mb-1">Dlaczego ta zmiana?</p>
            <p className="text-sm text-gray-800">{changeOrder.reasonLabel}</p>
          </div>

          {/* Owner */}
          <div className="text-xs text-gray-600 mb-4">
            Utworzone przez <span className="font-medium text-gray-900">{changeOrder.createdByName}</span> • {new Date(changeOrder.createdAt).toLocaleDateString('pl-PL')}
          </div>

          {/* Pending Approval - Timer & Actions */}
          {changeOrder.status === 'PENDING_APPROVAL' && userRole === 'client' && (
            <>
              {/* Timer */}
              <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-orange-900 mb-1">
                      Decyzja w ciągu: {timeRemaining}
                    </p>
                    <p className="text-sm text-orange-700">
                      Jeśli nie dostaniemy decyzji w wyznaczonym czasie, uznamy zmianę za zaakceptowaną, 
                      żeby nie zatrzymać produkcji. Zawsze możesz napisać do PM, jeśli potrzebujesz więcej czasu.
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onAccept(changeOrder.id)}
                    className="px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Akceptuj
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    className="px-4 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Odrzuć
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onRequestMoreTime(changeOrder.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Potrzebuję więcej czasu
                  </button>
                  <button
                    onClick={() => onAskPM(changeOrder.id)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Zapytaj PM
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Accepted - Payment pending */}
          {(changeOrder.status === 'ACCEPTED' || changeOrder.status === 'AUTO_ACCEPTED') && userRole === 'client' && (
            <button
              onClick={() => onPay(changeOrder.id)}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
            >
              Opłać zmianę ({changeOrder.cost.toLocaleString('pl-PL')} {changeOrder.currency})
            </button>
          )}

          {/* Paid */}
          {changeOrder.status === 'PAID' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-900 font-medium">
                  Opłacone • {changeOrder.paidAt && new Date(changeOrder.paidAt).toLocaleDateString('pl-PL')}
                </p>
              </div>
            </div>
          )}

          {/* Rejected */}
          {changeOrder.status === 'REJECTED' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-red-900 font-medium">Odrzucone</p>
                  {changeOrder.rejectionReason && (
                    <p className="text-sm text-red-700 mt-1">Powód: {changeOrder.rejectionReason}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Auto-accepted info */}
          {changeOrder.status === 'AUTO_ACCEPTED' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
              <p className="text-xs text-blue-800">
                <AlertTriangle className="w-3 h-3 inline mr-1" />
                Automatycznie zaakceptowane po upływie czasu na decyzję
              </p>
            </div>
          )}

          {/* Extension requested */}
          {changeOrder.extensionRequested && changeOrder.status === 'PENDING_APPROVAL' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
              <p className="text-xs text-blue-800">
                ℹ️ Wysłano prośbę o przedłużenie terminu — PM rozpatrzy w ciągu 24h
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="bg-red-50 border-b border-red-200 px-6 py-4 rounded-t-2xl">
              <h3 className="text-lg font-semibold text-red-900">Odrzuć Change Order</h3>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-700 mb-4">
                Podaj powód odrzucenia (min. 10 znaków). PM dostanie powiadomienie i skontaktuje się z Tobą.
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="np. Koszt przekracza nasz budżet, potrzebujemy alternatywnego rozwiązania..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">{rejectReason.length} / min. 10 znaków</p>
            </div>
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => {
                  setShowRejectModal(false);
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
                Odrzuć zmianę
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
