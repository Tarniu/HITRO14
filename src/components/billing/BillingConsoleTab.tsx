import { useState } from 'react';
import { 
  Shield, 
  DollarSign, 
  FileText, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  CheckCircle,
  Plus,
  Download
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ProjectGatesPanel } from './ProjectGatesPanel';
import { ChangeOrdersList } from './ChangeOrdersList';
import { LicensingPlanBuilder } from './LicensingPlanBuilder';
import { PaymentRequestComposer } from './PaymentRequestComposer';
import { RefundCalculator } from './RefundCalculator';
import { BillingAuditTimeline } from './BillingAuditTimeline';
import { SmartSuggestionsPanel } from './SmartSuggestionsPanel';
import { useI18n } from '../../contexts/I18nContext';

type BillingConsoleTabProps = {
  orderId: string;
  projectName: string;
  userRole: 'admin' | 'pm' | 'producer' | 'finance_admin';
};

export function BillingConsoleTab({ orderId, projectName, userRole }: BillingConsoleTabProps) {
  const { language } = useI18n();
  const [activeSection, setActiveSection] = useState<'overview' | 'change-orders' | 'licensing' | 'payment' | 'refund' | 'audit'>('overview');
  const [showCreateChangeOrder, setShowCreateChangeOrder] = useState(false);
  const [showCreateLicensing, setShowCreateLicensing] = useState(false);
  const [showPaymentRequest, setShowPaymentRequest] = useState(false);
  const [showRefundCalc, setShowRefundCalc] = useState(false);

  // Mock data - replace with real data from context/API
  const projectStatus = {
    paymentStatus: 'partially_paid',
    productionStatus: 'pre_production',
    baseScopePaid: true,
    totalPaid: 12000,
    totalDue: 15000,
    currency: 'PLN'
  };

  const gates = [
    { id: 'base_paid', name: 'Base Scope Paid', status: 'completed', type: 'hard' as const },
    { id: 'outcome_approved', name: 'Outcome Plan Approved', status: 'pending', type: 'soft' as const },
    { id: 'licensing_paid', name: 'Licensing Paid', status: 'pending', type: 'hard' as const },
    { id: 'team_assigned', name: 'Team Assigned', status: 'in_progress', type: 'hard' as const },
    { id: 'schedule_locked', name: 'Schedule Locked', status: 'not_started', type: 'soft' as const }
  ];

  const blockerCount = gates.filter(g => g.status !== 'completed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl text-gray-900">Billing Console</h1>
                <Badge variant="outline" className="text-xs">
                  {userRole.toUpperCase()}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mt-1">
                <p className="text-sm text-gray-600">
                  {projectName} • Order #{orderId}
                </p>
                <Badge className={
                  projectStatus.paymentStatus === 'fully_paid' ? 'bg-green-100 text-green-800' :
                  projectStatus.paymentStatus === 'partially_paid' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }>
                  {projectStatus.paymentStatus.replace(/_/g, ' ').toUpperCase()}
                </Badge>
                <Badge variant="outline">
                  {projectStatus.productionStatus.replace(/_/g, ' ').toUpperCase()}
                </Badge>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateChangeOrder(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Change Order
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateLicensing(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Licensing
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPaymentRequest(true)}
                className="flex items-center gap-2"
              >
                <DollarSign className="w-4 h-4" />
                Request Payment
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRefundCalc(true)}
                className="flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Compute Refund
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Summary
              </Button>
            </div>
          </div>

          {/* Gates Summary Bar */}
          {blockerCount > 0 && (
            <div className="mt-4 flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-amber-900">
                  <span className="font-medium">{blockerCount} gates blocking project start</span>
                  {' • '}
                  <button
                    onClick={() => setActiveSection('overview')}
                    className="underline hover:text-amber-700"
                  >
                    View details
                  </button>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {activeSection === 'overview' && (
              <>
                <ProjectGatesPanel
                  gates={gates}
                  orderId={orderId}
                  userRole={userRole}
                />
                <ChangeOrdersList
                  orderId={orderId}
                  onCreateNew={() => setShowCreateChangeOrder(true)}
                />
              </>
            )}

            {activeSection === 'change-orders' && (
              <ChangeOrdersList
                orderId={orderId}
                onCreateNew={() => setShowCreateChangeOrder(true)}
              />
            )}

            {activeSection === 'licensing' && (
              <LicensingPlanBuilder
                orderId={orderId}
                onClose={() => setShowCreateLicensing(false)}
              />
            )}

            {activeSection === 'payment' && (
              <PaymentRequestComposer
                orderId={orderId}
                onClose={() => setShowPaymentRequest(false)}
              />
            )}

            {activeSection === 'refund' && (
              <RefundCalculator
                orderId={orderId}
                onClose={() => setShowRefundCalc(false)}
              />
            )}

            {activeSection === 'audit' && (
              <BillingAuditTimeline orderId={orderId} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <SmartSuggestionsPanel
              orderId={orderId}
              projectStatus={projectStatus}
              gates={gates}
              onActionClick={(action) => {
                if (action === 'create_change_order') setShowCreateChangeOrder(true);
                if (action === 'add_licensing') setShowCreateLicensing(true);
                if (action === 'request_payment') setShowPaymentRequest(true);
              }}
            />

            {/* Client SLA Card */}
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-gray-600" />
                <h3 className="text-sm font-medium text-gray-900">Client SLA</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Last contact:</span>
                  <span className="text-gray-900">2h ago</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Response time:</span>
                  <span className="text-green-600">Fast (&lt;4h)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Next action:</span>
                  <span className="text-gray-900">PM review</span>
                </div>
              </div>
            </Card>

            {/* Risk & Blockers Card */}
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-medium text-gray-900">Risk & Blockers</h3>
              </div>
              <div className="space-y-2">
                {blockerCount > 0 ? (
                  <div className="p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
                    {blockerCount} gates not cleared
                  </div>
                ) : (
                  <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-900">
                    All gates cleared ✓
                  </div>
                )}
              </div>
            </Card>

            {/* Quick Stats */}
            <Card className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Payment Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Paid:</span>
                  <span className="text-gray-900">{projectStatus.totalPaid.toLocaleString()} {projectStatus.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Due:</span>
                  <span className="text-gray-900">{projectStatus.totalDue.toLocaleString()} {projectStatus.currency}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-900 font-medium">Outstanding:</span>
                  <span className="text-red-600 font-medium">
                    {(projectStatus.totalDue - projectStatus.totalPaid).toLocaleString()} {projectStatus.currency}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateChangeOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Change Order Builder will be here */}
            <div className="p-6">
              <h2 className="text-xl mb-4">Create Change Order</h2>
              <Button onClick={() => setShowCreateChangeOrder(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
