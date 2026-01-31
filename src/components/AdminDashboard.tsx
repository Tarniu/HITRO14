import { OrderDetailView } from './OrderDetailView';
import { packages } from '../data/packages';
import { mockLocations } from '../data/mockLocations';
import { useState, useEffect } from 'react';
import { User, Order, TalentProjectAssignment } from '../App';
import { useOrders } from '../contexts/OrderContext';
import { useUser } from '../contexts/UserContext';
import { mockTalentProjectAssignments } from '../data/mockTalentAssignments';
import { Users, LogOut, User as UserIcon, Plus, TrendingUp, Briefcase, MapPin, DollarSign, AlertTriangle, Zap, XCircle, CheckCircle, RotateCcw, HelpCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { NotificationSystem } from './NotificationSystem';
import { LanguageCurrencySelector } from './LanguageCurrencySelector';
import { ProfileView } from './profile/ProfileView';
import { OrderCard } from './OrderCard';
import { TalentsDirectoryView } from './talents/TalentsDirectoryView';
import { LocationManager } from './LocationManager';
import { DocumentationHub } from './DocumentationHub';
import { DocsStudio } from './docs-studio/DocsStudio';
import { TaskLibraryManager } from './TaskLibraryManager';
import { ConsultationsManager } from './admin/ConsultationsManager';
import { PMAnalyticsDashboard } from './admin/PMAnalyticsDashboard';
import { AdminRiskOverview } from './admin/AdminRiskOverview';
import { mockTalents } from '../data/mockTalents';
import { SecurityAuditDashboard } from './SecurityAuditDashboard';
import { PerformanceResponsibilityPanel } from './admin/PerformanceResponsibilityPanel';
import { HolidayCalendarManager } from './admin/HolidayCalendarManager';
import RateRulesEditor from './admin/RateRulesEditor';
import { TalentApplicationsQueue } from './admin/TalentApplicationsQueue';
import { TalentApplicationReview } from './admin/TalentApplicationReview';
import { PMApplicationsQueue } from './admin/PMApplicationsQueue';
import { PMCandidateReview } from './admin/PMCandidateReview';
import { VerificationConsole } from './admin/VerificationConsole';
import { AuditLogPanel } from './admin/AuditLogPanel';
import { TalentAnalyticsDashboard } from './admin/TalentAnalyticsDashboard';
import { SLATrackingPanel } from './admin/SLATrackingPanel';
import { TalentApplication } from '../types/talentApplication';
import { loadAllApplications } from '../services/talentApplicationService';
// import { WithdrawRequestsAlert } from './talent/WithdrawRequestsAlert'; // TODO: Create this component
// import { WithdrawRequestReviewModal } from './talent/WithdrawRequestReviewModal'; // TODO: Create this component
import { Badge } from './ui/badge';
import { AdminTalentQAView } from './admin/AdminTalentQAView'; // NEW IMPORT
import { QuotesListView } from './admin/QuotesListView'; // NEW IMPORT
import { SOPBrainDemoPage } from '../pages/SOPBrainDemoPage'; // SOP Brain AI Manager
import { PlanDayScreen } from './scheduling/PlanDayScreen'; // Session Planning Module
import { QuoteBuilder } from './quotes/QuoteBuilder'; // Quote Builder
import { AutoQuoteWizard } from './quotes/AutoQuoteWizard'; // Auto-Quote Wizard
import { CreateOrderForClientModal } from './admin/CreateOrderForClientModal'; // Quick create order modal for admins
import { LaunchOrderWizardModal } from './admin/LaunchOrderWizardModal'; // Launcher for wizard with client selection
import { OrderWizardWrapper } from './OrderWizardWrapper';
import { ConfirmOrderModal } from './admin/ConfirmOrderModal';

type AdminDashboardProps = {
  user: User;
  onLogout: () => void;
  forceOpenProfile?: boolean; // NEW: Force open profile view
  defaultProfileTab?: 'profile' | 'preferences' | 'availability' | 'locations' | 'brands' | 'gear' | 'danger' | 'export'; // NEW: Default tab
};

export function AdminDashboard({ user, onLogout, forceOpenProfile, defaultProfileTab }: AdminDashboardProps) {
  const { orders: allOrders, addOrder, updateOrder, deleteOrder, resetToMockData } = useOrders();
  const { allUsers } = useUser();
  
  console.log('🔴 AdminDashboard render:', { ordersCount: allOrders.length, orders: allOrders });
  
  const [view, setView] = useState<'overview' | 'orders' | 'talents' | 'locations' | 'documentation' | 'tasks' | 'security' | 'performance' | 'consultations' | 'pm-analytics' | 'holidays' | 'rate-rules' | 'talent-applications' | 'pm-applications' | 'verification' | 'talent-analytics' | 'audit-logs' | 'sla-tracking' | 'talent-qa' | 'quotes' | 'sop-brain' | 'session-planning'>('overview');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showProfile, setShowProfile] = useState(forceOpenProfile || false); // Open profile if forced
  const [selectedWithdrawRequest, setSelectedWithdrawRequest] = useState<TalentProjectAssignment | null>(null); // NEW
  const [selectedApplication, setSelectedApplication] = useState<TalentApplication | null>(null); // NEW: For talent application review
  const [selectedPMApplication, setSelectedPMApplication] = useState<TalentApplication | null>(null); // NEW: For PM review
  const [applicationCount, setApplicationCount] = useState(0); // NEW: Count of new applications
  const [quoteBuilderOpen, setQuoteBuilderOpen] = useState(false); // Quote Builder modal
  const [autoQuoteWizardOpen, setAutoQuoteWizardOpen] = useState(false); // Auto-Quote Wizard
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null); // Quote being edited
  const [pmApplicationCount, setPMApplicationCount] = useState(0); // NEW: Count of PM applications

  // Create menu / modal
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [showConfirmOrderModal, setShowConfirmOrderModal] = useState(false);
  const [showOrderWizardModal, setShowOrderWizardModal] = useState(false);
  const [orderWizardClient, setOrderWizardClient] = useState<User | null>(null);
  const [orderWizardPackageId, setOrderWizardPackageId] = useState<string | undefined>(undefined);
  const [showLaunchOrderWizardModal, setShowLaunchOrderWizardModal] = useState(false);

  // Load application counts
  useEffect(() => {
    const applications = loadAllApplications();
    const newCount = applications.filter(a => a.status === 'new').length;
    const pmCount = applications.filter(a => a.applyingForPM && a.pmApplicationStatus === 'pending').length;
    setApplicationCount(newCount);
    setPMApplicationCount(pmCount);
  }, [view]); // Reload when view changes
  
  const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const activeOrders = allOrders.filter(o => ['confirmed', 'in-progress', 'accepted'].includes(o.status));
  const completedOrders = allOrders.filter(o => o.status === 'completed');
  const needsReviewOrders = allOrders.filter(o => ['needs_admin_review', 'auto_matched', 'failed'].includes(o.status) || (o.isRushProject && o.requiresAdminReview));
  const rushOrders = allOrders.filter(o => o.isRushProject === true);
  const unpaidOrders = allOrders.filter(o => o.paymentStatus !== 'PAID' && o.status !== 'cancelled' && o.status !== 'rejected');
  
  const allTalents = allUsers.filter((u: User) => u.type === 'talent');
  const clients = allUsers.filter((u: User) => u.type === 'client');
  
  // NEW: Aggregate all brand consultations from all users
  const allConsultations = allUsers.flatMap((user) => {
    if (user.type === 'client' && user.profile?.myBrands) {
      return user.profile.myBrands
        .filter(brand => brand.consultationStatus?.isBooked)
        .map(brand => ({
          id: `${user.id}-${brand.id}-${brand.consultationStatus!.bookingId}`,
          clientId: user.id,
          clientName: user.name,
          brandId: brand.id,
          brandName: brand.name,
          talentId: brand.consultationStatus!.assignedSpecialistId || 'unknown',
          talentName: brand.consultationStatus!.assignedSpecialistName || 'Specialist',
          scheduledDate: brand.consultationStatus!.scheduledDate,
          status: brand.consultationStatus!.status || 'SCHEDULED_AWAITING_CONFIRMATION',
          price: brand.consultationStatus!.price || 0,
          duration: brand.consultationStatus!.duration || 60,
          noShowAt: brand.consultationStatus!.noShowAt,
          confirmedAt: brand.consultationStatus!.confirmedAt,
          completedAt: brand.consultationStatus!.completedAt,
          rescueBookingId: brand.consultationStatus!.rescueBookingId
        }));
    }
    return [];
  });
  
  const upcomingConsultations = allConsultations.filter(c => 
    c.scheduledDate && new Date(c.scheduledDate) > new Date() && 
    (c.status === 'CONFIRMED' || c.status === 'SCHEDULED_AWAITING_CONFIRMATION')
  );
  
  const noShowConsultations = allConsultations.filter(c => c.status === 'NO_SHOW');
  const awaitingConfirmationConsultations = allConsultations.filter(c => c.status === 'SCHEDULED_AWAITING_CONFIRMATION');
  const completedConsultations = allConsultations.filter(c => c.status === 'COMPLETED');
  const consultationsRevenue = completedConsultations.reduce((sum, c) => sum + c.price, 0);
  
  // NEW: Get withdraw requests
  const withdrawRequests = mockTalentProjectAssignments.filter(
    a => a.status === 'WITHDRAW_REQUESTED'
  );
  
  // Handlers for withdraw requests
  const handleApproveWithdraw = async (assignmentId: string, replacementNotes: string) => {
    try {
      // TODO: Backend call - POST /assignments/:id/approve-withdraw
      // This should:
      // 1. Update status to WITHDRAW_APPROVED
      // 2. Record approvedBy, approvedAt, replacementPlan
      // 3. Trigger replacement assignment (auto-suggest or manual)
      // 4. Replan tasks in schedule
      // 5. Notify talent of approval
      
      console.log('✅ Approving withdraw:', assignmentId, replacementNotes);
      toast.success('Wycofanie zatwierdzone', {
        description: 'Teraz musisz przypisać nowego talenta do zadań.'
      });
      
      setSelectedWithdrawRequest(null);
    } catch (error) {
      console.error('Failed to approve withdraw:', error);
      toast.error('Nie udało się zatwierdzić wycofania.');
    }
  };
  
  const handleRejectWithdraw = async (assignmentId: string, rejectionReason: string) => {
    try {
      // TODO: Backend call - POST /assignments/:id/reject-withdraw
      // This should:
      // 1. Update status to WITHDRAW_REJECTED
      // 2. Record rejectedBy, rejectedAt, withdrawRejectionReason
      // 3. Notify talent with explanation
      // 4. Talent returns to ACCEPTED status
      
      console.log('❌ Rejecting withdraw:', assignmentId, rejectionReason);
      toast.success('Prośba odrzucona', {
        description: 'Talent został powiadomiony o decyzji.'
      });
      
      setSelectedWithdrawRequest(null);
    } catch (error) {
      console.error('Failed to reject withdraw:', error);
      toast.error('Nie udało się odrzucić prośby.');
    }
  };

  const handleUpdateOrder = (updatedOrder: Order) => {
    updateOrder(updatedOrder.id, updatedOrder);
    setSelectedOrder(null);
  };

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl text-gray-900">Hitro</h1>
                <p className="text-sm text-gray-500">Admin Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Notification System */}
              <NotificationSystem 
                orders={allOrders} 
                userType="admin" 
                userId={user.id}
                onNotificationClick={(orderId) => {
                  const order = allOrders.find(o => o.id === orderId);
                  if (order) setSelectedOrder(order);
                }}
              />
              
              {/* Language & Currency Selector */}
              <LanguageCurrencySelector />
              
              {/* Create menu */}
              <div className="relative">
                <button
                  onClick={() => setShowCreateMenu(v => !v)}
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
                  title="Create"
                >
                  <Plus className="w-4 h-4" />
                </button>
                {showCreateMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    <button
                      onClick={() => { setShowCreateOrderModal(true); setShowCreateMenu(false); }}
                      className="w-full text-left p-3 hover:bg-gray-50"
                    >
                      Create order (quick)
                    </button>
                    <button
                      onClick={() => { setShowLaunchOrderWizardModal(true); setShowCreateMenu(false); }}
                      className="w-full text-left p-3 hover:bg-gray-50"
                    >
                      Create order (wizard)
                    </button>
                    <button
                      onClick={() => { setShowConfirmOrderModal(true); setShowCreateMenu(false); }}
                      className="w-full text-left p-3 hover:bg-gray-50"
                    >
                      Confirm order
                    </button>
                    {/* Future: other create actions */}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="text-right">
                  <p className="text-sm text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">Admin</p>
                </div>
              </div>

              {/* Create Order Modal */}
              {showCreateOrderModal && (
                <CreateOrderForClientModal
                  clients={clients}
                  packages={packages}
                  onClose={() => setShowCreateOrderModal(false)}
                  onCreate={(order) => {
                    addOrder(order);
                    setShowCreateOrderModal(false);
                    toast.success('Order created', { description: 'Utworzono szkic zamówienia' });
                  }}
                />
              )}

              {/* Launch Order Wizard (choose client) */}
              {showLaunchOrderWizardModal && (
                <LaunchOrderWizardModal
                  clients={clients}
                  onClose={() => setShowLaunchOrderWizardModal(false)}
                  onLaunch={(client, packageId) => {
                    setOrderWizardClient(client);
                    setOrderWizardPackageId(packageId);
                    setShowOrderWizardModal(true);
                  }}
                />
              )}

              {/* Order Wizard Modal (full wizard) */}
              {showOrderWizardModal && orderWizardClient && (
                <OrderWizardWrapper
                  user={orderWizardClient}
                  onClose={() => { setShowOrderWizardModal(false); setOrderWizardClient(null); setOrderWizardPackageId(undefined); }}
                  onComplete={(order) => {
                    addOrder(order);
                    setShowOrderWizardModal(false);
                    setOrderWizardClient(null);
                    setOrderWizardPackageId(undefined);
                    toast.success('Order created via Wizard');
                  }}
                  preselectedPackageId={orderWizardPackageId}
                />
              )}

              {/* Confirm Order Modal */}
              {showConfirmOrderModal && (
                <ConfirmOrderModal
                  orders={allOrders}
                  onClose={() => setShowConfirmOrderModal(false)}
                  onConfirm={(orderId) => {
                    updateOrder(orderId, { status: 'confirmed' });
                    setShowConfirmOrderModal(false);
                  }}
                />
              )}
              <button
                onClick={() => setShowProfile(true)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Profile"
              >
                <UserIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => window.location.href = '/help'}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Help Center"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button
                onClick={onLogout}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-6 sm:p-8 mb-8 text-white">
          <h2 className="text-2xl sm:text-3xl mb-2">Platform Overview</h2>
          <p className="text-red-100 text-sm sm:text-base">
            Monitor all activities, manage talents, and oversee the entire production ecosystem
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Total Revenue</span>
            </div>
            <p className="text-3xl text-gray-900">${totalRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <Briefcase className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Active Orders</span>
            </div>
            <p className="text-3xl text-gray-900">{activeOrders.length}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">Active Talents</span>
            </div>
            <p className="text-3xl text-gray-900">{mockTalents.length}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-gray-600">Locations</span>
            </div>
            <p className="text-3xl text-gray-900">{mockLocations.length}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex gap-4 px-6 pt-4 overflow-x-auto">
              <button
                onClick={() => setView('overview')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'overview'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setView('orders')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'orders'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                All Orders ({allOrders.length})
              </button>
              <button
                onClick={() => setView('talents')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'talents'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Talents ({mockTalents.length})
              </button>
              <button
                onClick={() => setView('locations')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'locations'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Locations ({mockLocations.length})
              </button>
              <button
                onClick={() => setView('documentation')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'documentation'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Documentation
              </button>
              <button
                onClick={() => setView('tasks')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'tasks'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Packages and Tasks
              </button>
              <button
                onClick={() => setView('security')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'security'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Security
              </button>
              <button
                onClick={() => setView('performance')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'performance'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Performance
              </button>
              <button
                onClick={() => setView('consultations')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'consultations'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Consultations
              </button>
              <button
                onClick={() => setView('pm-analytics')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'pm-analytics'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                PM Analytics
              </button>
              <button
                onClick={() => setView('holidays')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'holidays'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Holiday Calendar
              </button>
              <button
                onClick={() => setView('rate-rules')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'rate-rules'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Rate Rules
              </button>
              <button
                onClick={() => setView('talent-applications')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'talent-applications'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Talent Applications ({applicationCount})
              </button>
              <button
                onClick={() => setView('pm-applications')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'pm-applications'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                PM Applications ({pmApplicationCount})
              </button>
              <button
                onClick={() => setView('verification')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'verification'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Verification
              </button>
              <button
                onClick={() => setView('talent-analytics')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'talent-analytics'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Talent Analytics
              </button>
              <button
                onClick={() => setView('talent-qa')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1 ${
                  view === 'talent-qa'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Talent QA
                <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full text-[10px] font-bold">4</span>
              </button>
              <button
                onClick={() => setView('audit-logs')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'audit-logs'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Audit Logs
              </button>
              <button
                onClick={() => setView('sla-tracking')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'sla-tracking'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                SLA Tracking
              </button>
              <button
                onClick={() => setView('quotes')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  view === 'quotes'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Quotes
              </button>
              <button
                onClick={() => setView('sop-brain')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1 ${
                  view === 'sop-brain'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                🧠 SOP Brain
                <span className="bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full text-[10px] font-bold">AI</span>
              </button>
              <button
                onClick={() => setView('session-planning')}
                className={`pb-4 px-2 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1 ${
                  view === 'session-planning'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Plan dnia
                <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-[10px] font-bold">NEW</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {view === 'overview' && (
              <div className="space-y-6">
                {/* UNCERTAINTY-AWARE: Admin Risk Overview Widget */}
                <AdminRiskOverview
                  allOrders={allOrders}
                  allTasks={allOrders.flatMap(o => o.tasks || [])}
                  onViewRiskDashboard={() => setView('orders')} // For now, redirect to orders
                />
                
                {/* WITHDRAW REQUESTS - HIGHEST PRIORITY */}
                {/* TODO: Re-enable when WithdrawRequestsAlert component is created */}
                {/* {withdrawRequests.length > 0 && (
                  <WithdrawRequestsAlert
                    pendingRequests={withdrawRequests}
                    onReviewRequest={(assignment) => setSelectedWithdrawRequest(assignment)}
                  />
                )} */}
                
                {/* UNPAID PROJECTS - REQUIRES CLIENT PAYMENT */}
                {unpaidOrders.length > 0 && (
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <DollarSign className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg text-blue-900 font-bold">
                            💳 Projekty czekające na opłacenie przez klienta
                          </h3>
                          <p className="text-sm text-blue-700">
                            {unpaidOrders.length} {unpaidOrders.length === 1 ? 'projekt wymaga' : 'projektów wymaga'} płatności przed rozpoczęciem
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg font-bold">
                        <AlertTriangle className="w-5 h-5" />
                        {unpaidOrders.length}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {unpaidOrders.slice(0, 5).map((order) => (
                        <div 
                          key={order.id}
                          onClick={() => handleOrderClick(order)}
                          className="bg-white rounded-lg p-4 border-2 border-blue-200 hover:border-blue-400 cursor-pointer transition-all"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-orange-600 text-white text-xs font-bold rounded">
                                  PAYMENT REQUIRED
                                </span>
                                <h4 className="font-bold text-gray-900">{order.packageName}</h4>
                              </div>
                              <p className="text-sm text-gray-700 mb-1">
                                Klient: {order.clientName}
                              </p>
                              <p className="text-sm text-blue-800">
                                Order #{order.id} • ${order.totalPrice.toLocaleString()}
                              </p>
                              <p className="text-xs text-gray-600 mt-2">
                                Klient otrzymał powiadomienie o wymaganej płatności. Po opłaceniu projekt może rozpocząć realizację.
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">Data zdjęć:</p>
                              <p className="font-medium text-gray-900">{order.date}</p>
                              <p className="text-xs text-orange-600 mt-1">Nieopłacone</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {unpaidOrders.length > 5 && (
                      <button
                        onClick={() => setView('orders')}
                        className="w-full mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Zobacz wszystkie {unpaidOrders.length} nieopłaconych projektów →
                      </button>
                    )}
                  </div>
                )}
                
                {/* RUSH PROJECTS - REQUIRES REVIEW */}
                {rushOrders.length > 0 && (
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                          <AlertTriangle className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="text-lg text-orange-900 font-bold">
                            ⚠️ Projekty RUSH wymagające weryfikacji
                          </h3>
                          <p className="text-sm text-orange-700">
                            {rushOrders.length} {rushOrders.length === 1 ? 'projekt' : 'projektów'} oznaczonych jako ekspresowe
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-bold">
                        <Zap className="w-5 h-5" />
                        {rushOrders.length}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {rushOrders.slice(0, 5).map((order) => (
                        <div 
                          key={order.id}
                          onClick={() => handleOrderClick(order)}
                          className="bg-white rounded-lg p-4 border-2 border-orange-200 hover:border-orange-400 cursor-pointer transition-all"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                                  RUSH
                                </span>
                                <h4 className="font-bold text-gray-900">{order.packageName}</h4>
                              </div>
                              <p className="text-sm text-gray-700 mb-1">
                                Klient: {order.clientName}
                              </p>
                              {order.rushReason && (
                                <p className="text-sm text-orange-800 italic">
                                  Powód: {order.rushReason}
                                </p>
                              )}
                              {order.schedulingWarnings && order.schedulingWarnings.length > 0 && (
                                <div className="mt-2 space-y-1">
                                  {order.schedulingWarnings.map((warning, idx) => (
                                    <p key={idx} className="text-xs text-orange-700 flex items-start gap-1">
                                      <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                      <span>{warning.message}</span>
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">Data zdjęć:</p>
                              <p className="font-medium text-gray-900">{order.date}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {rushOrders.length > 5 && (
                      <button
                        onClick={() => setView('orders')}
                        className="w-full mt-3 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                      >
                        Zobacz wszystkie {rushOrders.length} projektów RUSH →
                      </button>
                    )}
                  </div>
                )}
                
                {/* BRAND CONSULTATIONS - OVERVIEW */}
                {allConsultations.length > 0 && (
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                          <Users className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-lg text-purple-900 font-bold">
                            💼 Brand Consultations
                          </h3>
                          <p className="text-sm text-purple-700">
                            {allConsultations.length} total • {upcomingConsultations.length} upcoming • {completedConsultations.length} completed
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setView('consultations')}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm"
                      >
                        View All →
                      </button>
                    </div>

                    {/* Mini Stats */}
                    <div className="grid grid-cols-4 gap-3 mb-4">
                      <div className="bg-white rounded-lg p-3 border border-purple-200">
                        <p className="text-xs text-gray-600 mb-1">Upcoming</p>
                        <p className="text-xl text-purple-900">{upcomingConsultations.length}</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-amber-200">
                        <p className="text-xs text-gray-600 mb-1">Awaiting Confirm</p>
                        <p className="text-xl text-amber-900">{awaitingConfirmationConsultations.length}</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-red-200">
                        <p className="text-xs text-gray-600 mb-1">No-shows</p>
                        <p className="text-xl text-red-900">{noShowConsultations.length}</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-green-200">
                        <p className="text-xs text-gray-600 mb-1">Revenue</p>
                        <p className="text-xl text-green-900">${consultationsRevenue.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Awaiting Confirmation */}
                    {awaitingConfirmationConsultations.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm text-amber-900 mb-2 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Awaiting Talent Confirmation ({awaitingConfirmationConsultations.length})
                        </h4>
                        <div className="space-y-2">
                          {awaitingConfirmationConsultations.slice(0, 3).map((consultation) => (
                            <div
                              key={consultation.id}
                              className="bg-white rounded-lg p-3 border border-amber-200 text-sm"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="text-gray-900 mb-1">
                                    <span className="font-medium">{consultation.brandName}</span> • {consultation.clientName}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    Specialist: {consultation.talentName} • {consultation.duration} min
                                  </p>
                                </div>
                                <Badge className="bg-amber-100 text-amber-800 text-xs">
                                  Pending
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No-shows requiring rescue */}
                    {noShowConsultations.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm text-red-900 mb-2 flex items-center gap-2">
                          <XCircle className="w-4 h-4" />
                          No-shows Requiring Rescue ({noShowConsultations.length})
                        </h4>
                        <div className="space-y-2">
                          {noShowConsultations.slice(0, 3).map((consultation) => (
                            <div
                              key={consultation.id}
                              className="bg-white rounded-lg p-3 border-2 border-red-300 text-sm"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="text-gray-900 mb-1">
                                    <span className="font-medium">{consultation.brandName}</span> • {consultation.clientName}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    Specialist: {consultation.talentName} (no-show)
                                  </p>
                                  {consultation.rescueBookingId && (
                                    <Badge className="bg-purple-100 text-purple-800 text-xs mt-1">
                                      🆘 Rescue booked
                                    </Badge>
                                  )}
                                </div>
                                <Badge className="bg-red-100 text-red-800 text-xs">
                                  No-show
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Upcoming consultations */}
                    {upcomingConsultations.length > 0 && (
                      <div>
                        <h4 className="text-sm text-purple-900 mb-2 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4" />
                          Upcoming Consultations ({upcomingConsultations.length})
                        </h4>
                        <div className="space-y-2">
                          {upcomingConsultations.slice(0, 3).map((consultation) => (
                            <div
                              key={consultation.id}
                              className="bg-white rounded-lg p-3 border border-purple-200 text-sm"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="text-gray-900 mb-1">
                                    <span className="font-medium">{consultation.brandName}</span> • {consultation.clientName}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    {consultation.scheduledDate && new Date(consultation.scheduledDate).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })} • {consultation.talentName}
                                  </p>
                                </div>
                                <Badge className="bg-blue-100 text-blue-800 text-xs">
                                  Confirmed
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div>
                  <h3 className="text-lg text-gray-900 mb-4">Recent Orders</h3>
                  <div className="space-y-4">
                    {allOrders.slice(0, 3).map((order) => (
                      <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg text-gray-900 mb-4">Popular Packages</h3>
                    <div className="space-y-3">
                      {packages.slice(0, 3).map((pkg) => (
                        <div key={pkg.id} className="flex justify-between items-center">
                          <div>
                            <p className="text-gray-900">{pkg.name}</p>
                            <p className="text-sm text-gray-500">{pkg.type}</p>
                          </div>
                          <p className="text-gray-900">${pkg.price}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg text-gray-900 mb-4">Top Locations</h3>
                    <div className="space-y-3">
                      {mockLocations.slice(0, 3).map((location) => (
                        <div key={location.id} className="flex justify-between items-center">
                          <div>
                            <p className="text-gray-900">{location.name}</p>
                            <p className="text-sm text-gray-500 capitalize">{location.type}</p>
                          </div>
                          <p className="text-gray-900">
                            {location.pricePerHour === 0 ? 'Free' : `$${location.pricePerHour}/hr`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {view === 'talent-qa' && (
               <div className="bg-white rounded-xl shadow-sm min-h-[600px] border border-gray-200">
                  <AdminTalentQAView />
               </div>
            )}

            {view === 'orders' && (
              <div className="space-y-4">
                {/* Admin Controls */}
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <h3 className="text-lg text-gray-900">All Orders</h3>
                    <p className="text-sm text-gray-500">{allOrders.length} total orders in system</p>
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to reset all orders to mock data? This will delete all custom orders.')) {
                        resetToMockData();
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset to Mock Data
                  </button>
                </div>

                {allOrders.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-500 mb-4">No orders in system</p>
                    <button
                      onClick={resetToMockData}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Load Mock Data
                    </button>
                  </div>
                ) : (
                  allOrders.map((order) => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      onClick={() => handleOrderClick(order)}
                      showDelete={true}
                      onDelete={deleteOrder}
                    />
                  ))
                )}
              </div>
            )}

            {view === 'talents' && (
              <TalentsDirectoryView
                viewMode="ADMIN"
              />
            )}

            {view === 'locations' && (
              <LocationManager user={user} />
            )}

            {view === 'documentation' && (
              <div className="space-y-4">
                <DocumentationHub />
                <div className="mt-8">
                  <DocsStudio currentUserId={user.id} />
                </div>
              </div>
            )}

            {view === 'tasks' && (
              <TaskLibraryManager />
            )}

            {view === 'security' && (
              <SecurityAuditDashboard 
                currentUser={user}
                allUsers={allUsers}
                allOrders={allOrders}
              />
            )}

            {view === 'performance' && (
              <PerformanceResponsibilityPanel 
                currentUser={user}
                allUsers={allUsers}
                allOrders={allOrders}
              />
            )}

            {view === 'consultations' && (
              <ConsultationsManager />
            )}

            {view === 'pm-analytics' && (
              <PMAnalyticsDashboard />
            )}

            {view === 'holidays' && (
              <HolidayCalendarManager />
            )}

            {view === 'rate-rules' && (
              <RateRulesEditor />
            )}

            {view === 'talent-applications' && (
              <TalentApplicationsQueue
                onReviewApplication={(application) => setSelectedApplication(application)}
              />
            )}

            {view === 'pm-applications' && (
              <PMApplicationsQueue
                onReviewApplication={(application) => setSelectedPMApplication(application)}
              />
            )}

            {view === 'verification' && (
              <VerificationConsole />
            )}

            {view === 'talent-analytics' && (
              <TalentAnalyticsDashboard />
            )}

            {view === 'audit-logs' && (
              <AuditLogPanel />
            )}

            {view === 'sla-tracking' && (
              <SLATrackingPanel />
            )}

            {view === 'quotes' && !quoteBuilderOpen && !autoQuoteWizardOpen && (
              <QuotesListView 
                onCreateNew={() => {
                  // Show choice modal or default to AutoQuote
                  setAutoQuoteWizardOpen(true);
                }}
                onEditQuote={(quoteId) => {
                  setEditingQuoteId(quoteId);
                  setQuoteBuilderOpen(true);
                }}
              />
            )}

            {view === 'quotes' && autoQuoteWizardOpen && (
              <AutoQuoteWizard
                onBack={() => {
                  setAutoQuoteWizardOpen(false);
                }}
                onComplete={(sessionId) => {
                  console.log('Auto-quote completed:', sessionId);
                  setAutoQuoteWizardOpen(false);
                  toast.success('Oferta została wygenerowana i wysłana!');
                }}
              />
            )}

            {view === 'quotes' && quoteBuilderOpen && (
              <QuoteBuilder
                quoteId={editingQuoteId || undefined}
                onBack={() => {
                  setQuoteBuilderOpen(false);
                  setEditingQuoteId(null);
                }}
                onSave={(quote) => {
                  console.log('Quote saved:', quote);
                  setQuoteBuilderOpen(false);
                  setEditingQuoteId(null);
                }}
              />
            )}

            {view === 'sop-brain' && (
              <SOPBrainDemoPage />
            )}

            {view === 'session-planning' && (
              <PlanDayScreen />
            )}
          </div>
        </div>
      </main>

      {/* Order Detail View - New Full View with all tabs */}
      {selectedOrder && (
        <OrderDetailView
          order={selectedOrder}
          user={user}
          onClose={() => setSelectedOrder(null)}
          onUpdate={handleUpdateOrder}
          defaultTab="status"
        />
      )}

      {/* Profile View */}
      {showProfile && (
        <ProfileView
          user={user}
          onClose={() => setShowProfile(false)}
          defaultProfileTab={defaultProfileTab}
        />
      )}
      
      {/* Withdraw Request Review Modal */}
      {/* TODO: Re-enable when WithdrawRequestReviewModal component is created */}
      {/* {selectedWithdrawRequest && (
        <WithdrawRequestReviewModal
          isOpen={!!selectedWithdrawRequest}
          assignment={selectedWithdrawRequest}
          order={allOrders.find(o => o.id === selectedWithdrawRequest.orderId) || null}
          onClose={() => setSelectedWithdrawRequest(null)}
          onApprove={handleApproveWithdraw}
          onReject={handleRejectWithdraw}
        />
      )} */}
      
      {/* Talent Application Review Modal */}
      {selectedApplication && (
        <TalentApplicationReview
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
      
      {/* PM Candidate Review Modal */}
      {selectedPMApplication && (
        <PMCandidateReview
          application={selectedPMApplication}
          onClose={() => setSelectedPMApplication(null)}
        />
      )}
    </div>
  );
}