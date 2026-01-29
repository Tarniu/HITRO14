import { useState, useEffect, useMemo } from 'react';
import { User, Order, OrderTask, ConsultationStatus } from '../App';
import { useOrders } from '../contexts/OrderContext';
import { useI18n } from '../contexts/I18nContext';
import { mockTalents } from '../data/mockTalents';
import { mockTalentProjectAssignments } from '../data/mockTalentAssignments'; // FIXED: Correct export name
import { Briefcase, LogOut, Zap, Clock, HelpCircle } from 'lucide-react';
import { NotificationSystem } from './NotificationSystem'; // FIXED: Correct path
import { NextBestActionBanner } from './dashboard/NextBestActionBanner';
import { WorkQueue } from './dashboard/WorkQueue';
import { OnboardingChecklistWidget } from './dashboard/OnboardingChecklistWidget';
import { EarningsPreview } from './dashboard/EarningsPreview';
import { ReputationCard } from './dashboard/ReputationCard';
import { UnifiedProjectsView } from './talent/UnifiedProjectsView';
import { TalentTasksViewV2 } from './talent/TalentTasksViewV2';
import { OrderDetailView } from './OrderDetailView';
import { ProfileView } from './profile/ProfileView';
import { TaskDetailModal } from './TaskDetailModal';
import { ProductionManagerAcceptanceModal } from './talent/ProductionManagerAcceptanceModal';
import { OfferDecisionScreen } from './pm/OfferDecisionScreen';
import { toast } from 'sonner';
import { PingClientModal } from './dashboard/PingClientModal';
import { TalentPerformanceView } from './talent/TalentPerformanceView'; // New import
import { TalentSOPBrainView } from './talent/TalentSOPBrainView'; // SOP Brain view
import { TalentOnboardingWizard } from './onboarding/TalentOnboardingWizard'; // NEW: Import onboarding
import { getNextBestActions } from '../utils/setupScoreHelpers';
import { OnboardingData } from './onboarding/TalentOnboardingWizard';
import { normalizeToProfileFormat } from '../utils/availabilityConverter'; // NEW: Import converter
import { saveTalentOnboarding, loadTalentProfile } from '../services/supabase/talentProfileService'; // NEW: Supabase service

type TalentDashboardProps = {
  user: User;
  onLogout: () => void;
  forceOpenProfile?: boolean; 
  defaultProfileTab?: 'profile' | 'preferences' | 'availability' | 'locations' | 'brands' | 'gear' | 'danger' | 'export';
};

export function TalentDashboard({ user, onLogout, forceOpenProfile, defaultProfileTab }: TalentDashboardProps) {
  const { getOrdersByTalent, orders: allOrders, acceptPMOffer, declinePMOffer } = useOrders();
  const { language } = useI18n();
  const [view, setView] = useState<'dashboard' | 'tasks' | 'jobs' | 'locations' | 'performance' | 'sop-brain'>('dashboard');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Onboarding State - ALWAYS show if not completed, NEVER allow dashboard access
  const [showOnboarding, setShowOnboarding] = useState(!user.hasCompletedOnboarding);
  
  // Force onboarding if user hasn't completed it (source of truth: DB)
  useEffect(() => {
    if (!user.hasCompletedOnboarding) {
      console.log('[TalentDashboard] User has not completed onboarding - forcing wizard');
      setShowOnboarding(true);
    }
  }, [user.hasCompletedOnboarding]);
  
  // Profile State
  const [showProfile, setShowProfile] = useState(forceOpenProfile || false);
  const [activeProfileTab, setActiveProfileTab] = useState(defaultProfileTab || 'profile');
  const [targetSection, setTargetSection] = useState<string | undefined>(undefined);

  const [selectedTask, setSelectedTask] = useState<{ task: OrderTask; orderId: string; projectName: string } | null>(null);
  const [filterOrderId, setFilterOrderId] = useState<string | undefined>(undefined);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Ping Client State
  const [pingClientData, setPingClientData] = useState<{ order: Order, reason: string } | null>(null);

  // Load profile from Supabase on mount
  useEffect(() => {
    if (user.hasCompletedOnboarding && !showOnboarding) {
      console.log('[TalentDashboard] Loading profile from Supabase...');
      loadTalentProfile(user.id).then(profileData => {
        if (profileData) {
          console.log('✅ Profile loaded from Supabase:', profileData);
          // TODO: Update user context with loaded data
          // For now, just log to verify it works
        } else {
          console.log('ℹ️  No saved profile found in Supabase');
        }
      }).catch(error => {
        console.error('❌ Failed to load profile:', error);
      });
    }
  }, [user.id, user.hasCompletedOnboarding, showOnboarding]);

  // Network listeners
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  // Listen for section navigation events from TalentPerformanceView
  useEffect(() => {
    const handleNavigateToSection = (event: Event) => {
      const customEvent = event as CustomEvent<{ section?: string }>;
      const section = customEvent.detail?.section;
      
      console.log('[TalentDashboard] Received navigateToSection event:', section);
      
      if (section) {
        // Map section to appropriate profile tab
        let tab: 'profile' | 'preferences' | 'availability' | 'locations' | 'brands' | 'gear' | 'danger' | 'export' = 'profile';
        
        // FIXED: Better mapping logic
        if (section.includes('availability')) {
          tab = 'availability';
        } else if (section.includes('portfolio') || section.includes('roles') || section.includes('rates')) {
          tab = 'profile'; // All these sections are now in Personal Info tab
        } else if (section.includes('payout') || section.includes('legal') || section.includes('verification')) {
          tab = 'export';
        } else if (section.includes('locations')) {
          tab = 'locations';
        } else if (section.includes('brands')) {
          tab = 'brands';
        } else if (section.includes('gear')) {
          tab = 'gear';
        }
        
        console.log('[TalentDashboard] Mapped section:', section, 'to tab:', tab);
        
        setActiveProfileTab(tab);
        setTargetSection(section);
        setShowProfile(true);
      }
    };
    
    window.addEventListener('navigateToSection', handleNavigateToSection);
    return () => {
      window.removeEventListener('navigateToSection', handleNavigateToSection);
    };
  }, []);

  const [selectedConsultation, setSelectedConsultation] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [consultationToReschedule, setConsultationToReschedule] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [, forceUpdate] = useState({});
  const [pmProjectToAccept, setPmProjectToAccept] = useState<Order | null>(null);

  const talentProfile = mockTalents.find(t => t.userId === user.id);
  const myOrders = talentProfile ? getOrdersByTalent(talentProfile.id) : [];
  
  // Pending PM Projects
  const pendingPMProjects = allOrders.filter(order => 
    order.productionManagerId === talentProfile?.userId &&
    order.productionManagerType === 'TALENT' &&
    order.productionManagerAssignmentStatus === 'PENDING_ACCEPTANCE'
  );

  // Managed Projects (PM role - already accepted)
  const managedProjects = allOrders.filter(order =>
    order.productionManagerId === talentProfile?.userId &&
    order.productionManagerType === 'TALENT' &&
    order.productionManagerAssignmentStatus === 'ACCEPTED'
  );

  // Consultations State
  const [consultations, setConsultations] = useState<Array<ConsultationStatus & { brandId: string; brandName: string }>>(() => {
    return user.profile?.scheduledConsultations || [];
  });

  useEffect(() => {
    const newConsultations = user.profile?.scheduledConsultations || [];
    if (JSON.stringify(newConsultations) !== JSON.stringify(consultations)) {
      setConsultations(newConsultations);
    }
  }, [user.profile?.scheduledConsultations]);

  useEffect(() => {
    if (forceOpenProfile) {
      setShowProfile(true);
      if (defaultProfileTab) setActiveProfileTab(defaultProfileTab);
    }
  }, [forceOpenProfile, defaultProfileTab]);

  // Assignments
  const myAssignments = mockTalentProjectAssignments.filter(
    a => a.talentId === talentProfile?.id
  );
  const pendingAssignments = myAssignments.filter(
    a => a.status === 'PENDING_TALENT_ACCEPT'
  );

  // ============================================
  // WORK QUEUE & NEXT BEST ACTION LOGIC
  // ============================================
  
  // 1. Construct Onboarding Data (Best Effort)
  const onboardingData: OnboardingData = useMemo(() => {
    // FIXED: Use user.availability instead of talentProfile.availability (mock data)
    // Convert availability to profile format
    const normalizedAvailability = user.availability 
      ? normalizeToProfileFormat(user.availability)
      : { weeklySlots: [], exceptions: [] };
    
    console.log('[TalentDashboard] Building onboardingData with:', {
      userId: user.id,
      hasAvailability: !!user.availability,
      availableDays: user.availability?.days?.length || 0,
      weeklySlots: normalizedAvailability.weeklySlots.length,
      rawAvailability: user.availability
    });
    
    return {
      rolesWithLevels: user.profile?.rolesWithLevels || [],
      availableDays: user.availability?.days || [],
      weeklySlots: normalizedAvailability.weeklySlots, // NEW: Use converted weeklySlots
      hoursPerWeek: user.profile?.hoursPerWeek || talentProfile?.defaultWorkingHours || 0,
      expectedHourlyRate: talentProfile?.rate || 0,
      portfolioLinks: user.profile?.portfolioLinks || talentProfile?.portfolioLinks || [], // FIXED: Use user.profile first
      payoutSetup: {
        payoutReady: true, // Assuming true for existing talents in mock
        method: 'bank_transfer',
        taxId: '1234567890'
      },
      legalConsents: {
        talentTermsAgreed: true,
        dataProcessingAgreed: true,
        marketingAgreed: false
      },
      emailVerified: true,
      phoneVerified: true
    } as unknown as OnboardingData;
  }, [talentProfile, user.profile?.portfolioLinks, user.availability]); // FIXED: Add user.availability as dependency

  // 2. Calculate Action Counts
  const nextActions = getNextBestActions(onboardingData);
  const criticalAction = nextActions.find(a => a.priority === 'critical');

  // 3. Analyze Tasks for WorkQueue
  const { startableCount, blockedCount } = useMemo(() => {
    let startable = 0;
    let blocked = 0;
    
    // We iterate over ORDERS first, then find relevant tasks
    myOrders.forEach(order => {
      const tasks = order.tasks || [];
      const myTasks = tasks.filter(t => t.ownerTalentId === talentProfile?.id || (t.ownerType === 'TALENT' && !t.ownerTalentId));
      
      myTasks.forEach(task => {
        if (task.status === 'DONE' || task.status === 'CANCELLED') return;

        if (order.paymentStatus !== 'PAID' || (task.name.toLowerCase().includes('edit') && !order.briefId)) {
          blocked++;
        } else if (task.expectedStartDate && new Date(task.expectedStartDate) > new Date()) {
          blocked++; // Scheduled for future
        } else {
          startable++;
        }
      });
    });

    return { startableCount: startable, blockedCount: blocked };
  }, [myOrders, talentProfile?.id]);

  // 4. Earnings (Simple Calc)
  const currentMonthEarnings = useMemo(() => {
    const now = new Date();
    const completedThisMonth = myOrders.filter(o => 
      o.status === 'completed' && // Simplified check, ideally check completion date
      o.date && new Date(o.date).getMonth() === now.getMonth()
    );
    return completedThisMonth.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  }, [myOrders]);


  // ============================================
  // HANDLERS
  // ============================================
  const handleBannerAction = (type: 'onboarding' | 'offer' | 'task' | 'blocked') => {
    if (type === 'onboarding' && criticalAction) {
      // Map action section to profile tab
      let tab: any = 'profile';
      if (criticalAction.actionSection?.includes('availability')) tab = 'availability';
      else if (criticalAction.actionSection?.includes('payout')) tab = 'export';
      else if (criticalAction.actionSection?.includes('portfolio')) tab = 'profile';
      // Default to 'profile' for any other sections
      
      setActiveProfileTab(tab);
      setShowProfile(true); 
    } else if (type === 'offer') {
      // Scroll to pending offers
      const el = document.getElementById('pending-offers');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (type === 'task') {
      // Focus on Work Queue
      const el = document.getElementById('work-queue');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (type === 'blocked') {
      // Focus on Blocked Queue
      const el = document.getElementById('work-queue-blocked'); // We need to add ID
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartTask = (task: OrderTask, order: Order) => {
    setSelectedTask({ task, orderId: order.id, projectName: order.packageName });
  };

  const handlePingClient = (order: Order, reason: string) => {
    setPingClientData({ order, reason });
  };

  const handleOnboardingComplete = async (data: OnboardingData) => {
    console.log('📝 Saving onboarding data to Supabase...');
    
    // Show loading toast
    const toastId = toast.loading('Zapisuję Twój profil...');
    
    try {
      // Save to Supabase
      const result = await saveTalentOnboarding(user.id, data);
      
      if (result.success) {
        // Success!
        toast.success('Profil zapisany', {
          id: toastId,
          description: 'Możesz teraz zacząć przyjmować zlecenia.',
          duration: 5000
        });
        
        // Update local user state
        user.hasCompletedOnboarding = true;
        setShowOnboarding(false);
        
        // Reload profile from Supabase (to sync state)
        const profileData = await loadTalentProfile(user.id);
        if (profileData) {
          console.log('✅ Profile reloaded from Supabase:', profileData);
          // TODO: Update user context with loaded data
        }
      } else {
        // Save failed
        toast.error('Błąd podczas zapisywania profilu', {
          id: toastId,
          description: 'Spróbuj ponownie lub skontaktuj się z supportem.',
          duration: 7000
        });
        console.error('❌ Save failed:', result.error);
      }
    } catch (error) {
      console.error('❌ Unexpected error during save:', error);
      toast.error('Nieoczekiwany błąd', {
        id: toastId,
        description: 'Skontaktuj się z supportem: support@hitro.pl',
        duration: 7000
      });
    }
  };

  const handleOnboardingExit = () => {
    // CRITICAL: Don't allow exiting if onboarding not completed
    if (!user.hasCompletedOnboarding) {
      const confirm = window.confirm(
        language === 'pl'
          ? 'Musisz ukończyć onboarding, aby korzystać z platformy. Czy na pewno chcesz się wylogować?'
          : 'You must complete onboarding to use the platform. Do you want to log out?'
      );
      if (confirm) {
        onLogout(); // Log out instead of hiding onboarding
      }
    } else {
      // Already completed - just hide modal
      setShowOnboarding(false);
    }
  };

  // Show onboarding wizard if not completed
  if (showOnboarding) {
    return (
      <TalentOnboardingWizard
        user={user}
        userId={user.id}
        onComplete={handleOnboardingComplete}
        onExit={handleOnboardingExit}
      />
    );
  }

  // ... (Keep existing handlers like accept assignment, etc.)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 hidden md:block">Hitro Talent</h1>
            </div>

            {/* View Selector (Desktop) */}
            <div className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setView('dashboard')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'dashboard' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => setView('jobs')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'jobs' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {language === 'pl' ? 'Zlecenia' : 'Jobs'}
              </button>
               <button 
                onClick={() => setView('tasks')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'tasks' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {language === 'pl' ? 'Zadania' : 'Tasks'}
              </button>
               <button 
                onClick={() => setView('performance')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'performance' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                Performance
              </button>
              <button 
                onClick={() => setView('sop-brain')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1 ${view === 'sop-brain' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                🧠 Moja Praca
              </button>
            </div>

            <div className="flex items-center gap-4">
              <NotificationSystem 
                orders={allOrders} 
                userType="talent" 
                userId={user.id}
                onNotificationClick={(orderId) => {
                  const order = myOrders.find(o => o.id === orderId);
                  if (order) setSelectedOrder(order);
                }}
              />
              
              <div className="h-8 w-px bg-gray-200" />
              
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-2 hover:bg-gray-50 p-1.5 rounded-lg transition-colors"
              >
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-gray-900 leading-none">{user.name}</p>
                  <p className="text-[10px] text-gray-500 leading-none mt-1">Talent</p>
                </div>
              </button>
              
              <button 
                onClick={() => {
                  window.history.pushState({}, '', '/help');
                  window.dispatchEvent(new CustomEvent('navigate', { detail: { path: '/help' } }));
                }}
                className="p-2 text-gray-400 hover:text-gray-600"
                title="Help Center"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              
              <button onClick={onLogout} className="p-2 text-gray-400 hover:text-gray-600">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
        </div>
        
        {/* Mobile Nav */}
        <div className="md:hidden flex border-t border-gray-100 overflow-x-auto p-1">
           <button 
              onClick={() => setView('dashboard')}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap ${view === 'dashboard' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setView('jobs')}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap ${view === 'jobs' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              Jobs
            </button>
            <button 
              onClick={() => setView('tasks')}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap ${view === 'tasks' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              Tasks
            </button>
            <button 
              onClick={() => setView('performance')}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap ${view === 'performance' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              Perf
            </button>
            <button 
              onClick={() => setView('sop-brain')}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap ${view === 'sop-brain' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              🧠
            </button>
        </div>
      </header>

      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm font-bold flex items-center justify-center gap-2">
          <Zap className="w-4 h-4 fill-white text-amber-500" />
          {language === 'pl' ? 'Jesteś offline. Niektóre dane mogą być nieaktualne.' : 'You are offline. Some data may be stale.'}
        </div>
      )}

      {/* Global Action Banner */}
      <NextBestActionBanner 
        onboardingAction={criticalAction}
        pendingOffersCount={pendingAssignments.length + pendingPMProjects.length}
        startableTasksCount={startableCount}
        blockedTasksCount={blockedCount}
        onAction={handleBannerAction}
        onDismiss={() => {}}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {view === 'dashboard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column (Main) */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* 1. Pending Offers (if any) */}
              {(pendingAssignments.length > 0 || pendingPMProjects.length > 0) && (
                <div id="pending-offers" className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    {language === 'pl' ? 'Oczekujące oferty' : 'Pending Offers'}
                  </h2>
                  
                  {pendingAssignments.map(assignment => (
                     <div key={assignment.id} className="bg-white border-l-4 border-blue-500 rounded-lg p-4 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-gray-900">{assignment.role}</h3>
                            <p className="text-sm text-gray-600">{assignment.projectName}</p>
                          </div>
                          <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-bold">
                            Review
                          </button>
                        </div>
                     </div>
                  ))}
                  
                  {pendingPMProjects.map(project => (
                    <ProductionManagerAcceptanceModal 
                      key={project.id}
                      isOpen={true} 
                      project={project}
                      onAccept={() => {
                        setPmProjectToAccept(project);
                        // handleAcceptPMProject called inside or via state
                      }}
                      onReject={() => {
                         setPmProjectToAccept(project);
                         // handleReject
                      }}
                      onClose={() => {}} // Can't close pending acceptance easily without decision
                    />
                  ))}
                </div>
              )}

              {/* 2. Work Queue (Core) */}
              <div id="work-queue">
                <WorkQueue 
                  orders={myOrders}
                  userId={user.id} // Or talentProfile.id
                  onStartTask={handleStartTask}
                  onPingClient={handlePingClient}
                />
              </div>

              {/* 3. Recent Activity / Other modules */}
              {/* Can put active orders map or list here */}
              
            </div>

            {/* Right Column (Sidebar) */}
            <div className="space-y-6">
              
              {/* Onboarding Checklist */}
              {talentProfile && (
                <OnboardingChecklistWidget 
                  data={onboardingData} 
                  onAction={(step, section) => {
                    // Map step/section to profile tab and targetSection
                    let tab: any = 'profile';
                    let target: string | undefined = section;
                    
                    if (section?.includes('availability')) tab = 'availability';
                    else if (section?.includes('rates')) tab = 'preferences'; 
                    else if (section?.includes('payout')) tab = 'preferences';
                    else if (section?.includes('portfolio')) tab = 'profile';
                    // Default stays as 'profile' for any other sections
                    
                    setActiveProfileTab(tab);
                    setTargetSection(target);
                    setShowProfile(true);
                  }} 
                />
              )}

              {/* Earnings */}
              <EarningsPreview 
                currentMonthEarnings={currentMonthEarnings}
                breakdown={{
                  base: currentMonthEarnings,
                  rush: 0,
                  bonuses: 0,
                  successFees: 0
                }}
                payoutReady={true} // Mocked
                onSetupPayout={() => {
                   setActiveProfileTab('preferences');
                   setShowProfile(true);
                }}
                onViewDetails={() => {
                   setActiveProfileTab('earnings'); // FIXED: Open earnings history tab
                   setShowProfile(true);
                }}
              />

              {/* Reputation */}
              {talentProfile && (
                <ReputationCard 
                  stats={{
                    punctuality: 92,
                    avgResponseTime: 38,
                    revisionRate: 1.2,
                    reliabilityScore: talentProfile.reliabilityScore || 100
                  }}
                />
              )}

            </div>
          </div>
        ) : (
          // Other Views (Tasks, Jobs, etc.)
          <div className="bg-white rounded-xl shadow-sm min-h-[500px] p-6">
             {view === 'jobs' && (
               <UnifiedProjectsView 
                 pendingPMProjects={pendingPMProjects}
                 managedProjects={managedProjects}
                 language={language}
                 onReviewPMOffer={(project) => setPmProjectToAccept(project)}
                 onManageProject={(project) => setSelectedOrder(project)}
               />
             )}
             {view === 'tasks' && talentProfile && (
               <TalentTasksViewV2 
                 user={user}
                 talentProfile={talentProfile}
                 onTaskClick={(task, orderId) => {
                   const order = myOrders.find(o => o.id === orderId);
                   if (order) {
                     setSelectedTask({ task, orderId, projectName: order.packageName });
                   }
                 }}
                 selectedOrderId={filterOrderId}
                 language={language}
               />
             )}
             {view === 'performance' && (
               <TalentPerformanceView 
                 user={user} 
                 onNavigateTo={(tab) => {
                    setActiveProfileTab(tab as any);
                    setShowProfile(true);
                 }} 
               />
             )}
             {view === 'sop-brain' && (
               <TalentSOPBrainView />
             )}
             {/* Add other views as needed */}
          </div>
        )}
      </main>

      {/* Modals */}
      {selectedOrder && (
        <OrderDetailView
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={() => {}} // Implement if needed
          defaultTab="status"
        />
      )}
      
      {showProfile && talentProfile && (
        <ProfileView
          user={user}
          onClose={() => {
            setShowProfile(false);
            setTargetSection(undefined); // FIXED: Clear targetSection on close
          }}
          defaultTab={activeProfileTab}
          targetSection={targetSection}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          task={selectedTask.task}
          orderId={selectedTask.orderId}
          projectName={selectedTask.projectName}
          onUpdateStatus={() => {}}
        />
      )}

      {/* Ping Client Modal */}
      {pingClientData && (
        <PingClientModal 
          isOpen={!!pingClientData}
          onClose={() => setPingClientData(null)}
          order={pingClientData.order}
          reason={pingClientData.reason}
          onSend={(message) => {
             console.log('Sending message to client:', message);
             // Logic to send message via backend
          }}
        />
      )}
      
      {/* PM Offer Modal */}
      {pmProjectToAccept && (
        <OfferDecisionScreen
          project={pmProjectToAccept}
          onAccept={async () => {
             await acceptPMOffer(pmProjectToAccept.id);
             setPmProjectToAccept(null);
             toast.success('Accepted!');
          }}
          onDecline={async (reason) => {
             await declinePMOffer(pmProjectToAccept.id, reason);
             setPmProjectToAccept(null);
             toast.success('Declined');
          }}
        />
      )}
      
    </div>
  );
}