import { useState } from 'react';
import { Order, OrderTask, EditVersion } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Video, Eye, CheckCircle, Plus } from 'lucide-react';
import { formatTimestampToLocal } from '../../utils/dateUtils';

type EditingModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function EditingModule({ task, order, viewMode }: EditingModuleProps) {
  const { updateOrder } = useOrders();
  
  const editVersions: EditVersion[] = (order as any).editVersions?.filter(
    (v: EditVersion) => v.taskId === task.id
  ) || [];

  const [isAdding, setIsAdding] = useState(false);
  const [newVersion, setNewVersion] = useState({
    title: '',
    fileUrl: '',
  });

  const canEdit = viewMode === 'admin' || viewMode === 'talent';
  const canApprove = viewMode === 'client';

  const handleAddVersion = () => {
    if (!newVersion.fileUrl) {
      toast.error('Please provide a video link');
      return;
    }

    const version: EditVersion = {
      id: `edit-v${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      versionNumber: editVersions.length + 1,
      title: newVersion.title || `Version ${editVersions.length + 1}`,
      fileUrl: newVersion.fileUrl,
      createdBy: viewMode === 'admin' ? 'ADMIN' : 'TALENT',
      createdByName: viewMode === 'admin' ? 'Admin' : 'Team',
      createdAt: new Date().toISOString(),
      isFinal: false,
      isClientApproved: false,
      status: 'draft',
    };

    updateOrder(order.id, {
      editVersions: [
        ...((order as any).editVersions || []).filter((v: EditVersion) => v.taskId !== task.id),
        ...editVersions,
        version
      ]
    });

    toast.success('Edit version added!');
    setIsAdding(false);
    setNewVersion({ title: '', fileUrl: '' });
  };

  const handleClientApproval = (versionId: string) => {
    const updatedVersions = editVersions.map(v =>
      v.id === versionId
        ? { ...v, isClientApproved: true, isFinal: true, status: 'approved' as const }
        : v
    );

    updateOrder(order.id, {
      editVersions: [
        ...((order as any).editVersions || []).filter((v: EditVersion) => v.taskId !== task.id),
        ...updatedVersions
      ],
      tasks: order.tasks?.map(t => t.id === task.id ? { ...t, status: 'DONE' as const } : t)
    });

    toast.success('Edit approved!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Edit Versions</h3>
        {canEdit && (
          <Button
            size="sm"
            onClick={() => setIsAdding(!isAdding)}
            className="bg-red-600 hover:bg-red-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Version
          </Button>
        )}
      </div>

      {isAdding && (
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="version-title">Version Title</Label>
              <Input
                id="version-title"
                value={newVersion.title}
                onChange={e => setNewVersion({ ...newVersion, title: e.target.value })}
                placeholder="e.g., First Cut, Client Review v2"
              />
            </div>
            <div>
              <Label htmlFor="version-url">Video Link</Label>
              <Input
                id="version-url"
                value={newVersion.fileUrl}
                onChange={e => setNewVersion({ ...newVersion, fileUrl: e.target.value })}
                placeholder="https://vimeo.com/... or Frame.io link"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddVersion} className="bg-red-600 hover:bg-red-700">
                <CheckCircle className="w-4 h-4 mr-2" />
                Add Version
              </Button>
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {editVersions.map(version => (
          <Card key={version.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold">V{version.versionNumber}: {version.title}</h4>
                  {version.isClientApproved && (
                    <Badge className="bg-green-600">Approved</Badge>
                  )}
                  {version.isFinal && !version.isClientApproved && (
                    <Badge className="bg-purple-600">Final</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {version.createdByName} • {formatTimestampToLocal(version.createdAt)}
                </p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <a href={version.fileUrl} target="_blank" rel="noopener noreferrer">
                  <Eye className="w-4 h-4 mr-2" />
                  Watch
                </a>
              </Button>
            </div>

            {canApprove && version.isFinal && !version.isClientApproved && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <Button
                  onClick={() => handleClientApproval(version.id)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve This Version
                </Button>
              </div>
            )}
          </Card>
        ))}

        {editVersions.length === 0 && !isAdding && (
          <Card className="p-12 text-center border-2 border-dashed">
            <Video className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No edit versions yet</p>
          </Card>
        )}
      </div>
    </div>
  );
}