import React, { useState, useEffect } from 'react';
import { Order, User } from '../types';
import { useOrders } from '../contexts/OrderContext';
import { useI18n } from '../contexts/I18nContext';
import { useUser } from '../contexts/UserContext';
import { useChat } from '../contexts/ChatContext';
import { hasProductionManager } from '../services/productionManagerService';
import { canViewOrderDetails } from '../utils/authorization';
import { sanitizeOrderForRole } from '../utils/dataMinimization';
import { formatCreatedAt } from '../utils/dateUtils';
import { toast } from 'sonner';
import { mockTalents } from '../data/mockTalents';
import { AIContext } from '../services/aiAssistantService';
import { AIAssistantButton } from './AIAssistantButton';
import { AIAssistantPanel } from './AIAssistantPanel';
import { AssignProductionManagerModal } from './modals/AssignProductionManagerModal';
import { 
  Shield, ChevronLeft, TrendingUp, FileText, Film, Calendar, ListChecks, 
  Clock, MessageSquare, Users, BookOpen, Clapperboard, Video, UsersRound,
  Palette, Shirt, MapPin, FileCheck, DollarSign, Bug, Badge as BadgeIcon,
  Eye, EyeOff, X
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { StatusTab } from './order-tabs/StatusTab';
import { OrderOverviewTab } from './order-tabs/OrderOverviewTab';
import { BriefTab } from './order-tabs/BriefTab';
import { ScheduleTab } from './order-tabs/ScheduleTab';
import { TasksTab } from './order-tabs/TasksTab';
import { ChatActivityTab } from './order-tabs/ChatActivityTab';
import { ScreenplayTab } from './order-tabs/ScreenplayTab';
import { ShotListTab } from './order-tabs/ShotListTab';
import { ActorsCastTab } from './order-tabs/ActorsCastTab';
import { GearTab } from './order-tabs/GearTab';
import { TalentsCrewTab } from './order-tabs/TalentsCrewTab';
import { ProductionDesignTab } from './order-tabs/ProductionDesignTab';
import { CostumesTab } from './order-tabs/CostumesTab';
import { LocationsTab } from './order-tabs/LocationsTab';
import { ContractsLegalTabWrapper } from './order-tabs/ContractsLegalTabWrapper';
import { FinancialsTab } from './order-tabs/FinancialsTab';
import { TalentMatchingDiagnosticTab } from './order-tabs/TalentMatchingDiagnosticTab';
import { ResponsibilityTab } from './order-tabs/ResponsibilityTab';
import { FinancesTab } from './order-tabs/FinancesTab';
import { PaymentsAndCostsTab } from './payments/PaymentsAndCostsTab';
import { BillingConsoleTab } from './billing/BillingConsoleTab';
import { TeamPermissionsTab } from './team-permissions/TeamPermissionsTab';
import { ClientTeamTab } from './team-permissions/ClientTeamTab';
import { PMWorklogDashboard } from './pm/PMWorklogTracking';
import { ProductionManagerHeader } from './ProductionManagerHeader';
import { NextActionHeaderBadge } from './NextActionHeaderBadge';
import { NextActionDashboard } from './dashboard/NextActionDashboard';
import { NextActionBanner } from './NextActionBanner';
import { ProductionManagerRequiredOverlay } from './ProductionManagerRequiredOverlay';
import { ProductionManagerDetailsModal } from './modals/ProductionManagerDetailsModal';
import { TeamTab } from './order-tabs/TeamTab';

type ViewMode = 'client' | 'pm' | 'admin';

type OrderDetailViewProps = {
  order: Order;
  user: User;
  onClose: () => void;
  onUpdate?: (order: Order) => void;
  defaultTab?: string; // NEW: Default tab to open
  autoOpenConsultationWizard?: boolean; // NEW: Auto-open consultation wizard in BriefTab
};

export function OrderDetailView({ order, user, onClose, onUpdate, defaultTab, autoOpenConsultationWizard }: OrderDetailViewProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || 'status');
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [showPMModal, setShowPMModal] = useState(false);
  const [showPMDetailsModal, setShowPMDetailsModal] = useState(false); // NEW: PM details modal
  const { orders, updateOrder } = useOrders();
  const { t, language } = useI18n();
  const { currentUser } = useUser();
  const { openChatForOrder, openDirectChatWithUser } = useChat();
  
  // Get the live order from context to ensure real-time updates
  const liveOrder = orders.find(o => o.id === order?.id) || order;
  
  // Защита от undefined order
  if (!liveOrder) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">Nie znaleziono zamówienia</p>
      </div>
    );
  }

  // Reset autoOpenConsultationWizard flag after first render to prevent it from opening again
  useEffect(() => {
    if (autoOpenConsultationWizard) {
      // Clear the flag on the order object to prevent wizard from opening again on next render
      (order as any)._autoOpenConsultation = false;
    }
  }, [autoOpenConsultationWizard, order]);
  
  // Determine view mode based on user type and role
  let viewMode: ViewMode;
  if (user.type === 'admin') {
    viewMode = 'admin';
  } else if (user.type === 'client') {
    viewMode = 'client';
  } else if (user.type === 'talent' && liveOrder.productionManagerId === user.id) {
    viewMode = 'production_manager'; // Special mode for production manager
  } else {
    viewMode = 'talent';
  }
  
  // Check if production manager is assigned
  const hasPM = hasProductionManager(liveOrder);
  
  // Debug logging
  console.log('🔍 OrderDetailView PM Check:', {
    orderId: liveOrder.id,
    pmId: liveOrder.productionManagerId,
    pmStatus: liveOrder.productionManagerAssignmentStatus,
    hasPM,
    viewMode,
    activeTab
  });
  
  // Tabs that require production manager (only for admin)
  const pmRequiredTabs = ['tasks', 'talents', 'financials'];
  const currentTabRequiresPM = viewMode === 'admin' && pmRequiredTabs.includes(activeTab);
  
  // Handler for assigning production manager
  const handlePMAssigned = (updatedOrder: Order) => {
    updateOrder(updatedOrder);
    if (onUpdate) onUpdate(updatedOrder);
    
    toast.success(
      language === 'pl' ? 'Opiekun produkcji przypisany' : 'Production manager assigned',
      {
        description: `${updatedOrder.productionManagerName} ${language === 'pl' ? 'został przypisany do projektu' : 'has been assigned to the project'}`
      }
    );
  };
  
  // SECURITY: Check authorization
  if (!canViewOrderDetails(user, liveOrder)) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="p-8 max-w-md text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-xl text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-600 mb-4">
            You don't have permission to view this order.
          </p>
          <Button onClick={onClose}>Close</Button>
        </Card>
      </div>
    );
  }
  
  // SECURITY: Sanitize order data based on user role
  const sanitizedOrder = sanitizeOrderForRole(liveOrder, user.type);
  
  // Handler functions for rush project actions
  const handleApproveRushProject = () => {
    if (!onUpdate) return;
    
    const updatedOrder = {
      ...liveOrder,
      requiresAdminReview: false,
      status: 'confirmed' as const,
      adminNotes: (liveOrder.adminNotes || '') + `\n[${new Date().toISOString()}] Rush project approved by admin. Client will be contacted regarding additional costs.`
    };
    
    updateOrder(updatedOrder);
    onUpdate(updatedOrder);
    
    toast.success(language === 'pl' ? 'Projekt ekspresowy zatwierdzony' : 'Rush project approved', {
      description: language === 'pl' 
        ? 'Status zmieniony na "Confirmed". Skontaktuj się z klientem w Chat & Activity.'
        : 'Status changed to "Confirmed". Contact client in Chat & Activity.'
    });
    
    // Switch to financials tab to add rush fee
    setActiveTab('financials');
  };
  
  const handleProposeNewSchedule = () => {
    toast.info(language === 'pl' ? 'Przejdź do Schedule' : 'Go to Schedule', {
      description: language === 'pl'
        ? 'Możesz zaproponować nowy harmonogram w zakładce Schedule / Timeline.'
        : 'You can propose a new schedule in the Schedule / Timeline tab.'
    });
    setActiveTab('schedule');
  };
  
  const handleRejectDates = () => {
    if (!onUpdate) return;
    
    const updatedOrder = {
      ...liveOrder,
      status: 'needs_admin_review' as const,
      adminNotes: (liveOrder.adminNotes || '') + `\n[${new Date().toISOString()}] Rush project dates rejected. Client needs to select new dates.`
    };
    
    updateOrder(updatedOrder);
    onUpdate(updatedOrder);
    
    toast.warning(language === 'pl' ? 'Terminy odrzucone' : 'Dates rejected', {
      description: language === 'pl'
        ? 'Skontaktuj się z klientem za pomocą floating chat.'
        : 'Contact client using the floating chat.'
    });
    
    setActiveTab('activity');
  };
  
  // Define which tabs are visible for each role
  const tabVisibility = {
    client: ['status', 'overview', 'brief', 'schedule', 'activity', 'team', 'payments', 'finances', 'licenses', 'contracts', 'team-permissions'], // NEW: Team & Permissions for client
    talent: ['status', 'overview', 'screenplay', 'shotlist', 'gear', 'brief', 'schedule', 'activity'],
    production_manager: ['status', 'overview', 'tasks', 'worklog', 'screenplay', 'shotlist', 'actors', 'gear', 'talents', 'production', 'costumes', 'locations', 'contracts', 'brief', 'schedule', 'activity', 'billing', 'team'], // NEW: Worklog tab & Team for PM
    admin: ['status', 'overview', 'screenplay', 'shotlist', 'actors', 'gear', 'talents', 'production', 'costumes', 'locations', 'contracts', 'brief', 'schedule', 'activity', 'financials', 'tasks', 'worklog', 'diagnostics', 'responsibility', 'billing', 'team'] // NEW: Worklog tab & Team for Admin
  };
  
  const visibleTabs = tabVisibility[viewMode];
  
  // AI Assistant handlers
  const handleAIAction = (actionType: string, data: any) => {
    if (actionType === 'use_timeline' && data.timeline) {
      toast.success(language === 'pl' ? 'Timeline AI wygenerowany' : 'AI timeline generated', {
        description: language === 'pl' ? 'Sprawdź zakładkę Schedule' : 'Check the Schedule tab'
      });
      setActiveTab('schedule');
    } else if (actionType === 'send_to_client' && data.message) {
      toast.info(language === 'pl' ? 'Wiadomość przygotowana' : 'Message draft ready', {
        description: language === 'pl' ? 'Edytuj i wyślij w Chat & Activity' : 'Edit and send in Chat & Activity'
      });
      setActiveTab('activity');
    } else if (actionType === 'use_scope_reduction' && data.removedTasks) {
      toast.success(language === 'pl' ? 'Scope reduction zaproponowany' : 'Scope reduction proposed', {
        description: language === 'pl' ? 'Sprawdź zakładkę Tasks' : 'Check the Tasks tab'
      });
      setActiveTab('tasks');
    }
    // Close AI panel after action
    setShowAIAssistant(false);
  };

  const aiContext: AIContext = viewMode === 'admin'
    ? { type: 'order_admin', order: liveOrder, talents: mockTalents }
    : { type: 'order_client', order: liveOrder };
  
  // Tab configurations
  const tabs = [
    { id: 'status', label: 'Status', icon: TrendingUp },
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'brief', label: 'Brief & Docs', icon: Film },
    { id: 'schedule', label: 'Schedule / Timeline', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ListChecks },
    { id: 'worklog', label: 'Worklog & Costs', icon: Clock }, // NEW: Worklog tab for PM tracking
    { id: 'activity', label: 'Activity', icon: MessageSquare },
    { id: 'team', label: 'Team', icon: Users }, // NEW: Client team members tab
    { id: 'screenplay', label: 'Screenplay', icon: BookOpen },
    { id: 'shotlist', label: 'Shot List', icon: Clapperboard },
    { id: 'actors', label: 'Actors / Cast', icon: Users },
    { id: 'gear', label: 'Gear', icon: Video },
    { id: 'talents', label: 'Talents / Crew', icon: UsersRound },
    { id: 'production', label: 'Production Design', icon: Palette },
    { id: 'costumes', label: 'Costumes / Styling', icon: Shirt },
    { id: 'locations', label: 'Locations', icon: MapPin },
    { id: 'contracts', label: 'Contracts & Legal', icon: FileCheck },
    { id: 'payments', label: 'Payments & Costs', icon: DollarSign }, // NEW: Payments & Costs Center (CLIENT VIEW)
    { id: 'billing', label: 'Billing Console', icon: DollarSign }, // NEW: Billing Console (PM/ADMIN INTERNAL)
    { id: 'team-permissions', label: 'Team & Permissions', icon: Shield }, // NEW: Team & Permissions (CLIENT)
    { id: 'finances', label: 'Finanse', icon: DollarSign }, // NEW: Client finances tab
    { id: 'financials', label: 'Financials', icon: DollarSign },
    { id: 'licenses', label: 'Licenses & Rights', icon: Shield },
    { id: 'diagnostics', label: 'Diagnostics', icon: Bug },
    { id: 'responsibility', label: 'Responsibility', icon: Users }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl">Order #{liveOrder.id}</h2>
                <Badge className={
                  liveOrder.status === 'auto_matched' || liveOrder.status === 'accepted' ? 'bg-green-100 text-green-800' :
                  liveOrder.status === 'needs_admin_review' ? 'bg-purple-100 text-purple-800' :
                  liveOrder.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }>
                  {liveOrder.status.replace(/_/g, ' ').toUpperCase()}
                </Badge>
                
                {/* View mode indicator */}
                <Badge variant="outline" className="flex items-center gap-1">
                  {viewMode === 'admin' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {viewMode.toUpperCase()} VIEW
                </Badge>

                {/* Small Next Action badge for quick glance */}
                <div className="ml-3">
                  <NextActionHeaderBadge order={liveOrder} viewMode={viewMode} userId={user.id} />
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {liveOrder.packageName} • {liveOrder.clientName} • Created {formatCreatedAt(liveOrder.createdAt)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NEXT ACTION BANNER (always visible, role-aware) */}
        <NextActionBanner
          order={liveOrder}
          viewMode={viewMode}
          userId={user.id}
          onNavigateToTab={(tab) => setActiveTab(tab)}
          onExecuteAction={(action) => {
            // Quick action overrides
            if (action.id && action.id.startsWith('action_assign_pm')) {
              setShowPMModal(true);
              return;
            }
            if (action.id && action.id.startsWith('action_payment')) {
              // Simulate payment: mark baseCompensation as paid and navigate to financials
              try {
                const updatedOrder = {
                  ...liveOrder,
                  financials: {
                    ...(liveOrder.financials || {}),
                    baseCompensation: {
                      ...((liveOrder.financials || {}).baseCompensation || {}),
                      paid: true
                    }
                  }
                };
                updateOrder(updatedOrder);
                if (onUpdate) onUpdate(updatedOrder);
                toast.success(language === 'pl' ? 'Płatność zarejestrowana' : 'Payment recorded', { description: language === 'pl' ? 'Dziękujemy — zespół może rozpocząć pracę.' : 'Thank you — team can start work.' });
              } catch (e) {
                console.error('Failed to mark payment in E2E action', e);
                toast.error('Nie udało się zarejestrować płatności');
              }
              setActiveTab('financials');
              return;
            }
            if (action.id && action.id.startsWith('action_create_schedule')) {
              setActiveTab('schedule');
              return;
            }
            if (action.ctaTarget && action.ctaTarget.screen === 'order-details' && action.ctaTarget.tab) {
              setActiveTab(action.ctaTarget.tab);
              return;
            }
            // Fallback
            toast.info(action.ctaLabel || 'Wybrano akcję');
          }}
        />

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 overflow-x-auto scrollbar-hide flex-shrink-0">
          <div className="flex gap-1 px-6 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap flex-shrink-0 ${
                    activeTab === tab.id
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {/* 🚨 RUSH PROJECT BANNER - Scrollable with content */}
          {(liveOrder.isRushProject || liveOrder.requiresAdminReview) && (
            <div className="bg-gradient-to-r from-orange-50 via-red-50 to-orange-50 border-b-2 border-orange-300 p-4">
              <div className="max-w-7xl mx-auto">
                <RushSchedulePanel
                  order={liveOrder}
                  viewMode={viewMode}
                  onProposalAccepted={(proposal) => {
                    console.log('Proposal accepted in OrderDetailView:', proposal);
                    toast.success(
                      language === 'pl' ? 'Propozycja zaakceptowana' : 'Proposal accepted',
                      {
                        description: language === 'pl'
                          ? 'Nowy harmonogram został wysłany do klienta.'
                          : 'New schedule has been sent to the client.'
                      }
                    );
                    // TODO: Implement actual schedule update logic
                  }}
                  onProposalRejected={() => {
                    console.log('Proposal rejected in OrderDetailView');
                  }}
                />
              </div>
            </div>
          )}
          
          <div className="p-6">
            {/* Production Manager Header */}
            <ProductionManagerHeader 
              order={liveOrder}
              viewMode={viewMode}
              onChangeManager={() => setShowPMModal(true)}
              onContactManager={() => openChatForOrder(liveOrder.id)}
              onViewDetails={() => setShowPMDetailsModal(true)}
            />

            {/* NEXT ACTIONS DASHBOARD (admin / production manager only, visible on Status tab) */}
            {(viewMode === 'admin' || viewMode === 'production_manager') && activeTab === 'status' && (
              <div className="mt-6">
                <NextActionDashboard
                  order={liveOrder}
                  viewMode={viewMode as any}
                  userId={user.id}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />
              </div>
            )}
            
            {/* Tab Content with optional overlay */}
            <div className="relative">
              {/* Overlay if PM required but not assigned */}
              {currentTabRequiresPM && !hasPM && (
                <ProductionManagerRequiredOverlay
                  onAssignManager={() => setShowPMModal(true)}
                  tabName={tabs.find(t => t.id === activeTab)?.label || 'ta funkcja'}
                />
              )}
              
              {/* Actual tab content */}
              <div className={currentTabRequiresPM && !hasPM ? 'opacity-30 pointer-events-none' : ''}>
                {activeTab === 'status' && <StatusTab order={liveOrder} viewMode={viewMode} onNavigateToTab={setActiveTab} />}
                {activeTab === 'overview' && <OrderOverviewTab order={liveOrder} viewMode={viewMode} onUpdate={onUpdate} onNavigateToTab={setActiveTab} />}
                {activeTab === 'screenplay' && <ScreenplayTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'shotlist' && <ShotListTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'actors' && <ActorsCastTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'gear' && <GearTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'talents' && <TalentsCrewTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'production' && <ProductionDesignTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'costumes' && <CostumesTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'locations' && <LocationsTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'contracts' && <ContractsLegalTabWrapper order={liveOrder} viewMode={viewMode} currentUserId={user.id} onUpdate={onUpdate} />}
                {activeTab === 'brief' && <BriefTab order={liveOrder} viewMode={viewMode} autoOpenConsultationWizard={autoOpenConsultationWizard} onSwitchTab={setActiveTab} />}
                {activeTab === 'schedule' && <ScheduleTab order={liveOrder} viewMode={viewMode} />}
                {activeTab === 'activity' && <ChatActivityTab order={liveOrder} viewMode={viewMode} currentUser={user} />}
                {activeTab === 'team' && viewMode === 'client' && (
                  <TeamTab
                    order={liveOrder}
                    currentUser={user}
                    members={liveOrder.members || []}
                    activityLog={liveOrder.teamActivityLog || []}
                    accessRequests={liveOrder.accessRequests || []}
                    onInviteMember={(email, role, canAuthorizePayments) => {
                      // Mock implementation - will be connected to real backend
                      console.log('Invite member:', { email, role, canAuthorizePayments });
                      toast.success('Zaproszenie wysłane', {
                        description: `Wysłano zaproszenie do ${email}`
                      });
                    }}
                    onResendInvite={(memberId) => {
                      console.log('Resend invite:', memberId);
                      toast.success('Zaproszenie wysłane ponownie');
                    }}
                    onChangeRole={(memberId, newRole, canAuthorizePayments) => {
                      console.log('Change role:', { memberId, newRole, canAuthorizePayments });
                      toast.success('Rola zmieniona');
                    }}
                    onRemoveMember={(memberId) => {
                      console.log('Remove member:', memberId);
                      toast.success('Dostęp usunięty');
                    }}
                    onApproveAccessRequest={(requestId, role) => {
                      console.log('Approve request:', { requestId, role });
                      toast.success('Prośba o dostęp zaakceptowana');
                    }}
                    onRejectAccessRequest={(requestId, reason) => {
                      console.log('Reject request:', { requestId, reason });
                      toast.info('Prośba o dostęp odrzucona');
                    }}
                  />
                )}
                {activeTab === 'team' && (viewMode === 'admin' || viewMode === 'production_manager') && (
                  <ClientTeamTab
                    orderId={liveOrder.id}
                    projectName={liveOrder.packageName}
                    members={[]} // TODO: Connect to real data
                    decisionRequests={[]} // TODO: Connect to real data
                    escalationEvents={[]} // TODO: Connect to real data
                    onInviteOnBehalfOfClient={(email, role, canInviteOthers, canSeeLegalDocs) => {
                      console.log('Invite on behalf of client:', { email, role, canInviteOthers, canSeeLegalDocs });
                      toast.success('Member invited on behalf of client', { description: `Invited ${email}` });
                    }}
                    onChangeRole={(memberId, newRole) => {
                      console.log('Change role:', { memberId, newRole });
                      toast.success('Role updated');
                    }}
                    onRevokeMember={(memberId) => {
                      console.log('Revoke member:', memberId);
                      toast.success('Access revoked');
                    }}
                    onResendInvite={(memberId) => {
                      console.log('Resend invite:', memberId);
                      toast.success('Invitation resent');
                    }}
                    onRequestDecisionCall={(decisionRequestId) => {
                      console.log('Request decision call:', decisionRequestId);
                      toast.info('Decision call requested');
                    }}
                    onSendReminder={(decisionRequestId, userId) => {
                      console.log('Send reminder:', { decisionRequestId, userId });
                      toast.success('Reminder sent');
                    }}
                  />
                )}
                {activeTab === 'finances' && viewMode === 'client' && <FinancesTab order={liveOrder} />}
                {activeTab === 'financials' && viewMode === 'admin' && <FinancialsTab order={liveOrder} />}
                {activeTab === 'payments' && (
                  <PaymentsAndCostsTab
                    orderId={liveOrder.id}
                    projectName={liveOrder.packageName}
                    userRole={viewMode === 'admin' ? 'admin' : viewMode === 'production_manager' ? 'pm' : 'client'}
                  />
                )}
                {activeTab === 'billing' && (viewMode === 'admin' || viewMode === 'production_manager') && (
                  <BillingConsoleTab
                    orderId={liveOrder.id}
                    projectName={liveOrder.packageName}
                    userRole={viewMode === 'admin' ? 'admin' : 'pm'}
                  />
                )}
                {activeTab === 'tasks' && (viewMode === 'admin' || viewMode === 'production_manager') && <TasksTab order={liveOrder} viewMode={viewMode} onUpdate={onUpdate} />}
                {activeTab === 'worklog' && (viewMode === 'admin' || viewMode === 'production_manager') && (
                  <PMWorklogDashboard
                    orderId={liveOrder.id}
                    orderTitle={liveOrder.packageName}
                  />
                )}
                {activeTab === 'diagnostics' && viewMode === 'admin' && <TalentMatchingDiagnosticTab order={liveOrder} />}
                {activeTab === 'responsibility' && viewMode === 'admin' && <ResponsibilityTab order={liveOrder} user={user} onUpdate={(updatedOrder) => {
                  updateOrder(updatedOrder);
                  if (onUpdate) onUpdate(updatedOrder);
                }} />}
                {activeTab === 'licenses' && viewMode === 'client' && (
                  <div className="p-8 text-center">
                    <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Licenses & Rights</h3>
                    <p className="text-gray-600">This feature is coming soon.</p>
                  </div>
                )}
                {activeTab === 'team-permissions' && viewMode === 'client' && (
                  <TeamPermissionsTab
                    orderId={liveOrder.id}
                    projectName={liveOrder.packageName}
                    currentUserId={user.id}
                    members={[]} // TODO: Connect to real data
                    approvalRules={[
                      { id: '1', type: 'change_orders', mode: 'single_approver', requiredRoles: ['billing_approver'], autoAcceptAfterHours: 48 },
                      { id: '2', type: 'licensing', mode: 'dual_approval', requiredRoles: ['billing_approver', 'final_decision_maker'], autoAcceptAfterHours: 48 },
                      { id: '3', type: 'outcome_plan', mode: 'single_approver', requiredRoles: ['approver'] },
                      { id: '4', type: 'brief_lock', mode: 'single_approver', requiredRoles: ['approver'] }
                    ]}
                    shareLinks={[]} // TODO: Connect to real data
                    onInviteMember={(email, role, canInviteOthers, canSeeLegalDocs, message) => {
                      console.log('Invite member:', { email, role, canInviteOthers, canSeeLegalDocs, message });
                      toast.success('Team member invited', { description: `Invitation sent to ${email}` });
                    }}
                    onChangeRole={(memberId, newRole) => {
                      console.log('Change role:', { memberId, newRole });
                      toast.success('Role updated');
                    }}
                    onRevokeMember={(memberId) => {
                      console.log('Revoke member:', memberId);
                      toast.success('Access revoked');
                    }}
                    onResendInvite={(memberId) => {
                      console.log('Resend invite:', memberId);
                      toast.success('Invitation resent');
                    }}
                    onUpdateApprovalRule={(rule) => {
                      console.log('Update approval rule:', rule);
                      toast.success('Approval rule updated');
                    }}
                    onCreateShareLink={(accessLevel, ttlDays, watermark, downloadBlocked) => {
                      console.log('Create share link:', { accessLevel, ttlDays, watermark, downloadBlocked });
                      toast.success('Share link created');
                    }}
                    onRevokeShareLink={(linkId) => {
                      console.log('Revoke share link:', linkId);
                      toast.success('Share link revoked');
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Button - Fixed position within order detail modal */}
      <div className="fixed bottom-6 right-6 z-[60]">
        <AIAssistantButton onClick={() => setShowAIAssistant(true)} variant="floating" />
      </div>

      {/* AI Assistant Panel */}
      <AIAssistantPanel
        isOpen={showAIAssistant}
        onClose={() => setShowAIAssistant(false)}
        context={aiContext}
        onAction={handleAIAction}
      />
      
      {/* Production Manager Assignment Modal */}
      {showPMModal && (
        <AssignProductionManagerModal
          order={liveOrder}
          onClose={() => setShowPMModal(false)}
          onAssigned={handlePMAssigned}
        />
      )}
      
      {/* Production Manager Details Modal */}
      {showPMDetailsModal && (
        <ProductionManagerDetailsModal
          order={liveOrder}
          viewMode={viewMode}
          onClose={() => setShowPMDetailsModal(false)}
          onChangeManager={() => {
            setShowPMDetailsModal(false);
            setShowPMModal(true);
          }}
          onContactManager={() => {
            console.log('🔔 OrderDetailView: onContactManager called for order:', liveOrder.id);
            setShowPMDetailsModal(false);
            console.log('🔔 OrderDetailView: Opening direct chat with PM:', liveOrder.productionManagerId);
            openDirectChatWithUser(liveOrder.id, liveOrder.productionManagerId!);
            console.log('🔔 OrderDetailView: openDirectChatWithUser completed');
          }}
        />
      )}
    </div>
  );
}