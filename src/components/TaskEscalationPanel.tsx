/**
 * Task Escalation Panel
 * Admin view for managing overdue tasks, escalations, and talent accountability
 */

import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Clock,
  UserX,
  MessageSquare,
  CheckCircle,
  XCircle,
  Send,
} from 'lucide-react';
import { OrderTask, Order } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import {
  isTaskOverdue,
  getHoursUntilDeadline,
  formatDeadlineDisplay,
  shouldEscalateTask,
  getStatusDisplayInfo,
} from '../utils/taskAccountability';
import { toast } from 'sonner';

type TaskEscalationPanelProps = {
  orders: Order[];
  onReassignTask?: (orderId: string, taskId: string) => void;
  onSendReminder?: (orderId: string, taskId: string, message: string) => void;
  onMarkAsClientDependent?: (orderId: string, taskId: string, reason: string) => void;
  onResolveEscalation?: (orderId: string, taskId: string, resolution: string) => void;
};

type TaskWithContext = {
  task: OrderTask;
  order: Order;
  hoursOverdue?: number;
  escalationReason?: string;
};

export function TaskEscalationPanel({
  orders,
  onReassignTask,
  onSendReminder,
  onMarkAsClientDependent,
  onResolveEscalation,
}: TaskEscalationPanelProps) {
  const [selectedTask, setSelectedTask] = useState<TaskWithContext | null>(null);
  const [reminderMessage, setReminderMessage] = useState('');
  const [clientDependentReason, setClientDependentReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  
  // Find all tasks at risk
  const tasksAtRisk = useMemo(() => {
    const atRiskTasks: TaskWithContext[] = [];
    
    orders.forEach(order => {
      if (order.tasks) {
        order.tasks.forEach(task => {
          const isOverdue = isTaskOverdue(task);
          const escalation = shouldEscalateTask(task);
          
          if (isOverdue || escalation.shouldEscalate || task.isEscalated) {
            const hoursUntil = getHoursUntilDeadline(task);
            atRiskTasks.push({
              task,
              order,
              hoursOverdue: hoursUntil && hoursUntil < 0 ? Math.abs(hoursUntil) : undefined,
              escalationReason: escalation.reason,
            });
          }
        });
      }
    });
    
    // Sort by severity (most overdue first)
    return atRiskTasks.sort((a, b) => (b.hoursOverdue || 0) - (a.hoursOverdue || 0));
  }, [orders]);
  
  // Group by type
  const overdueTasksCount = tasksAtRisk.filter(t => t.hoursOverdue).length;
  const blockedTasksCount = tasksAtRisk.filter(t => 
    t.task.accountabilityStatus === 'BLOCKED'
  ).length;
  const escalatedTasksCount = tasksAtRisk.filter(t => t.task.isEscalated).length;
  
  const handleSendReminder = (taskWithContext: TaskWithContext) => {
    if (!reminderMessage.trim()) {
      toast.error('Wpisz wiadomość przypomnienia');
      return;
    }
    
    onSendReminder?.(taskWithContext.order.id, taskWithContext.task.id, reminderMessage);
    setReminderMessage('');
    setSelectedTask(null);
    toast.success('Przypomnienie wysłane do talenta');
  };
  
  const handleMarkClientDependent = (taskWithContext: TaskWithContext) => {
    if (!clientDependentReason.trim()) {
      toast.error('Podaj powód zależności od klienta');
      return;
    }
    
    onMarkAsClientDependent?.(
      taskWithContext.order.id,
      taskWithContext.task.id,
      clientDependentReason
    );
    setClientDependentReason('');
    setSelectedTask(null);
    toast.success('Zadanie oznaczone jako zależne od klienta');
  };
  
  const handleResolveEscalation = (taskWithContext: TaskWithContext) => {
    if (!resolutionNotes.trim()) {
      toast.error('Dodaj notatkę o rozwiązaniu');
      return;
    }
    
    onResolveEscalation?.(
      taskWithContext.order.id,
      taskWithContext.task.id,
      resolutionNotes
    );
    setResolutionNotes('');
    setSelectedTask(null);
    toast.success('Eskalacja rozwiązana');
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-gray-900 mb-2">🚨 Eskalacje i zadania at risk</h2>
        <p className="text-gray-600">
          Monitoruj i zarządzaj zadaniami wymagającymi uwagi
        </p>
      </div>
      
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-red-300 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Przekroczone</p>
              <p className="text-2xl text-red-700 mt-1">{overdueTasksCount}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </Card>
        
        <Card className="p-4 border-yellow-300 bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Zablokowane</p>
              <p className="text-2xl text-yellow-700 mt-1">{blockedTasksCount}</p>
            </div>
            <XCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </Card>
        
        <Card className="p-4 border-orange-300 bg-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">Eskalowane</p>
              <p className="text-2xl text-orange-700 mt-1">{escalatedTasksCount}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
        </Card>
      </div>
      
      {/* Tasks list */}
      {tasksAtRisk.length === 0 ? (
        <Card className="p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg text-gray-900 mb-2">Wszystko w porządku! ✓</h3>
          <p className="text-gray-600">
            Brak zadań wymagających eskalacji ani przekroczonych terminów.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasksAtRisk.map((taskWithContext) => {
            const { task, order, hoursOverdue, escalationReason } = taskWithContext;
            const statusInfo = getStatusDisplayInfo(task.accountabilityStatus || task.status);
            const deadlineText = formatDeadlineDisplay(task);
            
            return (
              <Card
                key={`${order.id}-${task.id}`}
                className={`p-4 border-l-4 ${
                  hoursOverdue && hoursOverdue > 24 ? 'border-l-red-600' :
                  hoursOverdue ? 'border-l-red-400' :
                  task.isEscalated ? 'border-l-orange-500' :
                  'border-l-yellow-400'
                }`}
              >
                <div className="space-y-4">
                  {/* Task header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {hoursOverdue && hoursOverdue > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {hoursOverdue.toFixed(1)}h overdue
                          </Badge>
                        )}
                        {task.isEscalated && (
                          <Badge variant="destructive" className="text-xs">
                            🚨 Eskalowane
                          </Badge>
                        )}
                        {task.criticalForTimeline && (
                          <Badge variant="destructive" className="text-xs">
                            ⚡ Krytyczne
                          </Badge>
                        )}
                        <Badge className={`${statusInfo.bgColor} ${statusInfo.color} text-xs`}>
                          {statusInfo.label}
                        </Badge>
                      </div>
                      
                      <h3 className="text-base text-gray-900 mb-1">{task.name}</h3>
                      <p className="text-sm text-gray-600">
                        {order.packageName} - {order.clientName}
                      </p>
                      
                      {task.ownerTalentName && (
                        <p className="text-sm text-gray-600 mt-1">
                          👤 Owner: <strong>{task.ownerTalentName}</strong>
                        </p>
                      )}
                      
                      {escalationReason && (
                        <p className="text-sm text-orange-700 mt-2">
                          ⚠️ {escalationReason}
                        </p>
                      )}
                      
                      {task.blockedReason && (
                        <Alert variant="destructive" className="mt-2">
                          <AlertDescription className="text-sm">
                            <strong>Blocked:</strong> {task.blockedReason}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm text-gray-600 mb-1">Deadline</p>
                      <p className={`text-sm ${hoursOverdue ? 'text-red-700' : 'text-gray-900'}`}>
                        {deadlineText}
                      </p>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedTask(taskWithContext)}
                    >
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Przypomnienie
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onReassignTask?.(order.id, task.id)}
                    >
                      <UserX className="w-4 h-4 mr-1" />
                      Reassign
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedTask(taskWithContext)}
                    >
                      <Clock className="w-4 h-4 mr-1" />
                      Zależność od klienta
                    </Button>
                    
                    {task.isEscalated && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => setSelectedTask(taskWithContext)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Rozwiąż eskalację
                      </Button>
                    )}
                  </div>
                  
                  {/* Quick action panel */}
                  {selectedTask?.task.id === task.id && (
                    <div className="pt-4 border-t space-y-3">
                      <Tabs defaultValue="reminder">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="reminder">Przypomnienie</TabsTrigger>
                          <TabsTrigger value="client-dependent">Client-dependent</TabsTrigger>
                          {task.isEscalated && (
                            <TabsTrigger value="resolve">Rozwiąż</TabsTrigger>
                          )}
                        </TabsList>
                        
                        <TabsContent value="reminder" className="space-y-3">
                          <Textarea
                            placeholder="Wpisz wiadomość dla talenta (np. 'Proszę o pilne dokończenie zadania...')"
                            value={reminderMessage}
                            onChange={(e) => setReminderMessage(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSendReminder(taskWithContext)}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Wyślij przypomnienie
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedTask(null)}
                            >
                              Anuluj
                            </Button>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="client-dependent" className="space-y-3">
                          <Textarea
                            placeholder="Opisz, dlaczego opóźnienie jest zależne od klienta (np. 'Oczekiwanie na feedback')"
                            value={clientDependentReason}
                            onChange={(e) => setClientDependentReason(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleMarkClientDependent(taskWithContext)}
                            >
                              Oznacz jako client-dependent
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedTask(null)}
                            >
                              Anuluj
                            </Button>
                          </div>
                          <Alert>
                            <AlertDescription className="text-xs">
                              To opóźnienie nie będzie wliczane do reliability score talenta.
                            </AlertDescription>
                          </Alert>
                        </TabsContent>
                        
                        {task.isEscalated && (
                          <TabsContent value="resolve" className="space-y-3">
                            <Textarea
                              placeholder="Opisz jak rozwiązano problem (np. 'Reassigned do innego talenta', 'Problem techniczny rozwiązany')"
                              value={resolutionNotes}
                              onChange={(e) => setResolutionNotes(e.target.value)}
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleResolveEscalation(taskWithContext)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Rozwiąż eskalację
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedTask(null)}
                              >
                                Anuluj
                              </Button>
                            </div>
                          </TabsContent>
                        )}
                      </Tabs>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
