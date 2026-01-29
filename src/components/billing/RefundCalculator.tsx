import { Card } from '../ui/card';
import { Button } from '../ui/button';

type RefundCalculatorProps = {
  orderId: string;
  onClose: () => void;
};

export function RefundCalculator({ orderId, onClose }: RefundCalculatorProps) {
  return (
    <Card className="p-6">
      <h2 className="text-lg text-gray-900 mb-4">Refund Calculator</h2>
      <p className="text-sm text-gray-600 mb-4">Coming soon - Task-level refund calculation with settlement table</p>
      <Button onClick={onClose}>Close</Button>
    </Card>
  );
}
