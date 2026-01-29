import { Order, OrderTask } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { ClientMicroTimeline } from '../ClientMicroTimeline'; // NEW: Client micro-timeline
import { RushSchedulePanel } from '../rush/RushSchedulePanel'; // NEW: Rush schedule panel
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Play, 
  ArrowRight,
  User,
  TrendingUp,
  Package
} from 'lucide-react';

type ScheduleTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ScheduleTab({ order, viewMode }: ScheduleTabProps) {
  const tasks = order.tasks || [];
  const now = new Date();

  const statusColors: Record<string, string> = {
    PLANNED: 'bg-blue-100 text-blue-800',
    IN_PROGRESS: 'bg-green-100 text-green-800',
    DONE: 'bg-emerald-100 text-emerald-800',
    DELAYED: 'bg-red-100 text-red-800',
    BLOCKED: 'bg-yellow-100 text-yellow-800'
  };

  // Calculate project stats
  const currentTask = tasks.find(t => t.status === 'IN_PROGRESS');
  const nextTask = tasks.find(t => t.status === 'PLANNED' && !currentTask);
  const completedTasks = tasks.filter(t => t.status === 'DONE').length;
  const totalTasks = tasks.length;

  // Calculate days remaining
  const deliveryDate = order.currentETA ? new Date(order.currentETA) : (order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate) : null);
  const daysRemaining = deliveryDate ? Math.ceil((deliveryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;

  // Calculate total project days
  const firstTask = tasks.length > 0 ? tasks[0] : null;
  const lastTask = tasks.length > 0 ? tasks[tasks.length - 1] : null;
  const totalProjectDays = firstTask && lastTask 
    ? Math.ceil((new Date(lastTask.scheduledEnd).getTime() - new Date(firstTask.scheduledStart).getTime()) / (1000 * 60 * 60 * 24))
    : null;

  // Determine current phase
  const getCurrentPhase = (): { name: string; color: string; icon: React.ElementType } => {
    if (!currentTask && completedTasks === 0) {
      return { name: 'Preprodukcja - Planowanie', color: 'text-purple-600', icon: Calendar };
    }
    
    if (currentTask) {
      if (currentTask.type === 'preproduction') {
        return { name: 'Preprodukcja', color: 'text-purple-600', icon: Calendar };
      } else if (currentTask.type === 'shoot' || currentTask.type === 'photo') {
        return { name: 'Produkcja - Zdjęcia', color: 'text-red-600', icon: Play };
      } else if (['edit', 'color', 'sound', 'motion', 'review'].includes(currentTask.type)) {
        return { name: 'Postprodukcja', color: 'text-blue-600', icon: TrendingUp };
      } else if (currentTask.type === 'delivery' || currentTask.type === 'export') {
        return { name: 'Dostawa', color: 'text-green-600', icon: Package };
      }
    }

    if (completedTasks === totalTasks) {
      return { name: 'Zakończony', color: 'text-green-600', icon: CheckCircle };
    }

    return { name: 'W trakcie realizacji', color: 'text-blue-600', icon: Clock };
  };

  const currentPhase = getCurrentPhase();
  const PhaseIcon = currentPhase.icon;

  // Group tasks by phase
  const groupedTasks = {
    preproduction: tasks.filter(t => t.type === 'preproduction'),
    shoot: tasks.filter(t => t.type === 'shoot' || t.type === 'photo'),
    postproduction: tasks.filter(t => ['edit', 'color', 'sound', 'motion', 'review'].includes(t.type)),
    delivery: tasks.filter(t => t.type === 'delivery' || t.type === 'export')
  };

  const phaseProgress = (phaseTasks: OrderTask[]) => {
    if (phaseTasks.length === 0) return 0;
    const completed = phaseTasks.filter(t => t.status === 'DONE').length;
    return Math.round((completed / phaseTasks.length) * 100);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Harmonogram & Status Projektu</h3>
        <p className="text-gray-600">
          {viewMode === 'admin' ? 'Szczegółowy harmonogram produkcji' : 'Timeline projektu i kluczowe punkty'}
        </p>
      </div>

      {/* RUSH SCHEDULE PANEL - Show if project is rush/requires admin review */}
      {(order.isRushProject || order.requiresAdminReview) && (
        <RushSchedulePanel
          order={order}
          viewMode={viewMode}
          onProposalAccepted={(proposal) => {
            // Handle proposal accepted by admin
            console.log('Proposal accepted:', proposal);
            // TODO: Update order with new schedule and send to client
          }}
          onProposalRejected={() => {
            // Handle proposal rejected
            console.log('Proposal rejected');
          }}
        />
      )}

      {/* Project Status Overview - NEW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <div className="flex items-center gap-3 mb-2">
            <PhaseIcon className={`w-5 h-5 ${currentPhase.color}`} />
            <h4 className="font-semibold text-sm text-gray-600">Aktualny etap</h4>
          </div>
          <p className={`text-lg font-bold ${currentPhase.color}`}>{currentPhase.name}</p>
          <p className="text-xs text-gray-600 mt-1">
            {completedTasks} z {totalTasks} zadań ukończonych
          </p>
        </Card>

        {daysRemaining !== null && (
          <Card className={`p-5 ${
            daysRemaining < 0 
              ? 'bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300'
              : daysRemaining <= 3
              ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300'
              : 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <Clock className={`w-5 h-5 ${
                daysRemaining < 0 ? 'text-red-600' : daysRemaining <= 3 ? 'text-yellow-600' : 'text-green-600'
              }`} />
              <h4 className="font-semibold text-sm text-gray-600">Dni do dostawy</h4>
            </div>
            <p className={`text-2xl font-bold ${
              daysRemaining < 0 ? 'text-red-600' : daysRemaining <= 3 ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {daysRemaining < 0 ? `+${Math.abs(daysRemaining)}` : daysRemaining}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {daysRemaining < 0 ? 'Opóźnienie' : daysRemaining === 0 ? 'Dzisiaj!' : 'Pozostało'}
            </p>
          </Card>
        )}

        {totalProjectDays !== null && (
          <Card className="p-5 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-sm text-gray-600">Całkowity czas</h4>
            </div>
            <p className="text-2xl font-bold text-blue-600">{totalProjectDays}</p>
            <p className="text-xs text-gray-600 mt-1">
              {totalProjectDays === 1 ? 'dzień' : 'dni'} realizacji
            </p>
          </Card>
        )}

        <Card className="p-5 bg-gradient-to-br from-teal-50 to-green-50 border-2 border-teal-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-teal-600" />
            <h4 className="font-semibold text-sm text-gray-600">Postęp</h4>
          </div>
          <p className="text-2xl font-bold text-teal-600">
            {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
          </p>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
            <div 
              className="bg-teal-600 h-1.5 rounded-full transition-all"
              style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Current and Next Task - NEW */}
      {(currentTask || nextTask) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {currentTask && (
            <Card className="p-5 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300">
              <div className="flex items-center gap-2 mb-3">
                <Play className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-gray-900">Obecnie w realizacji</h4>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-bold text-gray-900">{currentTask.name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(currentTask.scheduledStart).toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' })}
                    {' → '}
                    {new Date(currentTask.scheduledEnd).toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' })}
                  </span>
                </div>
                {currentTask.assignments && currentTask.assignments.length > 0 && (
                  <div className="flex items-start gap-2 mt-3">
                    <User className="w-4 h-4 text-gray-500 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      {currentTask.assignments.map((assignment, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{assignment.talentName}</span>
                          <Badge variant="outline" className="text-xs">{assignment.role}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {currentTask.taskOwnerType === 'CLIENT' && (
                  <Badge className="bg-orange-100 text-orange-800 mt-2">
                    ⚠️ Wymaga akcji klienta
                  </Badge>
                )}
              </div>
            </Card>
          )}

          {nextTask && (
            <Card className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <ArrowRight className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-gray-900">Następne zadanie</h4>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-bold text-gray-900">{nextTask.name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Planowane: {new Date(nextTask.scheduledStart).toLocaleDateString('pl-PL', { 
                      day: '2-digit', 
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                {nextTask.assignments && nextTask.assignments.length > 0 && (
                  <div className="flex items-start gap-2 mt-3">
                    <User className="w-4 h-4 text-gray-500 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      {nextTask.assignments.map((assignment, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{assignment.talentName}</span>
                          <Badge variant="outline" className="text-xs">{assignment.role}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {nextTask.taskOwnerType === 'CLIENT' && (
                  <Badge className="bg-orange-100 text-orange-800 mt-2">
                    ⚠️ Będzie wymagać Twojej akcji
                  </Badge>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Phase Progress Bars - NEW */}
      <Card className="p-6">
        <h4 className="font-bold mb-4">Postęp faz produkcji</h4>
        <div className="space-y-4">
          {groupedTasks.preproduction.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Preprodukcja</span>
                <span className="text-sm text-gray-600">{phaseProgress(groupedTasks.preproduction)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all"
                  style={{ width: `${phaseProgress(groupedTasks.preproduction)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {groupedTasks.preproduction.filter(t => t.status === 'DONE').length} z {groupedTasks.preproduction.length} zadań
              </p>
            </div>
          )}

          {groupedTasks.shoot.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Zdjęcia</span>
                <span className="text-sm text-gray-600">{phaseProgress(groupedTasks.shoot)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-600 h-2 rounded-full transition-all"
                  style={{ width: `${phaseProgress(groupedTasks.shoot)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {groupedTasks.shoot.filter(t => t.status === 'DONE').length} z {groupedTasks.shoot.length} dni zdjęciowych
              </p>
            </div>
          )}

          {groupedTasks.postproduction.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Postprodukcja</span>
                <span className="text-sm text-gray-600">{phaseProgress(groupedTasks.postproduction)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${phaseProgress(groupedTasks.postproduction)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {groupedTasks.postproduction.filter(t => t.status === 'DONE').length} z {groupedTasks.postproduction.length} zadań
              </p>
            </div>
          )}

          {groupedTasks.delivery.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Dostawa</span>
                <span className="text-sm text-gray-600">{phaseProgress(groupedTasks.delivery)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: `${phaseProgress(groupedTasks.delivery)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {groupedTasks.delivery.filter(t => t.status === 'DONE').length} z {groupedTasks.delivery.length} zadań
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Key Dates */}
      <div className="grid grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold">Dzień zdjęciowy</h4>
          </div>
          <p className="text-2xl font-bold">
            {new Date(order.date).toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' })}
          </p>
          <p className="text-sm text-gray-600 capitalize">{order.timeSlot}</p>
        </Card>

        {order.expectedDeliveryDate && (
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold">Oczekiwana dostawa</h4>
            </div>
            <p className="text-2xl font-bold">
              {new Date(order.expectedDeliveryDate).toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' })}
            </p>
            <p className="text-sm text-gray-600">Pierwotna estymacja</p>
          </Card>
        )}

        {order.currentETA && (
          <Card className={`p-6 ${
            new Date(order.currentETA) > new Date(order.expectedDeliveryDate || '')
              ? 'bg-red-50 border-2 border-red-300'
              : 'bg-green-50 border-2 border-green-300'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              {new Date(order.currentETA) > new Date(order.expectedDeliveryDate || '') ? (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
              <h4 className="font-semibold">Aktualne ETA</h4>
            </div>
            <p className="text-2xl font-bold">
              {new Date(order.currentETA).toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' })}
            </p>
            <p className={`text-sm ${
              new Date(order.currentETA) > new Date(order.expectedDeliveryDate || '')
                ? 'text-red-700'
                : 'text-green-700'
            }`}>
              {new Date(order.currentETA) > new Date(order.expectedDeliveryDate || '')
                ? '⚠️ Opóźnienie'
                : '✓ Zgodnie z planem'
              }
            </p>
          </Card>
        )}
      </div>

      {/* Detailed Timeline */}
      {viewMode === 'admin' ? (
        // Detailed timeline for admin
        <div className="space-y-4">
          <h4 className="font-bold">Szczegółowy harmonogram zadań</h4>
          {tasks.map((task, idx) => (
            <Card key={task.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-24 text-center flex-shrink-0">
                  <p className="text-sm font-semibold text-gray-600">
                    {new Date(task.scheduledStart).toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(task.scheduledStart).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold">{task.name}</h5>
                    <div className="flex items-center gap-2">
                      {task.taskOwnerType === 'CLIENT' && (
                        <Badge className="bg-orange-100 text-orange-800">CLIENT</Badge>
                      )}
                      <Badge className={statusColors[task.status]}>
                        {task.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Czas trwania: {task.durationEstimate}h 
                    {task.buffer > 0 && ` (+${task.buffer}h bufor)`}
                  </p>
                  {task.assignments.length > 0 && (
                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-xs text-gray-500">Przypisano:</p>
                      {task.assignments.map((a, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {a.talentName}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {task.dependencies.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Zależności: {task.dependencies.length} zadanie/zadań
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        // Simplified timeline for client/talent - showing micro-timeline
        <>
          {/* CLIENT MICRO-TIMELINE - Shows only client action moments */}
          {viewMode === 'client' && (
            <div className="mb-6">
              <ClientMicroTimeline order={order} />
            </div>
          )}

          {/* Main milestones view */}
          {tasks.length > 0 && (
            <Card className="p-6">
              <h4 className="font-bold mb-4">Główne kamienie milowe projektu</h4>
              <div className="space-y-4">
                {tasks.filter(t => 
                  t.type === 'preproduction' || 
                  t.type === 'shoot' || 
                  t.type === 'photo' ||
                  t.type === 'edit' ||
                  t.type === 'delivery' ||
                  t.taskOwnerType === 'CLIENT'
                ).map((task, idx) => (
                  <div key={task.id} className="flex items-center gap-4">
                    <div className={`w-24 h-1 rounded ${
                      task.status === 'DONE' ? 'bg-green-500' :
                      task.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                      'bg-gray-300'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{task.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(task.scheduledStart).toLocaleDateString('pl-PL', { 
                          day: '2-digit', 
                          month: 'short' 
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {task.taskOwnerType === 'CLIENT' && (
                        <Badge className="bg-orange-100 text-orange-800 text-xs">Twoja akcja</Badge>
                      )}
                      <Badge className={`${
                        task.status === 'DONE' ? 'bg-green-100 text-green-800' :
                        task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      } text-xs`}>
                        {task.status === 'DONE' ? 'Ukończone' :
                         task.status === 'IN_PROGRESS' ? 'W trakcie' :
                         'Zaplanowane'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}