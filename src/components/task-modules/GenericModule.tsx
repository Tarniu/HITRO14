import { OrderTask, Order } from '../../App';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';
import { Clipboard, Save } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { toast } from 'sonner';
import { useState } from 'react';

type GenericModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function GenericModule({ task, order, viewMode }: GenericModuleProps) {
  const { updateOrder } = useOrders();
  const [notes, setNotes] = useState(task.notes || '');

  const handleSave = () => {
    updateOrder(order.id, {
      tasks: order.tasks?.map(t =>
        t.id === task.id ? { ...t, notes } : t
      )
    });
    toast.success('Notes saved!');
  };

  const canEdit = viewMode === 'admin' || viewMode === 'talent';

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Clipboard className="w-8 h-8 text-gray-600" />
          <div>
            <h3 className="font-semibold">Task Notes</h3>
            <p className="text-sm text-gray-600">Add notes and updates for this task</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add notes, updates, or instructions for this task..."
              rows={8}
              disabled={!canEdit}
            />
          </div>

          {canEdit && (
            <Button onClick={handleSave} className="bg-red-600 hover:bg-red-700">
              <Save className="w-4 h-4 mr-2" />
              Save Notes
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
