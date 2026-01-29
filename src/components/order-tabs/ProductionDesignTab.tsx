import { Order } from '../../App';
import { Card } from '../ui/card';
import { Palette } from 'lucide-react';

type ProductionDesignTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ProductionDesignTab({ order, viewMode }: ProductionDesignTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Production Design</h3>
        <p className="text-gray-600">Visual style, color palette, and set design references</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map((i) => (
          <Card key={i} className="aspect-video bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center">
            <Palette className="w-12 h-12 text-white opacity-50" />
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h4 className="font-semibold mb-3">Color Palette</h4>
        <div className="flex gap-3">
          <div className="w-20 h-20 bg-blue-600 rounded-lg" />
          <div className="w-20 h-20 bg-purple-600 rounded-lg" />
          <div className="w-20 h-20 bg-pink-500 rounded-lg" />
          <div className="w-20 h-20 bg-orange-500 rounded-lg" />
          <div className="w-20 h-20 bg-gray-800 rounded-lg" />
        </div>
      </Card>
    </div>
  );
}
