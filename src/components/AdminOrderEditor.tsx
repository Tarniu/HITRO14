import { useState } from 'react';
import { Edit2, Save, X, Plus, Trash2, Calendar, DollarSign, Users } from 'lucide-react';
import { Order, OrderTask, TaskAssignment, RoleName } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { formatDateToLocal } from '../utils/dateUtils';

type Props = {
  order: Order;
  onUpdate: (updatedOrder: Order) => void;
  onCancel: () => void;
};

export function AdminOrderEditor({ order, onUpdate, onCancel }: Props) {
  const [editedOrder, setEditedOrder] = useState<Order>({ ...order });
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const handleUpdateField = (field: keyof Order, value: any) => {
    setEditedOrder(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdateTask = (taskId: string, updates: Partial<OrderTask>) => {
    setEditedOrder(prev => ({
      ...prev,
      tasks: prev.tasks?.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      )
    }));
  };

  const handleAddTask = () => {
    const newTask: OrderTask = {
      id: `task_${Date.now()}`,
      name: 'Nowy task',
      description: '',
      roleNeeded: 'editor',
      additionalRoles: [],
      durationEstimateHours: 8,
      type: 'other',
      scheduledStart: new Date().toISOString(),
      scheduledEnd: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      status: 'PLANNED',
      assignments: [],
      taskOwnerType: 'INTERNAL',
      dependencies: []
    };

    setEditedOrder(prev => ({
      ...prev,
      tasks: [...(prev.tasks || []), newTask]
    }));
  };

  const handleRemoveTask = (taskId: string) => {
    if (!confirm('Czy na pewno chcesz usunąć ten task?')) return;
    
    setEditedOrder(prev => ({
      ...prev,
      tasks: prev.tasks?.filter(task => task.id !== taskId)
    }));
  };

  const handleAddAssignment = (taskId: string) => {
    const newAssignment: TaskAssignment = {
      id: `assignment_${Date.now()}`,
      talentId: '',
      talentName: 'Nieprzypisany',
      talentEmail: '',
      roleName: 'editor',
      assignedAt: new Date().toISOString(),
      hourlyRate: 0,
      estimatedHours: 8,
      estimatedCost: 0,
      status: 'PENDING'
    };

    handleUpdateTask(taskId, {
      assignments: [
        ...(editedOrder.tasks?.find(t => t.id === taskId)?.assignments || []),
        newAssignment
      ]
    });
  };

  const handleUpdateAssignment = (
    taskId: string, 
    assignmentId: string, 
    updates: Partial<TaskAssignment>
  ) => {
    const task = editedOrder.tasks?.find(t => t.id === taskId);
    if (!task) return;

    const updatedAssignments = task.assignments.map(a =>
      a.id === assignmentId ? { ...a, ...updates } : a
    );

    handleUpdateTask(taskId, { assignments: updatedAssignments });
  };

  const handleRemoveAssignment = (taskId: string, assignmentId: string) => {
    const task = editedOrder.tasks?.find(t => t.id === taskId);
    if (!task) return;

    handleUpdateTask(taskId, {
      assignments: task.assignments.filter(a => a.id !== assignmentId)
    });
  };

  const handleSave = () => {
    // Recalculate costs
    const tasks = editedOrder.tasks || [];
    const totalInternalCost = tasks.reduce((sum, task) => {
      const taskCost = task.assignments.reduce((s, a) => s + (a.estimatedCost || 0), 0);
      return sum + taskCost;
    }, 0);

    const updatedOrder: Order = {
      ...editedOrder,
      currentCost: totalInternalCost,
      marginPercent: editedOrder.totalPrice > 0 
        ? ((editedOrder.totalPrice - totalInternalCost) / editedOrder.totalPrice) * 100 
        : 0
    };

    onUpdate(updatedOrder);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl text-gray-900">Edycja zamówienia</h3>
          <p className="text-sm text-gray-500">Order #{order.id}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={onCancel} variant="outline">
            <X className="w-4 h-4 mr-2" />
            Anuluj
          </Button>
          <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
            <Save className="w-4 h-4 mr-2" />
            Zapisz zmiany
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card className="p-6 space-y-4">
        <h4 className="text-lg text-gray-900">Podstawowe informacje</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Status</label>
            <select
              value={editedOrder.status}
              onChange={(e) => handleUpdateField('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="pending">Pending</option>
              <option value="auto_matched">Auto Matched</option>
              <option value="needs_admin_review">Needs Admin Review</option>
              <option value="accepted">Accepted</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Cena dla klienta (PLN)</label>
            <input
              type="number"
              value={editedOrder.totalPrice}
              onChange={(e) => handleUpdateField('totalPrice', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Data rozpoczęcia</label>
            <input
              type="date"
              value={editedOrder.date}
              onChange={(e) => handleUpdateField('date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Data dostarczenia</label>
            <input
              type="date"
              value={editedOrder.expectedDeliveryDate || ''}
              onChange={(e) => handleUpdateField('expectedDeliveryDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">Notatki admina</label>
          <textarea
            value={editedOrder.adminNotes || ''}
            onChange={(e) => handleUpdateField('adminNotes', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            rows={3}
            placeholder="Dodaj notatki widoczne tylko dla adminów..."
          />
        </div>
      </Card>

      {/* Tasks */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg text-gray-900">Taski i przypisania</h4>
          <Button onClick={handleAddTask} size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Dodaj task
          </Button>
        </div>

        <div className="space-y-4">
          {(editedOrder.tasks || []).map((task) => (
            <div key={task.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
              {/* Task Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={task.name}
                    onChange={(e) => handleUpdateTask(task.id, { name: e.target.value })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-lg"
                    placeholder="Nazwa taska"
                  />
                  <textarea
                    value={task.description || ''}
                    onChange={(e) => handleUpdateTask(task.id, { description: e.target.value })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                    placeholder="Opis taska..."
                    rows={2}
                  />
                </div>
                <button
                  onClick={() => handleRemoveTask(task.id)}
                  className="ml-2 p-2 hover:bg-red-100 rounded text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Task Details */}
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Rola</label>
                  <select
                    value={task.roleNeeded}
                    onChange={(e) => handleUpdateTask(task.id, { roleNeeded: e.target.value as RoleName })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="director">Director</option>
                    <option value="camera_operator">Camera Operator</option>
                    <option value="editor">Editor</option>
                    <option value="colorist">Colorist</option>
                    <option value="sound_engineer">Sound Engineer</option>
                    <option value="photographer">Photographer</option>
                    <option value="motion_designer">Motion Designer</option>
                    <option value="gaffer">Gaffer</option>
                    <option value="grip">Grip</option>
                    <option value="producer">Producer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Status</label>
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateTask(task.id, { status: e.target.value as any })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="PLANNED">Planned</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Start</label>
                  <input
                    type="datetime-local"
                    value={task.scheduledStart.slice(0, 16)}
                    onChange={(e) => handleUpdateTask(task.id, { scheduledStart: new Date(e.target.value).toISOString() })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Koniec</label>
                  <input
                    type="datetime-local"
                    value={task.scheduledEnd.slice(0, 16)}
                    onChange={(e) => handleUpdateTask(task.id, { scheduledEnd: new Date(e.target.value).toISOString() })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>

              {/* Assignments */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-700">Przypisani talenci ({task.assignments.length})</label>
                  <button
                    onClick={() => handleAddAssignment(task.id)}
                    className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                  >
                    + Dodaj przypisanie
                  </button>
                </div>

                {task.assignments.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Brak przypisanych talentów</p>
                ) : (
                  <div className="space-y-2">
                    {task.assignments.map((assignment) => (
                      <div key={assignment.id} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                        <input
                          type="text"
                          value={assignment.talentName}
                          onChange={(e) => handleUpdateAssignment(task.id, assignment.id, { talentName: e.target.value })}
                          placeholder="Imię talentu"
                          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="number"
                          value={assignment.hourlyRate}
                          onChange={(e) => {
                            const rate = parseFloat(e.target.value);
                            handleUpdateAssignment(task.id, assignment.id, {
                              hourlyRate: rate,
                              estimatedCost: rate * (assignment.estimatedHours || 0)
                            });
                          }}
                          placeholder="PLN/h"
                          className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="number"
                          value={assignment.estimatedHours}
                          onChange={(e) => {
                            const hours = parseFloat(e.target.value);
                            handleUpdateAssignment(task.id, assignment.id, {
                              estimatedHours: hours,
                              estimatedCost: (assignment.hourlyRate || 0) * hours
                            });
                          }}
                          placeholder="h"
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <span className="text-sm text-gray-700 w-24 text-right">
                          {assignment.estimatedCost?.toFixed(2) || 0} PLN
                        </span>
                        <button
                          onClick={() => handleRemoveAssignment(task.id, assignment.id)}
                          className="p-1 hover:bg-red-100 rounded text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {(editedOrder.tasks || []).length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>Brak tasków. Dodaj pierwszy task aby rozpocząć.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Summary */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h4 className="text-lg text-gray-900 mb-4">Podsumowanie finansowe</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Cena dla klienta</p>
            <p className="text-2xl text-gray-900">{editedOrder.totalPrice.toFixed(2)} PLN</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Koszt wewnętrzny</p>
            <p className="text-2xl text-gray-900">
              {(editedOrder.tasks || [])
                .reduce((sum, task) => 
                  sum + task.assignments.reduce((s, a) => s + (a.estimatedCost || 0), 0), 0
                )
                .toFixed(2)} PLN
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Marża</p>
            <p className={`text-2xl ${
              editedOrder.marginPercent && editedOrder.marginPercent < 10 
                ? 'text-red-600' 
                : 'text-green-600'
            }`}>
              {editedOrder.marginPercent?.toFixed(1) || 0}%
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}