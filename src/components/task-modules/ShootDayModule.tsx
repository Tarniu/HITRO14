import { useState, useEffect } from 'react';
import { OrderTask, Order, ShootDayChecklist } from '../../App';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Camera, CheckCircle } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { toast } from 'sonner';

type ShootDayModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ShootDayModule({ task, order, viewMode }: ShootDayModuleProps) {
  const { updateOrder } = useOrders();
  
  const shootDayChecklists: ShootDayChecklist[] = (order as any).shootDayChecklists?.filter(
    (c: ShootDayChecklist) => c.taskId === task.id
  ) || [];

  const existingChecklist = shootDayChecklists[0];
  
  const [checklist, setChecklist] = useState({
    planPrepared: existingChecklist?.checklist.planPrepared || false,
    equipmentConfirmed: existingChecklist?.checklist.equipmentConfirmed || false,
    locationConfirmed: existingChecklist?.checklist.locationConfirmed || false,
    shootCompleted: existingChecklist?.checklist.shootCompleted || false,
  });
  const [notes, setNotes] = useState(existingChecklist?.notes || '');

  const handleToggle = (field: keyof typeof checklist) => {
    setChecklist(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSave = () => {
    const data: ShootDayChecklist = {
      id: existingChecklist?.id || `shootday-${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      date: task.scheduledStart,
      location: order.locationName,
      checklist,
      notes,
      completedAt: checklist.shootCompleted ? new Date().toISOString() : undefined,
    };

    updateOrder(order.id, {
      shootDayChecklists: [
        ...((order as any).shootDayChecklists || []).filter((c: ShootDayChecklist) => c.taskId !== task.id),
        data
      ],
      tasks: checklist.shootCompleted
        ? order.tasks?.map(t => t.id === task.id ? { ...t, status: 'DONE' as const } : t)
        : order.tasks
    });

    toast.success('Shoot day checklist saved!');
  };

  const allComplete = Object.values(checklist).every(v => v);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Camera className="w-8 h-8 text-red-600" />
          <div>
            <h3 className="font-semibold">Shoot Day Checklist</h3>
            <p className="text-sm text-gray-600">
              {new Date(task.scheduledStart).toLocaleDateString()} • {order.locationName}
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <Checkbox
              id="plan-prepared"
              checked={checklist.planPrepared}
              onCheckedChange={() => handleToggle('planPrepared')}
            />
            <Label htmlFor="plan-prepared" className="flex-1 cursor-pointer">
              Production plan prepared and distributed
            </Label>
          </div>

          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <Checkbox
              id="equipment-confirmed"
              checked={checklist.equipmentConfirmed}
              onCheckedChange={() => handleToggle('equipmentConfirmed')}
            />
            <Label htmlFor="equipment-confirmed" className="flex-1 cursor-pointer">
              Equipment confirmed and ready
            </Label>
          </div>

          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <Checkbox
              id="location-confirmed"
              checked={checklist.locationConfirmed}
              onCheckedChange={() => handleToggle('locationConfirmed')}
            />
            <Label htmlFor="location-confirmed" className="flex-1 cursor-pointer">
              Location confirmed and accessible
            </Label>
          </div>

          <div className="flex items-center gap-3 p-3 border rounded-lg bg-green-50">
            <Checkbox
              id="shoot-completed"
              checked={checklist.shootCompleted}
              onCheckedChange={() => handleToggle('shootCompleted')}
            />
            <Label htmlFor="shoot-completed" className="flex-1 cursor-pointer font-semibold">
              Shoot day completed
            </Label>
          </div>
        </div>

        <div className="mb-6">
          <Label htmlFor="shoot-notes">Notes</Label>
          <Textarea
            id="shoot-notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add notes about the shoot day..."
            rows={4}
          />
        </div>

        {allComplete && (
          <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="font-semibold text-green-900">All tasks completed!</p>
            </div>
          </div>
        )}

        <Button onClick={handleSave} className="bg-red-600 hover:bg-red-700">
          Save Progress
        </Button>
      </Card>
    </div>
  );
}
