import { useMemo } from 'react';
import { Order, OrderTask } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle, Circle, AlertTriangle, Clock } from 'lucide-react';

type Props = {
  order: Order;
};

type MilestoneStatus = 'done' | 'todo' | 'overdue';

type Milestone = {
  id: string;
  task: OrderTask;
  name: string;
  date: Date | null;
  status: MilestoneStatus;
  description: string;
};

export function ClientMicroTimeline({ order }: Props) {
  const milestones = useMemo((): Milestone[] => {
    if (!order.tasks) return [];
    
    // Get only CLIENT tasks
    const clientTasks = order.tasks.filter(t => t.ownerType === 'CLIENT');
    
    // Convert to milestones
    return clientTasks.map(task => {
      const deadline = task.expectedEndDate ? new Date(task.expectedEndDate) : null;
      const isOverdue = deadline && deadline < new Date() && task.status !== 'DONE';
      
      let status: MilestoneStatus = 'todo';
      if (task.status === 'DONE') status = 'done';
      else if (isOverdue) status = 'overdue';
      
      return {
        id: task.id,
        task,
        name: task.name,
        date: deadline,
        status,
        description: task.notes || 'Zadanie wymaga Twojej akcji',
      };
    }).sort((a, b) => {
      // Sort by date
      const aTime = a.date?.getTime() || Infinity;
      const bTime = b.date?.getTime() || Infinity;
      return aTime - bTime;
    });
  }, [order.tasks]);

  if (milestones.length === 0) {
    return (
      <Card className="p-6 bg-gray-50">
        <p className="text-sm text-gray-600 text-center">
          Brak zadań klienta w tym projekcie
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-gray-900 mb-2">Twoje kamienie milowe</h3>
        <p className="text-sm text-gray-600">
          Momenty, kiedy potrzebujemy Twojej akcji
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
        
        {/* Milestones */}
        <div className="space-y-6">
          {milestones.map((milestone, index) => {
            const Icon = 
              milestone.status === 'done' ? CheckCircle :
              milestone.status === 'overdue' ? AlertTriangle :
              Circle;
            
            const iconColor =
              milestone.status === 'done' ? 'text-green-600 bg-green-100' :
              milestone.status === 'overdue' ? 'text-red-600 bg-red-100' :
              'text-blue-600 bg-blue-100';
            
            const borderColor =
              milestone.status === 'done' ? 'border-green-300' :
              milestone.status === 'overdue' ? 'border-red-300' :
              'border-blue-300';
            
            const bgColor =
              milestone.status === 'done' ? 'bg-green-50' :
              milestone.status === 'overdue' ? 'bg-red-50' :
              'bg-blue-50';
            
            const textColor =
              milestone.status === 'done' ? 'text-green-900' :
              milestone.status === 'overdue' ? 'text-red-900' :
              'text-blue-900';

            return (
              <div key={milestone.id} className="relative flex items-start gap-4">
                {/* Icon */}
                <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ${iconColor}`}>
                  <Icon className="w-6 h-6" />
                </div>

                {/* Content */}
                <div className="flex-1 pb-4">
                  <Card className={`p-4 border-2 ${borderColor} ${bgColor}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className={`${textColor} mb-1`}>{milestone.name}</h4>
                        {milestone.date && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <Clock className="w-4 h-4" />
                            <span>
                              {milestone.date.toLocaleDateString('pl-PL', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        )}
                        <p className="text-sm text-gray-700">{milestone.description}</p>
                      </div>

                      {/* Status badge */}
                      <Badge
                        className={
                          milestone.status === 'done'
                            ? 'bg-green-600 text-white'
                            : milestone.status === 'overdue'
                            ? 'bg-red-600 text-white'
                            : 'bg-blue-600 text-white'
                        }
                      >
                        {milestone.status === 'done'
                          ? 'Wykonane'
                          : milestone.status === 'overdue'
                          ? 'Opóźnione'
                          : 'Do wykonania'}
                      </Badge>
                    </div>

                    {/* Critical info */}
                    {milestone.task.criticalForTimeline && milestone.status !== 'done' && (
                      <div className="mt-2 p-2 bg-orange-100 rounded border border-orange-200">
                        <p className="text-xs text-orange-900">
                          ⚠️ <strong>Krytyczne dla timeline projektu</strong> - opóźnienie wpłynie na całą produkcję
                        </p>
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <Card className="p-4 bg-gray-50">
        <div className="flex items-center justify-around text-center">
          <div>
            <p className="text-2xl text-green-600">
              {milestones.filter(m => m.status === 'done').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Wykonane</p>
          </div>
          <div className="w-px h-8 bg-gray-300" />
          <div>
            <p className="text-2xl text-blue-600">
              {milestones.filter(m => m.status === 'todo').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Do wykonania</p>
          </div>
          <div className="w-px h-8 bg-gray-300" />
          <div>
            <p className="text-2xl text-red-600">
              {milestones.filter(m => m.status === 'overdue').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Opóźnione</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
