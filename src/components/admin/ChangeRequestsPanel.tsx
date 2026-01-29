import { useState } from 'react';
import { BriefChangeRequest } from '../../types/core';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { AlertCircle, CheckCircle, XCircle, Clock, DollarSign, Calendar as CalendarIcon } from 'lucide-react';

// Mock data for development
const mockChangeRequests: BriefChangeRequest[] = [
  {
    id: 'cr-001',
    projectId: 'order-1',
    requestedBy: 'client-1',
    requestedByName: 'Jan Kowalski',
    requestedAt: '2025-01-10T14:30:00Z',
    changedFields: ['projectGoal', 'targetAudience'],
    oldValues: {
      projectGoal: 'Zwiększyć sprzedaż produktu',
      targetAudience: 'Przedsiębiorcy 30-50 lat',
    },
    newValues: {
      projectGoal: 'Zwiększyć konwersję na landing page o 30%',
      targetAudience: 'Przedsiębiorcy IT 30-50 lat, średnio zaawansowani technicznie',
    },
    impactLevel: 'MODERATE',
    status: 'PENDING',
  },
];

type ChangeRequestsPanelProps = {
  projectId?: string; // Optional: filter by project
};

export function ChangeRequestsPanel({ projectId }: ChangeRequestsPanelProps) {
  const [requests, setRequests] = useState<BriefChangeRequest[]>(mockChangeRequests);
  const [selectedRequest, setSelectedRequest] = useState<BriefChangeRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [estimatedCost, setEstimatedCost] = useState<number>(0);
  const [estimatedTime, setEstimatedTime] = useState<number>(0);

  const filteredRequests = projectId 
    ? requests.filter(r => r.projectId === projectId)
    : requests;

  const pendingRequests = filteredRequests.filter(r => r.status === 'PENDING');
  const processedRequests = filteredRequests.filter(r => r.status !== 'PENDING');

  const handleApprove = (requestId: string) => {
    setRequests(requests.map(r => 
      r.id === requestId 
        ? {
            ...r,
            status: 'APPROVED',
            reviewedBy: 'admin-1',
            reviewedAt: new Date().toISOString(),
            adminNotes: reviewNotes,
            finalCostImpact: estimatedCost,
            finalTimeImpact: estimatedTime,
            implementedAt: new Date().toISOString(),
          }
        : r
    ));
    setSelectedRequest(null);
    setReviewNotes('');
    setEstimatedCost(0);
    setEstimatedTime(0);
  };

  const handleReject = (requestId: string, reason: string) => {
    setRequests(requests.map(r => 
      r.id === requestId 
        ? {
            ...r,
            status: 'REJECTED',
            reviewedBy: 'admin-1',
            reviewedAt: new Date().toISOString(),
            rejectionReason: reason,
          }
        : r
    ));
    setSelectedRequest(null);
  };

  const getImpactColor = (level: string) => {
    switch (level) {
      case 'MINOR': return 'text-green-600 bg-green-100';
      case 'MODERATE': return 'text-orange-600 bg-orange-100';
      case 'MAJOR': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-orange-600 bg-orange-100';
      case 'APPROVED': return 'text-green-600 bg-green-100';
      case 'REJECTED': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold text-gray-900">Change Requests</h3>
        <p className="text-gray-600">Zgłoszenia zmian w briefach projektów w trakcie realizacji</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-orange-50 border-2 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Oczekujące</p>
              <p className="text-3xl font-bold text-orange-600">{pendingRequests.length}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-600" />
          </div>
        </Card>
        <Card className="p-4 bg-green-50 border-2 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Zaakceptowane</p>
              <p className="text-3xl font-bold text-green-600">
                {processedRequests.filter(r => r.status === 'APPROVED').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </Card>
        <Card className="p-4 bg-red-50 border-2 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Odrzucone</p>
              <p className="text-3xl font-bold text-red-600">
                {processedRequests.filter(r => r.status === 'REJECTED').length}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </Card>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div>
          <h4 className="text-lg font-bold text-gray-900 mb-4">Do przeglądu</h4>
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <Card key={request.id} className="p-6 border-2 border-orange-200 bg-orange-50">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge className={getImpactColor(request.impactLevel)}>
                        {request.impactLevel}
                      </Badge>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                    <p className="font-bold text-gray-900">Projekt: {request.projectId}</p>
                    <p className="text-sm text-gray-600">
                      Zgłoszone przez: {request.requestedByName} • {new Date(request.requestedAt).toLocaleString('pl-PL')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div>
                    <p className="text-sm font-bold text-gray-700">Zmienione pola:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {request.changedFields.map((field) => (
                        <Badge key={field} variant="outline">{field}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Show changes */}
                  {Object.keys(request.oldValues).map((field) => (
                    <div key={field} className="bg-white rounded-lg p-3 border border-gray-200">
                      <p className="text-xs font-bold text-gray-600 mb-1">{field}</p>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <span className="text-xs text-red-600 font-bold">Stare:</span>
                          <span className="text-sm text-gray-700">{String(request.oldValues[field])}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-xs text-green-600 font-bold">Nowe:</span>
                          <span className="text-sm text-gray-900 font-medium">{String(request.newValues[field])}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Review Form */}
                <div className="bg-white rounded-lg p-4 border-2 border-indigo-200 space-y-3">
                  <p className="font-bold text-gray-900">Przegląd administratora</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Dodatkowy koszt (zł)
                      </label>
                      <input
                        type="number"
                        value={estimatedCost}
                        onChange={(e) => setEstimatedCost(Number(e.target.value))}
                        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-indigo-500"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Dodatkowy czas (dni)
                      </label>
                      <input
                        type="number"
                        value={estimatedTime}
                        onChange={(e) => setEstimatedTime(Number(e.target.value))}
                        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-indigo-500"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Komentarz do klienta
                    </label>
                    <textarea
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-indigo-500 resize-none"
                      rows={2}
                      placeholder="Opcjonalny komentarz..."
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(request.id)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Zaakceptuj
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Powód odrzucenia:');
                        if (reason) handleReject(request.id, reason);
                      }}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Odrzuć
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Processed Requests */}
      {processedRequests.length > 0 && (
        <div>
          <h4 className="text-lg font-bold text-gray-900 mb-4">Historia</h4>
          <div className="space-y-3">
            {processedRequests.map((request) => (
              <Card key={request.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(request.status)}>
                      {request.status}
                    </Badge>
                    <span className="text-sm text-gray-700">
                      <strong>{request.projectId}</strong> • {request.requestedByName} • 
                      {new Date(request.requestedAt).toLocaleDateString('pl-PL')}
                    </span>
                  </div>
                  {request.status === 'APPROVED' && (
                    <div className="flex items-center gap-4 text-sm">
                      {request.finalCostImpact !== undefined && request.finalCostImpact > 0 && (
                        <span className="text-green-600 font-medium">
                          +{request.finalCostImpact} zł
                        </span>
                      )}
                      {request.finalTimeImpact !== undefined && request.finalTimeImpact > 0 && (
                        <span className="text-orange-600 font-medium">
                          +{request.finalTimeImpact} dni
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredRequests.length === 0 && (
        <Card className="p-12 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Brak zgłoszeń zmian</p>
        </Card>
      )}
    </div>
  );
}
