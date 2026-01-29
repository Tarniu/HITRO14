import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { MapPin, CheckCircle, Clock } from 'lucide-react';

type LocationsTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function LocationsTab({ order, viewMode }: LocationsTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Locations</h3>
        <p className="text-gray-600">Shooting locations for this production</p>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-48 h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex-shrink-0" />
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-xl font-bold mb-2">{order.locationName}</h4>
                <div className="flex items-center gap-2 text-gray-600 mb-3">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">Primary shooting location</span>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Confirmed
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
