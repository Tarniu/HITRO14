import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Video, Camera, Mic, Lightbulb, Wrench } from 'lucide-react';

type GearTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

const mockGear = {
  camera: [
    { name: 'Sony A7S III', qty: 2, status: 'confirmed' },
    { name: 'Canon EOS R5', qty: 1, status: 'backup' }
  ],
  lenses: [
    { name: '24-70mm f/2.8', qty: 2, status: 'confirmed' },
    { name: '85mm f/1.4', qty: 1, status: 'confirmed' },
    { name: '16-35mm f/2.8', qty: 1, status: 'confirmed' }
  ],
  lighting: [
    { name: 'Aputure 600d', qty: 2, status: 'confirmed' },
    { name: 'LED Panel Kit', qty: 4, status: 'confirmed' }
  ],
  audio: [
    { name: 'Lavalier Mic Set', qty: 3, status: 'confirmed' },
    { name: 'Boom Mic', qty: 1, status: 'confirmed' },
    { name: 'Zoom H6 Recorder', qty: 1, status: 'confirmed' }
  ],
  grip: [
    { name: 'DJI Ronin Gimbal', qty: 1, status: 'confirmed' },
    { name: 'Tripod Heavy Duty', qty: 2, status: 'confirmed' },
    { name: 'C-Stands', qty: 4, status: 'confirmed' }
  ]
};

export function GearTab({ order, viewMode }: GearTabProps) {
  const categories = [
    { key: 'camera', label: 'Camera', icon: Camera, color: 'text-purple-600' },
    { key: 'lenses', label: 'Lenses', icon: Video, color: 'text-blue-600' },
    { key: 'lighting', label: 'Lighting', icon: Lightbulb, color: 'text-yellow-600' },
    { key: 'audio', label: 'Audio', icon: Mic, color: 'text-green-600' },
    { key: 'grip', label: 'Grip & Support', icon: Wrench, color: 'text-orange-600' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Gear & Equipment</h3>
        <p className="text-gray-600">Production equipment list</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const items = mockGear[category.key as keyof typeof mockGear];
          
          return (
            <Card key={category.key} className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Icon className={`w-6 h-6 ${category.color}`} />
                <h4 className="text-lg font-bold">{category.label}</h4>
              </div>
              
              <div className="space-y-2">
                {items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.qty}</p>
                    </div>
                    <Badge className={
                      item.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }>
                      {item.status}
                    </Badge>
                  </div>
                )) || (
                  <p className="text-gray-400 text-sm">No equipment in this category</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}