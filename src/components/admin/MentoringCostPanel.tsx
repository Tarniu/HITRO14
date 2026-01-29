/**
 * MENTORING COST PANEL
 * 
 * Panel dla PM/Admin do zarządzania sesjami mentoringowymi
 * Pokazuje koszty, wymaga zatwierdzenia
 */

import { useState } from 'react';
import { MentorSession, Order } from '../../types/core';
import { 
  formatSessionStatus, 
  getSessionStatusColor, 
  formatSessionDuration 
} from '../../services/mentorSessionService';
import { 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  User, 
  Calendar,
  Clock,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

type MentoringCostPanelProps = {
  order: Order;
  mentoringSessions: MentorSession[];
  onApproveSession: (session: MentorSession, chargeClient: boolean) => void;
  onRejectSession: (session: MentorSession, reason: string) => void;
  currencySymbol?: string;
};

export function MentoringCostPanel({
  order,
  mentoringSessions,
  onApproveSession,
  onRejectSession,
  currencySymbol = 'zł'
}: MentoringCostPanelProps) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [chargeClient, setChargeClient] = useState<Record<string, boolean>>({});
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingSessionId, setRejectingSessionId] = useState<string | null>(null);
  
  // Filter pending sessions
  const pendingSessions = mentoringSessions.filter(s => s.status === 'PROPOSED');
  const approvedSessions = mentoringSessions.filter(s => 
    s.status !== 'PROPOSED' && s.status !== 'CANCELED'
  );
  
  // Calculate totals
  const totalInternalCost = mentoringSessions.reduce((sum, s) => 
    sum + (s.status !== 'CANCELED' ? s.totalInternalCost : 0), 0
  );
  const totalClientCharged = mentoringSessions.reduce((sum, s) => 
    sum + (s.isClientCharged && s.status !== 'CANCELED' ? (s.priceToClient || 0) : 0), 0
  );
  const totalHitroSponsored = mentoringSessions.reduce((sum, s) => 
    sum + (s.isSponsoredByHitro && s.status !== 'CANCELED' ? s.totalInternalCost : 0), 0
  );
  
  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <User className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Mentoring & Support</h3>
            <p className="text-sm text-gray-600">
              {mentoringSessions.length} {mentoringSessions.length === 1 ? 'sesja' : 'sesje/sesji'}
            </p>
          </div>
        </div>
        
        {/* Summary Stats */}
        <div className="flex gap-4 text-sm">
          <div className="text-right">
            <p className="text-gray-600">Internal cost:</p>
            <p className="font-bold text-gray-900">{totalInternalCost} {currencySymbol}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">Client charged:</p>
            <p className="font-bold text-indigo-600">{totalClientCharged} {currencySymbol}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">HITRO sponsored:</p>
            <p className="font-bold text-purple-600">{totalHitroSponsored} {currencySymbol}</p>
          </div>
        </div>
      </div>
      
      {/* No sessions */}
      {mentoringSessions.length === 0 && (
        <div className="text-center py-8">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Brak sesji mentoringowych w tym projekcie</p>
        </div>
      )}
      
      {/* Pending Sessions (require approval) */}
      {pendingSessions.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-orange-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Wymagają zatwierdzenia ({pendingSessions.length})
          </h4>
          
          <div className="space-y-3">
            {pendingSessions.map(session => {
              const isExpanded = expandedSessionId === session.id;
              const isRejecting = rejectingSessionId === session.id;
              const shouldChargeClient = chargeClient[session.id] || false;
              
              return (
                <div
                  key={session.id}
                  className="border-2 border-orange-300 rounded-lg bg-orange-50 p-4"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-semibold text-gray-900">
                          {session.menteeTalentName} → {session.mentorTalentName}
                        </h5>
                        <Badge className="bg-orange-600 text-white text-xs">
                          Nowy request
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Problem:</strong> {session.problemDescription}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatSessionDuration(session.durationMinutes)}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {session.totalInternalCost} {currencySymbol} (internal)
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {!isRejecting ? (
                    <>
                      {/* Charge Client Checkbox */}
                      <div className="bg-white rounded-lg p-3 mb-3">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={shouldChargeClient}
                            onChange={(e) => setChargeClient({
                              ...chargeClient,
                              [session.id]: e.target.checked
                            })}
                            className="mt-0.5"
                          />
                          <div className="flex-1">
                            <span className="text-sm font-medium text-gray-900">
                              Obciążyć klienta kosztami sesji
                            </span>
                            <p className="text-xs text-gray-600 mt-1">
                              {shouldChargeClient ? (
                                <>
                                  Klient zapłaci: <strong>{Math.round(session.totalInternalCost * 1.3)} {currencySymbol}</strong> (30% markup)
                                  {session.requiresClientApproval && (
                                    <span className="text-orange-600 ml-1">
                                      - wymaga akceptacji klienta
                                    </span>
                                  )}
                                </>
                              ) : (
                                <>HITRO sponsoruje (koszt wewnętrzny: {session.totalInternalCost} {currencySymbol})</>
                              )}
                            </p>
                          </div>
                        </label>
                      </div>
                      
                      {/* Approval Buttons */}
                      <div className="flex gap-2">
                        <Button
                          onClick={() => onApproveSession(session, shouldChargeClient)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Zatwierdź sesję
                        </Button>
                        <Button
                          onClick={() => setRejectingSessionId(session.id)}
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50"
                          size="sm"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Odrzuć
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Reject Form */}
                      <div className="bg-white rounded-lg p-3 mb-3">
                        <label className="text-sm font-medium text-gray-900 mb-2 block">
                          Powód odrzucenia:
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          rows={2}
                          placeholder="Np. 'Brak budżetu', 'Talent powinien sam to opanować', etc."
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => {
                            if (rejectReason.trim()) {
                              onRejectSession(session, rejectReason);
                              setRejectingSessionId(null);
                              setRejectReason('');
                            }
                          }}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium"
                          size="sm"
                          disabled={!rejectReason.trim()}
                        >
                          Potwierdź odrzucenie
                        </Button>
                        <Button
                          onClick={() => {
                            setRejectingSessionId(null);
                            setRejectReason('');
                          }}
                          variant="ghost"
                          size="sm"
                        >
                          Anuluj
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Approved/Completed Sessions */}
      {approvedSessions.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Historia sesji ({approvedSessions.length})
          </h4>
          
          <div className="space-y-2">
            {approvedSessions.map(session => (
              <div
                key={session.id}
                className="border border-gray-200 rounded-lg p-3 bg-white"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {session.menteeTalentName} → {session.mentorTalentName}
                      </span>
                      <Badge className={getSessionStatusColor(session.status)}>
                        {formatSessionStatus(session.status)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span>{formatSessionDuration(session.durationMinutes)}</span>
                      {session.scheduledAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(session.scheduledAt).toLocaleDateString('pl-PL')}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        {session.totalInternalCost} {currencySymbol}
                        {session.isSponsoredByHitro && (
                          <span className="text-purple-600 ml-1">(HITRO)</span>
                        )}
                        {session.isClientCharged && (
                          <span className="text-indigo-600 ml-1">(Client: {session.priceToClient} {currencySymbol})</span>
                        )}
                      </span>
                    </div>
                  </div>
                  
                  {session.meetingLink && session.status === 'SCHEDULED' && (
                    <Button
                      as="a"
                      href={session.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="sm"
                      variant="ghost"
                      className="text-indigo-600"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                
                {/* Show outcome if completed */}
                {session.status === 'COMPLETED' && session.mentorRecommendations && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-600 mb-1">
                      <strong>Outcome:</strong> Confidence {session.taskConfidenceBeforeSession}% → {session.taskConfidenceAfterSession}% 
                      {session.taskRiskReduction && ` (risk -${session.taskRiskReduction}%)`}
                    </p>
                    {session.sessionRating && (
                      <p className="text-xs text-gray-600">
                        <strong>Rating:</strong> {'⭐'.repeat(session.sessionRating)}/5
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
