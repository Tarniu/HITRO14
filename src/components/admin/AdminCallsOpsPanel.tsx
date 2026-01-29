import { useState } from 'react';
import { Phone, AlertCircle, CheckCircle, X, DollarSign, MessageCircle, TrendingDown, Clock, Filter } from 'lucide-react';
import { Button } from '../ui/button';
import { ConsultationStatus } from '../../types/userProfile';

interface MissedCallRecord extends ConsultationStatus {
  clientName: string;
  clientId: string;
  consultantName: string;
  consultantId: string;
  evidence: {
    clientJoined: boolean;
    consultantJoined: boolean;
    clientJoinedAt?: string;
    consultantJoinedAt?: string;
  };
  resolutionState: 'PENDING' | 'RESCHEDULED' | 'REFUNDED' | 'DISPUTED' | 'RESOLVED';
}

interface AdminCallsOpsPanelProps {
  missedCalls: MissedCallRecord[];
  language: 'pl' | 'en';
  onApproveRefund: (callId: string, amount: number) => void;
  onGrantCredit: (userId: string, minutes: number, reason: string) => void;
  onPenalizeConsultant: (consultantId: string, reason: string) => void;
  onSendMessage: (userId: string, message: string) => void;
  onResolve: (callId: string, resolution: string) => void;
}

export function AdminCallsOpsPanel({
  missedCalls,
  language,
  onApproveRefund,
  onGrantCredit,
  onPenalizeConsultant,
  onSendMessage,
  onResolve
}: AdminCallsOpsPanelProps) {
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'CLIENT_NS' | 'CONSULTANT_NS' | 'BOTH'>('ALL');
  const [selectedCall, setSelectedCall] = useState<MissedCallRecord | null>(null);

  // Filter calls
  const filteredCalls = missedCalls.filter((call) => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'CLIENT_NS') return call.status === 'MISSED_CLIENT_NO_SHOW';
    if (filterStatus === 'CONSULTANT_NS') return call.status === 'MISSED_CONSULTANT_NO_SHOW';
    if (filterStatus === 'BOTH') return call.status === 'MISSED_BOTH_ABSENT';
    return true;
  });

  // Calculate stats
  const stats = {
    totalMissed: missedCalls.length,
    clientNoShow: missedCalls.filter((c) => c.status === 'MISSED_CLIENT_NO_SHOW').length,
    consultantNoShow: missedCalls.filter((c) => c.status === 'MISSED_CONSULTANT_NO_SHOW').length,
    bothAbsent: missedCalls.filter((c) => c.status === 'MISSED_BOTH_ABSENT').length,
    pending: missedCalls.filter((c) => c.resolutionState === 'PENDING').length,
    totalRevenueLost: missedCalls.reduce((sum, c) => sum + (c.price || 0), 0),
    averageTimeToResolve: 0, // TODO: Calculate from resolution timestamps
  };

  // Get consultant no-show rates
  const consultantStats = missedCalls
    .filter((c) => c.status === 'MISSED_CONSULTANT_NO_SHOW')
    .reduce((acc, c) => {
      const consultantId = c.consultantId || 'unknown';
      if (!acc[consultantId]) {
        acc[consultantId] = {
          consultantName: c.consultantName || 'Unknown',
          count: 0,
        };
      }
      acc[consultantId].count++;
      return acc;
    }, {} as Record<string, { consultantName: string; count: number }>);

  const topOffenders = Object.entries(consultantStats)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <Phone className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              {language === 'pl' ? 'Calls Ops → Missed Calls' : 'Calls Ops → Missed Calls'}
            </h2>
            <p className="text-sm text-gray-600">
              {language === 'pl' 
                ? 'Monitorowanie i rozwiązywanie nieudanych konsultacji'
                : 'Monitor and resolve missed consultations'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-sm font-medium text-red-900">
              {language === 'pl' ? 'Wszystkie' : 'Total'}
            </p>
          </div>
          <p className="text-2xl font-bold text-red-900">{stats.totalMissed}</p>
        </div>

        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <X className="w-4 h-4 text-orange-600" />
            <p className="text-sm font-medium text-orange-900">
              {language === 'pl' ? 'Client No-Show' : 'Client No-Show'}
            </p>
          </div>
          <p className="text-2xl font-bold text-orange-900">{stats.clientNoShow}</p>
        </div>

        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-purple-600" />
            <p className="text-sm font-medium text-purple-900">
              {language === 'pl' ? 'Consultant No-Show' : 'Consultant No-Show'}
            </p>
          </div>
          <p className="text-2xl font-bold text-purple-900">{stats.consultantNoShow}</p>
        </div>

        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown className="w-4 h-4 text-yellow-600" />
            <p className="text-sm font-medium text-yellow-900">
              {language === 'pl' ? 'Utracony przychód' : 'Revenue Lost'}
            </p>
          </div>
          <p className="text-2xl font-bold text-yellow-900">
            {stats.totalRevenueLost.toLocaleString()} PLN
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-gray-500" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'ALL'
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {language === 'pl' ? 'Wszystkie' : 'All'} ({missedCalls.length})
          </button>
          <button
            onClick={() => setFilterStatus('CLIENT_NS')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'CLIENT_NS'
                ? 'bg-orange-600 text-white'
                : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            {language === 'pl' ? 'Client' : 'Client'} ({stats.clientNoShow})
          </button>
          <button
            onClick={() => setFilterStatus('CONSULTANT_NS')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'CONSULTANT_NS'
                ? 'bg-purple-600 text-white'
                : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            {language === 'pl' ? 'Consultant' : 'Consultant'} ({stats.consultantNoShow})
          </button>
          <button
            onClick={() => setFilterStatus('BOTH')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'BOTH'
                ? 'bg-yellow-600 text-white'
                : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
            }`}
          >
            {language === 'pl' ? 'Both' : 'Both'} ({stats.bothAbsent})
          </button>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Klient' : 'Client'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Konsultant' : 'Consultant'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Data' : 'Date'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Status' : 'Status'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Dowody' : 'Evidence'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Rozwiązanie' : 'Resolution'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                  {language === 'pl' ? 'Akcje' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCalls.map((call) => (
                <tr key={call.bookingId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{call.clientName}</p>
                    <p className="text-xs text-gray-500">{call.brandName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{call.consultantName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-900">{call.scheduledDate}</p>
                    <p className="text-xs text-gray-500">{call.scheduledTime}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                        call.status === 'MISSED_CLIENT_NO_SHOW'
                          ? 'bg-orange-100 text-orange-800'
                          : call.status === 'MISSED_CONSULTANT_NO_SHOW'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {call.status === 'MISSED_CLIENT_NO_SHOW' && 'Client NS'}
                      {call.status === 'MISSED_CONSULTANT_NO_SHOW' && 'Consultant NS'}
                      {call.status === 'MISSED_BOTH_ABSENT' && 'Both'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {call.evidence.clientJoined ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <X className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs text-gray-600">
                          {language === 'pl' ? 'C' : 'C'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {call.evidence.consultantJoined ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <X className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs text-gray-600">
                          {language === 'pl' ? 'T' : 'T'}
                        </span>
                      </div>
                    </div>
                    {call.evidence.clientJoinedAt && (
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(call.evidence.clientJoinedAt).toLocaleTimeString()}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                        call.resolutionState === 'PENDING'
                          ? 'bg-red-100 text-red-800'
                          : call.resolutionState === 'RESOLVED'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {call.resolutionState}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      onClick={() => setSelectedCall(call)}
                      variant="outline"
                      className="text-xs"
                    >
                      {language === 'pl' ? 'Akcje' : 'Actions'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consultant No-Show Stats */}
      {topOffenders.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-4">
            {language === 'pl' ? 'Top Consultant No-Shows' : 'Top Consultant No-Shows'}
          </h3>
          <div className="space-y-2">
            {topOffenders.map(([consultantId, data]) => (
              <div
                key={consultantId}
                className="flex items-center justify-between p-3 bg-white rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{data.consultantName}</p>
                  <p className="text-xs text-gray-600">ID: {consultantId}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-purple-900">{data.count}</span>
                  <Button
                    onClick={() =>
                      onPenalizeConsultant(consultantId, 'Multiple no-shows')
                    }
                    variant="outline"
                    className="text-xs text-red-600"
                  >
                    {language === 'pl' ? 'Kara' : 'Penalize'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Modal */}
      {selectedCall && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {language === 'pl' ? 'Akcje administratora' : 'Admin Actions'}
              </h3>
              <button
                onClick={() => setSelectedCall(null)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => {
                  onApproveRefund(selectedCall.bookingId || '', selectedCall.price || 0);
                  setSelectedCall(null);
                }}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Zatwierdź zwrot' : 'Approve Refund'}
              </Button>

              <Button
                onClick={() => {
                  onGrantCredit(selectedCall.clientId, 15, 'No-show compensation');
                  setSelectedCall(null);
                }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Clock className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Przyznaj +15 min kredytu' : 'Grant +15 min credit'}
              </Button>

              {selectedCall.status === 'MISSED_CONSULTANT_NO_SHOW' && (
                <Button
                  onClick={() => {
                    onPenalizeConsultant(selectedCall.consultantId || '', 'No-show');
                    setSelectedCall(null);
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  {language === 'pl' ? 'Ukarać konsultanta' : 'Penalize Consultant'}
                </Button>
              )}

              <Button
                onClick={() => {
                  onSendMessage(selectedCall.clientId, 'Regarding missed consultation...');
                  setSelectedCall(null);
                }}
                variant="outline"
                className="w-full"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Wyślij wiadomość' : 'Send Message'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
