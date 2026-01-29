/**
 * Client Project Health Dashboard
 * 
 * SOFT, HELPFUL, CLEAR approach
 * NO blame, NO shame, NO negative language
 * 
 * Shows:
 * - Project timeline ("where we are")
 * - Client's own tasks (clear deadlines, impact explained)
 * - Positive reinforcement ("thanks to your quick feedback, we're 2 days ahead!")
 * - Neutral, constructive reminders ("we need your feedback by Friday to keep the delivery date")
 * - Simple status: Green / Yellow / Action Needed
 */

import { useState } from 'react';
import { User, Order, OrderTask, ClientActionItem } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  CheckCircle,
  Clock,
  Calendar,
  AlertCircle,
  TrendingUp,
  Target,
  MessageCircle,
  ArrowRight,
  Sparkles,
  ThumbsUp,
  Info,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PaymentModal } from '../modals/PaymentModal';
import { ContactAdminModal } from '../modals/ContactAdminModal';
import { toast } from 'sonner';
import { formatCreatedAt } from '../../utils/dateUtils';

type ClientProjectHealthDashboardProps = {
  user: User;
  orders: Order[];
  onTaskClick?: (orderId: string) => void; // NEW: callback to open order details
  clientActionItems?: ClientActionItem[]; // NEW: Action items from unified service
};

type ClientActionNeeded = {
  task: OrderTask;
  order: Order;
  deadline: Date;
  daysRemaining: number;
  impact: string;
  isOverdue: boolean;
};

export function ClientProjectHealthDashboard({
  user,
  orders,
  onTaskClick,
  clientActionItems,
}: ClientProjectHealthDashboardProps) {
  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<Order | null>(null);

  // Contact admin modal state
  const [showContactAdminModal, setShowContactAdminModal] = useState(false);
  const [selectedOrderForContact, setSelectedOrderForContact] = useState<Order | null>(null);

  // Get client's active projects
  const activeOrders = orders.filter(o => 
    o.status !== 'completed' && 
    o.status !== 'cancelled' &&
    o.clientId === user.id
  );

  // Get client's tasks
  const clientTasks = activeOrders.flatMap(o =>
    (o.tasks || [])
      .filter(t => t.ownerType === 'CLIENT' || t.taskOwnerType === 'CLIENT')
      .map(t => ({ task: t, order: o }))
  );

  const pendingClientTasks = clientTasks.filter(({ task }) => 
    task.status !== 'DONE' && task.status !== 'CANCELLED'
  );

  const completedClientTasks = clientTasks.filter(({ task }) => task.status === 'DONE');

  // Calculate actions needed
  const getActionsNeeded = (): ClientActionNeeded[] => {
    return pendingClientTasks
      .map(({ task, order }) => {
        const deadline = task.expectedEndDate ? new Date(task.expectedEndDate) : new Date();
        const daysRemaining = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        const isOverdue = daysRemaining < 0;

        let impact = '';
        if (isOverdue) {
          impact = `To opóźnia projekt. Jeśli odpowiesz dzisiaj, zminimalizujemy wpływ na termin.`;
        } else if (daysRemaining === 0) {
          impact = `Odpowiedz dziś, żeby utrzymać pierwotny termin dostawy.`;
        } else if (daysRemaining <= 2) {
          impact = `Masz ${daysRemaining} ${daysRemaining === 1 ? 'dzień' : 'dni'} na feedback, żeby zespół mógł przejść dalej.`;
        } else {
          impact = `Spokojnie – masz jeszcze ${daysRemaining} dni.`;
        }

        return {
          task,
          order,
          deadline,
          daysRemaining,
          impact,
          isOverdue,
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  };

  const actionsNeeded = getActionsNeeded();

  // DEBUG: Log the values to understand what's happening
  console.log('🔍 ClientProjectHealthDashboard Debug:', {
    actionsNeededLength: actionsNeeded.length,
    clientActionItemsLength: clientActionItems?.length,
    clientActionItems: clientActionItems,
    shouldShowAllDone: actionsNeeded.length === 0 && (!clientActionItems || clientActionItems.length === 0),
  });

  // Calculate overall project health
  const getProjectHealth = (): { 
    status: 'green' | 'yellow' | 'action-needed' | 'payment-required' | 'pending-review';
    message: string;
    color: string;
  } => {
    // NEW: Check for unpaid orders FIRST
    const unpaidOrders = activeOrders.filter(o => 
      o.paymentStatus === 'PENDING' || !o.paymentStatus
    );
    
    // NEW: Check for orders awaiting admin approval
    const pendingAdminApproval = activeOrders.filter(o =>
      o.adminApprovalStatus === 'PENDING' && o.paymentStatus === 'PAID'
    );
    
    // If any order is UNPAID, that's the top priority
    if (unpaidOrders.length > 0) {
      return {
        status: 'payment-required',
        message: `${unpaidOrders.length === 1 ? 'Projekt oczekuje' : `${unpaidOrders.length} projekty oczekują`} na opłacenie`,
        color: 'from-yellow-500 to-orange-600',
      };
    }
    
    // If paid but waiting for admin approval (e.g., Rush projects)
    if (pendingAdminApproval.length > 0) {
      return {
        status: 'pending-review',
        message: 'Płatność przyjęta. Producent weryfikuje projekt',
        color: 'from-blue-500 to-indigo-600',
      };
    }
    
    const overdueActions = actionsNeeded.filter(a => a.isOverdue);
    const urgentActions = actionsNeeded.filter(a => a.daysRemaining <= 1 && !a.isOverdue);

    if (overdueActions.length > 0) {
      return {
        status: 'action-needed',
        message: `${overdueActions.length} ${overdueActions.length === 1 ? 'zadanie wymaga' : 'zadania wymagają'} Twojej uwagi`,
        color: 'from-orange-500 to-red-600',
      };
    } else if (urgentActions.length > 0) {
      return {
        status: 'yellow',
        message: `${urgentActions.length} ${urgentActions.length === 1 ? 'zadanie' : 'zadania'} ${urgentActions.length === 1 ? 'czeka' : 'czekają'} na Twoją decyzję`,
        color: 'from-yellow-500 to-orange-600',
      };
    } else {
      // Only show green when everything is truly on track
      const allPaid = activeOrders.every(o => o.paymentStatus === 'PAID');
      const allApproved = activeOrders.every(o => o.adminApprovalStatus === 'APPROVED' || !o.adminApprovalStatus);
      const projectsInProgress = activeOrders.some(o => 
        o.status === 'in-progress' || o.status === 'confirmed'
      );
      
      if (allPaid && allApproved && projectsInProgress) {
        return {
          status: 'green',
          message: 'Wszystko idzie zgodnie z planem',
          color: 'from-green-500 to-emerald-600',
        };
      } else {
        // Default: waiting state
        return {
          status: 'yellow',
          message: 'Zamówienie przyjęte - przygotowujemy projekt',
          color: 'from-blue-500 to-indigo-600',
        };
      }
    }
  };

  const projectHealth = getProjectHealth();

  // Calculate positive achievements
  const quickFeedbacks = completedClientTasks.filter(({ task }) => 
    !task.delayDays || task.delayDays === 0
  ).length;

  const totalFeedbacks = clientTasks.length;
  const feedbackRate = totalFeedbacks > 0 ? (quickFeedbacks / totalFeedbacks) * 100 : 100;

  // Handle payment completion
  const handlePaymentComplete = (orderId: string, paymentMethod: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    // In real app, this would update the order in the database
    // For now, just show success message
    toast.success(
      `Płatność zainicjowana! Metoda: ${
        paymentMethod === 'card' ? 'Karta' :
        paymentMethod === 'invoice' ? 'Faktura' :
        paymentMethod === 'transfer' ? 'Przelew' :
        'Zamów teraz, zapłać później'
      }`,
      {
        description: 'Projekt zostanie uruchomiony po potwierdzeniu płatności.'
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Positive Reinforcement - if doing well */}
      {feedbackRate >= 80 && completedClientTasks.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <ThumbsUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-gray-900 mb-2">👌 Dzięki Twojej współpracy</h4>
              <p className="text-gray-700 text-sm">
                Dzięki szybkim odpowiedziom projekty przebiegają sprawnie!
                Utrzymałeś/aś {Math.round(feedbackRate)}% feedbacków na czas, co pomaga zespołowi dowieźć efekt szybciej.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Actions Needed Section */}
      {actionsNeeded.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg text-gray-900">Co jest teraz po Twojej stronie</h3>
          </div>

          <div className="space-y-3">
            {actionsNeeded.map(({ task, order, deadline, daysRemaining, impact, isOverdue }) => {
              const urgencyLevel = isOverdue ? 'overdue' : daysRemaining <= 1 ? 'urgent' : 'normal';
              
              const urgencyConfig = {
                overdue: {
                  color: 'border-l-red-500 bg-red-50',
                  badge: 'bg-red-100 text-red-700 border-red-300',
                  label: 'Potrzebne dzisiaj',
                },
                urgent: {
                  color: 'border-l-orange-500 bg-orange-50',
                  badge: 'bg-orange-100 text-orange-700 border-orange-300',
                  label: 'Pilne',
                },
                normal: {
                  color: 'border-l-blue-500 bg-blue-50',
                  badge: 'bg-blue-100 text-blue-700 border-blue-300',
                  label: 'Oczekujące',
                },
              };

              const config = urgencyConfig[urgencyLevel];

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`border-l-4 ${config.color} rounded-lg`}
                >
                  <Card className="p-4 border-l-0 rounded-l-none">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={config.badge}>
                            {config.label}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {order.packageName}
                          </span>
                        </div>
                        <h4 className="text-gray-900 mb-1">
                          {task.name.replace(/^CLIENT:\\s*/i, '')}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">{impact}</p>
                        
                        {/* Deadline info */}
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className={isOverdue ? 'text-red-600' : 'text-gray-600'}>
                            {isOverdue
                              ? `${Math.abs(daysRemaining)} ${Math.abs(daysRemaining) === 1 ? 'dzień' : 'dni'} temu`
                              : daysRemaining === 0
                              ? 'Dzisiaj'
                              : `Za ${daysRemaining} ${daysRemaining === 1 ? 'dzień' : 'dni'}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1" onClick={() => onTaskClick?.(order.id)}>
                        <ArrowRight className="w-4 h-4 mr-1" />
                        {task.clientTaskType === 'REVIEW_FEEDBACK' ? 'Dodaj feedback' :
                         task.clientTaskType === 'APPROVAL_DECISION' ? 'Zatwierdź / Poproś o zmiany' :
                         task.clientTaskType === 'BRIEF_COMPLETION' ? 'Uzupełnij brief' :
                         'Przejdź do zadania'}
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Project Timeline - Where we are */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg text-gray-900">Gdzie jesteśmy w Twoich projektach</h3>
        </div>

        <div className="space-y-3">
          {activeOrders.map((order) => {
            // Calculate progress based on tasks
            const totalTasks = (order.tasks || []).length;
            const completedTasks = (order.tasks || []).filter(t => t.status === 'DONE').length;
            const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

            return (
              <Card key={order.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-gray-900 mb-1">{order.packageName}</h4>
                    <p className="text-sm text-gray-600">
                      {order.status === 'in-progress' ? 'W trakcie produkcji' :
                       order.status === 'confirmed' ? 'Potwierdzony' :
                       order.status === 'pending_payment' ? 'Oczekuje na płatność' :
                       'W przygotowaniu'}
                    </p>
                  </div>
                  <span className="text-sm text-indigo-600 font-medium">{progress}%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Helpful Info Box */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Info className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-gray-900 mb-2">💡 Jak to działa?</h4>
            <p className="text-gray-700 text-sm mb-2">
              Twoje szybkie decyzje i feedback pomagają całemu zespołowi sprawnie przejść do kolejnych etapów.
            </p>
            <p className="text-gray-700 text-sm">
              Jeśli potrzebujesz więcej czasu na decyzję, daj nam znać – razem ustalimy nowy termin, 
              który będzie dla Ciebie komfortowy, a dla projektu realny.
            </p>
          </div>
        </div>
      </Card>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        order={selectedOrderForPayment}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedOrderForPayment(null);
        }}
        onPaymentComplete={handlePaymentComplete}
      />

      {/* Contact Admin Modal */}
      <ContactAdminModal
        isOpen={showContactAdminModal}
        order={selectedOrderForContact}
        context="payment"
        onClose={() => {
          setShowContactAdminModal(false);
          setSelectedOrderForContact(null);
        }}
      />
    </div>
  );
}