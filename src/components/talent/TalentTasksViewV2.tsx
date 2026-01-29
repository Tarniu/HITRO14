/**
 * Talent Tasks View V2 - "Moje zadania"
 * 
 * IMPROVED version with clear status hierarchy and blockage explanations
 * - Section 1: Ready to start NOW (READY_TO_START)
 * - Section 2: Scheduled / Blocked (SCHEDULED, all BLOCKED_* states)
 * - Section 3: In Progress (IN_PROGRESS)
 * - Section 4: In Review / Needs Changes (READY_FOR_REVIEW, NEEDS_CHANGES)
 * - Section 5: Done (DONE)
 */

import { useState, useMemo } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  XCircle, 
  Play, 
  AlertCircle,
  Calendar,
  Target,
  Lock,
  CreditCard,
  UserCheck,
  GitBranch,
  CalendarClock,
  Eye,
  Edit,
  Briefcase,
} from 'lucide-react';
import { OrderTask, User, TalentProfile } from '../../App';
import { useOrders } from '../../contexts/OrderContext';
import { useUser } from '../../contexts/UserContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  getTalentTaskStatus,
  getBlockageReason,
  TalentTaskStatus,
} from '../../utils/projectStatusHelpers';

type TalentTasksViewV2Props = {
  user: User;
  talentProfile: TalentProfile;
  onTaskClick: (task: OrderTask, orderId: string) => void;
  selectedOrderId?: string; // Optional: filter to specific order
  language?: 'pl' | 'en';
};

type TaskGroup = 'ready' | 'scheduled_blocked' | 'in_progress' | 'review' | 'done';

type TaskWithContext = {
  task: OrderTask;
  orderId: string;
  projectName: string;
  talentStatus: TalentTaskStatus;
  blockageReason: string | null;
};

export function TalentTasksViewV2({ 
  user, 
  talentProfile, 
  onTaskClick,
  selectedOrderId,
  language = 'pl',
}: TalentTasksViewV2Props) {
  const { orders } = useOrders();
  const { currentUser } = useUser();
  const [selectedGroup, setSelectedGroup] = useState<TaskGroup>('scheduled_blocked'); // START with Scheduled
  
  // Get talent availability
  const talentAvailability = currentUser?.availability;
  
  // Get all tasks assigned to this talent
  const myTasks: TaskWithContext[] = useMemo(() => {
    const tasks: TaskWithContext[] = [];
    
    const ordersToProcess = selectedOrderId 
      ? orders.filter(o => o.id === selectedOrderId)
      : orders;
    
    ordersToProcess.forEach(order => {
      if (order.tasks) {
        order.tasks.forEach(task => {
          // Check if talent is assigned to this task
          const isOwner = task.ownerTalentId === talentProfile.id;
          const isSupporting = task.supportingTalentIds?.includes(talentProfile.id);
          const isAssigned = task.assignments?.some(a => a.talentId === talentProfile.id);
          
          if (isOwner || isSupporting || isAssigned) {
            const talentStatus = getTalentTaskStatus(task, order, talentProfile.id, talentAvailability);
            const blockageReason = getBlockageReason(task, order, talentStatus, language);
            
            tasks.push({
              task,
              orderId: order.id,
              projectName: `${order.packageName} - ${order.clientName}`,
              talentStatus,
              blockageReason,
            });
          }
        });
      }
    });
    
    return tasks;
  }, [orders, talentProfile.id, talentAvailability, selectedOrderId, language]);
  
  // Group tasks by category
  const groupedTasks = useMemo(() => {
    const groups: Record<TaskGroup, TaskWithContext[]> = {
      ready: [],
      scheduled_blocked: [],
      in_progress: [],
      review: [],
      done: [],
    };
    
    myTasks.forEach(item => {
      const status = item.talentStatus;
      
      if (status === 'READY_TO_START') {
        groups.ready.push(item);
      } else if (status === 'IN_PROGRESS') {
        groups.in_progress.push(item);
      } else if (status === 'READY_FOR_REVIEW' || status === 'NEEDS_CHANGES') {
        groups.review.push(item);
      } else if (status === 'DONE') {
        groups.done.push(item);
      } else {
        // All BLOCKED_* and SCHEDULED states
        groups.scheduled_blocked.push(item);
      }
    });
    
    // Sort by urgency within each group
    Object.keys(groups).forEach(key => {
      const groupKey = key as TaskGroup;
      if (groupKey !== 'done') {
        groups[groupKey].sort((a, b) => {
          // Sort by scheduled start date
          if (a.task.scheduledStart && b.task.scheduledStart) {
            return new Date(a.task.scheduledStart).getTime() - new Date(b.task.scheduledStart).getTime();
          }
          return 0;
        });
      }
    });
    
    return groups;
  }, [myTasks]);
  
  const currentTasks = groupedTasks[selectedGroup];
  
  // Stats summary
  const stats = {
    ready: groupedTasks.ready.length,
    scheduledBlocked: groupedTasks.scheduled_blocked.length,
    inProgress: groupedTasks.in_progress.length,
    review: groupedTasks.review.length,
    done: groupedTasks.done.length,
  };
  
  // Empty state - no tasks at all
  if (myTasks.length === 0) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl text-gray-900 mb-2">
            {language === 'pl' ? 'Moje zadania' : 'My Tasks'}
          </h1>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Zarządzaj swoimi zadaniami i śledź postęp'
              : 'Manage your tasks and track progress'}
          </p>
        </div>
        
        {/* Empty State Card */}
        <Card className="p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full mb-6">
              <Target className="w-10 h-10 text-purple-600" />
            </div>
            <h2 className="text-2xl text-gray-900 mb-3">
              {language === 'pl' ? 'Brak aktywnych zadań' : 'No Active Tasks'}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {language === 'pl' 
                ? 'Aktualnie nie masz przypisanych żadnych zadań. Gdy projekty zostaną uruchomione i zadania przypisane do Ciebie, zobaczysz je tutaj wraz z terminami i szczegółami.'
                : 'You currently have no assigned tasks. When projects are launched and tasks are assigned to you, you\'ll see them here with deadlines and details.'}
            </p>
            
            {/* Info boxes */}
            <div className="grid gap-3 mt-8 text-left">
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '💼 Czekasz na projekty?' : '💼 Waiting for projects?'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Sprawdź zakładkę "Zlecenia", aby przejrzeć dostępne oferty projektów.'
                      : 'Check the "Jobs" tab to review available project offers.'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '📅 Aktualizuj dostępność' : '📅 Update availability'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Upewnij się, że Twoja dostępność jest aktualna, aby otrzymywać dopasowane oferty.'
                      : 'Make sure your availability is up to date to receive matched offers.'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '✅ Uzupełnij profil' : '✅ Complete profile'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Pełny profil zwiększa Twoje szanse na otrzymanie zleceń.'
                      : 'A complete profile increases your chances of getting assignments.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl text-gray-900 mb-2">
          {language === 'pl' ? 'Moje zadania' : 'My Tasks'}
        </h1>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Zarządzaj swoimi zadaniami i śledź postęp'
            : 'Manage your tasks and track progress'}
        </p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Zaplanowane' : 'Scheduled'}
              </p>
              <p className="text-3xl text-gray-900 mt-1">{stats.scheduledBlocked}</p>
            </div>
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-gray-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-700">
                {language === 'pl' ? 'Gotowe do startu' : 'Ready to start'}
              </p>
              <p className="text-3xl text-purple-900 mt-1">{stats.ready}</p>
            </div>
            <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
              <Play className="w-5 h-5 text-purple-700" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'W trakcie' : 'In progress'}
              </p>
              <p className="text-3xl text-gray-900 mt-1">{stats.inProgress}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'W review' : 'In review'}
              </p>
              <p className="text-3xl text-gray-900 mt-1">{stats.review}</p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-orange-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">
                {language === 'pl' ? 'Ukończone' : 'Done'}
              </p>
              <p className="text-3xl text-green-900 mt-1">{stats.done}</p>
            </div>
            <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-700" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Action Banner - if there are ready tasks */}
      {stats.ready > 0 && (
        <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Play className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg text-gray-900 mb-1">
                {language === 'pl' 
                  ? `🎯 Masz ${stats.ready} ${stats.ready === 1 ? 'zadanie' : 'zadań'} gotowych do startu!`
                  : `🎯 You have ${stats.ready} task${stats.ready === 1 ? '' : 's'} ready to start!`}
              </h3>
              <p className="text-gray-700 mb-3">
                {language === 'pl'
                  ? 'Te zadania spełniają wszystkie wymagania i możesz zacząć nad nimi pracować już teraz.'
                  : 'These tasks meet all requirements and you can start working on them right now.'}
              </p>
              <Button 
                size="sm" 
                onClick={() => setSelectedGroup('ready')}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {language === 'pl' ? 'Pokaż gotowe zadania' : 'Show ready tasks'}
              </Button>
            </div>
          </div>
        </Card>
      )}
      
      {/* Tasks Tabs */}
      <Tabs value={selectedGroup} onValueChange={(v) => setSelectedGroup(v as TaskGroup)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="scheduled_blocked" className="relative">
            {language === 'pl' ? 'Zaplanowane' : 'Scheduled'}
            {stats.scheduledBlocked > 0 && (
              <Badge className="ml-2 bg-gray-200 text-gray-700 text-xs">{stats.scheduledBlocked}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="ready" className="relative">
            {language === 'pl' ? 'Gotowe' : 'Ready'}
            {stats.ready > 0 && (
              <Badge className="ml-2 bg-purple-100 text-purple-700 text-xs">{stats.ready}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="in_progress" className="relative">
            {language === 'pl' ? 'W trakcie' : 'In Progress'}
            {stats.inProgress > 0 && (
              <Badge className="ml-2 bg-blue-100 text-blue-700 text-xs">{stats.inProgress}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="review" className="relative">
            {language === 'pl' ? 'W review' : 'In Review'}
            {stats.review > 0 && (
              <Badge className="ml-2 bg-orange-100 text-orange-700 text-xs">{stats.review}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="done">
            {language === 'pl' ? 'Ukończone' : 'Done'}
          </TabsTrigger>
        </TabsList>
        
        {/* Task Lists */}
        {(['scheduled_blocked', 'ready', 'in_progress', 'review', 'done'] as TaskGroup[]).map(group => (
          <TabsContent key={group} value={group} className="mt-6">
            {currentTasks.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <CheckCircle className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600">
                  {language === 'pl' ? 'Brak zadań w tej kategorii' : 'No tasks in this category'}
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {currentTasks.map((item) => (
                  <TaskCardV2
                    key={item.task.id}
                    item={item}
                    onTaskClick={onTaskClick}
                    language={language}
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

// ============================================
// TASK CARD V2
// ============================================

function TaskCardV2({ 
  item,
  onTaskClick,
  language = 'pl',
}: { 
  item: TaskWithContext;
  onTaskClick: (task: OrderTask, orderId: string) => void;
  language?: 'pl' | 'en';
}) {
  const { task, orderId, projectName, talentStatus, blockageReason } = item;
  
  // Get icon and color based on status
  const getStatusIcon = () => {
    switch (talentStatus) {
      case 'READY_TO_START':
        return <Play className="w-5 h-5 text-purple-600" />;
      case 'IN_PROGRESS':
        return <Target className="w-5 h-5 text-blue-600" />;
      case 'READY_FOR_REVIEW':
        return <Eye className="w-5 h-5 text-indigo-600" />;
      case 'NEEDS_CHANGES':
        return <Edit className="w-5 h-5 text-orange-600" />;
      case 'DONE':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'BLOCKED_PAYMENT':
        return <CreditCard className="w-5 h-5 text-yellow-600" />;
      case 'BLOCKED_ADMIN':
        return <UserCheck className="w-5 h-5 text-blue-600" />;
      case 'BLOCKED_DEPENDENCIES':
        return <GitBranch className="w-5 h-5 text-gray-600" />;
      case 'BLOCKED_CLIENT':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case 'BLOCKED_AVAILABILITY':
        return <CalendarClock className="w-5 h-5 text-red-600" />;
      case 'SCHEDULED':
        return <Calendar className="w-5 h-5 text-gray-600" />;
      default:
        return <Lock className="w-5 h-5 text-gray-600" />;
    }
  };
  
  const getBorderColor = () => {
    if (talentStatus === 'READY_TO_START') return 'border-l-purple-500';
    if (talentStatus === 'IN_PROGRESS') return 'border-l-blue-500';
    if (talentStatus === 'READY_FOR_REVIEW') return 'border-l-indigo-500';
    if (talentStatus === 'NEEDS_CHANGES') return 'border-l-orange-500';
    if (talentStatus === 'DONE') return 'border-l-green-500';
    if (talentStatus.startsWith('BLOCKED_')) return 'border-l-gray-400';
    return 'border-l-gray-200';
  };
  
  const isBlocked = talentStatus.startsWith('BLOCKED_') || talentStatus === 'PENDING_PROJECT_START';
  
  return (
    <Card 
      className={`p-5 border-l-4 ${getBorderColor()} hover:shadow-md transition-all cursor-pointer`}
      onClick={() => onTaskClick(task, orderId)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Task name and project */}
          <div className="mb-3">
            <h3 className="text-base text-gray-900 mb-1">{task.name}</h3>
            <p className="text-sm text-gray-600">{projectName}</p>
          </div>
          
          {/* Scheduled time */}
          {task.scheduledStart && (
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
              <Clock className="w-4 h-4" />
              <span>
                {new Date(task.scheduledStart).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
                {task.scheduledEnd && ` - ${new Date(task.scheduledEnd).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                  month: 'short',
                  day: 'numeric',
                })}`}
              </span>
            </div>
          )}
          
          {/* Blockage reason */}
          {isBlocked && blockageReason && (
            <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <Lock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-amber-900">
                  <strong>
                    {language === 'pl' ? 'Blokada:' : 'Blocked:'}
                  </strong> {blockageReason}
                </p>
              </div>
            </div>
          )}
          
          {/* Action button for ready tasks */}
          {talentStatus === 'READY_TO_START' && (
            <div className="mt-3">
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700"
                onClick={(e) => {
                  e.stopPropagation();
                  onTaskClick(task, orderId);
                }}
              >
                <Play className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Rozpocznij zadanie' : 'Start task'}
              </Button>
            </div>
          )}
        </div>
        
        {/* Status icon */}
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-gray-50">
            {getStatusIcon()}
          </div>
        </div>
      </div>
    </Card>
  );
}