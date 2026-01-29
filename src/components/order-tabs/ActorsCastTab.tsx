import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Users, Plus, CheckCircle, Clock, X } from 'lucide-react';

type ActorsCastTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

const mockCast = [
  {
    id: '1',
    name: 'John Smith',
    role: 'CEO / Lead',
    status: 'confirmed',
    photo: null,
    notes: 'Client provided talent'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    role: 'Employee #1',
    status: 'pending',
    photo: null,
    notes: 'Background talent, needs final approval'
  },
  {
    id: '3',
    name: 'Michael Chen',
    role: 'Employee #2',
    status: 'proposed',
    photo: null,
    notes: 'Proposed by casting director'
  }
];

export function ActorsCastTab({ order, viewMode }: ActorsCastTabProps) {
  const statusColors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    proposed: 'bg-blue-100 text-blue-800',
    declined: 'bg-red-100 text-red-800'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold">Actors & Cast</h3>
          <p className="text-gray-600">On-screen talent for this production</p>
        </div>
        {viewMode === 'admin' && (
          <Button className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Actor
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Cast</p>
          <p className="text-2xl font-bold">{mockCast.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Confirmed</p>
          <p className="text-2xl font-bold text-green-700">
            {mockCast.filter(c => c.status === 'confirmed').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-700">
            {mockCast.filter(c => c.status === 'pending').length}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockCast.map((actor) => (
          <Card key={actor.id} className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl mb-4">
                {actor.name.split(' ').map(n => n[0]).join('')}
              </div>
              
              <h4 className="font-bold text-lg mb-1">{actor.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{actor.role}</p>
              
              <Badge className={statusColors[actor.status]}>
                {actor.status}
              </Badge>

              {actor.notes && (
                <p className="text-xs text-gray-500 mt-3">{actor.notes}</p>
              )}

              {viewMode === 'admin' && (
                <div className="flex gap-2 mt-4 w-full">
                  {actor.status !== 'confirmed' && (
                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Confirm
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="flex-1">
                    Edit
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
