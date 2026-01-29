import { Order } from '../../App';
import { Card } from '../ui/card';
import { Shirt } from 'lucide-react';

type CostumesTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function CostumesTab({ order, viewMode }: CostumesTabProps) {
  const looks = [
    { character: 'CEO', description: 'Navy suit, white shirt, minimal jewelry', reference: 'Corporate professional' },
    { character: 'Employee #1', description: 'Business casual, blue blazer', reference: 'Smart casual' },
    { character: 'Employee #2', description: 'Modern workwear, neutral tones', reference: 'Contemporary office' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Costumes & Styling</h3>
        <p className="text-gray-600">Wardrobe and styling references</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {looks.map((look, idx) => (
          <Card key={idx} className="p-6">
            <div className="aspect-[3/4] bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg mb-4 flex items-center justify-center">
              <Shirt className="w-16 h-16 text-gray-400" />
            </div>
            <h4 className="font-bold mb-2">{look.character}</h4>
            <p className="text-sm text-gray-600 mb-2">{look.description}</p>
            <p className="text-xs text-gray-500">{look.reference}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
