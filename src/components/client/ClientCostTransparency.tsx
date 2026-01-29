/**
 * CLIENT COST TRANSPARENCY & CHANGE ORDER APPROVAL
 * 
 * Transparent cost breakdown for clients with Change Order approval flows.
 * Shows surcharge breakdown with legal basis and alternative options.
 */

import React, { useState } from 'react';
import {
  DollarSign,
  Clock,
  Calendar,
  MapPin,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  TrendingUp,
  Eye,
  FileText,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Separator } from '../ui/separator';
import {
  ChangeOrderItem,
  CostCalculationResult,
  CostImpactPreview as CostImpactPreviewType,
} from '../../types/cost-engine';
import { SurchargePolicy, B2B_FILM_POLICY } from '../../types/surcharge-policy';
import { useI18n } from '../../contexts/I18nContext';

// ============================================================================
// CLIENT COST BREAKDOWN PANEL
// ============================================================================

interface ClientCostBreakdownProps {
  orderId: string;
  orderTitle: string;
  costCalculation: CostCalculationResult;
  onApproveChangeOrder?: (changeOrderId: string) => void;
  onRejectChangeOrder?: (changeOrderId: string, reason: string) => void;
  showDetailedExplanation?: boolean;
}

export function ClientCostBreakdown({
  orderId,
  orderTitle,
  costCalculation,
  onApproveChangeOrder,
  onRejectChangeOrder,
  showDetailedExplanation = true,
}: ClientCostBreakdownProps) {
  const { t, currency } = useI18n();
  const [selectedChangeOrder, setSelectedChangeOrder] = useState<ChangeOrderItem | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  
  const { clientCharge, input, hourlyBreakdown, explanation } = costCalculation;
  const pendingChangeOrders = clientCharge.changeOrderItems.filter((co) => co.status === 'PENDING');
  const hasChangeOrders = pendingChangeOrders.length > 0;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Cost Breakdown</h2>
            <p className="text-sm text-gray-500 mt-1">{orderTitle}</p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowExplanation(true)}
          >
            <FileText className="h-4 w-4 mr-2" />
            View detailed explanation
          </Button>
        </div>
        
        {/* Total Cost */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">Total project cost</div>
              <div className="text-4xl font-bold text-gray-900">
                {clientCharge.grandTotal.toFixed(0)} {currency}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-sm text-gray-600">Base cost</div>
              <div className="text-lg font-semibold text-gray-700">
                {clientCharge.baseCharge.toFixed(0)} {currency}
              </div>
              {clientCharge.totalSurcharges > 0 && (
                <>
                  <div className="text-sm text-orange-600 mt-1">Additional surcharges</div>
                  <div className="text-lg font-semibold text-orange-600">
                    +{clientCharge.totalSurcharges.toFixed(0)} {currency}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Surcharge Breakdown */}
        {clientCharge.totalSurcharges > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Info className="h-4 w-4" />
              <span>Surcharge details</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {clientCharge.surcharges.night > 0 && (
                <SurchargeCard
                  label="Night work"
                  amount={clientCharge.surcharges.night}
                  icon={Clock}
                  color="purple"
                  description={`${hourlyBreakdown.filter((h) => h.isNightHour).length} hours during 22:00-06:00`}
                />
              )}
              
              {clientCharge.surcharges.weekend > 0 && (
                <SurchargeCard
                  label="Weekend"
                  amount={clientCharge.surcharges.weekend}
                  icon={Calendar}
                  color="amber"
                  description={`${hourlyBreakdown.filter((h) => h.isWeekendHour).length} hours on Saturday/Sunday`}
                />
              )}
              
              {clientCharge.surcharges.holiday > 0 && (
                <SurchargeCard
                  label="Holiday"
                  amount={clientCharge.surcharges.holiday}
                  icon={Calendar}
                  color="red"
                  description={`Statutory holiday: ${input.holiday?.name || 'Unknown'}`}
                />
              )}
              
              {clientCharge.surcharges.overtime > 0 && (
                <SurchargeCard
                  label="Overtime"
                  amount={clientCharge.surcharges.overtime}
                  icon={Clock}
                  color="orange"
                  description={`${hourlyBreakdown.filter((h) => h.isOvertimeHour).length} hours beyond standard workday`}
                />
              )}
              
              {clientCharge.surcharges.travel > 0 && (
                <SurchargeCard
                  label="Travel"
                  amount={clientCharge.surcharges.travel}
                  icon={MapPin}
                  color="blue"
                  description="Out-of-town location"
                />
              )}
            </div>
          </div>
        )}
      </Card>
      
      {/* Change Orders (Pending Approval) */}
      {hasChangeOrders && (
        <Card className="border-orange-200 bg-orange-50">
          <div className="p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Action required: Change Orders</h3>
                <p className="text-sm text-gray-600 mt-1">
                  The following surcharges require your approval before production can proceed.
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              {pendingChangeOrders.map((co) => (
                <ChangeOrderCard
                  key={co.id}
                  changeOrder={co}
                  onView={() => setSelectedChangeOrder(co)}
                  onApprove={() => onApproveChangeOrder?.(co.id)}
                  onReject={() => setSelectedChangeOrder(co)}
                />
              ))}
            </div>
          </div>
        </Card>
      )}
      
      {/* Policy Information */}
      <Card className="p-6 bg-gray-50">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Cost policy information</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <p>
                <strong>Policy:</strong> {input.policy.name} ({input.policy.template})
              </p>
              {input.policy.legalBasis && (
                <p>
                  <strong>Legal basis:</strong> {input.policy.legalBasis}
                </p>
              )}
              <p>
                <strong>Description:</strong> {input.policy.description}
              </p>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Detailed Explanation Modal */}
      {showExplanation && (
        <DetailedExplanationModal
          costCalculation={costCalculation}
          onClose={() => setShowExplanation(false)}
        />
      )}
      
      {/* Change Order Details Modal */}
      {selectedChangeOrder && (
        <ChangeOrderDetailsModal
          changeOrder={selectedChangeOrder}
          onClose={() => setSelectedChangeOrder(null)}
          onApprove={() => {
            onApproveChangeOrder?.(selectedChangeOrder.id);
            setSelectedChangeOrder(null);
          }}
          onReject={(reason) => {
            onRejectChangeOrder?.(selectedChangeOrder.id, reason);
            setSelectedChangeOrder(null);
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// SURCHARGE CARD
// ============================================================================

interface SurchargeCardProps {
  label: string;
  amount: number;
  icon: React.ElementType;
  color: 'purple' | 'amber' | 'red' | 'orange' | 'blue';
  description: string;
}

function SurchargeCard({ label, amount, icon: Icon, color, description }: SurchargeCardProps) {
  const { currency } = useI18n();
  
  const colorClasses = {
    purple: 'bg-purple-50 border-purple-200 text-purple-600',
    amber: 'bg-amber-50 border-amber-200 text-amber-600',
    red: 'bg-red-50 border-red-200 text-red-600',
    orange: 'bg-orange-50 border-orange-200 text-orange-600',
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
  };
  
  return (
    <div className={`${colorClasses[color]} border rounded-lg p-4`}>
      <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900">{label}</div>
          <div className="text-xs text-gray-600 mt-0.5">{description}</div>
          <div className="text-lg font-bold text-gray-900 mt-2">
            +{amount.toFixed(0)} {currency}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CHANGE ORDER CARD
// ============================================================================

interface ChangeOrderCardProps {
  changeOrder: ChangeOrderItem;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
}

function ChangeOrderCard({ changeOrder, onView, onApprove, onReject }: ChangeOrderCardProps) {
  const { currency } = useI18n();
  
  const typeConfig = {
    NIGHT: { icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
    WEEKEND: { icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
    HOLIDAY: { icon: Calendar, color: 'text-red-600', bg: 'bg-red-50' },
    OVERTIME: { icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
    TRAVEL: { icon: MapPin, color: 'text-blue-600', bg: 'bg-blue-50' },
  };
  
  const config = typeConfig[changeOrder.type];
  const Icon = config.icon;
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-start gap-3 flex-1">
          <div className={`${config.bg} p-2 rounded-lg`}>
            <Icon className={`h-5 w-5 ${config.color}`} />
          </div>
          
          <div className="flex-1">
            <div className="font-semibold text-gray-900">{changeOrder.description}</div>
            <div className="text-sm text-gray-600 mt-1">{changeOrder.reason}</div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-xl font-bold text-gray-900">
            +{changeOrder.amount.toFixed(0)} {currency}
          </div>
          <Badge className="bg-orange-100 text-orange-700 text-xs mt-1">
            Pending approval
          </Badge>
        </div>
      </div>
      
      <div className="flex gap-2 pt-3 border-t">
        <Button
          variant="outline"
          size="sm"
          onClick={onView}
          className="flex-1"
        >
          <Eye className="h-4 w-4 mr-2" />
          View details
        </Button>
        <Button
          size="sm"
          onClick={onApprove}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Approve
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onReject}
          className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
        >
          <XCircle className="h-4 w-4 mr-2" />
          Reject
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// DETAILED EXPLANATION MODAL
// ============================================================================

function DetailedExplanationModal({
  costCalculation,
  onClose,
}: {
  costCalculation: CostCalculationResult;
  onClose: () => void;
}) {
  const { currency } = useI18n();
  const { hourlyBreakdown, explanation, talentPayout } = costCalculation;
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detailed Cost Explanation</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="hourly" className="py-4">
          <TabsList>
            <TabsTrigger value="hourly">Hour-by-Hour Breakdown</TabsTrigger>
            <TabsTrigger value="explanation">Step-by-Step Calculation</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>
          
          {/* Hour-by-Hour */}
          <TabsContent value="hourly" className="space-y-4 mt-4">
            {hourlyBreakdown.map((hour) => (
              <div key={hour.hourIndex} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-semibold text-gray-900">
                      Hour {hour.hourIndex + 1}
                    </span>
                    <span className="text-sm text-gray-500 ml-2">
                      {hour.startTime} - {hour.endTime}
                    </span>
                  </div>
                  
                  <div className="text-lg font-bold text-gray-900">
                    {hour.totalPay.toFixed(2)} {currency}
                  </div>
                </div>
                
                {/* Conditions */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {hour.isNightHour && (
                    <Badge className="bg-purple-100 text-purple-700">Night</Badge>
                  )}
                  {hour.isWeekendHour && (
                    <Badge className="bg-amber-100 text-amber-700">Weekend</Badge>
                  )}
                  {hour.isHolidayHour && (
                    <Badge className="bg-red-100 text-red-700">Holiday</Badge>
                  )}
                  {hour.isOvertimeHour && (
                    <Badge className="bg-orange-100 text-orange-700">Overtime</Badge>
                  )}
                  {hour.antiDouble100Applied && (
                    <Badge className="bg-blue-100 text-blue-700">Anti-double-100% applied</Badge>
                  )}
                </div>
                
                {/* Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base pay</span>
                    <span className="font-medium">{hour.basePay.toFixed(2)} {currency}</span>
                  </div>
                  
                  {hour.nightAllowance > 0 && (
                    <div className="flex justify-between text-purple-600">
                      <span>Night allowance</span>
                      <span className="font-medium">+{hour.nightAllowance.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  
                  {hour.weekendPremium > 0 && (
                    <div className="flex justify-between text-amber-600">
                      <span>Weekend premium</span>
                      <span className="font-medium">+{hour.weekendPremium.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  
                  {hour.holidayPremium > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Holiday premium</span>
                      <span className="font-medium">+{hour.holidayPremium.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  
                  {hour.overtimePremium > 0 && (
                    <div className="flex justify-between text-orange-600">
                      <span>Overtime premium</span>
                      <span className="font-medium">+{hour.overtimePremium.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="flex justify-between font-semibold">
                    <span>Total for this hour</span>
                    <span>{hour.totalPay.toFixed(2)} {currency}</span>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>
          
          {/* Step-by-Step Explanation */}
          <TabsContent value="explanation" className="mt-4">
            <div className="space-y-2">
              {explanation.map((line) => (
                <div
                  key={line.order}
                  className="flex items-start justify-between py-2 border-b border-gray-100 text-sm"
                >
                  <div className="flex-1">
                    <span className="font-medium text-gray-900 mr-2">{line.order}.</span>
                    <span className="text-gray-600">{line.condition}</span>
                    <span className="text-gray-500 mx-2">→</span>
                    <span className="text-gray-700">{line.rule}</span>
                  </div>
                  <div className="text-right ml-4">
                    <div className="font-medium text-gray-900">
                      {line.amount.toFixed(2)} {currency}
                    </div>
                    <div className="text-xs text-gray-500">
                      Total: {line.cumulative.toFixed(2)} {currency}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          {/* Summary */}
          <TabsContent value="summary" className="mt-4">
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-4">Talent Payout</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base pay</span>
                    <span className="font-medium">{talentPayout.basePay.toFixed(2)} {currency}</span>
                  </div>
                  {talentPayout.nightAllowanceTotal > 0 && (
                    <div className="flex justify-between text-purple-600">
                      <span>Night allowance</span>
                      <span className="font-medium">+{talentPayout.nightAllowanceTotal.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  {talentPayout.weekendPremiumTotal > 0 && (
                    <div className="flex justify-between text-amber-600">
                      <span>Weekend premium</span>
                      <span className="font-medium">+{talentPayout.weekendPremiumTotal.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  {talentPayout.holidayPremiumTotal > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Holiday premium</span>
                      <span className="font-medium">+{talentPayout.holidayPremiumTotal.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  {talentPayout.overtimePremiumTotal > 0 && (
                    <div className="flex justify-between text-orange-600">
                      <span>Overtime premium</span>
                      <span className="font-medium">+{talentPayout.overtimePremiumTotal.toFixed(2)} {currency}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Grand total</span>
                    <span>{talentPayout.grandTotal.toFixed(2)} {currency}</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
        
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
// CHANGE ORDER DETAILS MODAL
// ============================================================================

function ChangeOrderDetailsModal({
  changeOrder,
  onClose,
  onApprove,
  onReject,
}: {
  changeOrder: ChangeOrderItem;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}) {
  const { currency } = useI18n();
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Change Order Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Type Badge */}
          <div className="flex items-center gap-3">
            <Badge className="bg-orange-100 text-orange-700">
              {changeOrder.type.replace('_', ' ')}
            </Badge>
            <Badge className="bg-gray-100 text-gray-700">
              {changeOrder.status}
            </Badge>
          </div>
          
          {/* Description */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Description</div>
            <div className="text-gray-900">{changeOrder.description}</div>
          </div>
          
          {/* Reason */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Reason</div>
            <div className="text-gray-600">{changeOrder.reason}</div>
          </div>
          
          {/* Amount */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Additional charge</div>
            <div className="text-3xl font-bold text-gray-900">
              +{changeOrder.amount.toFixed(0)} {currency}
            </div>
          </div>
          
          {/* Info */}
          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-800">
              This surcharge is based on market rates and Polish labor law requirements.
              Approval is required before production can proceed.
            </AlertDescription>
          </Alert>
          
          {/* Reject Reason (if rejecting) */}
          {rejecting && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Reason for rejection
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm"
                rows={3}
                placeholder="Please explain why you're rejecting this charge..."
              />
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          
          {!rejecting ? (
            <>
              <Button
                variant="outline"
                onClick={() => setRejecting(true)}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Reject
              </Button>
              <Button
                onClick={onApprove}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Approve charge
              </Button>
            </>
          ) : (
            <Button
              onClick={() => onReject(rejectReason)}
              disabled={!rejectReason.trim()}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Confirm rejection
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
