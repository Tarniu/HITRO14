import { OrderFinancials, ChangeOrder } from '../../types/pricing';
import { DollarSign, TrendingUp, AlertCircle, Check, X, Clock } from 'lucide-react';

type OrderFinancialsViewerProps = {
  financials: OrderFinancials;
  userRole: 'client' | 'admin';
  onApproveChangeOrder?: (changeOrderId: string) => void;
  onRejectChangeOrder?: (changeOrderId: string) => void;
};

export function OrderFinancialsViewer({
  financials,
  userRole,
  onApproveChangeOrder,
  onRejectChangeOrder,
}: OrderFinancialsViewerProps) {
  const pendingChangeOrders = financials.changeOrders.filter(
    co => co.status === 'PENDING_CLIENT_APPROVAL'
  );
  
  const approvedChangeOrders = financials.changeOrders.filter(
    co => co.status === 'APPROVED' || co.status === 'COMPLETED'
  );

  const totalChangeOrders = approvedChangeOrders.reduce((sum, co) => sum + co.amountPLN, 0);
  const totalRefunds = financials.refunds.reduce((sum, r) => sum + r.amountPLN, 0);
  const totalDue = financials.basePackagePriceClient + totalChangeOrders - totalRefunds;

  // Client View - Simplified
  if (userRole === 'client') {
    return (
      <div className="space-y-6">
        {/* Payment Summary */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm text-gray-900 mb-4">Payment Summary</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700">Base Package</span>
              <span className="text-gray-900">
                {financials.basePackagePriceClient.toLocaleString('pl-PL')} PLN
              </span>
            </div>
            
            {approvedChangeOrders.length > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Additional Services</span>
                <span className="text-gray-900">
                  +{totalChangeOrders.toLocaleString('pl-PL')} PLN
                </span>
              </div>
            )}
            
            {totalRefunds > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Refunds</span>
                <span className="text-green-600">
                  -{totalRefunds.toLocaleString('pl-PL')} PLN
                </span>
              </div>
            )}
            
            <div className="flex justify-between pt-3 border-t-2 border-gray-300 text-lg">
              <span className="text-gray-900">Total Due</span>
              <span className="text-blue-600">
                {totalDue.toLocaleString('pl-PL')} PLN
              </span>
            </div>
          </div>
        </div>

        {/* Pending Change Orders */}
        {pendingChangeOrders.length > 0 && (
          <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <h3 className="text-sm text-orange-900">Pending Approval</h3>
            </div>
            
            <div className="space-y-4">
              {pendingChangeOrders.map(co => (
                <ChangeOrderCard
                  key={co.id}
                  changeOrder={co}
                  onApprove={onApproveChangeOrder}
                  onReject={onRejectChangeOrder}
                />
              ))}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>How it works:</strong> Your base package price includes all planned services. 
            Any additional services require your approval before we proceed.
          </p>
        </div>
      </div>
    );
  }

  // Admin View - Detailed
  return (
    <div className="space-y-6">
      {/* Revenue & Margin Summary */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-lg border-2 border-green-200">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-6 h-6 text-green-600" />
          <h3 className="text-sm text-gray-900">Revenue & Margin</h3>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-gray-600 mb-1">Total Revenue</div>
            <div className="text-2xl text-green-600">
              {totalDue.toLocaleString('pl-PL')} PLN
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Est. Margin</div>
            <div className="text-2xl text-green-600">
              {financials.estimatedGrossMarginPct.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-600">
              {financials.estimatedGrossMarginAmount.toLocaleString('pl-PL')} PLN
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Rush Level</div>
            <div className="text-2xl text-orange-600">
              {financials.rushLevel ?? 0}
            </div>
            {financials.rushMultiplier && (
              <div className="text-xs text-gray-600">
                ×{financials.rushMultiplier.toFixed(2)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-sm text-gray-900 mb-4">Cost Breakdown</h3>
        
        <div className="space-y-3">
          {/* Direct Costs */}
          <div className="pb-3 border-b border-gray-200">
            <h4 className="text-xs text-gray-600 mb-2">Direct Costs</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Labor</span>
                <span className="text-gray-900">
                  {financials.computedDirectCosts.laborCost.toLocaleString('pl-PL')} PLN
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Travel</span>
                <span className="text-gray-900">
                  {financials.computedDirectCosts.travelCost.toLocaleString('pl-PL')} PLN
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Gear</span>
                <span className="text-gray-900">
                  {financials.computedDirectCosts.gearCost.toLocaleString('pl-PL')} PLN
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Licenses</span>
                <span className="text-gray-900">
                  {financials.computedDirectCosts.licensesCost.toLocaleString('pl-PL')} PLN
                </span>
              </div>
            </div>
          </div>

          {/* Overhead & Buffers */}
          <div className="pb-3 border-b border-gray-200">
            <h4 className="text-xs text-gray-600 mb-2">Overhead & Buffers</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Overhead</span>
                <span className="text-gray-900">
                  {financials.overheadAmount.toLocaleString('pl-PL')} PLN
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Contingency</span>
                <span className="text-gray-900">
                  {financials.contingencyAmount.toLocaleString('pl-PL')} PLN
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Learning Budget</span>
                <span className="text-gray-900">
                  {financials.learningBudgetAmount.toLocaleString('pl-PL')} PLN
                </span>
              </div>
            </div>
          </div>

          {/* Actual Costs (if available) */}
          {financials.actualCosts && (
            <div className="pb-3 border-b border-gray-200">
              <h4 className="text-xs text-gray-600 mb-2">Actual Costs (Incurred)</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Labor</span>
                  <span className="text-gray-900">
                    {financials.actualCosts.labor.toLocaleString('pl-PL')} PLN
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Mentoring</span>
                  <span className="text-gray-900">
                    {financials.actualCosts.mentoring.toLocaleString('pl-PL')} PLN
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Total Actual</span>
                  <span className="text-gray-900">
                    {financials.actualCosts.total.toLocaleString('pl-PL')} PLN
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Talent Payouts */}
      {financials.payouts.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm text-gray-900 mb-4">Talent Payouts</h3>
          
          <div className="space-y-3">
            {financials.payouts.map(payout => (
              <div key={payout.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-sm text-gray-900">Talent #{payout.talentId}</div>
                  <div className="text-sm text-gray-900">
                    {payout.totalPayout.toLocaleString('pl-PL')} PLN
                  </div>
                </div>
                <div className="flex gap-4 text-xs text-gray-600">
                  <span>Base: {payout.basePay.toLocaleString('pl-PL')} PLN</span>
                  {payout.bonuses.onTime && (
                    <span>On-time: +{payout.bonuses.onTime.toLocaleString('pl-PL')} PLN</span>
                  )}
                  {payout.bonuses.quality && (
                    <span>Quality: +{payout.bonuses.quality.toLocaleString('pl-PL')} PLN</span>
                  )}
                  {payout.bonuses.mentor && (
                    <span>Mentor: +{payout.bonuses.mentor.toLocaleString('pl-PL')} PLN</span>
                  )}
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  Status: {payout.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Change Orders */}
      {financials.changeOrders.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm text-gray-900 mb-4">Change Orders</h3>
          
          <div className="space-y-3">
            {financials.changeOrders.map(co => (
              <div key={co.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-sm text-gray-900">{co.description}</div>
                    <div className="text-xs text-gray-600">{co.reason}</div>
                  </div>
                  <div className="text-sm text-gray-900">
                    {co.amountPLN.toLocaleString('pl-PL')} PLN
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  Status: {co.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Trail */}
      {financials.auditTrail.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm text-gray-900 mb-4">Audit Trail</h3>
          
          <div className="space-y-2">
            {financials.auditTrail.slice(-5).map(entry => (
              <div key={entry.id} className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
                <span className="text-gray-900">{entry.userName}</span> • {entry.action} • {entry.description}
                <div className="text-gray-500">{new Date(entry.timestamp).toLocaleString('pl-PL')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChangeOrderCard({
  changeOrder,
  onApprove,
  onReject,
}: {
  changeOrder: ChangeOrder;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}) {
  return (
    <div className="bg-white p-4 rounded-lg border border-orange-300">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="text-sm text-gray-900 mb-1">{changeOrder.description}</h4>
          <p className="text-xs text-gray-600">{changeOrder.reason}</p>
        </div>
        <div className="text-lg text-orange-600">
          +{changeOrder.amountPLN.toLocaleString('pl-PL')} PLN
        </div>
      </div>
      
      <div className="flex gap-2 mt-3">
        {onApprove && (
          <button
            onClick={() => onApprove(changeOrder.id)}
            className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
          >
            <Check className="w-4 h-4" />
            Approve
          </button>
        )}
        {onReject && (
          <button
            onClick={() => onReject(changeOrder.id)}
            className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
          >
            <X className="w-4 h-4" />
            Reject
          </button>
        )}
      </div>
      
      <div className="mt-2 text-xs text-gray-500">
        Requested by {changeOrder.requestedBy} on {new Date(changeOrder.requestedAt).toLocaleDateString('pl-PL')}
      </div>
    </div>
  );
}
