/**
 * PM WORKLOG TRACKING & RECONCILIATION
 * 
 * Interface for Production Managers to track actual hours vs planned,
 * confirm worklogs, and reconcile costs post-production.
 */

import React, { useState } from 'react';
import { Clock, AlertCircle, CheckCircle, TrendingUp, DollarSign, Calendar, User, Edit2, Eye, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  WorklogEntry,
  WorklogStatus,
  WorklogSummary,
  WorklogConfirmationRequest,
  WorklogDispute,
  VARIANCE_THRESHOLDS,
} from '../../types/worklog';
import {
  CostCalculationResult,
  ReconciliationResult,
  CostCalculationInput,
} from '../../types/cost-engine';
import { B2B_FILM_POLICY } from '../../types/surcharge-policy';
import { calculateCost, reconcileCosts } from '../../utils/cost-engine';
import { useI18n } from '../../contexts/I18nContext';

// ============================================================================
// PM WORKLOG DASHBOARD
// ============================================================================

interface PMWorklogDashboardProps {
  orderId: string;
  orderTitle: string;
}

export function PMWorklogDashboard({ orderId, orderTitle }: PMWorklogDashboardProps) {
  const { t, currency } = useI18n();
  const [activeTab, setActiveTab] = useState<'pending' | 'confirmed' | 'disputed' | 'reconciled'>('pending');
  
  // Mock data - in production, fetch from Supabase
  const mockWorklogs: WorklogEntry[] = [
    {
      id: 'wl-1',
      orderId,
      taskId: 'task-shoot-1',
      talentId: 'talent-1',
      talentName: 'Anna Kowalska',
      talentRole: 'Camera Operator',
      date: '2026-01-15',
      plannedStartTime: '09:00',
      plannedEndTime: '17:00',
      plannedBreakMinutes: 60,
      plannedTotalHours: 7,
      actualStartTime: '08:45',
      actualEndTime: '18:30',
      actualBreakMinutes: 45,
      actualTotalHours: 9,
      varianceHours: 2,
      variancePercentage: 28.6,
      status: 'PENDING_CONFIRMATION',
      talentConfirmed: true,
      talentConfirmedAt: '2026-01-15T19:00:00Z',
      pmConfirmed: false,
      clientConfirmed: false,
      talentNotes: 'Extended shoot due to weather delays. Wrapped at 18:30.',
      plannedCost: 700,
      actualCost: 900,
      costDifference: 200,
      createdAt: '2026-01-10T10:00:00Z',
      updatedAt: '2026-01-15T19:00:00Z',
      reconciled: false,
    },
    {
      id: 'wl-2',
      orderId,
      talentId: 'talent-2',
      talentName: 'Jan Nowak',
      talentRole: 'Sound Technician',
      date: '2026-01-15',
      plannedStartTime: '09:00',
      plannedEndTime: '17:00',
      plannedBreakMinutes: 60,
      plannedTotalHours: 7,
      actualStartTime: '09:00',
      actualEndTime: '17:00',
      actualBreakMinutes: 60,
      actualTotalHours: 7,
      varianceHours: 0,
      variancePercentage: 0,
      status: 'CONFIRMED',
      talentConfirmed: true,
      talentConfirmedAt: '2026-01-15T18:00:00Z',
      pmConfirmed: true,
      pmConfirmedAt: '2026-01-16T09:00:00Z',
      clientConfirmed: false,
      plannedCost: 560,
      actualCost: 560,
      costDifference: 0,
      createdAt: '2026-01-10T10:00:00Z',
      updatedAt: '2026-01-16T09:00:00Z',
      reconciled: false,
    },
  ];
  
  const summary: WorklogSummary = {
    orderId,
    orderTitle,
    totalPlannedHours: 14,
    totalActualHours: 16,
    totalVarianceHours: 2,
    variancePercentage: 14.3,
    totalPlannedCost: 1260,
    totalActualCost: 1460,
    totalCostDifference: 200,
    statusBreakdown: {
      planned: 0,
      inProgress: 0,
      pendingConfirmation: 1,
      confirmed: 1,
      disputed: 0,
      reconciled: 0,
    },
    talentBreakdown: mockWorklogs.map((wl) => ({
      talentId: wl.talentId,
      talentName: wl.talentName,
      plannedHours: wl.plannedTotalHours,
      actualHours: wl.actualTotalHours || 0,
      varianceHours: wl.varianceHours || 0,
      plannedCost: wl.plannedCost || 0,
      actualCost: wl.actualCost || 0,
    })),
    hasDisputes: false,
    hasSignificantVariance: true,
    needsReconciliation: true,
  };
  
  const filteredWorklogs = mockWorklogs.filter((wl) => {
    if (activeTab === 'pending') return wl.status === 'PENDING_CONFIRMATION';
    if (activeTab === 'confirmed') return wl.status === 'CONFIRMED';
    if (activeTab === 'disputed') return wl.status === 'DISPUTED';
    if (activeTab === 'reconciled') return wl.status === 'RECONCILED';
    return true;
  });
  
  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Worklog Tracking</h2>
            <p className="text-sm text-gray-500 mt-1">{orderTitle}</p>
          </div>
          
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Export timesheet
          </Button>
        </div>
        
        <div className="grid grid-cols-4 gap-4">
          <SummaryCard
            label="Total hours"
            value={`${summary.totalActualHours}h / ${summary.totalPlannedHours}h`}
            variance={summary.totalVarianceHours}
            icon={Clock}
            color="blue"
          />
          <SummaryCard
            label="Total cost"
            value={`${summary.totalActualCost} ${currency}`}
            variance={summary.totalCostDifference}
            icon={DollarSign}
            color="green"
          />
          <SummaryCard
            label="Variance"
            value={`${summary.variancePercentage.toFixed(1)}%`}
            variance={summary.totalVarianceHours}
            icon={TrendingUp}
            color="amber"
          />
          <SummaryCard
            label="Pending"
            value={summary.statusBreakdown.pendingConfirmation.toString()}
            icon={AlertCircle}
            color="orange"
          />
        </div>
        
        {summary.hasSignificantVariance && (
          <Alert className="mt-4 bg-amber-50 border-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-sm text-amber-800">
              Significant variance detected ({summary.variancePercentage.toFixed(1)}% / +{summary.totalCostDifference} {currency}).
              Review and reconcile worklogs before final billing.
            </AlertDescription>
          </Alert>
        )}
      </Card>
      
      {/* Worklog Entries */}
      <Card>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <div className="border-b px-6 pt-4">
            <TabsList>
              <TabsTrigger value="pending" className="gap-2">
                Pending
                <Badge variant="secondary">{summary.statusBreakdown.pendingConfirmation}</Badge>
              </TabsTrigger>
              <TabsTrigger value="confirmed" className="gap-2">
                Confirmed
                <Badge variant="secondary">{summary.statusBreakdown.confirmed}</Badge>
              </TabsTrigger>
              <TabsTrigger value="disputed" className="gap-2">
                Disputed
                <Badge variant="secondary">{summary.statusBreakdown.disputed}</Badge>
              </TabsTrigger>
              <TabsTrigger value="reconciled" className="gap-2">
                Reconciled
                <Badge variant="secondary">{summary.statusBreakdown.reconciled}</Badge>
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value={activeTab} className="p-6 space-y-3">
            {filteredWorklogs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No worklogs in this category
              </div>
            ) : (
              filteredWorklogs.map((worklog) => (
                <WorklogCard key={worklog.id} worklog={worklog} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

// ============================================================================
// SUMMARY CARD
// ============================================================================

interface SummaryCardProps {
  label: string;
  value: string;
  variance?: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'amber' | 'orange';
}

function SummaryCard({ label, value, variance, icon: Icon, color }: SummaryCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    orange: 'bg-orange-50 text-orange-600',
  };
  
  return (
    <div className="flex items-start gap-3">
      <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <div className="text-sm text-gray-500">{label}</div>
        <div className="text-lg font-bold text-gray-900 mt-0.5">{value}</div>
        {variance !== undefined && variance !== 0 && (
          <div className={`text-xs mt-1 ${variance > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            {variance > 0 ? '+' : ''}{variance}h variance
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// WORKLOG CARD
// ============================================================================

function WorklogCard({ worklog }: { worklog: WorklogEntry }) {
  const { currency } = useI18n();
  const [showDetails, setShowDetails] = useState(false);
  const [showReconcile, setShowReconcile] = useState(false);
  
  const varianceSeverity =
    Math.abs(worklog.variancePercentage || 0) > VARIANCE_THRESHOLDS.HIGH
      ? 'HIGH'
      : Math.abs(worklog.variancePercentage || 0) > VARIANCE_THRESHOLDS.MEDIUM
      ? 'MEDIUM'
      : 'LOW';
  
  const severityColors = {
    LOW: 'text-green-600 bg-green-50',
    MEDIUM: 'text-amber-600 bg-amber-50',
    HIGH: 'text-red-600 bg-red-50',
  };
  
  return (
    <>
      <div className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="p-2 bg-gray-100 rounded-lg">
              <User className="h-5 w-5 text-gray-600" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900">{worklog.talentName}</span>
                <Badge variant="outline" className="text-xs">
                  {worklog.talentRole}
                </Badge>
                <WorklogStatusBadge status={worklog.status} />
              </div>
              
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(worklog.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span className="line-through opacity-60">
                    {worklog.plannedStartTime}-{worklog.plannedEndTime}
                  </span>
                  {worklog.actualStartTime && (
                    <span className="font-medium ml-1">
                      {worklog.actualStartTime}-{worklog.actualEndTime}
                    </span>
                  )}
                </div>
              </div>
              
              {worklog.talentNotes && (
                <div className="mt-2 text-sm text-gray-600 italic">
                  "{worklog.talentNotes}"
                </div>
              )}
              
              {/* Confirmations */}
              <div className="flex items-center gap-3 mt-3">
                <ConfirmationBadge
                  label="Talent"
                  confirmed={worklog.talentConfirmed}
                  confirmedAt={worklog.talentConfirmedAt}
                />
                <ConfirmationBadge
                  label="PM"
                  confirmed={worklog.pmConfirmed}
                  confirmedAt={worklog.pmConfirmedAt}
                />
                <ConfirmationBadge
                  label="Client"
                  confirmed={worklog.clientConfirmed}
                  confirmedAt={worklog.clientConfirmedAt}
                />
              </div>
            </div>
          </div>
          
          {/* Cost & Variance */}
          <div className="text-right space-y-2">
            <div>
              <div className="text-xs text-gray-500">Actual cost</div>
              <div className="text-lg font-bold text-gray-900">
                {worklog.actualCost} {currency}
              </div>
            </div>
            
            {worklog.varianceHours !== 0 && (
              <Badge className={severityColors[varianceSeverity]}>
                {worklog.varianceHours! > 0 ? '+' : ''}
                {worklog.varianceHours}h ({worklog.variancePercentage?.toFixed(1)}%)
              </Badge>
            )}
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDetails(true)}
          >
            <Eye className="h-4 w-4 mr-2" />
            View details
          </Button>
          
          {worklog.status === 'PENDING_CONFIRMATION' && !worklog.pmConfirmed && (
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirm worklog
            </Button>
          )}
          
          {worklog.status === 'CONFIRMED' && !worklog.reconciled && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReconcile(true)}
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Reconcile costs
            </Button>
          )}
        </div>
      </div>
      
      {/* Details Modal */}
      {showDetails && (
        <WorklogDetailsModal
          worklog={worklog}
          onClose={() => setShowDetails(false)}
        />
      )}
      
      {/* Reconciliation Modal */}
      {showReconcile && (
        <ReconciliationModal
          worklog={worklog}
          onClose={() => setShowReconcile(false)}
        />
      )}
    </>
  );
}

// ============================================================================
// WORKLOG STATUS BADGE
// ============================================================================

function WorklogStatusBadge({ status }: { status: WorklogStatus }) {
  const config = {
    PLANNED: { label: 'Planned', color: 'bg-gray-100 text-gray-700' },
    IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    PENDING_CONFIRMATION: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
    CONFIRMED: { label: 'Confirmed', color: 'bg-green-100 text-green-700' },
    DISPUTED: { label: 'Disputed', color: 'bg-red-100 text-red-700' },
    RECONCILED: { label: 'Reconciled', color: 'bg-purple-100 text-purple-700' },
    CANCELLED: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' },
  };
  
  const { label, color } = config[status];
  
  return (
    <Badge className={`${color} text-xs`}>
      {label}
    </Badge>
  );
}

// ============================================================================
// CONFIRMATION BADGE
// ============================================================================

function ConfirmationBadge({
  label,
  confirmed,
  confirmedAt,
}: {
  label: string;
  confirmed: boolean;
  confirmedAt?: string;
}) {
  return (
    <div className="flex items-center gap-1 text-xs">
      {confirmed ? (
        <>
          <CheckCircle className="h-3 w-3 text-green-600" />
          <span className="text-green-600 font-medium">{label} ✓</span>
        </>
      ) : (
        <>
          <div className="h-3 w-3 rounded-full border-2 border-gray-300" />
          <span className="text-gray-400">{label}</span>
        </>
      )}
    </div>
  );
}

// ============================================================================
// WORKLOG DETAILS MODAL
// ============================================================================

function WorklogDetailsModal({
  worklog,
  onClose,
}: {
  worklog: WorklogEntry;
  onClose: () => void;
}) {
  const { currency } = useI18n();
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Worklog Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Talent Info */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Talent</div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{worklog.talentName}</span>
              <Badge variant="outline">{worklog.talentRole}</Badge>
            </div>
          </div>
          
          {/* Time Comparison */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-700 mb-3">Planned</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Start:</span>
                  <span className="font-medium">{worklog.plannedStartTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">End:</span>
                  <span className="font-medium">{worklog.plannedEndTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Break:</span>
                  <span className="font-medium">{worklog.plannedBreakMinutes} min</span>
                </div>
                <div className="flex justify-between pt-2 border-t font-semibold">
                  <span>Total:</span>
                  <span>{worklog.plannedTotalHours}h</span>
                </div>
              </div>
            </div>
            
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="text-sm font-medium text-gray-700 mb-3">Actual</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Start:</span>
                  <span className="font-medium">{worklog.actualStartTime || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">End:</span>
                  <span className="font-medium">{worklog.actualEndTime || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Break:</span>
                  <span className="font-medium">{worklog.actualBreakMinutes || 0} min</span>
                </div>
                <div className="flex justify-between pt-2 border-t font-semibold">
                  <span>Total:</span>
                  <span>{worklog.actualTotalHours || 0}h</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Cost Comparison */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Cost Impact</div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Planned cost:</span>
                <span className="font-medium">{worklog.plannedCost} {currency}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Actual cost:</span>
                <span className="font-medium">{worklog.actualCost} {currency}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t">
                <span className="font-semibold">Difference:</span>
                <span className={`font-semibold ${(worklog.costDifference || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {(worklog.costDifference || 0) > 0 ? '+' : ''}
                  {worklog.costDifference} {currency}
                </span>
              </div>
            </div>
          </div>
          
          {/* Notes */}
          {worklog.talentNotes && (
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">Talent notes</div>
              <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                {worklog.talentNotes}
              </div>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// RECONCILIATION MODAL
// ============================================================================

function ReconciliationModal({
  worklog,
  onClose,
}: {
  worklog: WorklogEntry;
  onClose: () => void;
}) {
  const { currency } = useI18n();
  const [reconciling, setReconciling] = useState(false);
  const [result, setResult] = useState<ReconciliationResult | null>(null);
  
  const handleReconcile = async () => {
    setReconciling(true);
    
    // Mock reconciliation calculation
    const plannedInput: CostCalculationInput = {
      date: worklog.date,
      startTime: worklog.plannedStartTime,
      endTime: worklog.plannedEndTime,
      timezone: 'Europe/Warsaw',
      requiresTravel: false,
      requiresOvernight: false,
      talentId: worklog.talentId,
      talentBaseRateHourly: 100, // Mock
      talentRole: worklog.talentRole,
      policyTemplate: 'B2B_FILM',
      policy: B2B_FILM_POLICY,
      isWeekend: false,
      isHoliday: false,
    };
    
    const actualInput: CostCalculationInput = {
      ...plannedInput,
      startTime: worklog.actualStartTime || worklog.plannedStartTime,
      endTime: worklog.actualEndTime || worklog.plannedEndTime,
    };
    
    try {
      const reconciliationResult = await reconcileCosts(
        worklog.orderId,
        plannedInput,
        actualInput,
        worklog.taskId
      );
      
      setResult(reconciliationResult);
    } catch (error) {
      console.error('Reconciliation failed:', error);
    } finally {
      setReconciling(false);
    }
  };
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cost Reconciliation</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {!result ? (
            <>
              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-sm text-blue-800">
                  Compare planned vs actual costs. If variance exceeds 100 PLN, a Change Order will be created for client approval.
                </AlertDescription>
              </Alert>
              
              <div className="text-center py-8">
                <Button
                  onClick={handleReconcile}
                  disabled={reconciling}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {reconciling ? 'Calculating...' : 'Calculate reconciliation'}
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Reconciliation Result */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Reconciliation Summary</h3>
                  <Badge
                    className={
                      result.resolution === 'NO_CHANGE'
                        ? 'bg-green-100 text-green-700'
                        : result.resolution === 'CHARGE_CLIENT'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-blue-100 text-blue-700'
                    }
                  >
                    {result.resolution.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600 mb-1">Hours variance</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {result.difference.hours > 0 ? '+' : ''}
                      {result.difference.hours.toFixed(1)}h
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600 mb-1">Cost variance</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {result.difference.amount > 0 ? '+' : ''}
                      {result.difference.amount.toFixed(0)} {currency}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600 mb-1">Percentage</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {result.difference.percentage > 0 ? '+' : ''}
                      {result.difference.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Required */}
              {result.resolution === 'CHARGE_CLIENT' && result.postShootChangeOrder && (
                <Alert className="bg-amber-50 border-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-sm text-amber-800">
                    <div className="font-semibold mb-2">Additional charge required</div>
                    <div className="mb-2">{result.postShootChangeOrder.description}</div>
                    <div className="font-semibold">
                      Amount: +{result.additionalChargeAmount} {currency}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
              
              {result.resolution === 'REFUND_CLIENT' && (
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm text-blue-800">
                    <div className="font-semibold mb-2">Refund required</div>
                    <div>
                      Client overpaid by {result.refundAmount} {currency}. A refund will be processed.
                    </div>
                  </AlertDescription>
                </Alert>
              )}
              
              {result.resolution === 'NO_CHANGE' && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-sm text-green-800">
                    Cost variance is minimal (within tolerance). No additional charges or refunds required.
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {result ? 'Close' : 'Cancel'}
          </Button>
          
          {result && result.resolution === 'CHARGE_CLIENT' && (
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Create Change Order
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
