import { useState, useEffect } from 'react';
import { Order } from '../types/core';
import { mockUsers } from '../data/mockData'; // Import mockUsers to infer User type
import { ConsultationStatus } from '../types/userProfile';

// Infer User type from mockUsers
type User = typeof mockUsers[0];
import { 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Package, 
  MapPin, 
  TrendingUp, 
  Plus, 
  LogOut, 
  Phone, 
  Crown,
  Store,
  User as UserIcon,
  HelpCircle
} from 'lucide-react';
import { useOrders } from '../contexts/OrderContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { OrderDetailView } from './OrderDetailView';
import { PaymentView } from './PaymentView';
import { OrderCard } from './OrderCard';
import { OrderWizardWrapper } from './OrderWizardWrapper';
import { mockTalents } from '../data/mockTalents';
import { ActionRequiredTabs } from './client/ActionRequiredTabs';
import { ContactAdminModal } from './modals/ContactAdminModal';
import { toast } from 'sonner';
import { ClientLoyaltyCard } from './rewards/ClientLoyaltyCard';
import { RewardHistoryPanel } from './rewards/RewardHistoryPanel';
import { LocationManager } from './LocationManager';
import { FilmshopPage } from './FilmshopPage';
import { AvailabilityBanner } from './AvailabilityBanner';
import { ScheduledCallsList } from './dashboard/ScheduledCallsList';
import { ScheduledConsultationCard } from './brand/ScheduledConsultationCard';
import { ConsultationDetailsModal } from './brand/ConsultationDetailsModal';
import { CorrectConsultationDateModal } from './brand/CorrectConsultationDateModal';
import { ProposeRescheduleModal } from './brand/ProposeRescheduleModal';
import { assignProductionManager } from '../services/productionManagerService';
import { getClientActionItems } from '../services/unifiedProjectService';
import { useDraftRecovery } from '../hooks/useDraftRecovery';
import { createTransactionalOrder } from '../services/api/ordersApi';
import { DraftRecoveryBanner } from './order-wizard/DraftRecoveryBanner';
import { DraftManagerModal } from './order-wizard/DraftManagerModal';
import { TalentDetailDrawer } from './talent/TalentDetailDrawer';
import { ProfileView } from './profile/ProfileView';
import { syncConsultationChange } from '../utils/simplifiedConsultationSync';

// Use Package as PackageIcon alias
const PackageIcon = Package;

type ClientDashboardProps = {
  user: User;
  onLogout: () => void;
  forceOpenProfile?: boolean;
  defaultProfileTab?: 'profile' | 'preferences' | 'availability' | 'locations' | 'brands' | 'gear' | 'danger' | 'export';
  missingAvailability?: boolean;
  missingPhone?: boolean;
  onGoToSettings?: () => void;
  onProfileSettings?: () => void;
};

export function ClientDashboard({ user, onLogout, forceOpenProfile, defaultProfileTab, missingAvailability, missingPhone, onGoToSettings, onProfileSettings }: ClientDashboardProps) {
  const { currencySymbol } = useCurrency();
  const { orders, addOrder } = useOrders();
  
  const userOrders = orders.filter(o => o.clientId === user.id);
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderWizard, setShowOrderWizard] = useState(false);
  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);
  const [preselectedPackageData, setPreselectedPackageData] = useState<any | undefined>(undefined);
  const [currentView, setCurrentView] = useState<'filmshop' | 'orders' | 'calls' | 'locations' | 'loyalty'>('orders');
  const [view, setView] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [showProfile, setShowProfile] = useState(forceOpenProfile || false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [showPaymentView, setShowPaymentView] = useState(false);
  const [orderToPayFor, setOrderToPayFor] = useState<Order | null>(null);
  const [showContactAdminModal, setShowContactAdminModal] = useState(false);
  const [selectedOrderForContact, setSelectedOrderForContact] = useState<Order | null>(null);
  const [selectedConsultation, setSelectedConsultation] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [selectedTalentId, setSelectedTalentId] = useState<string | null>(null);
  const [consultationToReschedule, setConsultationToReschedule] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [consultationToCorrect, setConsultationToCorrect] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [showDraftManager, setShowDraftManager] = useState(false);
  const [, forceUpdate] = useState({}); // ✅ Force re-render trick

  // Draft Recovery Hook
  const { recoveryData, totalDraftsCount, resumeDraft, deleteDraft, dismissBanner, extendBookingTimer, reloadDrafts } = useDraftRecovery(user.id);

  console.log('🟢 ClientDashboard state:', { showProfile, pendingOrderId });

  useEffect(() => {
    if (forceOpenProfile) {
      setShowProfile(true);
    }
  }, [forceOpenProfile]);
  
  useEffect(() => {
    if (selectedOrder) {
      const updatedOrder = orders.find(o => o.id === selectedOrder.id);
      if (updatedOrder && JSON.stringify(updatedOrder) !== JSON.stringify(selectedOrder)) {
        console.log('🔄 Updating selectedOrder from OrderContext:', updatedOrder.id);
        setSelectedOrder(updatedOrder);
      }
    }
  }, [orders, selectedOrder]);

  useEffect(() => {
    if (pendingOrderId) {
      const savedOrder = orders.find(o => o.id === pendingOrderId);
      if (savedOrder) {
        console.log('✅ Opening newly created order from OrderContext:', savedOrder.id);
        setSelectedOrder(savedOrder);
        setPendingOrderId(null);
      }
    }
  }, [orders, pendingOrderId]);

  const handleSelectPackageFromFilmshop = (packageId: string, packageData?: any) => {
    setPreselectedPackageId(packageId);
    setPreselectedPackageData(packageData);
    setShowOrderWizard(true);
  };

  const handleCreateOrder = async (order: Order) => {
    console.log('🟢 ClientDashboard: Creating order', { id: order.id, packageName: order.packageName });
    
    console.log('🎬 Auto-assigning production manager for order:', order.id);
    
    order.productionManagerAssignmentStatus = 'PENDING';
    
    try {
      const assignmentResult = await assignProductionManager(order, mockTalents);
      
      // 🎬 FIX: Handle both ASSIGNED (admin) and PENDING_ACCEPTANCE (talent) statuses
      if (assignmentResult.success && (assignmentResult.status === 'ASSIGNED' || assignmentResult.status === 'PENDING_ACCEPTANCE')) {
        order.productionManagerId = assignmentResult.productionManagerId; // 🎬 FIX: Use productionManagerId, not managerId
        order.productionManagerType = assignmentResult.productionManagerType;
        order.productionManagerName = assignmentResult.productionManagerName;
        order.productionManagerAvatar = assignmentResult.productionManagerAvatar;
        order.productionManagerRole = assignmentResult.productionManagerRole;
        order.productionManagerAssignedAt = new Date().toISOString();
        order.productionManagerAssignmentStatus = assignmentResult.status; // Use the status from result (ASSIGNED or PENDING_ACCEPTANCE)
        
        console.log('✅ Production manager assigned:', {
          id: assignmentResult.productionManagerId,
          name: assignmentResult.productionManagerName,
          type: assignmentResult.productionManagerType,
          status: assignmentResult.status,
        });
      } else {
        order.productionManagerAssignmentStatus = 'FAILED';
        console.warn('⚠️ Production manager assignment failed:', assignmentResult.error);
      }
    } catch (error) {
      console.error('❌ Error assigning production manager:', error);
      order.productionManagerAssignmentStatus = 'FAILED';
    }
    
    // If we have a server-compiled snapshot, create order transactionally on backend
    if ((order as any).packageCompileSnapshot) {
      try {
        const apiBase = (import.meta as any).env?.VITE_API_URL || '';
        if (!apiBase) throw new Error('Missing API base URL');

        // Build payload for transactional creation
        const payload: any = {
          id: order.id,
          tenantId: 'default',
          clientId: order.clientId || user.id,
          clientName: order.clientName || user.name,
          packageId: order.packageId || null,
          packageCompileId: (order as any).packageCompileId || null,
          packageCompileSnapshot: (order as any).packageCompileSnapshot || null,
          startDate: order.startDate || new Date().toISOString(),
          status: 'draft'
        };

        // Include tasks derived from snapshot so server does not re-compile (materialization exactness)
        const compiled = (order as any).packageCompileSnapshot;
        if (compiled && compiled.tasks && compiled.tasks.length > 0) {
          payload.tasks = compiled.tasks.map((t: any) => ({
            id: `task_${Date.now()}_${Math.random().toString(36).substr(2,9)}`,
            template_id: t.packageTaskId,
            title: t.name,
            status: 'not_started'
          }));
        }

        console.log('📤 Creating transactional order on backend with payload', { id: payload.id, packageId: payload.packageId });

        const resp = await createTransactionalOrder(apiBase, payload);
        if (resp && resp.success) {
          console.log('✅ Order created transactionally on backend', resp.orderId);
          // Attach to client context
          addOrder({ ...order, id: resp.orderId });
        } else {
          console.warn('⚠️ Transactional order creation returned unexpected response', resp);
          addOrder(order);
        }
      } catch (err) {
        console.error('❌ Failed to create transactional order on backend, falling back to local addOrder', err);
        // Fall back to local add
        addOrder(order);
      }
    } else {
      addOrder(order);
    }

    // Close wizard
    setShowOrderWizard(false);
    setPreselectedPackageId(undefined);
    setPreselectedPackageData(undefined);
    // Open OrderDetailView with the new order
    console.log('📖 ClientDashboard: Opening OrderDetailView for new order:', order.id);
    setSelectedOrder(order);
    
    setPendingOrderId(order.id);
    
    // System message would be added here in full implementation
    
    console.log('✅ Order created successfully:', order.id);
  };

  const activeOrders = userOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
  const completedOrders = userOrders.filter(o => 
    ['completed'].includes(o.status)
  );
  const cancelledOrders = userOrders.filter(o => 
    ['cancelled'].includes(o.status)
  );

  const paidOrders = userOrders.filter(o => 
    (o.paymentStatus === 'PAID' || o.status === 'completed') &&
    o.status !== 'cancelled'
  );

  const unpaidOrders = activeOrders.filter(o => o.paymentStatus !== 'PAID');
  
  // Get orders with incomplete briefs (< 70% completeness)
  const incompleteOrders = activeOrders.filter(o => {
    const completeness = o.brief?.completenessScore || 0;
    const briefStatus = o.brief?.briefStatus || 'DRAFT';
    return briefStatus !== 'APPROVED' || completeness < 70;
  });

  const displayedOrders = view === 'active' ? activeOrders : view === 'completed' ? completedOrders : cancelledOrders;

  const clientActionItems = getClientActionItems(user.id);
  const clientActionItemsCount = clientActionItems.length;

  const clientTasks = activeOrders.flatMap(o =>
    (o.tasks || [])
      .filter(t => t.ownerType === 'CLIENT' || t.taskOwnerType === 'CLIENT')
      .map(t => ({ task: t, order: o }))
  );

  const completedClientTasks = clientTasks.filter(({ task }) => task.status === 'DONE');

  const quickFeedbacks = completedClientTasks.filter(({ task }) => 
    !task.delayDays || task.delayDays === 0
  ).length;

  const totalFeedbacks = clientTasks.length;
  const feedbackRate = totalFeedbacks > 0 ? (quickFeedbacks / totalFeedbacks) * 100 : 100;

  // Get all brand consultations
  const getAllBrandConsultations = () => {
    const myBrands = user.profile?.myBrands || [];
    const consultations: Array<ConsultationStatus & { brandId: string; brandName: string }> = [];
    
    for (const brand of myBrands) {
      if (brand.consultationStatus?.isBooked && brand.consultationStatus?.scheduledDate) {
        consultations.push({
          ...brand.consultationStatus,
          brandId: brand.id,
          brandName: brand.name
        });
      }
    }
    
    console.log('🔍 Brand Consultations:', consultations);
    
    return consultations;
  };

  const brandConsultations = getAllBrandConsultations();

  const handleResumeDraft = (draftId: string) => {
    const draft = resumeDraft(draftId);
    if (draft) {
      // Check if bookings expired
      const hasExpiredBookings = draft.bookingsExpiresAt 
        ? new Date(draft.bookingsExpiresAt) <= new Date()
        : false;
      
      if (hasExpiredBookings) {
        // Bookings expired - clear bookings and return to summary step
        console.log('⚠️ Bookings expired - clearing bookings and returning to summary');
        
        // Show toast notification
        toast.warning('⏰ Twoje bookings wygasły', {
          description: 'Talenty zostały zwolnione. Możesz zweryfikować dane i przejść dalej do automatycznego przydziału nowych talentów.',
          duration: 6000
        });
        
        // Update draft state: clear expired bookings and return to summary (step before teamtasks)
        const updatedDraft = {
          ...draft,
          wizardState: {
            ...draft.wizardState,
            // Clear expired booking data
            talentBookings: undefined,
            autoAssignmentResult: undefined,
            bookingsExpiresAt: undefined,
            bookingExtensionsUsed: 0,
            // Return to summary step (step 13) - one step before teamtasks where auto-assignment happens
            currentStepNumber: 13,
            currentStepName: 'summary'
          },
          currentStep: 13,
          bookingsExpiresAt: undefined,
          bookingExtensionsUsed: 0,
          progressPercentage: Math.round((13 / 15) * 100)
        };
        
        // Update localStorage with cleared bookings
        const storageKey = `hitro_order_wizard_drafts_${user.id}`;
        const draftsJson = localStorage.getItem(storageKey);
        if (draftsJson) {
          const drafts = JSON.parse(draftsJson);
          const draftIndex = drafts.findIndex((d: any) => d.id === draftId);
          if (draftIndex !== -1) {
            drafts[draftIndex] = updatedDraft;
            localStorage.setItem(storageKey, JSON.stringify(drafts));
          }
        }
        
        // Set preselected data from updated draft
        setPreselectedPackageId(updatedDraft.wizardState.selectedPackageId);
        setPreselectedPackageData({
          title: updatedDraft.wizardState.selectedPackageName,
          price: updatedDraft.wizardState.selectedPackagePrice
        });
      } else {
        // Normal resume - bookings still valid or no bookings
        setPreselectedPackageId(draft.wizardState.selectedPackageId);
        setPreselectedPackageData({
          title: draft.wizardState.selectedPackageName,
          price: draft.wizardState.selectedPackagePrice
        });
      }
      
      // Open wizard
      setShowOrderWizard(true);
    }
  };

  const handleDeleteDraft = (draftId: string) => {
    deleteDraft(draftId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <PackageIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl text-gray-900">Hitro</h1>
                <p className="text-sm text-gray-500">Client Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-full cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
                  onClick={() => setShowProfile(true)}
                  title="View Profile"
                />
                <div className="text-right">
                  <p className="text-sm text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">Client</p>
                </div>
              </div>
              <button
                onClick={() => {
                  window.history.pushState({}, '', '/help');
                  window.dispatchEvent(new CustomEvent('navigate', { detail: { path: '/help' } }));
                }}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Help Center"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button
                onClick={onProfileSettings}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Profile & Settings"
              >
                <UserIcon className="w-5 h-5" />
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
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setCurrentView('filmshop')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'filmshop'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Store className="w-4 h-4" />
            Filmshop
          </button>
          <button
            onClick={() => setCurrentView('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'orders'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <PackageIcon className="w-4 h-4" />
            My Orders
          </button>
          <button
            onClick={() => setCurrentView('calls')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'calls'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Phone className="w-4 h-4" />
            Calls
          </button>
          <button
            onClick={() => setCurrentView('locations')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'locations'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Locations
          </button>
          <button
            onClick={() => setCurrentView('loyalty')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'loyalty'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Crown className="w-4 h-4" />
            Loyalty
          </button>
        </div>

        {/* Availability Banner */}
        {(missingAvailability || missingPhone) && onGoToSettings && (
          <div className="mb-6">
            <AvailabilityBanner
              missingAvailability={missingAvailability || false}
              missingPhone={missingPhone || false}
              onGoToSettings={onGoToSettings}
            />
          </div>
        )}

        {currentView === 'filmshop' ? (
          <FilmshopPage onSelectPackage={handleSelectPackageFromFilmshop} />
        ) : currentView === 'orders' ? (
          <>
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 sm:p-8 mb-8 text-white">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-2xl sm:text-3xl">Welcome back, {user.name.split(' ')[0]}!</h2>
                {user.clientTier && (
                  <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full flex items-center gap-2">
                    <Crown className="w-4 h-4" />
                    <span className="text-xs sm:text-sm font-medium">{user.clientTier} Client</span>
                  </div>
                )}
              </div>
              <p className="text-indigo-100 mb-6 text-sm sm:text-base">
                Book professional photo and video services with automatic talent matching
              </p>
              {user.clientBenefits && user.clientBenefits.discountPercentNextProject > 0 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 mb-4 inline-block">
                  <p className="text-sm text-white flex items-center gap-2">
                    <span className="text-lg">🎉</span>
                    You have <span className="font-bold">{user.clientBenefits.discountPercentNextProject}% discount</span> on your next project!
                  </p>
                </div>
              )}
              <button
                onClick={() => setShowOrderWizard(true)}
                className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create New Order
              </button>
            </div>
          </div>
        </div>

        {/* Draft Recovery Banner */}
        {recoveryData && (
          <DraftRecoveryBanner
            data={recoveryData}
            onResume={handleResumeDraft}
            onDelete={handleDeleteDraft}
            onViewAll={() => {
              setShowDraftManager(true);
            }}
            onDismiss={dismissBanner}
            onExtendTimer={extendBookingTimer}
            position="TOP"
            totalDraftsCount={totalDraftsCount}
          />
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">{activeOrders.length}</p>
            <p className="text-sm text-gray-600 text-center">Active Orders</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">{clientActionItemsCount}</p>
            <p className="text-sm text-gray-600 text-center">Needs Attention</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <PackageIcon className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">{completedOrders.length}</p>
            <p className="text-sm text-gray-600 text-center">Completed</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <MapPin className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">
              {currencySymbol}{paidOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600 text-center">Total Spent</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">{completedClientTasks.length}</p>
            <p className="text-sm text-gray-600 text-center">Twoje feedbacki</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-2xl text-gray-900 text-center mb-1">{Math.round(feedbackRate)}%</p>
            <p className="text-sm text-gray-600 text-center">Feedbacki na czas</p>
          </div>
        </div>

        {/* ACTION REQUIRED TABS - Unified Brief & Payment Alerts */}
        {view === 'active' && (
          <ActionRequiredTabs
            unpaidOrders={unpaidOrders}
            incompleteOrders={incompleteOrders}
            user={user}
            currencySymbol={currencySymbol}
            onPayOrder={(order) => {
              console.log('💳 ClientDashboard: Opening payment view for order:', order.id);
              setOrderToPayFor(order);
              setShowPaymentView(true);
            }}
            onContactAdmin={(order) => {
              setSelectedOrderForContact(order);
              setShowContactAdminModal(true);
            }}
            onEditBrief={(order) => {
              setSelectedOrder(order);
              (order as any)._openBriefTab = true;
              (order as any)._autoOpenConsultation = false;
            }}
            onScheduleConsultation={(order) => {
              setSelectedOrder(order);
              (order as any)._openBriefTab = true;
              (order as any)._autoOpenConsultation = true;
            }}
            onJoinMeeting={(order) => {
              if (order.consultation?.meetingLink) {
                window.open(order.consultation.meetingLink, '_blank');
              }
            }}
          />
        )}
        
        {/* Brand Consultations Section */}
        {brandConsultations.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg text-gray-900">Brand Specialist Consultations</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Your scheduled consultation sessions
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {brandConsultations.map((consultation) => (
                <ScheduledConsultationCard
                  key={consultation.brandId}
                  consultation={consultation}
                  language={user.profile?.preferences?.language || 'en'}
                  user={user}
                  onViewDetails={() => {
                    setSelectedConsultation(consultation);
                  }}
                  onCorrectDate={() => {
                    setConsultationToCorrect(consultation);
                  }}
                  onAcceptReschedule={(proposedDate, proposedTime) => {
                    // Client accepts the reschedule proposal
                    if (user.profile?.myBrands) {
                      const brandIndex = user.profile.myBrands.findIndex((b: any) => b.id === consultation.brandId);
                      if (brandIndex !== -1 && user.profile.myBrands[brandIndex].consultationStatus) {
                        // Update to new date/time
                        user.profile.myBrands[brandIndex].consultationStatus!.scheduledDate = proposedDate;
                        user.profile.myBrands[brandIndex].consultationStatus!.scheduledTime = proposedTime;
                        
                        // Construct full ISO datetime
                        const [hours, minutes] = proposedTime.split(':');
                        const scheduledDateTime = new Date(`${proposedDate}T${hours}:${minutes}:00`);
                        user.profile.myBrands[brandIndex].consultationStatus!.scheduledDateTime = scheduledDateTime.toISOString();
                        
                        // Mark proposal as accepted
                        if (user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal) {
                          user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal!.status = 'ACCEPTED';
                          user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal!.respondedAt = new Date().toISOString();
                        }
                        
                        // ✅ Force re-render
                        forceUpdate({});
                        
                        // ✅ Sync to specialist
                        syncConsultationChange(user.id, consultation.brandId, user.profile.myBrands[brandIndex].consultationStatus!);
                        
                        toast.success(
                          user.profile?.preferences?.language === 'pl'
                            ? 'Nowy termin zaakceptowany'
                            : 'New date accepted'
                        );
                        
                        console.log('✅ Client accepted reschedule:', {
                          brandId: consultation.brandId,
                          oldDate: consultation.scheduledDate,
                          newDate: proposedDate,
                          newTime: proposedTime
                        });
                      }
                    }
                  }}
                  onRejectReschedule={() => {
                    // Client rejects the reschedule proposal
                    if (user.profile?.myBrands) {
                      const brandIndex = user.profile.myBrands.findIndex((b: any) => b.id === consultation.brandId);
                      if (brandIndex !== -1 && user.profile.myBrands[brandIndex].consultationStatus?.rescheduleProposal) {
                        user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal!.status = 'REJECTED';
                        user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal!.respondedAt = new Date().toISOString();
                        
                        // ✅ Force re-render
                        forceUpdate({});
                        
                        toast.info(
                          user.profile?.preferences?.language === 'pl'
                            ? 'Propozycja odrzucona. Zachowujemy obecny termin.'
                            : 'Proposal rejected. Keeping current date.'
                        );
                        
                        console.log('❌ Client rejected reschedule:', {
                          brandId: consultation.brandId,
                          keptDate: consultation.scheduledDate
                        });
                      }
                    }
                  }}
                  onRequestReschedule={() => {
                    // Client wants to request a reschedule - open modal with ProposeRescheduleModal
                    // but mark it as CLIENT request
                    setConsultationToReschedule(consultation);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex gap-4 px-6 pt-4">
              <button
                onClick={() => setView('active')}
                className={`pb-4 px-2 border-b-2 transition-colors ${
                  view === 'active'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Active Orders ({activeOrders.length})
              </button>
              <button
                onClick={() => setView('completed')}
                className={`pb-4 px-2 border-b-2 transition-colors ${
                  view === 'completed'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Completed ({completedOrders.length})
              </button>
              <button
                onClick={() => setView('cancelled')}
                className={`pb-4 px-2 border-b-2 transition-colors ${
                  view === 'cancelled'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Cancelled ({cancelledOrders.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {displayedOrders.length === 0 ? (
              <div className="text-center py-12">
                <PackageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">
                  {view === 'active' ? 'No active orders' : view === 'completed' ? 'No completed orders' : 'No cancelled orders'}
                </p>
                {view === 'active' && (
                  <button
                    onClick={() => setShowOrderWizard(true)}
                    className="mt-4 text-indigo-600 hover:text-indigo-700"
                  >
                    Create your first order
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((order) => (
                  <OrderCard key={order.id} order={order} onClick={() => setSelectedOrder(order)} />
                ))}
              </div>
            )}
          </div>
        </div>
          </>
        ) : currentView === 'calls' ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-gray-900 mb-2">Scheduled Calls</h2>
                  <p className="text-gray-600">Manage your consultation calls with producers</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Phone className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <ScheduledCallsList user={user} />
            </div>
          </div>
        ) : currentView === 'loyalty' ? (
          <div className="space-y-6">
            {user.collaborationStats && user.clientBenefits && (
              <ClientLoyaltyCard user={user} />
            )}
            {user.rewardHistory && user.rewardHistory.length > 0 && (
              <RewardHistoryPanel history={user.rewardHistory} />
            )}
          </div>
        ) : (
          <LocationManager user={user} />
        )}
      </main>

      {/* Profile Modal */}
      {showProfile && <ProfileView user={user} onClose={() => setShowProfile(false)} defaultTab={defaultProfileTab} />}

      {/* Order Wizard */}
      {showOrderWizard && (
        <OrderWizardWrapper
          user={user}
          onClose={() => {
            setShowOrderWizard(false);
            setPreselectedPackageId(undefined);
            setPreselectedPackageData(undefined);
            // Reload drafts immediately after closing wizard
            setTimeout(() => {
              reloadDrafts();
            }, 500); // Delay to ensure draft is saved first (force save is async)
          }}
          onComplete={handleCreateOrder}
          preselectedPackageId={preselectedPackageId}
          preselectedPackageData={preselectedPackageData}
        />
      )}

      {/* Order Detail View */}
      {selectedOrder && (
        <OrderDetailView
          order={selectedOrder}
          user={user}
          onClose={() => setSelectedOrder(null)}
          onUpdate={() => {
            // Orders are now managed by OrderContext, no need to update user.orders
            setSelectedOrder(null);
          }}
          defaultTab={(selectedOrder as any)._openBriefTab ? 'brief' : 'status'}
          autoOpenConsultationWizard={(selectedOrder as any)._autoOpenConsultation || false}
        />
      )}

      {/* Payment View */}
      {showPaymentView && orderToPayFor && (
        <PaymentView
          order={orderToPayFor}
          user={user}
          onClose={() => {
            setShowPaymentView(false);
            setOrderToPayFor(null);
          }}
          onPaymentSuccess={() => {
            setShowPaymentView(false);
            setOrderToPayFor(null);
          }}
        />
      )}

      {/* Contact Admin Modal */}
      {showContactAdminModal && selectedOrderForContact && (
        <ContactAdminModal
          isOpen={showContactAdminModal}
          order={selectedOrderForContact}
          context="payment"
          onClose={() => {
            setShowContactAdminModal(false);
            setSelectedOrderForContact(null);
          }}
        />
      )}

      {/* Consultation Details Modal */}
      {selectedConsultation && (
        <ConsultationDetailsModal
          isOpen={true}
          onClose={() => setSelectedConsultation(null)}
          consultation={selectedConsultation}
          user={user}
          language={user.profile?.preferences?.language || 'en'}
          onViewSpecialistProfile={(specialistId) => {
            setSelectedTalentId(specialistId);
            setSelectedConsultation(null); // ✅ Close consultation modal before opening profile
          }}
          onProposeReschedule={() => {
            // Admin wants to propose a reschedule
            setConsultationToReschedule(selectedConsultation);
            setSelectedConsultation(null); // Close details modal
          }}
        />
      )}

      {/* Talent Profile Modal */}
      {selectedTalentId && (
        <TalentDetailDrawer
          isOpen={true}
          onClose={() => setSelectedTalentId(null)}
          talentId={selectedTalentId}
          language={user.profile?.preferences?.language || 'en'}
        />
      )}

      {/* Mission Control - Temporarily disabled due to prop mismatch */}
      {/* {showMissionControl && (
        <ClientMissionControl
          user={user}
        />
      )} */}

      {/* Invite Modal - Temporarily disabled due to prop mismatch */}
      {/* {showInviteModal && (
        <InvitePeopleModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
        />
      )} */}

      {/* Draft Manager */}
      {showDraftManager && (
        <DraftManagerModal
          isOpen={showDraftManager}
          onClose={() => setShowDraftManager(false)}
          userId={user.id}
          onResumeDraft={handleResumeDraft}
          onDeleteDraft={handleDeleteDraft}
        />
      )}

      {/* Correct Consultation Date Modal */}
      {consultationToCorrect && (
        <CorrectConsultationDateModal
          consultationId={consultationToCorrect.brandId}
          brandName={consultationToCorrect.brandName}
          currentDate={consultationToCorrect.scheduledDate || ''}
          currentTime={consultationToCorrect.scheduledTime || '09:00'}
          duration={consultationToCorrect.duration || 90}
          onClose={() => setConsultationToCorrect(null)}
          onSave={(newDate, newTime) => {
            // Update consultation in user profile
            if (user.profile?.myBrands) {
              const brandIndex = user.profile.myBrands.findIndex((b: any) => b.id === consultationToCorrect.brandId);
              if (brandIndex !== -1 && user.profile.myBrands[brandIndex].consultationStatus) {
                user.profile.myBrands[brandIndex].consultationStatus!.scheduledDate = newDate;
                user.profile.myBrands[brandIndex].consultationStatus!.scheduledTime = newTime;
                
                // Construct full ISO datetime
                const [hours, minutes] = newTime.split(':');
                const scheduledDateTime = new Date(`${newDate}T${hours}:${minutes}:00`);
                user.profile.myBrands[brandIndex].consultationStatus!.scheduledDateTime = scheduledDateTime.toISOString();
                
                console.log('✅ Consultation date corrected:', {
                  brandId: consultationToCorrect.brandId,
                  oldDate: consultationToCorrect.scheduledDate,
                  newDate,
                  newTime,
                  scheduledDateTime: scheduledDateTime.toISOString()
                });
              }
            }
            
            setConsultationToCorrect(null);
          }}
        />
      )}

      {/* Propose Reschedule Modal (Admin) */}
      {consultationToReschedule && (
        <ProposeRescheduleModal
          consultationId={consultationToReschedule.brandId}
          brandName={consultationToReschedule.brandName}
          currentDate={consultationToReschedule.scheduledDate || ''}
          currentTime={consultationToReschedule.scheduledTime || '09:00'}
          duration={consultationToReschedule.duration || 90}
          currentUser={{ id: user.id, name: user.name, type: user.type }}
          onClose={() => setConsultationToReschedule(null)}
          onPropose={(newDate, newTime, reason, proposedBy, status) => {
            // Create reschedule proposal and save to consultation
            if (user.profile?.myBrands) {
              const brandIndex = user.profile.myBrands.findIndex((b: any) => b.id === consultationToReschedule.brandId);
              if (brandIndex !== -1 && user.profile.myBrands[brandIndex].consultationStatus) {
                const [hours, minutes] = newTime.split(':');
                const proposedDateTime = new Date(`${newDate}T${hours}:${minutes}:00`);
                
                // Create proposal object
                user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal = {
                  proposedBy: proposedBy,
                  proposedByUserId: user.id,
                  proposedByUserName: user.name,
                  proposedDate: newDate,
                  proposedTime: newTime,
                  proposedDateTime: proposedDateTime.toISOString(),
                  reason: reason,
                  status: status,
                  proposedAt: new Date().toISOString()
                };
                
                // ✅ Sync to talent/admin (in production would send notification)
                syncConsultationChange(user.id, consultationToReschedule.brandId, user.profile.myBrands[brandIndex].consultationStatus!);
                
                console.log('✅ Reschedule proposal created:', {
                  brandId: consultationToReschedule.brandId,
                  currentDate: consultationToReschedule.scheduledDate,
                  proposedDate: newDate,
                  proposedTime: newTime,
                  reason,
                  proposedBy,
                  status,
                  proposal: user.profile.myBrands[brandIndex].consultationStatus!.rescheduleProposal
                });
              }
            }
            
            setConsultationToReschedule(null);
          }}
        />
      )}
    </div>
  );
}