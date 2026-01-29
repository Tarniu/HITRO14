/**
 * WITHDRAW REQUESTS ALERT - Alert dla PM o prośbach o wycofanie
 * 
 * Pokazuje Production Managerowi banner/alert o oczekujących
 * prośbach talentów o wycofanie z projektów.
 */

import { TalentProjectAssignment } from '../../types/core';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  AlertCircle,
  Clock,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';

type WithdrawRequestsAlertProps = {
  pendingRequests: TalentProjectAssignment[]; // Status = WITHDRAW_REQUESTED
  onReviewRequest: (assignment: TalentProjectAssignment) => void;
};

export function WithdrawRequestsAlert({
  pendingRequests,
  onReviewRequest,
}: WithdrawRequestsAlertProps) {
  if (pendingRequests.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                🚨 {pendingRequests.length} {pendingRequests.length === 1 ? 'prośba' : 'prośby'} o wycofanie z projektu
              </h3>
              <p className="text-gray-700">
                {pendingRequests.length === 1 
                  ? 'Talent prosi o wycofanie z projektu. Rozpatrz prośbę i podejmij decyzję.'
                  : 'Talenty proszą o wycofanie z projektów. Rozpatrz prośby i podejmij decyzje.'
                }
              </p>
            </div>
          </div>

          {/* List of requests */}
          <div className="space-y-3">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-lg p-4 border border-orange-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {request.talentAvatar ? (
                        <img
                          src={request.talentAvatar}
                          alt={request.talentName}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-500" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-gray-900">{request.talentName}</p>
                        <p className="text-sm text-gray-600">
                          {request.role} • {request.projectName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {request.withdrawRequestedAt && 
                            new Date(request.withdrawRequestedAt).toLocaleDateString('pl-PL', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          }
                        </span>
                      </div>
                      <div>
                        Powód: <strong>{getReasonLabel(request.withdrawReason)}</strong>
                      </div>
                    </div>

                    {request.withdrawReasonText && (
                      <p className="text-sm text-gray-700 bg-gray-50 rounded p-2 mb-2 line-clamp-2">
                        "{request.withdrawReasonText}"
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Zadań: {request.assignedTaskIds.length}</span>
                      {request.hasOverdueTasks && (
                        <span className="text-red-600 font-medium">
                          ⚠️ {request.overdueTasksCount} po terminie
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => onReviewRequest(request)}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    Rozpatrz
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Helper to get reason label
function getReasonLabel(reason?: string): string {
  const labels: Record<string, string> = {
    ILLNESS_HOSPITALIZATION: 'Choroba/hospitalizacja',
    EMERGENCY: 'Zdarzenie losowe',
    SCHEDULE_CONFLICT: 'Konflikt terminów',
    LACK_COMPETENCE: 'Brak kompetencji',
    OTHER: 'Inny',
  };
  
  return reason ? labels[reason] || reason : 'Nie podano';
}
