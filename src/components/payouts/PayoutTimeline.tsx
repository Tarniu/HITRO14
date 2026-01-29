import { CheckCircle, Clock, Award, Lock, Unlock, AlertCircle, DollarSign } from 'lucide-react';
import { PayoutTimelineItem } from '../../types/payouts';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface PayoutTimelineProps {
  items: PayoutTimelineItem[];
  currency: 'PLN' | 'USD' | 'EUR';
}

export function PayoutTimeline({ items, currency }: PayoutTimelineProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const getIcon = (type: PayoutTimelineItem['type'], status: PayoutTimelineItem['status']) => {
    if (status === 'FAILED') return AlertCircle;
    
    switch (type) {
      case 'TASK_COMPLETED':
        return CheckCircle;
      case 'BONUS_EARNED':
        return Award;
      case 'HOLDBACK_RELEASED':
        return Unlock;
      case 'PAYOUT_SCHEDULED':
        return Clock;
      case 'PAYOUT_PAID':
        return DollarSign;
      case 'DISPUTE_OPENED':
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const getColor = (status: PayoutTimelineItem['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-100';
      case 'IN_PROGRESS':
        return 'text-blue-600 bg-blue-100';
      case 'UPCOMING':
        return 'text-gray-600 bg-gray-100';
      case 'FAILED':
        return 'text-red-600 bg-red-100';
    }
  };

  const getLineColor = (status: PayoutTimelineItem['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-300';
      case 'IN_PROGRESS':
        return 'bg-blue-300';
      case 'UPCOMING':
      case 'FAILED':
        return 'bg-gray-300';
    }
  };

  // Sort by timestamp (newest first)
  const sortedItems = [...items].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Card className="p-6">
      <h3 className="text-sm font-medium text-gray-900 mb-6">Payment Timeline</h3>
      
      <div className="space-y-4">
        {sortedItems.map((item, index) => {
          const Icon = getIcon(item.type, item.status);
          const isLast = index === sortedItems.length - 1;
          
          return (
            <div key={item.id} className="relative">
              {/* Vertical line */}
              {!isLast && (
                <div className={`absolute left-[19px] top-10 w-0.5 h-[calc(100%+1rem)] ${getLineColor(item.status)}`} />
              )}
              
              {/* Timeline item */}
              <div className="flex gap-4">
                {/* Icon */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getColor(item.status)}`}>
                  <Icon className="w-5 h-5" />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {item.title}
                      </h4>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    
                    {item.amount !== undefined && (
                      <Badge className={`flex-shrink-0 ${
                        item.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        item.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                        item.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {item.amount > 0 ? '+' : ''}{formatCurrency(item.amount)}
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-xs text-gray-500">
                    {new Date(item.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sortedItems.length === 0 && (
        <div className="text-center py-12">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h4 className="text-sm font-medium text-gray-900 mb-1">
            No Payment Activity Yet
          </h4>
          <p className="text-xs text-gray-600">
            Your payment timeline will appear here as you complete tasks
          </p>
        </div>
      )}
    </Card>
  );
}
