import { Order, OrderTask } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  User
} from 'lucide-react';

type ClientTasksTimelineProps = {
  order: Order;
};

export function ClientTasksTimeline({ order }: ClientTasksTimelineProps) {
  const tasks = order.tasks || [];
  const now = new Date();

  // Filter only CLIENT tasks
  const clientTasks = tasks.filter(t => t.taskOwnerType === 'CLIENT');

  if (clientTasks.length === 0) {
    return null; // Don't show if no client tasks
  }

  // Find next client task that needs action
  const nextClientTask = clientTasks.find(t => 
    t.status === 'PLANNED' || t.status === 'IN_PROGRESS'
  );

  // Find overdue client tasks
  const overdueTasks = clientTasks.filter(t => 
    (t.status === 'PLANNED' || t.status === 'IN_PROGRESS') &&
    new Date(t.scheduledEnd) < now
  );

  const getTaskStatusColor = (task: OrderTask): string => {
    if (task.status === 'DONE') return 'bg-green-100 text-green-800 border-green-300';
    if (task.status === 'IN_PROGRESS') return 'bg-blue-100 text-blue-800 border-blue-300';
    if (new Date(task.scheduledEnd) < now) return 'bg-red-100 text-red-800 border-red-300';
    
    const daysUntil = Math.ceil((new Date(task.scheduledStart).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil <= 2) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getTaskStatusText = (task: OrderTask): string => {
    if (task.status === 'DONE') return 'Ukończone ✓';
    if (task.status === 'IN_PROGRESS') return 'Wymaga akcji TERAZ!';
    if (new Date(task.scheduledEnd) < now) return 'Opóźnione!';
    
    const daysUntil = Math.ceil((new Date(task.scheduledStart).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil === 0) return 'Dzisiaj!';
    if (daysUntil === 1) return 'Jutro';
    if (daysUntil <= 2) return `Za ${daysUntil} dni`;
    
    return 'Zaplanowane';
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-300">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
          <User className="w-6 h-6 text-orange-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl text-gray-900">Twoje ważne momenty w projekcie</h3>
          <p className="text-sm text-gray-600">
            Punkty, w których potrzebujemy Twojej decyzji lub akceptacji
          </p>
        </div>
        {overdueTasks.length > 0 && (
          <Badge className="bg-red-500 text-white">
            {overdueTasks.length} wymagają uwagi!
          </Badge>
        )}
      </div>

      {/* Next urgent task highlight */}
      {nextClientTask && nextClientTask.status !== 'DONE' && (
        <Card className={`p-5 mb-6 border-2 ${
          nextClientTask.status === 'IN_PROGRESS' || new Date(nextClientTask.scheduledEnd) < now
            ? 'bg-red-50 border-red-400'
            : 'bg-blue-50 border-blue-300'
        }`}>
          <div className="flex items-start gap-3">
            <AlertCircle className={`w-6 h-6 flex-shrink-0 mt-1 ${
              nextClientTask.status === 'IN_PROGRESS' || new Date(nextClientTask.scheduledEnd) < now
                ? 'text-red-600'
                : 'text-blue-600'
            }`} />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-gray-900">Kolejna akcja</h4>
                <Badge className={getTaskStatusColor(nextClientTask)}>
                  {getTaskStatusText(nextClientTask)}
                </Badge>
              </div>
              <p className="text-lg text-gray-900 mb-2">{nextClientTask.name}</p>
              {nextClientTask.description && (
                <p className="text-sm text-gray-600 mb-3">{nextClientTask.description}</p>
              )}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {nextClientTask.status === 'IN_PROGRESS' ? 'Deadline: ' : 'Termin: '}
                    {new Date(nextClientTask.scheduledEnd).toLocaleDateString('pl-PL', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>
                    ~{nextClientTask.durationEstimate}h czasu na review
                  </span>
                </div>
              </div>
              {nextClientTask.status === 'IN_PROGRESS' && (
                <div className="mt-4 p-3 bg-white rounded-lg border border-orange-200">
                  <p className="text-sm text-orange-900">
                    <strong>Co teraz?</strong> Sprawdź materiały i zostaw swój feedback. 
                    Ekipa czeka na Twoją akceptację przed przejściem do następnego etapu.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Timeline of all client tasks */}
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-700 mb-3">Wszystkie Twoje punkty decyzyjne:</h4>
        
        {clientTasks.map((task, idx) => {
          const isNext = task.id === nextClientTask?.id;
          const isPast = task.status === 'DONE';
          const isCurrent = task.status === 'IN_PROGRESS';
          const isUpcoming = task.status === 'PLANNED' && !isCurrent;

          return (
            <div key={task.id} className="flex items-start gap-3">
              {/* Timeline connector */}
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  isPast ? 'bg-green-500 border-green-500' :
                  isCurrent ? 'bg-blue-500 border-blue-500 animate-pulse' :
                  'bg-white border-gray-300'
                }`}>
                  {isPast ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : (
                    <span className={`text-sm font-bold ${
                      isCurrent ? 'text-white' : 'text-gray-500'
                    }`}>
                      {idx + 1}
                    </span>
                  )}
                </div>
                {idx < clientTasks.length - 1 && (
                  <div className={`w-0.5 h-16 ${
                    isPast ? 'bg-green-300' : 'bg-gray-200'
                  }`} />
                )}
              </div>

              {/* Task card */}
              <Card className={`flex-1 p-4 ${
                isCurrent ? 'border-2 border-blue-400 bg-blue-50' :
                isPast ? 'bg-gray-50 opacity-75' :
                'bg-white'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h5 className="font-semibold text-gray-900">{task.name}</h5>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    )}
                  </div>
                  <Badge className={getTaskStatusColor(task)}>
                    {getTaskStatusText(task)}
                  </Badge>
                </div>

                <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {new Date(task.scheduledStart).toLocaleDateString('pl-PL', {
                        day: '2-digit',
                        month: 'short'
                      })}
                      {task.scheduledStart !== task.scheduledEnd && (
                        <>
                          {' → '}
                          {new Date(task.scheduledEnd).toLocaleDateString('pl-PL', {
                            day: '2-digit',
                            month: 'short'
                          })}
                        </>
                      )}
                    </span>
                  </div>
                  {!isPast && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>~{task.durationEstimate}h</span>
                    </div>
                  )}
                </div>

                {/* Show what's blocking if this is delayed */}
                {!isPast && new Date(task.scheduledEnd) < now && (
                  <div className="mt-3 p-2 bg-red-50 rounded text-sm text-red-800">
                    ⚠️ To zadanie blokuje postęp projektu - prosimy o pilną akcję!
                  </div>
                )}

                {/* Show impact on timeline */}
                {isCurrent && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-blue-700">
                    <ArrowRight className="w-3 h-3" />
                    <span>
                      Po Twojej akceptacji ekipa przejdzie do następnego etapu
                    </span>
                  </div>
                )}
              </Card>
            </div>
          );
        })}
      </div>

      {/* Summary footer */}
      <div className="mt-6 p-4 bg-white rounded-lg border-2 border-orange-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-700">
            <p className="font-semibold mb-1">Dlaczego to ważne?</p>
            <p>
              Twoje terminowe decyzje i feedback pozwalają nam utrzymać harmonogram projektu 
              i zapewnić najwyższą jakość. Jeśli masz pytania lub potrzebujesz więcej czasu, 
              daj nam znać jak najszybciej.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
