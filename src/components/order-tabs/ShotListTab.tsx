import { useState } from 'react';
import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Plus, 
  Video, 
  MapPin, 
  Users, 
  Camera,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  User,
  AlertCircle,
  Clapperboard
} from 'lucide-react';

type Shot = {
  id: string;
  number: number;
  description: string;
  shotType: 'wide' | 'medium' | 'closeup' | 'extreme-closeup' | 'over-shoulder' | 'pov' | 'insert';
  location: string;
  actors: string[];
  gear: string[];
  duration: number; // seconds
  notes: string;
  status: 'planned' | 'shot' | 'approved';
};

type ShotListTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

// Mock shot list data
const mockShots: Shot[] = [
  {
    id: 'shot_1',
    number: 1,
    description: 'Opening wide shot of Wrocław skyline at sunrise',
    shotType: 'wide',
    location: 'Rynek Wrocławski',
    actors: [],
    gear: ['Sony A7S III', '24-70mm f/2.8', 'Gimbal', 'ND Filter'],
    duration: 8,
    notes: 'Golden hour preferred. Need clear sky.',
    status: 'planned'
  },
  {
    id: 'shot_2',
    number: 2,
    description: 'Medium shot of CEO walking through office',
    shotType: 'medium',
    location: 'Concordia Design',
    actors: ['John Smith'],
    gear: ['Sony A7S III', '35mm f/1.4', 'Gimbal'],
    duration: 6,
    notes: 'Natural confident walk. Track with gimbal.',
    status: 'shot'
  },
  {
    id: 'shot_3',
    number: 3,
    description: 'Close-up interview - CEO talking about vision',
    shotType: 'closeup',
    location: 'Studio Białe',
    actors: ['John Smith'],
    gear: ['Sony A7S III', '85mm f/1.4', 'Lavalier mic', 'Key light', 'Fill light'],
    duration: 45,
    notes: '3/4 profile. Soft lighting. Audio critical.',
    status: 'shot'
  },
  {
    id: 'shot_4',
    number: 4,
    description: 'B-roll: hands typing on laptop',
    shotType: 'insert',
    location: 'Hub 65',
    actors: ['Hand model'],
    gear: ['Sony A7S III', '50mm Macro', 'LED panel'],
    duration: 4,
    notes: 'Shallow DOF. Focus on keyboard.',
    status: 'approved'
  }
];

export function ShotListTab({ order, viewMode }: ShotListTabProps) {
  // Find the shot list task
  const shotListTask = order.tasks?.find(
    task => task.executionModuleType === 'SHOT_LIST'
  );

  // Check if shot list is completed
  const isCompleted = shotListTask?.status === 'DONE';

  const [shots, setShots] = useState<Shot[]>(mockShots);
  const [selectedShot, setSelectedShot] = useState<Shot | null>(null);

  const shotTypeColors: Record<Shot['shotType'], string> = {
    'wide': 'bg-blue-100 text-blue-800',
    'medium': 'bg-purple-100 text-purple-800',
    'closeup': 'bg-pink-100 text-pink-800',
    'extreme-closeup': 'bg-red-100 text-red-800',
    'over-shoulder': 'bg-orange-100 text-orange-800',
    'pov': 'bg-yellow-100 text-yellow-800',
    'insert': 'bg-green-100 text-green-800'
  };

  const statusColors: Record<Shot['status'], string> = {
    'planned': 'bg-gray-100 text-gray-800',
    'shot': 'bg-blue-100 text-blue-800',
    'approved': 'bg-green-100 text-green-800'
  };

  // If not completed, show task info
  if (!isCompleted && shotListTask) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">Shot List</h3>
            <p className="text-gray-600">Production board for {order.packageName}</p>
          </div>
        </div>

        {/* Task Not Completed Notice */}
        <Card className="p-8 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-semibold text-amber-900 mb-2">
                Shot List Not Yet Available
              </h4>
              <p className="text-amber-800 mb-4">
                The shot list is currently being prepared. This content will be available once the assigned talent completes the task.
              </p>

              {/* Task Details */}
              <div className="bg-white rounded-lg p-4 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Task Name</p>
                    <p className="font-semibold text-gray-900">{shotListTask.name}</p>
                  </div>
                  <Badge className={
                    shotListTask.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                    shotListTask.status === 'PLANNED' ? 'bg-gray-100 text-gray-800' :
                    shotListTask.status === 'DELAYED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }>
                    {shotListTask.status}
                  </Badge>
                </div>

                {shotListTask.ownerTalentName && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Assigned to</p>
                      <p className="font-medium text-gray-900">{shotListTask.ownerTalentName}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Scheduled</p>
                    <p className="font-medium text-gray-900">
                      {new Date(shotListTask.scheduledStart).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                      {' - '}
                      {new Date(shotListTask.scheduledEnd).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {shotListTask.hardDeadline && (
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-500">Hard Deadline</p>
                      <p className="font-medium text-red-600">
                        {new Date(shotListTask.hardDeadline).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress Info */}
              {shotListTask.status === 'IN_PROGRESS' && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    🎬 The talent is currently working on the shot list. Check back soon for updates.
                  </p>
                </div>
              )}

              {shotListTask.status === 'PLANNED' && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-700">
                    📅 The shot list task is scheduled to begin on {new Date(shotListTask.scheduledStart).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // If no task exists
  if (!shotListTask) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">Shot List</h3>
            <p className="text-gray-600">Production board for {order.packageName}</p>
          </div>
        </div>

        <Card className="p-8 bg-gray-50">
          <div className="text-center py-8">
            <Clapperboard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No shot list task has been created for this order yet.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // If completed, show shot list content
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-2xl font-bold">Shot List</h3>
            <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Completed
            </Badge>
          </div>
          <p className="text-gray-600">Production board for {order.packageName}</p>
        </div>
        {viewMode === 'admin' && (
          <Button className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Shot
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Shots</p>
          <p className="text-2xl font-bold">{shots.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Planned</p>
          <p className="text-2xl font-bold text-gray-700">
            {shots.filter(s => s.status === 'planned').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Shot</p>
          <p className="text-2xl font-bold text-blue-700">
            {shots.filter(s => s.status === 'shot').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Approved</p>
          <p className="text-2xl font-bold text-green-700">
            {shots.filter(s => s.status === 'approved').length}
          </p>
        </Card>
      </div>

      {/* Shot List Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Shot #</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Duration</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                {viewMode === 'admin' && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {shots.map((shot) => (
                <tr 
                  key={shot.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedShot(shot)}
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-gray-400" />
                      <span className="font-semibold">#{shot.number}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{shot.description}</p>
                    {shot.actors.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        <Users className="w-3 h-3 inline mr-1" />
                        {shot.actors.join(', ')}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <Badge className={shotTypeColors[shot.shotType]}>
                      {shot.shotType.replace('-', ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MapPin className="w-3 h-3" />
                      {shot.location}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-sm font-medium">{shot.duration}s</span>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className={statusColors[shot.status]}>
                      {shot.status}
                    </Badge>
                  </td>
                  {viewMode === 'admin' && (
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <button className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors">
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2.5 hover:bg-red-100 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Selected Shot Detail */}
      {selectedShot && (
        <Card className="p-6 border-2 border-blue-300">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-xl font-bold mb-1">Shot #{selectedShot.number}</h4>
              <p className="text-gray-600">{selectedShot.description}</p>
            </div>
            <button 
              onClick={() => setSelectedShot(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">Shot Details</p>
              <div className="space-y-2">
                <div>
                  <span className="text-xs text-gray-500">Type:</span>
                  <Badge className={`ml-2 ${shotTypeColors[selectedShot.shotType]}`}>
                    {selectedShot.shotType.replace('-', ' ')}
                  </Badge>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Duration:</span>
                  <span className="ml-2 font-semibold">{selectedShot.duration} seconds</span>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Location:</span>
                  <span className="ml-2">{selectedShot.location}</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">Required Gear</p>
              <div className="flex flex-wrap gap-2">
                {selectedShot.gear.map((item, idx) => (
                  <Badge key={idx} variant="outline" className="bg-blue-50">
                    <Video className="w-3 h-3 mr-1" />
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {selectedShot.notes && (
            <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
              <p className="text-sm font-semibold text-yellow-900 mb-1">Director Notes</p>
              <p className="text-sm text-gray-700">{selectedShot.notes}</p>
            </div>
          )}

          {viewMode === 'admin' && (
            <div className="mt-4 flex gap-2">
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark as Shot
              </Button>
              <Button size="sm" variant="outline">
                <Edit className="w-4 h-4 mr-2" />
                Edit Shot
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
