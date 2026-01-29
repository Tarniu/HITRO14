/**
 * Talent Tasks View - "Moje zadania"
 * Main task management view for talents with accountability tracking
 */

import { useState, useMemo } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  XCircle, 
  Play, 
  Pause,
  AlertCircle,
  Calendar,
  Target,
  TrendingUp,
} from 'lucide-react';
import { OrderTask, User, TalentProfile } from '../App';
import { useOrders } from '../contexts/OrderContext';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { 
  getHoursUntilDeadline, 
  getTaskUrgency, 
  formatDeadlineDisplay,
  getStatusDisplayInfo,
  isTaskOverdue,
} from '../utils/taskAccountability';

type TalentTasksViewProps = {
  user: User;
  talentProfile: TalentProfile;
  onTaskClick: (task: OrderTask, orderId: string) => void;
};

type TaskGroup = 'ready_to_start' | 'in_progress' | 'in_review' | 'needs_changes' | 'done';

export function TalentTasksView({ user, talentProfile, onTaskClick }: TalentTasksViewProps) {
  const { orders } = useOrders();
  const [selectedGroup, setSelectedGroup] = useState<TaskGroup>('in_progress');
  
  // Get all tasks assigned to this talent
  const myTasks = useMemo(() => {
    const tasks: Array<{ task: OrderTask; orderId: string; projectName: string }> = [];
    
    orders.forEach(order => {
      if (order.tasks) {
        order.tasks.forEach(task => {
          // Check if talent is assigned to this task (owner or supporting)
          const isOwner = task.ownerTalentId === talentProfile.id;
          const isSupporting = task.supportingTalentIds?.includes(talentProfile.id);
          const isAssigned = task.assignments.some(a => a.talentId === talentProfile.id);
          
          if (isOwner || isSupporting || isAssigned) {
            tasks.push({
              task,
              orderId: order.id,
              projectName: `${order.packageName} - ${order.clientName}`,
            });
          }
        });
      }
    });
    
    return tasks;
  }, [orders, talentProfile.id]);
  
  // Group tasks by status
  const groupedTasks = useMemo(() => {
    const groups: Record<TaskGroup, typeof myTasks> = {
      ready_to_start: [],
      in_progress: [],
      in_review: [],
      needs_changes: [],
      done: [],
    };
    
    myTasks.forEach(item => {
      const status = item.task.accountabilityStatus || item.task.status;
      
      if (['NOT_STARTED', 'READY_TO_START', 'PLANNED'].includes(status)) {
        groups.ready_to_start.push(item);
      } else if (status === 'IN_PROGRESS') {
        groups.in_progress.push(item);
      } else if (status === 'READY_FOR_REVIEW') {
        groups.in_review.push(item);
      } else if (status === 'NEEDS_CHANGES') {
        groups.needs_changes.push(item);
      } else if (['DONE_ON_TIME', 'DONE_LATE', 'DONE'].includes(status)) {
        groups.done.push(item);
      }
    });
    
    // Sort by urgency (most urgent first)
    Object.keys(groups).forEach(key => {
      const groupKey = key as TaskGroup;
      if (groupKey !== 'done') {
        groups[groupKey].sort((a, b) => {
          const urgencyA = getTaskUrgency(a.task);
          const urgencyB = getTaskUrgency(b.task);
          const urgencyOrder = { critical: 0, urgent: 1, warning: 2, normal: 3, null: 4 };
          return (urgencyOrder[urgencyA || 'null'] || 4) - (urgencyOrder[urgencyB || 'null'] || 4);
        });
      }
    });
    
    return groups;
  }, [myTasks]);
  
  const currentTasks = groupedTasks[selectedGroup];
  
  // Stats summary
  const stats = {
    readyToStart: groupedTasks.ready_to_start.length,
    inProgress: groupedTasks.in_progress.length,
    inReview: groupedTasks.in_review.length,
    needsChanges: groupedTasks.needs_changes.length,
    overdue: myTasks.filter(item => isTaskOverdue(item.task)).length,
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl text-gray-900 mb-2">Moje zadania</h1>
        <p className="text-gray-600">Zarządzaj swoimi zadaniami i śledź terminy</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Do startu</p>
              <p className="text-2xl text-gray-900 mt-1">{stats.readyToStart}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">W trakcie</p>
              <p className="text-2xl text-gray-900 mt-1">{stats.inProgress}</p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Play className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">W review</p>
              <p className="text-2xl text-gray-900 mt-1">{stats.inReview}</p>
            </div>
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Do poprawy</p>
              <p className="text-2xl text-gray-900 mt-1">{stats.needsChanges}</p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
          </div>
        </Card>
        
        <Card className={`p-4 ${stats.overdue > 0 ? 'border-red-300 bg-red-50' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Przekroczone</p>
              <p className={`text-2xl mt-1 ${stats.overdue > 0 ? 'text-red-700' : 'text-gray-900'}`}>
                {stats.overdue}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              stats.overdue > 0 ? 'bg-red-200' : 'bg-gray-100'
            }`}>
              <AlertTriangle className={`w-5 h-5 ${stats.overdue > 0 ? 'text-red-700' : 'text-gray-600'}`} />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Focus Mode Banner */}
      {stats.overdue > 0 && (
        <Card className="p-6 bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Target className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg text-gray-900 mb-1">⚠️ Uwaga: Zadania przekroczone</h3>
              <p className="text-gray-700 mb-3">
                Masz {stats.overdue} {stats.overdue === 1 ? 'zadanie' : 'zadań'} po terminie. 
                Skup się na nich najpierw, aby utrzymać wysoki reliability score.
              </p>
              <Button 
                size="sm" 
                variant="destructive"
                onClick={() => setSelectedGroup('in_progress')}
              >
                Zobacz zadania do realizacji
              </Button>
            </div>
          </div>
        </Card>
      )}
      
      {/* Tasks Tabs */}
      <Tabs value={selectedGroup} onValueChange={(v) => setSelectedGroup(v as TaskGroup)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="ready_to_start" className="relative">
            Do startu
            {stats.readyToStart > 0 && (
              <Badge className="ml-2 bg-blue-100 text-blue-700">{stats.readyToStart}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="in_progress" className="relative">
            W trakcie
            {stats.inProgress > 0 && (
              <Badge className="ml-2 bg-purple-100 text-purple-700">{stats.inProgress}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="in_review" className="relative">
            W review
            {stats.inReview > 0 && (
              <Badge className="ml-2 bg-indigo-100 text-indigo-700">{stats.inReview}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="needs_changes" className="relative">
            Do poprawy
            {stats.needsChanges > 0 && (
              <Badge className="ml-2 bg-orange-100 text-orange-700">{stats.needsChanges}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="done">
            Zrobione
          </TabsTrigger>
        </TabsList>
        
        {/* Task Lists */}
        {(['ready_to_start', 'in_progress', 'in_review', 'needs_changes', 'done'] as TaskGroup[]).map(group => (
          <TabsContent key={group} value={group} className="mt-6">
            {currentTasks.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <CheckCircle className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600">Brak zadań w tej kategorii</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {currentTasks.map(({ task, orderId, projectName }) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    orderId={orderId}
                    projectName={projectName}
                    onTaskClick={onTaskClick}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// Task Card Component
function TaskCard({ 
  task, 
  orderId, 
  projectName, 
  onTaskClick 
}: { 
  task: OrderTask; 
  orderId: string; 
  projectName: string;
  onTaskClick: (task: OrderTask, orderId: string) => void;
}) {
  const urgency = getTaskUrgency(task);
  const isOverdue = isTaskOverdue(task);
  const hoursUntil = getHoursUntilDeadline(task);
  const deadlineText = formatDeadlineDisplay(task);
  const statusInfo = getStatusDisplayInfo(task.accountabilityStatus || task.status);
  
  // Urgency border color
  const borderColor = 
    isOverdue ? 'border-l-red-500' :
    urgency === 'critical' ? 'border-l-red-400' :
    urgency === 'urgent' ? 'border-l-orange-400' :
    urgency === 'warning' ? 'border-l-yellow-400' :
    'border-l-gray-200';
  
  return (
    <Card 
      className={`p-4 border-l-4 ${borderColor} hover:shadow-md transition-shadow cursor-pointer`}
      onClick={() => onTaskClick(task, orderId)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Task name and project */}
          <div className="flex items-start gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-base text-gray-900 mb-1">{task.name}</h3>
              <p className="text-sm text-gray-600">{projectName}</p>
            </div>
          </div>
          
          {/* Status and deadline */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge className={`${statusInfo.bgColor} ${statusInfo.color}`}>
              {statusInfo.label}
            </Badge>
            
            {task.priority && (
              <Badge variant="outline" className="text-xs">
                {task.priority === 'critical' && '🔴'}
                {task.priority === 'high' && '🟠'}
                {task.priority === 'medium' && '🟡'}
                Priority: {task.priority}
              </Badge>
            )}
            
            {hoursUntil !== null && (
              <div className={`flex items-center gap-1 text-sm ${
                isOverdue ? 'text-red-700' :
                urgency === 'critical' ? 'text-red-600' :
                urgency === 'urgent' ? 'text-orange-600' :
                urgency === 'warning' ? 'text-yellow-700' :
                'text-gray-600'
              }`}>
                <Clock className="w-4 h-4" />
                <span>{deadlineText}</span>
              </div>
            )}
            
            {task.criticalForTimeline && (
              <Badge variant="destructive" className="text-xs">
                ⚡ Krytyczne dla harmonogramu
              </Badge>
            )}
            
            {task.isEscalated && (
              <Badge variant="destructive" className="text-xs">
                🚨 Eskalowane
              </Badge>
            )}
          </div>
          
          {/* Definition of Done preview */}
          {task.definitionOfDone && (
            <div className="mt-3 text-sm text-gray-600 bg-gray-50 rounded p-2">
              <span className="font-medium">DoD:</span> {task.definitionOfDone.title}
            </div>
          )}
          
          {/* Blocked reason */}
          {task.accountabilityStatus === 'BLOCKED' && task.blockedReason && (
            <div className="mt-3 flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded p-2">
              <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span><strong>Blocked:</strong> {task.blockedReason}</span>
            </div>
          )}
        </div>
        
        {/* Quick actions icon */}
        <div className="flex-shrink-0">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            isOverdue ? 'bg-red-100' :
            urgency === 'critical' ? 'bg-red-50' :
            urgency === 'urgent' ? 'bg-orange-50' :
            'bg-gray-100'
          }`}>
            {isOverdue ? (
              <AlertTriangle className="w-5 h-5 text-red-600" />
            ) : task.accountabilityStatus === 'READY_FOR_REVIEW' ? (
              <Clock className="w-5 h-5 text-indigo-600" />
            ) : task.accountabilityStatus === 'NEEDS_CHANGES' ? (
              <AlertCircle className="w-5 h-5 text-orange-600" />
            ) : task.accountabilityStatus === 'IN_PROGRESS' ? (
              <Play className="w-5 h-5 text-purple-600" />
            ) : (
              <Target className="w-5 h-5 text-gray-600" />
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
