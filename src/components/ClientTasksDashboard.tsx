import { useMemo } from 'react';
import { Order, OrderTask, User } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Clock, AlertTriangle, CheckCircle, ChevronRight, FileText, Upload, MessageSquare, DollarSign, Calendar, Eye } from 'lucide-react';

type Props = {
  orders: Order[];
  user: User;
  onGoToTask: (orderId: string, taskId: string) => void;
};

// Helper to check if task is overdue
function isTaskOverdue(task: OrderTask): boolean {
  if (!task.expectedEndDate) return false;
  return new Date(task.expectedEndDate) < new Date() && task.status !== 'DONE';
}

// Helper to check if task is approaching deadline (within 2 days)
function isTaskApproaching(task: OrderTask): boolean {
  if (!task.expectedEndDate) return false;
  const deadline = new Date(task.expectedEndDate);
  const now = new Date();
  const twoDaysFromNow = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000));
  return deadline > now && deadline <= twoDaysFromNow && task.status !== 'DONE';
}

// Get action button text for client task type
function getClientTaskActionText(taskType?: string): string {
  const actionTexts: Record<string, string> = {
    CLIENT_REVIEW_SCRIPT: 'Oceń scenariusz',
    CLIENT_REVIEW_SHOTLIST: 'Zaakceptuj listę ujęć',
    CLIENT_REVIEW_EDIT: 'Oceń montaż',
    CLIENT_SUPPLY_MATERIALS: 'Załaduj materiały',
    CLIENT_APPROVAL_FINAL: 'Finalna akceptacja',
    CLIENT_MEETING: 'Dołącz do spotkania',
    CLIENT_FEEDBACK: 'Zostaw feedback',
    CLIENT_PAYMENT: 'Opłać',
    CLIENT_OTHER: 'Zobacz szczegóły',
  };
  return taskType ? (actionTexts[taskType] || 'Wejdź') : 'Wejdź';
}

// Get icon for client task type
function getClientTaskIcon(taskType?: string) {
  const iconMap: Record<string, typeof FileText> = {
    CLIENT_REVIEW_SCRIPT: FileText,
    CLIENT_REVIEW_SHOTLIST: FileText,
    CLIENT_REVIEW_EDIT: Eye,
    CLIENT_SUPPLY_MATERIALS: Upload,
    CLIENT_APPROVAL_FINAL: CheckCircle,
    CLIENT_MEETING: Calendar,
    CLIENT_FEEDBACK: MessageSquare,
    CLIENT_PAYMENT: DollarSign,
  };
  const IconComponent = taskType ? (iconMap[taskType] || FileText) : FileText;
  return IconComponent;
}

export function ClientTasksDashboard({ orders, user, onGoToTask }: Props) {
  // Get all CLIENT tasks from all orders
  const clientTasks = useMemo(() => {
    const tasks: Array<{ task: OrderTask; order: Order }> = [];
    
    orders.forEach(order => {
      if (!order.tasks) return;
      
      order.tasks.forEach(task => {
        if (task.ownerType === 'CLIENT' && task.status !== 'DONE') {
          tasks.push({ task, order });
        }
      });
    });
    
    // Sort by expectedEndDate (overdue first, then approaching, then rest)
    return tasks.sort((a, b) => {
      const aOverdue = isTaskOverdue(a.task);
      const bOverdue = isTaskOverdue(b.task);
      const aApproaching = isTaskApproaching(a.task);
      const bApproaching = isTaskApproaching(b.task);
      
      if (aOverdue && !bOverdue) return -1;
      if (!aOverdue && bOverdue) return 1;
      if (aApproaching && !bApproaching) return -1;
      if (!aApproaching && bApproaching) return 1;
      
      // Both same priority - sort by date
      const aDate = a.task.expectedEndDate ? new Date(a.task.expectedEndDate).getTime() : Infinity;
      const bDate = b.task.expectedEndDate ? new Date(b.task.expectedEndDate).getTime() : Infinity;
      return aDate - bDate;
    });
  }, [orders]);
  
  // Stats
  const stats = useMemo(() => {
    const overdue = clientTasks.filter(({ task }) => isTaskOverdue(task)).length;
    const approaching = clientTasks.filter(({ task }) => isTaskApproaching(task)).length;
    const future = clientTasks.filter(({ task }) => !isTaskOverdue(task) && !isTaskApproaching(task)).length;
    
    return { overdue, approaching, future, total: clientTasks.length };
  }, [clientTasks]);

  if (clientTasks.length === 0) {
    return (
      <Card className="p-6 bg-green-50 border-green-200">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-8 h-8 text-green-600" />
          <div>
            <h3 className="text-green-900">Brak zadań do wykonania! 🎉</h3>
            <p className="text-sm text-green-700 mt-1">
              Wszystkie Twoje zadania są wykonane. Czekamy na działania zespołu produkcyjnego.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-gray-900 mb-2">Twoje zadania</h2>
        <p className="text-gray-600">
          Zadania wymagające Twojej akcji • {stats.total} aktywnych
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className={`p-4 ${stats.overdue > 0 ? 'bg-red-50 border-red-200' : ''}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-700">Po terminie</span>
            <AlertTriangle className={`w-4 h-4 ${stats.overdue > 0 ? 'text-red-600' : 'text-gray-400'}`} />
          </div>
          <p className={`text-2xl ${stats.overdue > 0 ? 'text-red-600' : 'text-gray-900'}`}>{stats.overdue}</p>
        </Card>

        <Card className={`p-4 ${stats.approaching > 0 ? 'bg-orange-50 border-orange-200' : ''}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-700">Zbliża się termin</span>
            <Clock className={`w-4 h-4 ${stats.approaching > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
          </div>
          <p className={`text-2xl ${stats.approaching > 0 ? 'text-orange-600' : 'text-gray-900'}`}>{stats.approaching}</p>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-700">Przyszłe</span>
            <Calendar className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl text-green-600">{stats.future}</p>
        </Card>
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {clientTasks.map(({ task, order }) => {
          const isOverdue = isTaskOverdue(task);
          const isApproaching = isTaskApproaching(task);
          const Icon = getClientTaskIcon(task.clientTaskType);
          const actionText = getClientTaskActionText(task.clientTaskType);
          
          // Formatting date
          const deadline = task.expectedEndDate ? new Date(task.expectedEndDate) : null;
          const deadlineText = deadline
            ? deadline.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })
            : 'Brak terminu';
          
          // Time remaining
          const timeRemaining = deadline
            ? Math.ceil((deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
            : null;
          
          return (
            <Card
              key={task.id}
              className={`p-5 border-2 transition-all hover:shadow-md ${
                isOverdue
                  ? 'bg-red-50 border-red-300'
                  : isApproaching
                  ? 'bg-orange-50 border-orange-300'
                  : 'bg-green-50 border-green-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isOverdue
                        ? 'bg-red-100'
                        : isApproaching
                        ? 'bg-orange-100'
                        : 'bg-green-100'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 ${
                        isOverdue
                          ? 'text-red-600'
                          : isApproaching
                          ? 'text-orange-600'
                          : 'text-green-600'
                      }`}
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-gray-900">{task.name}</h3>
                      {task.priority === 'critical' && (
                        <Badge className="bg-red-600 text-white">Pilne</Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">
                      Projekt: <strong>{order.packageName}</strong> • {order.clientName}
                    </p>

                    {/* What to do */}
                    {task.notes && (
                      <div className="p-3 bg-white rounded-lg border border-gray-200 mb-3">
                        <p className="text-sm text-gray-700">{task.notes}</p>
                      </div>
                    )}

                    {/* Deadline info */}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className={`w-4 h-4 ${isOverdue ? 'text-red-600' : isApproaching ? 'text-orange-600' : 'text-green-600'}`} />
                        <span className={isOverdue ? 'text-red-700' : isApproaching ? 'text-orange-700' : 'text-green-700'}>
                          {isOverdue
                            ? `Po terminie ${Math.abs(timeRemaining || 0)} dni`
                            : isApproaching
                            ? `Zostało ${timeRemaining} dni`
                            : `Do ${deadlineText}`}
                        </span>
                      </div>
                    </div>

                    {/* Friendly message */}
                    {isOverdue && (
                      <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
                        <p className="text-sm text-red-900">
                          <strong>Do {deadlineText} potrzebujemy Twojej akcji.</strong> Bez tego nie możemy kontynuować produkcji.
                        </p>
                      </div>
                    )}
                    
                    {isApproaching && !isOverdue && (
                      <div className="mt-3 p-3 bg-orange-100 rounded-lg border border-orange-200">
                        <p className="text-sm text-orange-900">
                          <strong>Termin zbliża się! ({deadlineText})</strong> Zaplanuj czas na to zadanie.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action button */}
                <Button
                  onClick={() => onGoToTask(order.id, task.id)}
                  className={`ml-4 ${
                    isOverdue
                      ? 'bg-red-600 hover:bg-red-700'
                      : isApproaching
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {actionText}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Info box */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-900">
          💡 <strong>Jak to działa?</strong> Każde zadanie ma jasny termin. Klikając „Wejdź", przejdziesz bezpośrednio do odpowiedniego modułu (scenariusz, montaż, pliki). Po wykonaniu zadania, zespół automatycznie przejdzie do kolejnego etapu.
        </p>
      </Card>
    </div>
  );
}
