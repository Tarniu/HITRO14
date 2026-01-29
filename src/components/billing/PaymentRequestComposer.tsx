import { Card } from '../ui/card';
import { Button } from '../ui/button';

type PaymentRequestComposerProps = {
  orderId: string;
  onClose: () => void;
};

export function PaymentRequestComposer({ orderId, onClose }: PaymentRequestComposerProps) {
  return (
    <Card className="p-6">
      <h2 className="text-lg text-gray-900 mb-4">Payment Request Composer</h2>
      <p className="text-sm text-gray-600 mb-4">Coming soon - Generate payment links, QR codes, and invoices</p>
      <Button onClick={onClose}>Close</Button>
    </Card>
  );
}
