import { OrderTask, Order } from '../../App';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { toast } from 'sonner';
import { useState } from 'react';

type ClientReviewModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ClientReviewModule({ task, order, viewMode }: ClientReviewModuleProps) {
  const { updateOrder } = useOrders();
  const [feedback, setFeedback] = useState('');

  const handleApprove = () => {
    updateOrder(order.id, {
      tasks: order.tasks?.map(t =>
        t.id === task.id
          ? { ...t, status: 'DONE' as const, notes: 'Approved by client' }
          : t
      )
    });
    toast.success('Review approved!');
  };

  const handleReject = () => {
    if (!feedback) {
      toast.error('Please provide feedback');
      return;
    }

    updateOrder(order.id, {
      tasks: order.tasks?.map(t =>
        t.id === task.id
          ? { ...t, notes: `Client feedback: ${feedback}` }
          : t
      )
    });
    toast.success('Feedback submitted');
    setFeedback('');
  };

  const isApproved = task.status === 'DONE';

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Client Review Required</h3>
          <p className="text-sm text-gray-600">
            This task requires client approval to proceed with the next steps.
          </p>
        </div>

        {isApproved ? (
          <div className="p-6 bg-green-50 rounded-lg border border-green-200 text-center">
            <CheckCircle className="w-12 h-12 mx-auto text-green-600 mb-3" />
            <p className="font-semibold text-green-900">Approved</p>
            <p className="text-sm text-green-700 mt-1">This review has been completed</p>
          </div>
        ) : viewMode === 'client' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Feedback (optional)</label>
              <Textarea
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                placeholder="Add your comments or requested changes..."
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleApprove}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve
              </Button>
              <Button
                onClick={handleReject}
                variant="outline"
                className="flex-1"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Request Changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 text-center">
            <p className="text-blue-900">Waiting for client review...</p>
          </div>
        )}

        {task.notes && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-semibold mb-1">Notes:</p>
            <p className="text-sm text-gray-700">{task.notes}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
