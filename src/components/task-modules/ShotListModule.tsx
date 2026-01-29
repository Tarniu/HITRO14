import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Clapperboard, Plus, Eye, CheckCircle, MessageSquare, Trash2 } from 'lucide-react';
import { formatTimestampToLocal } from '../../utils/dateUtils';
import { useOrders } from '../../contexts/OrderContext';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { toast } from 'sonner';

type ShotListModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ShotListModule({ task, order, viewMode }: ShotListModuleProps) {
  const { updateOrder } = useOrders();
  const { addActivity, addMessage } = useOrderCommunication();
  
  const shotListVersions: ShotListVersion[] = (order as any).shotListVersions?.filter(
    (v: ShotListVersion) => v.taskId === task.id
  ) || [];

  const [isEditing, setIsEditing] = useState(false);
  const [editingShots, setEditingShots] = useState<ShotItem[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    shotListVersions.length > 0 ? shotListVersions[shotListVersions.length - 1].id : null
  );

  const selectedVersion = shotListVersions.find(v => v.id === selectedVersionId);
  const canEdit = viewMode === 'admin' || viewMode === 'talent';
  const canApprove = viewMode === 'client';

  const handleStartEditing = () => {
    const baseShots = selectedVersion?.shots || [];
    setEditingShots(baseShots.length > 0 ? [...baseShots] : [createEmptyShot()]);
    setIsEditing(true);
  };

  const createEmptyShot = (): ShotItem => ({
    id: `shot-${Date.now()}-${Math.random()}`,
    shotNumber: '',
    description: '',
    shotType: 'medium',
  });

  const handleAddShot = () => {
    setEditingShots([...editingShots, createEmptyShot()]);
  };

  const handleRemoveShot = (id: string) => {
    setEditingShots(editingShots.filter(s => s.id !== id));
  };

  const handleUpdateShot = (id: string, field: keyof ShotItem, value: any) => {
    setEditingShots(editingShots.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSaveVersion = () => {
    const newVersion: ShotListVersion = {
      id: `shotlist-v${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      versionNumber: shotListVersions.length + 1,
      shots: editingShots,
      createdBy: viewMode === 'admin' ? 'ADMIN' : 'TALENT',
      createdByName: viewMode === 'admin' ? 'Admin' : task.assignments[0]?.talentName || 'Team',
      createdAt: new Date().toISOString(),
      isFinal: false,
      isClientApproved: false,
    };

    const updatedVersions = [...shotListVersions, newVersion];
    updateOrder(order.id, {
      shotListVersions: [
        ...((order as any).shotListVersions || []).filter((v: ShotListVersion) => v.taskId !== task.id),
        ...updatedVersions
      ]
    });

    addActivity(order.id, 'SHOT_LIST_CREATED', { taskId: task.id, versionNumber: newVersion.versionNumber }, 
      { userName: newVersion.createdByName, userType: viewMode.toUpperCase() as any }, 
      ['CLIENT', 'ADMIN', 'TALENT']);

    toast.success('Shot list saved!');
    setIsEditing(false);
    setSelectedVersionId(newVersion.id);
  };

  const handleClientApproval = (versionId: string) => {
    const updatedVersions = shotListVersions.map(v =>
      v.id === versionId ? { ...v, isClientApproved: true, isFinal: true } : v
    );

    updateOrder(order.id, {
      shotListVersions: [
        ...((order as any).shotListVersions || []).filter((v: ShotListVersion) => v.taskId !== task.id),
        ...updatedVersions
      ],
      tasks: order.tasks?.map(t => t.id === task.id ? { ...t, status: 'DONE' as const } : t)
    });

    addActivity(order.id, 'SHOT_LIST_APPROVED', { taskId: task.id }, 
      { userName: 'Client', userType: 'CLIENT' }, ['CLIENT', 'ADMIN', 'TALENT']);

    toast.success('Shot list approved!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold">Shot List</h3>
          <p className="text-sm text-gray-600">
            {shotListVersions.length} version(s) • {selectedVersion?.shots.length || 0} shots
          </p>
        </div>
        {canEdit && !isEditing && (
          <Button onClick={handleStartEditing} className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            {shotListVersions.length === 0 ? 'Create Shot List' : 'New Version'}
          </Button>
        )}
      </div>

      {/* Editing Mode */}
      {isEditing ? (
        <Card className="p-6">
          <div className="space-y-4">
            {editingShots.map((shot, idx) => (
              <div key={shot.id} className="p-4 border rounded-lg bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <span className="font-semibold">Shot #{idx + 1}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveShot(shot.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Shot Number</Label>
                    <Input
                      value={shot.shotNumber}
                      onChange={e => handleUpdateShot(shot.id, 'shotNumber', e.target.value)}
                      placeholder="e.g., 1A, 2B"
                    />
                  </div>
                  <div>
                    <Label>Shot Type</Label>
                    <Select
                      value={shot.shotType}
                      onValueChange={v => handleUpdateShot(shot.id, 'shotType', v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wide">Wide</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="closeup">Close-up</SelectItem>
                        <SelectItem value="extreme_closeup">Extreme Close-up</SelectItem>
                        <SelectItem value="overhead">Overhead</SelectItem>
                        <SelectItem value="pov">POV</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      value={shot.description}
                      onChange={e => handleUpdateShot(shot.id, 'description', e.target.value)}
                      placeholder="Describe the shot..."
                    />
                  </div>
                  <div>
                    <Label>Scene</Label>
                    <Input
                      value={shot.scene || ''}
                      onChange={e => handleUpdateShot(shot.id, 'scene', e.target.value)}
                      placeholder="e.g., INT. OFFICE"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={shot.location || ''}
                      onChange={e => handleUpdateShot(shot.id, 'location', e.target.value)}
                      placeholder="e.g., Main office"
                    />
                  </div>
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={handleAddShot} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Shot
            </Button>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSaveVersion} className="bg-red-600 hover:bg-red-700">
                <Check className="w-4 h-4 mr-2" />
                Save Version
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      ) : selectedVersion ? (
        <Card className="p-6">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">Version {selectedVersion.versionNumber}</h4>
              {selectedVersion.isClientApproved && (
                <Badge className="bg-green-600">Approved</Badge>
              )}
            </div>
            <p className="text-sm text-gray-600">
              {selectedVersion.createdByName} • {formatTimestampToLocal(selectedVersion.createdAt)}
            </p>
          </div>

          {canApprove && !selectedVersion.isClientApproved && (
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <Button
                onClick={() => handleClientApproval(selectedVersion.id)}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="w-4 h-4 mr-2" />
                Approve Shot List
              </Button>
            </div>
          )}

          <div className="space-y-3">
            {selectedVersion.shots.map((shot, idx) => (
              <div key={shot.id} className="p-4 border rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="font-bold text-red-700">{idx + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{shot.shotNumber}</span>
                      <Badge variant="outline" className="capitalize">
                        {shot.shotType?.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-sm mb-2">{shot.description}</p>
                    {(shot.scene || shot.location) && (
                      <p className="text-xs text-gray-600">
                        {shot.scene && <span>{shot.scene}</span>}
                        {shot.scene && shot.location && <span> • </span>}
                        {shot.location && <span>{shot.location}</span>}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="p-12 text-center border-2 border-dashed">
          <Clapperboard className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No shot list created yet</p>
          {canEdit && <p className="text-sm text-gray-500 mt-2">Click "Create Shot List" to start</p>}
        </Card>
      )}
    </div>
  );
}