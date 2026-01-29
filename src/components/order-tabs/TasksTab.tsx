import { useState } from 'react';
import { 
  Circle, PlayCircle, CheckCircle, AlertTriangle, Lock, 
  Clock, Calendar, MapPin, Users, ExternalLink, ListChecks,
  DollarSign, TrendingUp, TrendingDown, Save, X, Edit2, Plus
} from 'lucide-react';
import { Order, OrderTask } from '../../App';
import { useOrders } from '../../contexts/OrderContext';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { toast } from 'sonner';
import { EditTaskModal } from '../modals/EditTaskModal';
import { ReassignTalentModal } from '../modals/ReassignTalentModal';
import { TaskExecutionModule } from '../task-modules/TaskExecutionModule';
import { getExecutionModuleIcon } from '../../utils/taskExecutionModules';
import { computeOrderFinancials, getMarginHealth } from '../../utils/orderFinancials';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { AddTaskModal } from '../AddTaskModal'; // 🎯 NEW: Add task modal
import { OrderTaskExtended, TabType } from '../../types/taskLibrary'; // 🎯 NEW: Extended task type

type TasksTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  onUpdate?: (updatedOrder: Order) => void;
};

export function TasksTab({ order, viewMode, onUpdate }: TasksTabProps) {
  const { updateOrder, orders } = useOrders();
  const { addActivity, addMessage } = useOrderCommunication();
  const { formatCurrency } = useCurrency();
  const { t } = useI18n();
  
  // Get the live order from context instead of using stale prop
  const liveOrder = orders.find(o => o.id === order.id) || order;
  const tasks = liveOrder.tasks || [];
  
  const [editingCost, setEditingCost] = useState<string | null>(null);
  const [costValue, setCostValue] = useState<number>(0);
  const [taskToEdit, setTaskToEdit] = useState<OrderTask | null>(null);
  const [taskToReassign, setTaskToReassign] = useState<OrderTask | null>(null);
  const [openTaskModule, setOpenTaskModule] = useState<OrderTask | null>(null);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false); // 🎯 NEW: Add task modal state

  // Prepare available talents from order
  const availableTalents = liveOrder.talents?.map(t => ({
    id: t.id,
    name: t.name,
    role: t.role,
    rate: t.rate
  })) || [];

  // USE SINGLE SOURCE OF TRUTH - Same calculation as Financials tab
  const financials = computeOrderFinancials(liveOrder);
  const marginHealth = getMarginHealth(financials.grossMarginPercent);

  const handleUpdateTaskCost = (taskId: string, newCost: number) => {
    if (!onUpdate) return;

    const updatedTasks = tasks.map(task => 
      task.id === taskId ? { ...task, internalCost: newCost } : task
    );

    const totalInternalCost = updatedTasks.reduce((sum, task) => sum + (task.internalCost || 0), 0);
    const clientPrice = order.totalPrice || order.totalBudget || 0;
    const marginAmount = clientPrice - totalInternalCost;
    const marginPercent = clientPrice > 0 ? (marginAmount / clientPrice) * 100 : 0;

    onUpdate({
      ...order,
      tasks: updatedTasks,
      currentCost: totalInternalCost,
      marginPercent: marginPercent
    });

    setEditingCost(null);
  };

  const handleStartTask = (taskId: string) => {
    console.log('🚀 handleStartTask called with taskId:', taskId);
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      console.error('❌ Task not found:', taskId);
      return;
    }

    console.log('📋 Task found:', task);

    // Check if dependencies are met
    if (task.dependencies.length > 0) {
      const allDependenciesMet = task.dependencies.every(depId => {
        const depTask = tasks.find(t => t.id === depId);
        return depTask?.status === 'completed';
      });

      if (!allDependenciesMet) {
        console.warn('⚠️ Dependencies not met for task:', taskId);
        toast.error('Cannot start task', {
          description: 'All dependency tasks must be completed first.'
        });
        return;
      }
    }

    console.log('✅ All dependencies met, updating task status...');

    // Update task status
    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { 
            ...t, 
            status: 'in_progress' as const,
            startedAt: new Date().toISOString(),
            // Update assignments status
            assignments: t.assignments.map(a => ({ ...a, status: 'IN_PROGRESS' as const }))
          } 
        : t
    );

    console.log('📝 Updated tasks:', updatedTasks);

    // Update order
    try {
      updateOrder(order.id, {
        tasks: updatedTasks,
        status: 'in-progress'
      });
      console.log('✅ Order updated in context');
    } catch (error) {
      console.error('❌ Error updating order:', error);
    }

    // Add activity
    addActivity(
      order.id,
      'TASK_STARTED',
      { 
        taskId,
        taskName: task.name,
        assignedTalents: task.assignments.map(a => a.talentName)
      },
      { userName: 'Admin', userType: 'ADMIN' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add chat message
    addMessage(
      order.id,
      `Task "${task.name}" has been started. ${task.assignments.length} team member${task.assignments.length !== 1 ? 's' : ''} are now working on this.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Task started!', {
      description: `"${task.name}" is now in progress.`
    });
    
    console.log('🎉 Task started successfully!');
  };

  const handleCompleteTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Update task status
    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { 
            ...t, 
            status: 'completed' as const,
            completedAt: new Date().toISOString(),
            // Update assignments status
            assignments: t.assignments.map(a => ({ ...a, status: 'COMPLETED' as const }))
          } 
        : t
    );

    // Check if all tasks are done
    const allTasksDone = updatedTasks.every(t => t.status === 'completed');

    // Update order
    updateOrder(order.id, {
      tasks: updatedTasks,
      status: allTasksDone ? 'completed' : order.status
    });

    // Add activity
    addActivity(
      order.id,
      'TASK_COMPLETED',
      { 
        taskId,
        taskName: task.name,
        allTasksCompleted: allTasksDone
      },
      { userName: 'Admin', userType: 'ADMIN' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add chat message
    addMessage(
      order.id,
      `Task \"${task.name}\" has been marked as complete!${allTasksDone ? ' 🎉 All tasks in this production are now complete!' : ''}`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Task completed!', {
      description: allTasksDone 
        ? '🎉 All production tasks are complete!' 
        : `\"${task.name}\" is now done.`
    });
  };

  const handleEditTaskSave = (updatedTask: OrderTask) => {
    const updatedTasks = tasks.map(t => 
      t.id === updatedTask.id ? updatedTask : t
    );

    updateOrder(order.id, {
      tasks: updatedTasks
    });

    // Add activity
    addActivity(
      order.id,
      'TASK_EDITED',
      { 
        taskId: updatedTask.id,
        taskName: updatedTask.name
      },
      { userName: 'Admin', userType: 'ADMIN' },
      ['ADMIN']
    );

    // Add chat message
    addMessage(
      order.id,
      `Task \"${updatedTask.name}\" has been updated by Admin.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Task updated!', {
      description: `\"${updatedTask.name}\" has been saved.`
    });

    setTaskToEdit(null);
  };

  const handleReassignTalentSave = (updatedTask: OrderTask) => {
    const updatedTasks = tasks.map(t => 
      t.id === updatedTask.id ? updatedTask : t
    );

    updateOrder(order.id, {
      tasks: updatedTasks
    });

    // Add activity
    addActivity(
      order.id,
      'TALENT_REASSIGNED',
      { 
        taskId: updatedTask.id,
        taskName: updatedTask.name,
        newAssignments: updatedTask.assignments.map(a => a.talentName)
      },
      { userName: 'Admin', userType: 'ADMIN' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add chat message
    addMessage(
      order.id,
      `Team assignments for \"${updatedTask.name}\" have been updated. New team: ${updatedTask.assignments.map(a => a.talentName).join(', ')}.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Team reassigned!', {
      description: `\"${updatedTask.name}\" team has been updated.`
    });

    setTaskToReassign(null);
  };

  const taskTypeLabels: Record<string, string> = {
    preproduction: 'Pre-Production',
    shoot: 'Shooting',
    photo: 'Photography',
    edit: 'Editing',
    color: 'Color Grading',
    export: 'Export & Delivery',
    motion: 'Motion Graphics',
    sound: 'Sound Design',
    review: 'Review'
  };

  const taskTypeColors: Record<string, string> = {
    preproduction: 'bg-purple-100 text-purple-800',
    shoot: 'bg-red-100 text-red-800',
    photo: 'bg-pink-100 text-pink-800',
    edit: 'bg-blue-100 text-blue-800',
    color: 'bg-indigo-100 text-indigo-800',
    export: 'bg-green-100 text-green-800',
    motion: 'bg-orange-100 text-orange-800',
    sound: 'bg-yellow-100 text-yellow-800',
    review: 'bg-gray-100 text-gray-800'
  };

  const statusIcons = {
    not_started: Circle,
    in_progress: PlayCircle,
    completed: CheckCircle,
    waiting_for_client: AlertTriangle,
    waiting_for_talent: AlertTriangle,
    blocked: Lock,
    delayed: AlertTriangle,
    cancelled: Lock
  };

  const statusColors: Record<string, string> = {
    not_started: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    waiting_for_client: 'bg-orange-100 text-orange-800',
    waiting_for_talent: 'bg-orange-100 text-orange-800',
    blocked: 'bg-yellow-100 text-yellow-800',
    delayed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  };

  const priorityColors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-800'
  };

  // Group tasks by type
  const tasksByType = tasks.reduce((acc, task) => {
    if (!acc[task.type]) {
      acc[task.type] = [];
    }
    acc[task.type].push(task);
    return acc;
  }, {} as Record<string, OrderTask[]>);

  // Stats
  const stats = {
    total: tasks.length,
    planned: tasks.filter(t => t.status === 'not_started').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'completed').length,
    delayed: tasks.filter(t => t.status === 'delayed').length,
    blocked: tasks.filter(t => t.status === 'blocked').length,
    totalDuration: Number(tasks.reduce((sum, t) => sum + t.durationEstimate + t.buffer, 0).toFixed(2)),
    onSite: tasks.filter(t => t.taskType === 'ON_SITE').length,
    remote: tasks.filter(t => t.taskType === 'REMOTE').length
  };

  // Generate default task breakdown for legacy orders
  const handleGenerateTaskBreakdown = () => {
    const timestamp = Date.now();
    const defaultTasks: OrderTask[] = [
      {
        id: `task-${timestamp}-1`,
        orderId: liveOrder.id,
        name: 'Pre-production Planning',
        type: 'preproduction',
        durationEstimate: 8,
        buffer: 2,
        scheduledStart: new Date().toISOString(),
        scheduledEnd: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        taskType: 'REMOTE',
        dependencies: [],
        status: 'not_started',
        priority: 'high',
        requiredRoles: ['PRODUCER'],
        assignments: [],
        internalCost: 0,
        notes: 'Initial planning and preparation',
        executionModuleType: 'GENERIC'
      },
      {
        id: `task-${timestamp}-2`,
        orderId: liveOrder.id,
        name: 'Shooting Day',
        type: 'shoot',
        durationEstimate: 12,
        buffer: 4,
        scheduledStart: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledEnd: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        taskType: 'ON_SITE',
        dependencies: [`task-${timestamp}-1`],
        status: 'not_started',
        priority: 'critical',
        requiredRoles: ['CINEMATOGRAPHER', 'DIRECTOR'],
        assignments: [],
        internalCost: 0,
        notes: 'Main production shoot',
        executionModuleType: 'SHOOT_MODULE'
      },
      {
        id: `task-${timestamp}-3`,
        orderId: liveOrder.id,
        name: 'Video Editing',
        type: 'edit',
        durationEstimate: 16,
        buffer: 4,
        scheduledStart: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledEnd: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
        taskType: 'REMOTE',
        dependencies: [`task-${timestamp}-2`],
        status: 'not_started',
        priority: 'high',
        requiredRoles: ['EDITOR'],
        assignments: [],
        internalCost: 0,
        notes: 'Edit and assemble footage',
        executionModuleType: 'EDIT_MODULE'
      },
      {
        id: `task-${timestamp}-4`,
        orderId: liveOrder.id,
        name: 'Color Grading',
        type: 'color',
        durationEstimate: 8,
        buffer: 2,
        scheduledStart: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledEnd: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        taskType: 'REMOTE',
        dependencies: [`task-${timestamp}-3`],
        status: 'not_started',
        priority: 'medium',
        requiredRoles: ['COLORIST'],
        assignments: [],
        internalCost: 0,
        notes: 'Color correction and grading',
        executionModuleType: 'GENERIC'
      },
      {
        id: `task-${timestamp}-5`,
        orderId: liveOrder.id,
        name: 'Final Review & Delivery',
        type: 'export',
        durationEstimate: 4,
        buffer: 1,
        scheduledStart: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledEnd: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        taskType: 'REMOTE',
        dependencies: [`task-${timestamp}-4`],
        status: 'not_started',
        priority: 'high',
        requiredRoles: ['PRODUCER'],
        assignments: [],
        internalCost: 0,
        notes: 'Client review and final delivery',
        executionModuleType: 'DELIVERY_MODULE'
      }
    ];

    console.log('🚀 Generating tasks for order:', liveOrder.id);
    console.log('📋 Generated tasks:', defaultTasks);

    // Update order with generated tasks
    updateOrder(liveOrder.id, {
      tasks: defaultTasks
    });

    console.log('✅ Order updated with tasks');

    // Add activity
    addActivity(
      liveOrder.id,
      'TASKS_GENERATED',
      {
        taskCount: defaultTasks.length,
        generatedBy: 'Admin'
      },
      { userName: 'Admin', userType: 'ADMIN' },
      ['ADMIN']
    );

    // Add chat message
    addMessage(
      liveOrder.id,
      `✅ Task breakdown generated: ${defaultTasks.length} production tasks created automatically.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Task breakdown generated!', {
      description: `Created ${defaultTasks.length} production tasks for this order.`
    });
  };

  if (tasks.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-2xl font-bold mb-2">Tasks</h3>
          <p className="text-gray-600">Complete breakdown of all production tasks</p>
        </div>

        <Card className="p-12 text-center">
          <ListChecks className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h4 className="text-xl font-bold text-gray-600 mb-2">No tasks defined</h4>
          <p className="text-gray-500 mb-4">
            This order uses the legacy model. Tasks are not broken down individually.
          </p>
          {(viewMode === 'admin' || viewMode === 'client') && (
            <Button className="bg-red-600 hover:bg-red-700" onClick={handleGenerateTaskBreakdown}>
              Generate Task Breakdown
            </Button>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold mb-2">Production Tasks</h3>
        <p className="text-gray-600">
          {viewMode === 'admin' 
            ? 'Complete breakdown of all tasks with assignments and dependencies' 
            : 'Overview of production tasks and schedule'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">Total Tasks</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">Planned</p>
          <p className="text-2xl font-bold text-gray-700">{stats.planned}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-700">{stats.inProgress}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">Done</p>
          <p className="text-2xl font-bold text-green-700">{stats.done}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">Delayed</p>
          <p className="text-2xl font-bold text-red-700">{stats.delayed}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-600 mb-1">Total Hours</p>
          <p className="text-2xl font-bold text-purple-700">{stats.totalDuration}h</p>
        </Card>
      </div>

      {/* Tasks by Type */}
      <div className="space-y-6">
        {Object.entries(tasksByType).map(([type, typeTasks]) => (
          <div key={type}>
            <div className="flex items-center gap-3 mb-4">
              <h4 className="text-lg font-bold">{taskTypeLabels[type] || type}</h4>
              <Badge className={taskTypeColors[type] || 'bg-gray-100 text-gray-800'}>
                {typeTasks.length} {typeTasks.length === 1 ? 'task' : 'tasks'}
              </Badge>
            </div>

            <div className="space-y-3">
              {typeTasks.map((task) => {
                const StatusIcon = statusIcons[task.status] || Circle; // Fallback to Circle if status not found
                
                return (
                  <Card key={task.id} className="p-5">
                    <div className="space-y-4">
                      {/* Task Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xl">{getExecutionModuleIcon(task.executionModuleType)}</span>
                            <h5 className="font-bold text-lg">{task.name}</h5>
                            {/* Admins/PMs see template origin for audit */}
                            {viewMode !== 'client' && (task as any).packageTaskId && (
                              <Badge className="bg-gray-100 text-gray-700 ml-3 text-xs">Template: {(task as any).packageTaskId}</Badge>
                            )}
                            <Badge className={statusColors[task.status]}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {task.status}
                            </Badge>
                            <Badge className={priorityColors[task.priority]}>
                              {task.priority.toUpperCase()}
                            </Badge>
                          </div>

                          {/* Task metadata */}
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>
                                {task.durationEstimate}h
                                {task.buffer > 0 && ` (+${task.buffer}h buffer)`}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {new Date(task.scheduledStart).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {task.taskType === 'ON_SITE' ? (
                                <>
                                  <MapPin className="w-3 h-3 mr-1" />
                                  On-Site
                                </>
                              ) : (
                                'Remote'
                              )}
                            </Badge>
                          </div>
                        </div>

                        {/* Open Task Button */}
                        <Button
                          size="sm"
                          onClick={() => setOpenTaskModule(task)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Open Task
                        </Button>
                      </div>

                      {/* Assignments */}
                      {task.assignments.length > 0 && (
                        <div className="border-t pt-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-semibold text-gray-700">
                              Assigned Team ({task.assignments.length})
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {task.assignments.map((assignment) => (
                              <div 
                                key={assignment.id}
                                className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200"
                              >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                                  {assignment.talentName.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold">{assignment.talentName}</p>
                                  <p className="text-xs text-gray-500 capitalize">
                                    {assignment.role.replace(/_/g, ' ')}
                                    {assignment.isOwnerRole && ' (Lead)'}
                                  </p>
                                </div>
                                {viewMode === 'admin' && (
                                  <span className="text-xs text-green-700 font-semibold ml-2">
                                    ${assignment.talentRate}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Dependencies */}
                      {task.dependencies.length > 0 && viewMode === 'admin' && (
                        <div className="border-t pt-3">
                          <div className="flex items-start gap-2 text-sm text-gray-600">
                            <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5" />
                            <div>
                              <span className="font-semibold">Depends on:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {task.dependencies.map(depId => {
                                  const depTask = tasks.find(t => t.id === depId);
                                  return (
                                    <Badge 
                                      key={depId} 
                                      variant="outline" 
                                      className={
                                        depTask?.status === 'completed' 
                                          ? 'bg-green-50 text-green-700 border-green-300'
                                          : 'bg-orange-50 text-orange-700 border-orange-300'
                                      }
                                    >
                                      {depTask?.name || 'Unknown Task'}
                                      {depTask?.status === 'completed' ? ' ✓' : ''}
                                    </Badge>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Required Roles */}
                      {task.requiredRoles.length > 0 && task.assignments.length === 0 && (
                        <div className="border-t pt-3">
                          <div className="flex items-center gap-2 text-sm text-orange-600">
                            <AlertTriangle className="w-4 h-4" />
                            <span className="font-semibold">Requires:</span>
                            <span className="capitalize">
                              {task.requiredRoles.map(r => r.replace(/_/g, ' ')).join(', ')}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {task.notes && viewMode === 'admin' && (
                        <div className="border-t pt-3">
                          <p className="text-sm text-gray-600 italic">{task.notes}</p>
                        </div>
                      )}

                      {/* Admin Actions */}
                      {viewMode === 'admin' && (
                        <div className="border-t pt-3 flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setTaskToEdit(task)}
                          >
                            Edit Task
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setTaskToReassign(task)}
                          >
                            Reassign Talent
                          </Button>
                          {task.status === 'not_started' && (
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleStartTask(task.id)}>
                              Start Task
                            </Button>
                          )}
                          {task.status === 'in_progress' && (
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleCompleteTask(task.id)}>
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Summary Info for Admin */}
      {viewMode === 'admin' && (
        <div className="space-y-4">
          <Card className="p-4 bg-blue-50 border-2 border-blue-200">
            <div className="flex items-start gap-3">
              <ListChecks className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-blue-900 mb-1">Task Management</p>
                <p className="text-sm text-blue-700">
                  Total {stats.total} tasks across {Object.keys(tasksByType).length} production phases. 
                  {stats.onSite > 0 && ` ${stats.onSite} on-site tasks require physical presence.`}
                  {stats.blocked > 0 && ` ${stats.blocked} tasks are currently blocked by dependencies.`}
                </p>
              </div>
              <Button
                onClick={() => setIsAddTaskModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Financial Overview - Admin Only */}
      {viewMode === 'admin' && (
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <DollarSign className="w-6 h-6 text-purple-600" />
              <div>
                <h4 className="text-xl font-bold text-purple-900">Financial Overview</h4>
                <p className="text-xs text-purple-700 mt-1">
                  🔗 These numbers match the Financials tab - same calculation source
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Client Price</p>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(financials.clientPrice)}
              </p>
              <p className="text-xs text-gray-500 mt-1">Revenue from client</p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Internal Cost</p>
              <p className="text-3xl font-bold text-orange-600">
                {formatCurrency(financials.totalInternalCost)}
              </p>
              <p className="text-xs text-gray-500 mt-1">Talent + Gear + Locations + Other</p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm text-gray-600">Gross Margin</p>
                {financials.grossMarginAmount >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
              </div>
              <p className={`text-3xl font-bold ${
                financials.grossMarginAmount >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(financials.grossMarginAmount)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {financials.grossMarginPercent.toFixed(1)}% margin
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white rounded-lg border border-purple-200">
            <h5 className="font-semibold text-gray-900 mb-3">Cost Breakdown by Task</h5>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{task.name}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      {task.type.replace(/_/g, ' ')} • {task.durationEstimate}h
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingCost === task.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={costValue}
                          onChange={(e) => setCostValue(parseInt(e.target.value))}
                          className="w-24 h-8 text-sm"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          onClick={() => handleUpdateTaskCost(task.id, costValue)}
                          className="h-8 px-2"
                        >
                          <Save className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingCost(null)}
                          className="h-8 px-2"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm font-bold text-gray-900 min-w-[60px] text-right">
                          ${task.internalCost || 0}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingCost(task.id);
                            setCostValue(task.internalCost || 0);
                          }}
                          className="h-8 px-2"
                        >
                          <Edit2 className="w-3 h-3" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Edit Task Modal */}
      <EditTaskModal
        isOpen={taskToEdit !== null}
        task={taskToEdit}
        onClose={() => setTaskToEdit(null)}
        onUpdate={handleEditTaskSave}
      />

      {/* Reassign Talent Modal */}
      <ReassignTalentModal
        isOpen={taskToReassign !== null}
        task={taskToReassign}
        availableTalents={availableTalents}
        onClose={() => setTaskToReassign(null)}
        onUpdate={handleReassignTalentSave}
      />

      {/* Task Execution Module */}
      {openTaskModule && (
        <TaskExecutionModule
          task={openTaskModule}
          order={liveOrder}
          viewMode={viewMode}
          onClose={() => setOpenTaskModule(null)}
        />
      )}

      {/* Add Task Modal */}
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        orderId={liveOrder.id}
        userId={liveOrder.clientId}
        onAddTask={(newTask) => {
          // Convert OrderTaskExtended to OrderTask (compatibility layer)
          const legacyTask: OrderTask = {
            id: newTask.id,
            orderId: newTask.orderId,
            name: newTask.name,
            type: newTask.category as any, // Map category to type
            durationEstimate: newTask.durationEstimate * 8, // days to hours
            buffer: 0,
            scheduledStart: newTask.scheduledStart || new Date().toISOString(),
            scheduledEnd: newTask.scheduledEnd || new Date().toISOString(),
            taskType: 'REMOTE',
            dependencies: newTask.dependsOn || [],
            status: 'not_started',
            priority: newTask.priority,
            requiredRoles: newTask.assigneeRole ? [newTask.assigneeRole] : [],
            assignments: [],
            internalCost: 0,
            notes: newTask.notesInternal,
            executionModuleType: 'GENERIC'
          };

          // Add to order
          const updatedTasks = [...tasks, legacyTask];
          updateOrder(order.id, { tasks: updatedTasks });

          // Add activity
          addActivity(
            order.id,
            'TASK_ADDED',
            {
              taskId: newTask.id,
              taskName: newTask.name,
              source: newTask.source
            },
            { userName: 'Admin', userType: 'ADMIN' },
            ['ADMIN']
          );

          toast.success('Task added!', {
            description: `"${newTask.name}" has been added to this order.`
          });

          setIsAddTaskModalOpen(false);
        }}
        availableTabs={[
          { type: 'overview', name: 'Overview' },
          { type: 'screenplay', name: 'Screenplay' },
          { type: 'shotlist', name: 'Shot List' },
          { type: 'actors', name: 'Actors' },
          { type: 'editing', name: 'Editing' },
          { type: 'sound', name: 'Sound' },
          { type: 'delivery', name: 'Delivery' },
        ]}
      />
    </div>
  );
}