/**
 * ADMIN CAPACITY TRIAGE
 * 
 * Handle orders that can't be auto-assigned due to PM capacity issues
 */

import { useState } from 'react';
import { AlertTriangle, Users, Clock, CheckCircle, XCircle, UserPlus } from 'lucide-react';
import { Order } from '../../types/core';
import { TalentProfile } from '../../types/userProfile';
import { calculateLoadScore, calculateCurrentCapacity, getMaxUnitsForPreference } from '../../services/pmLoadScoreService';
import { autoAssignPM, PMAssignmentResult } from '../../services/pmAssignmentService';
import { toast } from 'sonner';

type AdminCapacityTriageProps = {
  orders: Order[];
  availablePMs: TalentProfile[];
  language: 'pl' | 'en';
  onManualAssign: (orderId: string, pmId: string, override?: boolean) => Promise<void>;
  onReplanOrder: (orderId: string) => void;
};

type TriageOrder = {
  order: Order;
  assignmentResult: PMAssignmentResult;
  loadScore: ReturnType<typeof calculateLoadScore>;
  hoursWaiting: number;
};

export function AdminCapacityTriage({ 
  orders, 
  availablePMs, 
  language,
  onManualAssign,
  onReplanOrder
}: AdminCapacityTriageProps) {
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [selectedPM, setSelectedPM] = useState<string | null>(null);
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);

  // Find orders requiring triage (failed auto-assign)
  const triageOrders: TriageOrder[] = orders
    .filter(order => 
      order.productionManagerAssignmentStatus === 'FAILED' ||
      (order.productionManagerAssignmentStatus === 'PENDING' && !order.productionManagerId)
    )
    .map(order => {
      const assignmentResult = autoAssignPM(order, availablePMs, orders);
      const loadScore = calculateLoadScore(order);
      
      const createdAt = new Date(order.createdAt);
      const now = new Date();
      const hoursWaiting = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60));

      return {
        order,
        assignmentResult,
        loadScore,
        hoursWaiting
      };
    })
    .filter(item => item.assignmentResult.requiresAdminTriage)
    .sort((a, b) => b.hoursWaiting - a.hoursWaiting); // Sort by waiting time (longest first)

  const handleAssignWithOverride = async (orderId: string, pmId: string) => {
    try {
      await onManualAssign(orderId, pmId, true);
      toast.success(
        language === 'pl' ? 'PM przypisany z override' : 'PM assigned with override',
        {
          description: language === 'pl' 
            ? 'Capacity limit został nadpisany'
            : 'Capacity limit was overridden'
        }
      );
      setSelectedOrder(null);
      setSelectedPM(null);
      setShowOverrideConfirm(false);
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd przypisania' : 'Assignment error');
    }
  };

  if (triageOrders.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <div className="text-lg font-medium text-gray-900 mb-2">
          {language === 'pl' ? 'Brak projektów wymagających triage' : 'No projects requiring triage'}
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl'
            ? 'Wszystkie projekty zostały pomyślnie przypisane do PM'
            : 'All projects have been successfully assigned to PMs'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-red-900 mb-1">
              {language === 'pl' ? 'Admin Triage - Brak PM z capacity' : 'Admin Triage - No PM with capacity'}
            </div>
            <div className="text-sm text-red-700">
              {language === 'pl'
                ? `${triageOrders.length} projekt(ów) nie może być automatycznie przypisany z powodu braku dostępnych PM. Wymagana ręczna decyzja.`
                : `${triageOrders.length} project(s) cannot be auto-assigned due to lack of available PMs. Manual decision required.`}
            </div>
          </div>
        </div>
      </div>

      {/* Triage Queue */}
      <div className="space-y-4">
        {triageOrders.map(({ order, assignmentResult, loadScore, hoursWaiting }) => (
          <div 
            key={order.id}
            className="bg-white border-2 border-orange-300 rounded-lg overflow-hidden"
          >
            {/* Order Header */}
            <div className="px-6 py-4 bg-orange-50 border-b border-orange-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-lg font-semibold text-gray-900">
                      {order.orderNumber}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      loadScore.capacityUnits >= 4 ? 'bg-red-100 text-red-700' :
                      loadScore.capacityUnits === 3 ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {loadScore.capacityUnits} units
                    </div>
                    <div className="flex items-center gap-1 text-sm text-orange-700">
                      <Clock className="w-4 h-4" />
                      <span>{hoursWaiting}h {language === 'pl' ? 'oczekuje' : 'waiting'}</span>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    {order.packageName} • {order.clientName}
                  </div>

                  {order.shootDate && (
                    <div className="text-sm text-gray-500 mt-1">
                      {language === 'pl' ? 'Data realizacji:' : 'Shoot date:'}{' '}
                      {new Date(order.shootDate).toLocaleDateString()}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-sm text-gray-600">{language === 'pl' ? 'Wartość:' : 'Value:'}</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {order.totalPrice?.toLocaleString()} {order.currency}
                  </div>
                </div>
              </div>
            </div>

            {/* Load Score Breakdown */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div className="text-xs font-medium text-gray-600 mb-2">
                {language === 'pl' ? 'Punktacja obciążenia:' : 'Load score breakdown:'}
              </div>
              <div className="grid grid-cols-5 gap-2 text-xs">
                <div className="text-center p-2 bg-white border border-gray-200 rounded">
                  <div className="font-semibold text-gray-900">{loadScore.projectType}</div>
                  <div className="text-gray-500">Type</div>
                </div>
                <div className="text-center p-2 bg-white border border-gray-200 rounded">
                  <div className="font-semibold text-gray-900">{loadScore.deadline}</div>
                  <div className="text-gray-500">Deadline</div>
                </div>
                <div className="text-center p-2 bg-white border border-gray-200 rounded">
                  <div className="font-semibold text-gray-900">{loadScore.teamCoordination}</div>
                  <div className="text-gray-500">Team</div>
                </div>
                <div className="text-center p-2 bg-white border border-gray-200 rounded">
                  <div className="font-semibold text-gray-900">{loadScore.feedbackApprovals}</div>
                  <div className="text-gray-500">Feedback</div>
                </div>
                <div className="text-center p-2 bg-white border border-gray-200 rounded">
                  <div className="font-semibold text-gray-900">{loadScore.missingInputs}</div>
                  <div className="text-gray-500">Missing</div>
                </div>
              </div>
            </div>

            {/* Recommended Actions */}
            <div className="px-6 py-4">
              <div className="text-sm font-medium text-gray-700 mb-3">
                {language === 'pl' ? 'Rekomendowane akcje:' : 'Recommended actions:'}
              </div>

              <div className="space-y-2">
                {assignmentResult.recommendedActions?.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (action.type === 'OVERRIDE_CAPACITY') {
                        setSelectedOrder(order.id);
                        // Show PM selection for override
                      } else if (action.type === 'REPLAN_TIMELINE') {
                        onReplanOrder(order.id);
                      }
                    }}
                    className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      {action.type === 'ASSIGN_SECOND_PM' && <Users className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />}
                      {action.type === 'ASSIGN_MENTOR' && <UserPlus className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />}
                      {action.type === 'OVERRIDE_CAPACITY' && <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />}
                      {action.type === 'REPLAN_TIMELINE' && <Clock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                      {action.type === 'HIRE_PM' && <UserPlus className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                      
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 text-sm">{action.label}</div>
                        <div className="text-xs text-gray-600 mt-0.5">{action.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* PM Selection for Override */}
              {selectedOrder === order.id && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="text-sm font-medium text-amber-900 mb-3">
                    {language === 'pl' ? 'Wybierz PM (override capacity):' : 'Select PM (override capacity):'}
                  </div>
                  
                  <select
                    value={selectedPM || ''}
                    onChange={(e) => setSelectedPM(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3"
                  >
                    <option value="">
                      {language === 'pl' ? 'Wybierz PM...' : 'Select PM...'}
                    </option>
                    {availablePMs.map(pm => {
                      const capacity = calculateCurrentCapacity(pm.userId, orders);
                      const maxUnits = pm.pmMaxUnits || getMaxUnitsForPreference(pm.pmCapacityPreference || 'BALANCED');
                      return (
                        <option key={pm.userId} value={pm.userId}>
                          {pm.firstName} {pm.lastName} ({capacity.currentUnits}/{maxUnits} units)
                        </option>
                      );
                    })}
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedOrder(null);
                        setSelectedPM(null);
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      {language === 'pl' ? 'Anuluj' : 'Cancel'}
                    </button>
                    <button
                      onClick={() => {
                        if (selectedPM) {
                          setShowOverrideConfirm(true);
                        }
                      }}
                      disabled={!selectedPM}
                      className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
                    >
                      {language === 'pl' ? 'Przypisz z override' : 'Assign with override'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Override Confirmation Modal */}
      {showOverrideConfirm && selectedOrder && selectedPM && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {language === 'pl' ? 'Potwierdź override' : 'Confirm override'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Czy na pewno chcesz przypisać ten projekt mimo przekroczenia capacity limit? PM zostanie powiadomiony o zwiększonym obciążeniu.'
                    : 'Are you sure you want to assign this project despite exceeding capacity limit? PM will be notified about increased workload.'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowOverrideConfirm(false);
                  setSelectedOrder(null);
                  setSelectedPM(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {language === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                onClick={() => handleAssignWithOverride(selectedOrder, selectedPM)}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                {language === 'pl' ? 'Potwierdź override' : 'Confirm override'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
