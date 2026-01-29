import { useState } from 'react';
import { Clock, DollarSign, User, Check, Play, Circle } from 'lucide-react';
import { Task, Talent } from '../App';

type TaskListProps = {
  tasks: Task[];
  talents: Talent[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
};

export function TaskList({ tasks, talents, onUpdateTask }: TaskListProps) {
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const handleStatusChange = (taskId: string, status: Task['status']) => {
    onUpdateTask(taskId, { status });
  };

  const handleAssignTalent = (taskId: string, talentId: string) => {
    onUpdateTask(taskId, { assignedTo: talentId });
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4 text-green-600" />;
      case 'in-progress':
        return <Play className="w-4 h-4 text-yellow-600" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'in-progress':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-3">
      {tasks.map((task) => {
        const assignedTalent = talents.find(t => t.id === task.assignedTo);
        const totalCost = task.hours * task.rate;

        return (
          <div
            key={task.id}
            className={`border rounded-lg p-4 transition-all ${getStatusColor(task.status)}`}
          >
            <div className="flex items-start gap-4">
              <button
                onClick={() => {
                  const statusOrder: Task['status'][] = ['pending', 'in-progress', 'completed'];
                  const currentIndex = statusOrder.indexOf(task.status);
                  const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
                  handleStatusChange(task.id, nextStatus);
                }}
                className="mt-1 hover:scale-110 transition-transform"
              >
                {getStatusIcon(task.status)}
              </button>

              <div className="flex-1">
                <input
                  type="text"
                  value={task.title}
                  onChange={(e) => onUpdateTask(task.id, { title: e.target.value })}
                  className="text-gray-900 bg-transparent border-none outline-none focus:outline-none w-full mb-2"
                />

                <div className="flex flex-wrap gap-4 text-sm">
                  {/* Assigned To */}
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <select
                      value={task.assignedTo || ''}
                      onChange={(e) => handleAssignTalent(task.id, e.target.value)}
                      className="text-gray-600 bg-transparent border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">Unassigned</option>
                      {talents.map((talent) => (
                        <option key={talent.id} value={talent.id}>
                          {talent.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Hours */}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      value={task.hours}
                      onChange={(e) => onUpdateTask(task.id, { hours: Number(e.target.value) })}
                      className="w-16 text-gray-600 bg-transparent border border-gray-300 rounded px-2 py-1"
                      min="0"
                    />
                    <span className="text-gray-500">hours</span>
                  </div>

                  {/* Rate */}
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      value={task.rate}
                      onChange={(e) => onUpdateTask(task.id, { rate: Number(e.target.value) })}
                      className="w-20 text-gray-600 bg-transparent border border-gray-300 rounded px-2 py-1"
                      min="0"
                    />
                    <span className="text-gray-500">/hr</span>
                  </div>

                  {/* Total Cost */}
                  {totalCost > 0 && (
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-gray-500">Total:</span>
                      <span className="text-gray-900">${totalCost.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {assignedTalent && (
                  <div className="flex items-center gap-2 mt-2">
                    <img
                      src={assignedTalent.avatar}
                      alt={assignedTalent.name}
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-sm text-gray-600">{assignedTalent.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {tasks.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No tasks yet. Click "Add Task" to get started.
        </div>
      )}
    </div>
  );
}
