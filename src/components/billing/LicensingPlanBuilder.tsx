import { Card } from '../ui/card';
import { Button } from '../ui/button';

type LicensingPlanBuilderProps = {
  orderId: string;
  onClose: () => void;
};

export function LicensingPlanBuilder({ orderId, onClose }: LicensingPlanBuilderProps) {
  return (
    <Card className="p-6">
      <h2 className="text-lg text-gray-900 mb-4">Licensing Plan Builder</h2>
      <p className="text-sm text-gray-600 mb-4">Coming soon - Full licensing management with 2-day SLA and auto-accept</p>
      <Button onClick={onClose}>Close</Button>
    </Card>
  );
}
