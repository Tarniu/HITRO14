import { useState, useEffect } from 'react';
import { OrderTask, Order, DeliveryExport, DeliveryFile } from '../../App';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Package, Plus, Trash2, Save } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { toast } from 'sonner';

type DeliveryExportModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function DeliveryExportModule({ task, order, viewMode }: DeliveryExportModuleProps) {
  const { updateOrder } = useOrders();
  
  const deliveryExports: DeliveryExport[] = (order as any).deliveryExports?.filter(
    (d: DeliveryExport) => d.taskId === task.id
  ) || [];

  const existingDelivery = deliveryExports[0];
  
  const [files, setFiles] = useState<DeliveryFile[]>(existingDelivery?.files || []);
  const [sentToClient, setSentToClient] = useState(existingDelivery?.sentToClient || false);
  const [backupCompleted, setBackupCompleted] = useState(existingDelivery?.backupCompleted || false);
  const [clientConfirmed, setClientConfirmed] = useState(existingDelivery?.clientConfirmedReceipt || false);

  const handleAddFile = () => {
    setFiles([...files, {
      id: `file-${Date.now()}`,
      name: '',
      format: '',
      fileUrl: '',
      uploadedAt: new Date().toISOString(),
    }]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const handleUpdateFile = (id: string, field: keyof DeliveryFile, value: string) => {
    setFiles(files.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  const handleSave = () => {
    const delivery: DeliveryExport = {
      id: existingDelivery?.id || `delivery-${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      files,
      sentToClient,
      sentAt: sentToClient ? new Date().toISOString() : undefined,
      backupCompleted,
      clientConfirmedReceipt: clientConfirmed,
    };

    const isComplete = files.length > 0 && sentToClient && backupCompleted;

    updateOrder(order.id, {
      deliveryExports: [
        ...((order as any).deliveryExports || []).filter((d: DeliveryExport) => d.taskId !== task.id),
        delivery
      ],
      tasks: isComplete
        ? order.tasks?.map(t => t.id === task.id ? { ...t, status: 'DONE' as const } : t)
        : order.tasks
    });

    toast.success('Delivery information saved!');
  };

  const canEdit = viewMode === 'admin' || viewMode === 'talent';

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Package className="w-8 h-8 text-red-600" />
          <div>
            <h3 className="font-semibold">Final Delivery</h3>
            <p className="text-sm text-gray-600">Export and deliver final files to client</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Files */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Delivery Files</Label>
              {canEdit && (
                <Button size="sm" variant="outline" onClick={handleAddFile}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add File
                </Button>
              )}
            </div>

            {files.length === 0 ? (
              <div className="p-6 border-2 border-dashed rounded-lg text-center text-gray-500">
                No files added yet
              </div>
            ) : (
              <div className="space-y-3">
                {files.map(file => (
                  <div key={file.id} className="p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>File Name</Label>
                        <Input
                          value={file.name}
                          onChange={e => handleUpdateFile(file.id, 'name', e.target.value)}
                          placeholder="e.g., Final_Edit_4K.mp4"
                          disabled={!canEdit}
                        />
                      </div>
                      <div>
                        <Label>Format</Label>
                        <Input
                          value={file.format}
                          onChange={e => handleUpdateFile(file.id, 'format', e.target.value)}
                          placeholder="e.g., 4K ProRes, 1080p H.264"
                          disabled={!canEdit}
                        />
                      </div>
                      <div className="col-span-2 flex items-end gap-2">
                        <div className="flex-1">
                          <Label>File URL</Label>
                          <Input
                            value={file.fileUrl}
                            onChange={e => handleUpdateFile(file.id, 'fileUrl', e.target.value)}
                            placeholder="https://..."
                            disabled={!canEdit}
                          />
                        </div>
                        {canEdit && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveFile(file.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checklist */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Checkbox
                id="sent-to-client"
                checked={sentToClient}
                onCheckedChange={v => setSentToClient(!!v)}
                disabled={!canEdit}
              />
              <Label htmlFor="sent-to-client" className="flex-1 cursor-pointer">
                Files sent to client
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="backup-completed"
                checked={backupCompleted}
                onCheckedChange={v => setBackupCompleted(!!v)}
                disabled={!canEdit}
              />
              <Label htmlFor="backup-completed" className="flex-1 cursor-pointer">
                Backup completed
              </Label>
            </div>

            {viewMode === 'client' && (
              <div className="flex items-center gap-3">
                <Checkbox
                  id="client-confirmed"
                  checked={clientConfirmed}
                  onCheckedChange={v => setClientConfirmed(!!v)}
                />
                <Label htmlFor="client-confirmed" className="flex-1 cursor-pointer font-semibold">
                  I confirm receipt of all files
                </Label>
              </div>
            )}
          </div>

          {canEdit && (
            <Button onClick={handleSave} className="bg-red-600 hover:bg-red-700">
              <Save className="w-4 h-4 mr-2" />
              Save Delivery Information
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
