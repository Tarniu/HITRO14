import { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  User, 
  DollarSign, 
  Package, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Edit, 
  Save, 
  X, 
  Users,
  Zap,
  TrendingUp,
  AlertTriangle,
  FileText,
  CreditCard,
  Phone,
  Video,
  MessageSquare,
  Settings,
  Shield,
  Film,
  Palette,
  Target,
  Award,
  Play,
  Edit2
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ClientTasksTimeline } from '../ClientTasksTimeline';
import { AutoMatchingDiagnostics } from './AutoMatchingDiagnostics';
import { AdminOrderEditor } from '../AdminOrderEditor';
import { RushTalentSuggestionsPanel } from './RushTalentSuggestionsPanel';
import { CancelOrderModal } from '../modals/CancelOrderModal';
import { ProductionManagerActionCenter } from '../production-manager/ProductionManagerActionCenter';
import { NextActionDashboard } from '../dashboard/NextActionDashboard';
import { OrderBrandAssetsWidget } from './OrderBrandAssetsWidget';
import { IntroCallActivityCard } from './IntroCallActivityCard';
import { useUser } from '../../contexts/UserContext';
import { useOrders } from '../../contexts/OrderContext';
import { Order } from '../../types/core';
import { toast } from 'sonner';
import type { CurrencyCode } from '../../contexts/CurrencyContext';
import { emailService } from '../../services/emailService';
import { pdfService } from '../../services/pdfService';
import { paymentService } from '../../services/paymentService';

type OrderOverviewTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  onUpdate?: (order: Order) => void;
  onNavigateToTab?: (tabName: string) => void;
};

export function OrderOverviewTab({ order, viewMode, onUpdate, onNavigateToTab }: OrderOverviewTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirmStartModal, setShowConfirmStartModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const { allUsers, currentUser } = useUser();
  const { updateOrder } = useOrders();
  
  // Get all talents
  const allTalents = allUsers.filter(u => u.type === 'talent');
  
  // Calculate progress
  const totalTasks = order.tasks?.length || 0;
  const completedTasks = order.tasks?.filter(t => t.status === 'DONE').length || 0;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Check if client can cancel without cost (no tasks started yet)
  const canCancelWithoutCost = !order.tasks?.some(t => 
    t.status === 'IN_PROGRESS' || t.status === 'DONE'
  );

  // Calculate financial data for cancel modal
  const hasStarted = order.tasks?.some(t => 
    t.status === 'IN_PROGRESS' || t.status === 'DONE'
  ) || false;

  const completedTasksValue = order.tasks?.filter(t => 
    t.status === 'DONE'
  ).reduce((sum, task) => sum + (task.estimatedPrice || 0), 0) || 0;

  const inProgressTasksValue = order.tasks?.filter(t => 
    t.status === 'IN_PROGRESS'
  ).reduce((sum, task) => sum + ((task.estimatedPrice || 0) * 0.5), 0) || 0; // 50% for in-progress

  const totalCompletedValue = completedTasksValue + inProgressTasksValue;
  
  const paidAmount = order.totalPrice || 0; // Assume full amount was paid for now
  const potentialRefund = Math.max(paidAmount - totalCompletedValue, 0);

  const completedTasksCount = order.tasks?.filter(t => 
    t.status === 'DONE' || t.status === 'IN_PROGRESS'
  ).length || 0;

  // Handler to confirm project start
  const handleConfirmProjectStart = () => {
    setShowConfirmStartModal(true);
  };

  const handleFinalizeProjectStart = () => {
    if (!onUpdate || !currentUser) return;

    const updatedOrder: Order = {
      ...order,
      status: 'confirmed',
      projectStartConfirmedAt: new Date().toISOString(),
      projectStartConfirmedBy: currentUser.id,
      canCancelWithoutCost: false,
    };

    // ✅ FIX: updateOrder expects (orderId, updates) not (fullOrder)
    updateOrder(order.id, {
      status: 'confirmed',
      projectStartConfirmedAt: updatedOrder.projectStartConfirmedAt,
      projectStartConfirmedBy: currentUser.id,
      canCancelWithoutCost: false,
    });
    onUpdate(updatedOrder);

    toast.success('Projekt oficjalnie uruchomiony!', {
      description: 'Zespół rozpocznie pracę nad pierwszymi zadaniami. Możesz śledzić postępy w zakładce Tasks.',
    });

    setShowConfirmStartModal(false);
  };

  const handleCancelOrder = async (adminReason?: string) => {
    if (!onUpdate || !currentUser) return;

    const timestamp = new Date().toISOString();
    const cancelNote = adminReason 
      ? `[${timestamp}] Order cancelled by ${viewMode}. Reason: ${adminReason}`
      : `[${timestamp}] Order cancelled by ${viewMode === 'client' ? 'client' : 'admin'}.`;

    // Show processing toast
    const processingToast = toast.loading('Anulowanie zamówienia...', {
      description: 'Przetwarzamy anulowanie i zwrot środków.',
    });

    try {
      // 1. Process refund via payment service
      if (potentialRefund > 0) {
        const refundResult = await paymentService.processRefund({
          orderId: order.id,
          orderNumber: order.orderNumber || order.id,
          amount: potentialRefund,
          currency: order.currency || 'PLN',
          reason: adminReason || 'Order cancelled',
          paymentMethod: (order.paymentMethod as any) || 'card',
        });

        if (!refundResult.success) {
          toast.dismiss(processingToast);
          toast.error('Błąd podczas przetwarzania zwrotu', {
            description: refundResult.error || 'Spróbuj ponownie później.',
          });
          return;
        }

        console.log('✅ Refund processed:', refundResult);
      }

      // Create activity log entry
      const activityEntry = {
        id: `activity-${Date.now()}`,
        timestamp,
        userId: currentUser.id,
        userName: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
        action: 'PROJECT_CANCELLED' as const,
        description: adminReason 
          ? `Project cancelled by ${viewMode}. Reason: ${adminReason}`
          : `Project cancelled by ${viewMode === 'client' ? 'client' : 'admin'} before work started.`,
        metadata: {
          hasStarted,
          refundAmount: potentialRefund,
          completedTasksValue: totalCompletedValue,
          paidAmount,
          cancelledBy: viewMode,
        },
      };

      const updatedOrder: Order = {
        ...order,
        status: 'cancelled',
        adminNotes: (order.adminNotes || '') + `\n${cancelNote}`,
      };

      // Update all tasks to CANCELLED status
      const updatedTasks = order.tasks?.map(task => {
        if (task.status === 'PLANNED' || task.status === 'IN_PROGRESS') {
          return { ...task, status: 'CANCELLED' as any };
        }
        return task; // Keep DONE tasks as DONE
      }) || [];

      // Update financials with refund information
      const updatedFinancials = order.financials ? {
        ...order.financials,
        totalRefundedAmount: (order.financials.totalRefundedAmount || 0) + potentialRefund,
        refunds: [
          ...(order.financials.refunds || []),
          {
            id: `refund-${Date.now()}`,
            orderId: order.id,
            amount: potentialRefund,
            currency: order.currency || 'PLN',
            reason: hasStarted 
              ? `Partial refund after project cancellation - refunding for incomplete tasks`
              : `Full refund - project cancelled before work started`,
            createdAt: timestamp,
            createdBy: currentUser.id,
            notes: adminReason,
          },
        ],
      } : undefined;

      // 2. Update order in database
      updateOrder(order.id, { 
        status: 'cancelled',
        adminNotes: updatedOrder.adminNotes,
        tasks: updatedTasks,
        financials: updatedFinancials,
      });
      
      onUpdate({ 
        ...updatedOrder, 
        tasks: updatedTasks,
        financials: updatedFinancials,
      });

      // 3. Send email notifications
      const clientUser = allUsers.find(u => u.id === order.clientId);
      if (clientUser?.email) {
        await emailService.sendOrderCancellationEmail({
          clientEmail: clientUser.email,
          clientName: clientUser.name || order.clientName,
          orderNumber: order.orderNumber || order.id,
          orderId: order.id,
          refundAmount: potentialRefund,
          currency: order.currency || 'PLN',
          completedTasksValue: totalCompletedValue,
          totalPaid: paidAmount,
          hasStarted,
          cancelledAt: timestamp,
        });

        // Send admin notification
        const adminUsers = allUsers.filter(u => u.type === 'admin');
        for (const admin of adminUsers) {
          if (admin.email) {
            await emailService.sendAdminCancellationNotification({
              adminEmail: admin.email,
              orderNumber: order.orderNumber || order.id,
              orderId: order.id,
              clientName: clientUser.name || order.clientName,
              refundAmount: potentialRefund,
              currency: order.currency || 'PLN',
              reason: adminReason,
              cancelledBy: viewMode,
              cancelledAt: timestamp,
            });
          }
        }
      }

      // 4. Generate PDF report
      if (clientUser) {
        await pdfService.generateCancellationReport({
          order: { ...updatedOrder, tasks: updatedTasks, financials: updatedFinancials },
          refundAmount: potentialRefund,
          completedTasksValue: totalCompletedValue,
          totalPaid: paidAmount,
          cancelledBy: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
          cancelledAt: timestamp,
          reason: adminReason,
          clientName: clientUser.name || order.clientName,
          clientEmail: clientUser.email,
        });
      }

      // Dismiss processing toast
      toast.dismiss(processingToast);

      // Calculate refund message
      const refundMessage = hasStarted 
        ? `Zwrócimy ${formatOrderPrice(potentialRefund)} za niewykonane zadania.`
        : 'Nie poniosłeś żadnych kosztów, ponieważ projekt jeszcze nie wystartował.';

      toast.success('Zamówienie anulowane', {
        description: refundMessage + ' Raport PDF został wygenerowany.',
        duration: 5000,
      });

      setShowCancelModal(false);

    } catch (error) {
      console.error('❌ Error cancelling order:', error);
      toast.dismiss(processingToast);
      toast.error('Błąd podczas anulowania', {
        description: 'Wystąpił problem. Skontaktuj się z supportem.',
      });
    }
  };

  // Handler to reactivate cancelled project (Admin only)
  const handleReactivateProject = async () => {
    if (!onUpdate || !currentUser || viewMode !== 'admin') return;

    const reactivateNote = prompt('Powód reaktywacji projektu (opcjonalnie):');
    
    const timestamp = new Date().toISOString();
    const note = `[${timestamp}] Project reactivated by admin ${currentUser.name}. ${reactivateNote ? `Reason: ${reactivateNote}` : ''}`;

    // Show processing toast
    const processingToast = toast.loading('Reaktywowanie projektu...', {
      description: 'Przywracamy projekt do aktywnego stanu.',
    });

    try {
      // Update all cancelled tasks back to PLANNED
      const reactivatedTasks = order.tasks?.map(task => {
        if (task.status === 'CANCELLED') {
          return { ...task, status: 'PLANNED' as any };
        }
        return task;
      }) || [];

      const updatedOrder: Order = {
        ...order,
        status: 'confirmed',
        adminNotes: (order.adminNotes || '') + `\n${note}`,
      };

      // Update order in database
      updateOrder(order.id, {
        status: 'confirmed',
        adminNotes: updatedOrder.adminNotes,
        tasks: reactivatedTasks,
      });

      onUpdate({
        ...updatedOrder,
        tasks: reactivatedTasks,
      });

      // Send email notification to client
      const clientUser = allUsers.find(u => u.id === order.clientId);
      if (clientUser?.email) {
        await emailService.sendProjectReactivationEmail({
          clientEmail: clientUser.email,
          clientName: clientUser.name || order.clientName,
          orderNumber: order.orderNumber || order.id,
          orderId: order.id,
          reactivatedBy: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
          reactivatedAt: timestamp,
          notes: reactivateNote,
        });
      }

      toast.dismiss(processingToast);
      toast.success('Projekt reaktywowany!', {
        description: 'Projekt został przywrócony do aktywnego stanu. Klient otrzymał email powiadomieniowy.',
        duration: 5000,
      });

    } catch (error) {
      console.error('❌ Error reactivating project:', error);
      toast.dismiss(processingToast);
      toast.error('Błąd podczas reaktywowania', {
        description: 'Wystąpił problem. Spróbuj ponownie.',
      });
    }
  };

  // Format price using the currency from the order (not current context currency)
  const formatOrderPrice = (amount: number): string => {
    const orderCurrency = order.currency || 'PLN'; // Default to PLN if not set
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: orderCurrency,
        currencyDisplay: 'symbol',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }).format(Math.round(amount));
    } catch (error) {
      console.error('Error formatting currency:', error);
      return `${orderCurrency} ${Math.round(amount)}`;
    }
  };
  
  // ============================================
  // NEW: Helper to check if all tasks have assigned talents
  // This prevents showing "No available talents" when talents ARE assigned
  // ============================================
  const getTaskAssignmentStatus = () => {
    if (!order.tasks || order.tasks.length === 0) {
      return {
        totalTasks: 0,
        tasksWithAssignedTalent: 0,
        tasksWithoutTalent: 0,
        blockedTasks: 0,
        allTasksAssigned: false,
      };
    }
    
    let tasksWithAssignedTalent = 0;
    let tasksWithoutTalent = 0;
    let blockedTasks = 0;
    
    order.tasks.forEach(task => {
      // Check if task has any assignments
      const hasAssignments = task.assignments && task.assignments.length > 0;
      
      if (hasAssignments) {
        tasksWithAssignedTalent++;
      } else {
        tasksWithoutTalent++;
        
        // Check if task is blocked (could be waiting on dependencies, payment, etc.)
        const isBlocked = task.status === 'BLOCKED' || task.status === 'WAITING_ON_DEPENDENCIES';
        if (isBlocked) {
          blockedTasks++;
        }
      }
    });
    
    const allTasksAssigned = tasksWithoutTalent === 0;
    
    return {
      totalTasks: order.tasks.length,
      tasksWithAssignedTalent,
      tasksWithoutTalent,
      blockedTasks,
      allTasksAssigned,
    };
  };
  
  const taskAssignmentStatus = getTaskAssignmentStatus();

  // Check if diagnostics should be shown (only for admin)
  const showDiagnostics = 
    viewMode === 'admin' && 
    (order.status === 'needs_admin_review' || 
     order.status === 'failed' ||
     (order.autoMatchingErrors && order.autoMatchingErrors.length > 0));
     
  // ============================================
  // FIXED: Check if rush suggestions should be shown
  // ONLY show if:
  // - User is admin
  // - Project is rush
  // - NOT all tasks have assigned talents (there's actually missing talent)
  // ============================================
  const showRushSuggestions = 
    viewMode === 'admin' && 
    (order.isRushProject || order.requiresAdminReview) &&
    !taskAssignmentStatus.allTasksAssigned; // 🔥 NEW: Don't show if all tasks already have talents

  // ============================================
  // NEW: Check if current user is Production Manager for this order
  // ============================================
  const isProductionManager = 
    currentUser &&
    order.productionManagerId === currentUser.id;

  const showProductionManagerPanel = 
    isProductionManager || 
    (viewMode === 'admin' && order.productionManagerId); // Admins can see PM panel too

  // If editing mode is active (admin only)
  if (isEditing && viewMode === 'admin' && onUpdate) {
    return (
      <AdminOrderEditor
        order={order}
        onUpdate={(updatedOrder) => {
          onUpdate(updatedOrder);
          setIsEditing(false);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Edit Button (Admin Only) */}
      {viewMode === 'admin' && onUpdate && (
        <div className="flex justify-end">
          <Button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Edit2 className="w-4 h-4 mr-2" />
            Edytuj zamówienie
          </Button>
        </div>
      )}
      
      {/* ============================================ */}
      {/* NEXT ACTION DASHBOARD - CO TERAZ MOŻESZ ZROBIĆ? */}
      {/* ============================================ */}
      <NextActionDashboard
        order={order as any} // Type conversion - Order from App.tsx to core.ts
        viewMode={viewMode as any}
        userId={currentUser?.id}
        compact={true}
        onNavigateToTab={onNavigateToTab}
      />
      
      {/* AUTO-MATCHING DIAGNOSTICS (Admin Only) */}
      {showDiagnostics && (
        <AutoMatchingDiagnostics 
          order={order}
          onManualAssign={() => {
            // TODO: Navigate to Talents/Crew tab or open assignment modal
            alert('Manual assignment UI coming soon! For now, go to \\"Talents / Crew\\" tab.');
          }}
          onConfigureCalendar={() => {
            // TODO: Navigate to talent calendar configuration
            alert('Calendar configuration UI coming soon!');
          }}
        />
      )}
      
      {/* ============================================ */}
      {/* NEW: PRODUCTION MANAGER ACTION CENTER */}
      {/* Show for PM or admins when PM is assigned */}
      {/* ============================================ */}
      {showProductionManagerPanel && (
        <ProductionManagerActionCenter
          order={order}
          onNavigateToTab={onNavigateToTab}
          onOpenChat={() => {
            // Navigate to chat tab
            if (onNavigateToTab) {
              onNavigateToTab('activity');
            }
          }}
          onAutoAssignTalents={() => {
            // TODO: Trigger auto-assign logic
            toast.info('Auto-assign talentów', {
              description: 'Funkcja dostępna wkrótce. Przejdź do zakładki Talents, aby przypisać ręcznie.',
            });
          }}
          language={currentUser?.language || 'pl'}
        />
      )}
      
      {/* ============================================ */}
      {/* NEW: TALENT & CREW STATUS (Admin Only - Rush Project) */}
      {/* Show talent assignment status for rush projects */}
      {/* ============================================ */}
      {viewMode === 'admin' && (order.isRushProject || order.requiresAdminReview) && taskAssignmentStatus.totalTasks > 0 && (
        <Card className="p-6 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg text-blue-900 font-bold">
                  Talenty & Obsada
                </h3>
                <p className="text-sm text-blue-700">
                  {taskAssignmentStatus.allTasksAssigned 
                    ? '✅ Wszystkie zadania mają przypisanych talentów'
                    : `⚠️ ${taskAssignmentStatus.tasksWithoutTalent} ${taskAssignmentStatus.tasksWithoutTalent === 1 ? 'zadanie wymaga' : 'zadań wymaga'} przypisania`
                  }
                </p>
              </div>
            </div>
            {taskAssignmentStatus.allTasksAssigned && (
              <Badge className="bg-green-600 text-white">
                <CheckCircle className="w-4 h-4 mr-1" />
                Gotowe
              </Badge>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Zadania ogółem</p>
                <p className="text-2xl font-bold text-gray-900">{taskAssignmentStatus.totalTasks}</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Z talentami</p>
                <p className="text-2xl font-bold text-green-700">{taskAssignmentStatus.tasksWithAssignedTalent}</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-orange-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Bez przypisania</p>
                <p className="text-2xl font-bold text-orange-600">{taskAssignmentStatus.tasksWithoutTalent}</p>
              </div>
            </div>
          </div>
          
          {taskAssignmentStatus.blockedTasks > 0 && (
            <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-3">
              <p className="text-sm text-orange-900">
                <strong>⚠️ {taskAssignmentStatus.blockedTasks} {taskAssignmentStatus.blockedTasks === 1 ? 'zadanie jest zablokowane' : 'zadań jest zablokowanych'}</strong> - sprawdź konflikty dostępności lub zależności w zakładce Tasks.
              </p>
            </div>
          )}
          
          {taskAssignmentStatus.allTasksAssigned && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-900">
                ✅ <strong>Projekt gotowy od strony obsady.</strong> Wszystkie zadania mają przypisanych talentów i mogą zostać rozpoczęte zgodnie z harmonogramem.
              </p>
            </div>
          )}
        </Card>
      )}

      {/* 🚨 RUSH PROJECT TALENT SUGGESTIONS (Admin Only) */}
      {/* Only shown if there are ACTUAL missing talents */}
      {showRushSuggestions && (
        <RushTalentSuggestionsPanel 
          order={order}
          allTalents={allTalents}
        />
      )}

      {/* 🎬 "ZAMÓW TERAZ, ZAPŁAĆ PÓŹNIEJ" - Project Start Confirmation Panel (Client Only) */}
      {viewMode === 'client' && order.paymentMethod === 'order_now_pay_later' && order.status === 'awaiting_start_confirmation' && (
        <Card className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-300">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg text-gray-900 mb-3 flex items-center gap-2">
                🎬 Projekt czeka na Twoje potwierdzenie
                <Badge className="bg-orange-600 text-white">Zamów teraz, zapłać później</Badge>
              </h3>
              
              <div className="bg-white rounded-lg p-4 mb-4 border border-orange-200">
                <p className="text-sm text-gray-900 mb-3">
                  <strong>Status: Oczekuje na potwierdzenie startu</strong>
                </p>
                
                <p className="text-sm text-gray-700 mb-3">
                  Twoje zamówienie zostało złożone pomyślnie, ale <strong>projekt jeszcze nie ruszył</strong>. 
                  Możesz w tym momencie:
                </p>
                
                <ul className="space-y-2 text-sm text-gray-700 mb-4">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Doprecyzować szczegóły</strong> z nami (brief, scenariusz, zakres) przed startem
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Odstąpić od umowy bez żadnych kosztów</strong> – dopóki nie potwierdzisz startu
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Przejrzeć zakres prac i harmonogram</strong> w zakładkach Schedule i Tasks
                    </span>
                  </li>
                </ul>
                
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                  <p className="text-sm text-blue-900 mb-2">
                    <strong>💡 Kiedy będę musiał zapłacić?</strong>
                  </p>
                  <p className="text-sm text-blue-800">
                    Po potwierdzeniu startu projektu będziesz płacić tylko za faktycznie wykonane zadania. 
                    Możesz w dowolnym momencie przerwać projekt i zapłacisz tylko za to, co zostało zrobione 
                    (widoczne w zakładce Financials/Tasks).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={handleConfirmProjectStart}
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Potwierdzam start projektu
                </Button>
                
                <Button
                  onClick={() => setShowCancelModal(true)}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Odstępuję od umowy
                </Button>
              </div>

              <p className="text-xs text-gray-600 mt-3">
                ✓ Możesz odstąpić bez kosztów tylko przed potwierdzeniem startu projektu. 
                Po starcie płacisz za wykonane zadania.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* NEW: BIG PROMISE CLAIM - Show for clients */}
      {viewMode === 'client' && (
        <Card className="p-5 bg-gradient-to-br from-gray-900 to-gray-800 text-white border-2 border-gray-700">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg mb-2 flex items-center gap-2">
                ⭐ Ten projekt prowadzony według obietnicy
              </h3>
              <p className="text-sm text-gray-300 mb-3">
                Sprzedażowy film 1:30 w <strong className="text-white">21-30 dni</strong>, 
                z <strong className="text-white">jasnymi etapami</strong> i <strong className="text-white">ustaloną ceną</strong>.
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/10 rounded-lg p-2 border border-white/20">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Clock className="w-4 h-4 text-blue-300" />
                    <p className="text-xs text-gray-300">Termin</p>
                  </div>
                  {order.expectedDeliveryDate ? (
                    <p className="text-sm text-white">
                      {new Date(order.expectedDeliveryDate).toLocaleDateString('pl-PL', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                  ) : (
                    <p className="text-sm text-white">21-30 dni</p>
                  )}
                </div>
                <div className="bg-white/10 rounded-lg p-2 border border-white/20">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-300" />
                    <p className="text-xs text-gray-300">Postęp</p>
                  </div>
                  <p className="text-sm text-white">{Math.round(progress)}%</p>
                </div>
                <div className="bg-white/10 rounded-lg p-2 border border-white/20">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Shield className="w-4 h-4 text-orange-300" />
                    <p className="text-xs text-gray-300">Gwarancja</p>
                  </div>
                  <p className="text-sm text-white">Aktywna</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Hero Section - Visual Project Card */}
      <Card className="p-6 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200">
        <div className="flex items-start gap-6">
          {/* Visual Style Preview */}
          <div className="w-48 h-48 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center flex-shrink-0">
            <div className="text-white text-center">
              <Film className="w-16 h-16 mx-auto mb-2" />
              <p className="font-semibold">{order.selectedStyle || 'Not specified'}</p>
              <p className="text-sm opacity-90">{order.selectedVibe || 'Not specified'}</p>
            </div>
          </div>

          {/* Project Info */}
          <div className="flex-1">
            <h3 className="text-2xl font-bold mb-2">{order.packageName}</h3>
            <p className="text-gray-600 mb-4">{order.notes || 'No additional notes'}</p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500">Style</p>
                  <p className="font-semibold">{order.selectedStyle || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-xs text-gray-500">Vibe</p>
                  <p className="font-semibold">{order.selectedVibe || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-xs text-gray-500">Format</p>
                  <p className="font-semibold">16:9 • Social Ready</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-xs text-gray-500">Est. Duration</p>
                  <p className="font-semibold">2-3 min</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 🎯 INTRO CALL ACTIVITY - Show if there's any call activity */}
      {order.activityLog && order.activityLog.length > 0 && (
        <IntroCallActivityCard activityLog={order.activityLog} />
      )}

      {/* 🎯 BRAND CONTEXT - CREATIVE COMPASS FOR THE TEAM */}
      {order.brandSnapshot && (
        <Card className="p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-2 border-indigo-300">
          <div className="flex items-start gap-4">
            {/* Brand Icon/Logo */}
            <div className="flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
                <Award className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Brand Content */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  🎯 {currentUser?.language === 'pl' ? 'Kompas twórczy' : 'Creative Compass'}
                </h3>
                <Badge className="bg-indigo-600 text-white px-3 py-1">
                  {currentUser?.language === 'pl' ? 'Głos marki' : 'Brand Voice'}
                </Badge>
              </div>
              
              <p className="text-sm text-gray-700 mb-4">
                {currentUser?.language === 'pl' 
                  ? '👥 Wszyscy w projekcie muszą znać i rozumieć tę markę - to nasz drogowskaz dla tworzenia contentu zgodnego z głosem marki klienta.'
                  : '👥 Everyone on the project must know and understand this brand - this is our guide for creating content aligned with the client\'s brand voice.'
                }
              </p>

              {/* Brand Details Card */}
              <div className="bg-white rounded-lg p-5 border-2 border-indigo-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <h4 className="text-lg font-bold text-indigo-900">{order.brandSnapshot.name}</h4>
                  {order.brandSnapshot.industry && (
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-300">
                      {order.brandSnapshot.industry}
                    </Badge>
                  )}
                </div>

                {/* Brand Tagline */}
                {order.brandSnapshot.tagline && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">
                      {currentUser?.language === 'pl' ? '📣 Tagline' : '📣 Tagline'}
                    </p>
                    <p className="text-gray-900 italic">"{order.brandSnapshot.tagline}"</p>
                  </div>
                )}

                {/* Brand Description */}
                {order.brandSnapshot.description && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">
                      {currentUser?.language === 'pl' ? '📝 O marce' : '📝 About the brand'}
                    </p>
                    <p className="text-sm text-gray-800 leading-relaxed">{order.brandSnapshot.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Target Audience */}
                  {order.brandSnapshot.targetAudience && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                        <Users className="w-4 h-4 text-indigo-600" />
                        {currentUser?.language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
                      </p>
                      <p className="text-sm text-gray-900">{order.brandSnapshot.targetAudience}</p>
                    </div>
                  )}

                  {/* Brand Voice */}
                  {order.brandSnapshot.brandVoice && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                        <Palette className="w-4 h-4 text-purple-600" />
                        {currentUser?.language === 'pl' ? 'Głos marki' : 'Brand Voice'}
                      </p>
                      <p className="text-sm text-gray-900">{order.brandSnapshot.brandVoice}</p>
                    </div>
                  )}

                  {/* Core Values */}
                  {order.brandSnapshot.coreValues && order.brandSnapshot.coreValues.length > 0 && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                        <Target className="w-4 h-4 text-orange-600" />
                        {currentUser?.language === 'pl' ? 'Wartości marki' : 'Core Values'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {order.brandSnapshot.coreValues.map((value, idx) => (
                          <Badge key={idx} variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                            {value}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Brand Colors */}
                  {order.brandSnapshot.brandColors && order.brandSnapshot.brandColors.length > 0 && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                        <Palette className="w-4 h-4 text-pink-600" />
                        {currentUser?.language === 'pl' ? 'Kolory marki' : 'Brand Colors'}
                      </p>
                      <div className="flex gap-2">
                        {order.brandSnapshot.brandColors.map((color, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div 
                              className="w-8 h-8 rounded-lg border-2 border-gray-300 shadow-sm"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                            <span className="text-xs text-gray-600 font-mono">{color}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Website */}
                {order.brandSnapshot.website && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <a 
                      href={order.brandSnapshot.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-600 hover:text-indigo-800 underline flex items-center gap-1"
                    >
                      🌐 {order.brandSnapshot.website}
                      <span className="text-xs">↗</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Important Note for Team */}
              <div className="mt-4 p-3 bg-indigo-100 border-2 border-indigo-300 rounded-lg">
                <p className="text-sm text-indigo-900">
                  <strong>💡 {currentUser?.language === 'pl' ? 'Dla zespołu:' : 'For the team:'}</strong>{' '}
                  {currentUser?.language === 'pl'
                    ? 'Każdy członek zespołu powinien znać tę markę przed rozpoczęciem pracy. To fundament jakości naszej produkcji - content MUSI być zgodny z tym głosem.'
                    : 'Every team member should know this brand before starting work. This is the foundation of our production quality - content MUST align with this voice.'}
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* 🎨 BRAND ASSETS - BRAND DIRECTORY WIDGET */}
      {order.brandSnapshot && currentUser && (
        <OrderBrandAssetsWidget
          order={order}
          viewMode={viewMode as any}
          language={currentUser.language || 'pl'}
          currentUserId={currentUser.id}
          currentUserName={currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`}
          onNavigateToBrandProfile={() => {
            // TODO: Navigate to brand profile page
            // For now, just log
            console.log('Navigate to brand profile:', order.brandSnapshot?.id);
          }}
        />
      )}

      {/* Key Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold">Schedule</h4>
          </div>
          <p className="text-sm text-gray-600 mb-2">Shoot Date</p>
          <p className="text-lg font-bold mb-3">
            {new Date(order.date).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
          <p className="text-sm text-gray-600 mb-1">Time Slot</p>
          <Badge className="bg-blue-100 text-blue-800 capitalize">{order.timeSlot}</Badge>
          
          {order.expectedDeliveryDate && (
            <>
              <p className="text-sm text-gray-600 mt-3 mb-1">Expected Delivery</p>
              <p className="font-semibold text-green-700">
                {new Date(order.expectedDeliveryDate).toLocaleDateString()}
              </p>
            </>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <MapPin className="w-5 h-5 text-orange-600" />
            <h4 className="font-semibold">Location</h4>
          </div>
          <p className="font-bold mb-2">{order.locationName}</p>
          {order.requiresTravel && (
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <span>⚠️ Travel required</span>
              <span>({order.travelDistance?.toFixed(1)} km)</span>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-5 h-5 text-green-600" />
            <h4 className="font-semibold">{viewMode === 'client' ? 'Finanse projektu' : 'Investment'}</h4>
          </div>
          
          {viewMode === 'client' ? (
            // CLIENT VIEW: Financial summary with link to Finances tab
            <div className="space-y-3">
              {/* Payment Status Badge */}
              <div>
                <p className="text-xs text-gray-600 mb-2">Status płatności:</p>
                <Badge className={
                  (order.paymentStatus === 'PAID' || order.financials?.baseCompensation?.paid)
                    ? 'bg-green-100 text-green-800 text-sm px-3 py-1' 
                    : 'bg-red-100 text-red-800 text-sm px-3 py-1'
                }>
                  {(order.paymentStatus === 'PAID' || order.financials?.baseCompensation?.paid) ? '✓ OPŁACONE' : '⚠️ DO ZAPŁATY'}
                </Badge>
              </div>

              {/* Total Project Value */}
              <div>
                <p className="text-xs text-gray-600 mb-1">Łączna wartość projektu:</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatOrderPrice(order.totalPrice)}
                </p>
              </div>

              {/* Paid Amount */}
              <div className="flex justify-between items-center text-sm border-t border-gray-200 pt-2">
                <span className="text-gray-600">Zapłacono:</span>
                <span className="font-semibold text-green-700">
                  {formatOrderPrice(
                    (order.paymentStatus === 'PAID' || order.financials?.baseCompensation?.paid)
                      ? (order.financials?.baseCompensation?.amount || order.totalPrice || 0)
                      : 0
                  )}
                </span>
              </div>

              {/* Remaining */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Pozostało:</span>
                <span className="font-semibold text-red-700">
                  {formatOrderPrice(
                    order.totalPrice - (
                      (order.paymentStatus === 'PAID' || order.financials?.baseCompensation?.paid)
                        ? (order.financials?.baseCompensation?.amount || order.totalPrice || 0)
                        : 0
                    )
                  )}
                </span>
              </div>

              {/* Link to Finances Tab */}
              <button 
                onClick={() => {
                  // Navigate to Finances tab
                  const tabButtons = document.querySelectorAll('button[class*="border-b-2"]');
                  const financesButton = Array.from(tabButtons).find(btn => 
                    btn.textContent?.includes('Finanse')
                  ) as HTMLButtonElement;
                  if (financesButton) financesButton.click();
                }}
                className="w-full mt-3 px-4 py-2 bg-green-50 hover:bg-green-100 border-2 border-green-200 text-green-700 rounded-lg transition-all text-sm flex items-center justify-center gap-2 group"
              >
                <FileText className="w-4 h-4" />
                Zobacz szczegóły finansowe
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>
          ) : (
            // ADMIN VIEW: Keep existing detailed view
            <>
              {/* Display VAT breakdown if available */}
              {order.netPrice && order.vatRate && order.vatAmount ? (
                <div className="space-y-2">
                  {/* Net Price */}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Net Amount</span>
                    <span className="font-semibold">{formatOrderPrice(order.netPrice)}</span>
                  </div>
                  
                  {/* VAT */}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">VAT ({order.vatRate}%)</span>
                    <span className="font-semibold">{formatOrderPrice(order.vatAmount)}</span>
                  </div>
                  
                  {/* Divider */}
                  <div className="border-t border-gray-200 my-2"></div>
                  
                  {/* Total Price (Gross) */}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Total</span>
                    <p className="text-2xl font-bold text-green-700">{formatOrderPrice(order.totalPrice)}</p>
                  </div>
                </div>
              ) : (
                // Fallback for old orders without VAT breakdown
                <p className="text-3xl font-bold text-green-700">{formatOrderPrice(order.totalPrice)}</p>
              )}
              
              {viewMode === 'admin' && order.marginPercent && (
                <p className="text-sm text-gray-600 mt-3 pt-3 border-t border-gray-200">
                  Margin: {order.marginPercent.toFixed(1)}%
                </p>
              )}
            </>
          )}
        </Card>
      </div>

      {/* Progress Section */}
      {order.tasks && order.tasks.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold">Project Progress</h4>
            <span className="text-sm text-gray-600">{completedTasks} / {totalTasks} tasks completed</span>
          </div>
          
          <div className="mb-4">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-700">
                {order.tasks?.filter(t => t.status === 'PLANNED').length || 0}
              </p>
              <p className="text-xs text-gray-600">Planned</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-700">
                {order.tasks?.filter(t => t.status === 'IN_PROGRESS').length || 0}
              </p>
              <p className="text-xs text-gray-600">In Progress</p>
            </div>
            <div className="text-center p-3 bg-emerald-50 rounded-lg">
              <p className="text-2xl font-bold text-emerald-700">{completedTasks}</p>
              <p className="text-xs text-gray-600">Completed</p>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-700">
                {order.tasks?.filter(t => t.status === 'DELAYED' || t.status === 'BLOCKED').length || 0}
              </p>
              <p className="text-xs text-gray-600">Delayed/Blocked</p>
            </div>
          </div>
        </Card>
      )}

      {/* Client Tasks Timeline - Only for client view */}
      {viewMode === 'client' && <ClientTasksTimeline order={order} />}

      {/* Functionality Tags */}
      {order.functionality && order.functionality.length > 0 && (
        <Card className="p-6">
          <h4 className="font-semibold mb-3">Project Goals</h4>
          <div className="flex flex-wrap gap-2">
            {order.functionality.map((func, idx) => (
              <Badge key={idx} variant="outline" className="bg-purple-50">
                {func}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Status & ETA */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold mb-2">Current Status</h4>
            <Badge className={
              order.status === 'auto_matched' || order.status === 'accepted' ? 'bg-green-100 text-green-800' :
              order.status === 'needs_admin_review' ? 'bg-purple-100 text-purple-800' :
              order.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }>
              {order.status.replace(/_/g, ' ').toUpperCase()}
            </Badge>
          </div>
          
          {order.currentETA && (
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Current ETA</p>
              <p className="text-lg font-bold text-green-700">
                {new Date(order.currentETA).toLocaleDateString()}
              </p>
              {viewMode !== 'client' && order.expectedDeliveryDate && order.currentETA && 
               new Date(order.currentETA) > new Date(order.expectedDeliveryDate) && (
                <p className="text-sm text-red-600 mt-1">⚠️ Behind schedule</p>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Confirm Project Start Modal */}
      {showConfirmStartModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <Card className="p-6 bg-white rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4">Potwierdź rozpoczęcie projektu</h3>
            <p className="text-gray-600 mb-4">
              Czy na pewno chcesz potwierdzić rozpoczęcie projektu? Po potwierdzeniu nie będziesz mógł anulować zamówienia bez kosztów.
            </p>
            <div className="flex justify-end">
              <Button
                onClick={() => setShowConfirmStartModal(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 mr-2"
              >
                Anuluj
              </Button>
              <Button
                onClick={handleFinalizeProjectStart}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Potwierdź
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <CancelOrderModal
          isOpen={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleCancelOrder}
          orderData={{
            orderNumber: order.orderNumber || order.id,
            projectStatus: order.status as any,
            hasStarted,
            paidAmount,
            completedTasksValue: totalCompletedValue,
            totalProjectValue: order.totalPrice,
            potentialRefund,
            currency: order.currency || 'PLN',
            completedTasksCount,
            totalTasksCount: totalTasks,
          }}
          viewMode={viewMode as 'client' | 'admin'}
        />
      )}

      {/* Cancel Order Button (Client Only) */}
      {viewMode === 'client' && canCancelWithoutCost && (
        <div className="flex justify-end">
          <Button
            onClick={() => setShowCancelModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Anuluj zamówienie
          </Button>
        </div>
      )}

      {/* Confirm Project Start Button (Client Only) */}
      {viewMode === 'client' && !canCancelWithoutCost && (
        <div className="flex justify-end">
          <Button
            onClick={handleConfirmProjectStart}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            Rozpocznij projekt
          </Button>
        </div>
      )}

      {/* Reactivate Project Button (Admin Only) */}
      {viewMode === 'admin' && order.status === 'cancelled' && (
        <div className="flex justify-end">
          <Button
            onClick={handleReactivateProject}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            Reaktywuj projekt
          </Button>
        </div>
      )}
    </div>
  );
}