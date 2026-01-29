import { useState } from 'react';
import { OrderTask, Order, ProductionDoc } from '../../App';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { FileText, Save } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { toast } from 'sonner';

type BriefModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function BriefModule({ task, order, viewMode }: BriefModuleProps) {
  const { updateOrder } = useOrders();
  
  const productionDocs: ProductionDoc[] = (order as any).productionDocs?.filter(
    (d: ProductionDoc) => d.taskId === task.id
  ) || [];

  const existingDoc = productionDocs[0];
  const [title, setTitle] = useState(existingDoc?.title || '');
  const [content, setContent] = useState(existingDoc?.content || '');
  const [fileUrl, setFileUrl] = useState(existingDoc?.fileUrl || '');

  const handleSave = () => {
    const doc: ProductionDoc = {
      id: existingDoc?.id || `doc-${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      docType: task.executionModuleType as any,
      title: title || 'Untitled Document',
      content,
      fileUrl,
      createdBy: viewMode.toUpperCase() as any,
      createdByName: viewMode === 'admin' ? 'Admin' : viewMode === 'client' ? 'Client' : 'Team',
      createdAt: existingDoc?.createdAt || new Date().toISOString(),
      isApproved: false,
    };

    updateOrder(order.id, {
      productionDocs: [
        ...((order as any).productionDocs || []).filter((d: ProductionDoc) => d.taskId !== task.id),
        doc
      ]
    });

    toast.success('Document saved!');
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="doc-title">Document Title</Label>
            <Input
              id="doc-title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Creative Brief, Moodboard"
            />
          </div>

          <div>
            <Label htmlFor="doc-content">Content</Label>
            <Textarea
              id="doc-content"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Enter document content..."
              rows={12}
            />
          </div>

          <div>
            <Label htmlFor="doc-file">File URL (optional)</Label>
            <Input
              id="doc-file"
              value={fileUrl}
              onChange={e => setFileUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <Button onClick={handleSave} className="bg-red-600 hover:bg-red-700">
            <Save className="w-4 h-4 mr-2" />
            Save Document
          </Button>
        </div>
      </Card>
    </div>
  );
}
